'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/browser';
import { dateVi, fmt } from '@/lib/format';
import { vnd, TOPUP_MIN, TOPUP_MAX, TOPUP_STATUS, LEDGER_KIND } from '@/lib/billing';
import { PAYMENT } from '@/lib/site';

// Số dư: xem sổ cái, tạo mã nạp và chuyển khoản kèm mã. Quản trị viên xác nhận sau khi nhận tiền.
export default function WalletClient({ userId, isAdmin }) {
  const sb = createClient();
  const [balance, setBalance] = useState(0);
  const [pricing, setPricing] = useState(null);
  const [ledger, setLedger] = useState([]);
  const [topups, setTopups] = useState([]);
  const [amount, setAmount] = useState(50000);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [lastCode, setLastCode] = useState(null);

  const load = useCallback(async () => {
    const [b, p, l, t] = await Promise.all([
      sb.rpc('my_balance'),
      sb.from('pricing').select('price_vnd, block_size').eq('id', 'crawl').maybeSingle(),
      sb.from('credit_ledger').select('id, amount_vnd, kind, ref, note, created_at').eq('user_id', userId)
        .order('created_at', { ascending: false }).limit(50),
      sb.from('topup_requests').select('id, amount_vnd, code, status, created_at').eq('user_id', userId)
        .order('created_at', { ascending: false }).limit(20),
    ]);
    setBalance(b.data ?? 0); setPricing(p.data);
    setLedger(l.data || []); setTopups(t.data || []);
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  async function createTopup(e) {
    e.preventDefault();
    const v = Math.round(Number(amount));
    if (!(v >= TOPUP_MIN && v <= TOPUP_MAX)) return setMsg({ type: 'err', text: `Số tiền nạp từ ${vnd(TOPUP_MIN)} đến ${vnd(TOPUP_MAX)}.` });
    setBusy(true); setMsg(null);
    const { data, error } = await sb.rpc('request_topup', { p_amount: v });
    setBusy(false);
    if (error) return setMsg({ type: 'err', text: error.message });
    setLastCode(data);
    setMsg({ type: 'ok', text: 'Đã tạo mã nạp. Chuyển khoản đúng số tiền và ghi đúng nội dung bên dưới.' });
    load();
  }

  const hasBank = PAYMENT.bank && PAYMENT.accountNumber;
  const price = pricing?.price_vnd ?? 5000, block = pricing?.block_size ?? 10;

  return (
    <section>
      <h1>Số dư</h1>
      <div className="stat-row">
        <div className="stat"><b>{isAdmin ? 'Miễn phí' : vnd(balance)}</b><span>{isAdmin ? 'quản trị viên' : 'số dư hiện có'}</span></div>
        <div className="stat"><b>{vnd(price)}</b><span>mỗi {block} doanh nghiệp cào</span></div>
      </div>
      <p className="muted" style={{ margin: '4px 0 16px' }}>
        Cào thông tin trả theo khối {block} doanh nghiệp, làm tròn lên. Công ty đã mở khóa không bị tính lại.
      </p>

      {!isAdmin && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Nạp tiền</h2>
          <form onSubmit={createTopup}>
            <div className="row">
              <label style={{ flex: 1, minWidth: 180 }}>Số tiền (đ)
                <input type="number" min={TOPUP_MIN} max={TOPUP_MAX} step={1000} value={amount}
                  onChange={e => setAmount(e.target.value)} />
              </label>
              <button className="primary" disabled={busy}>{busy ? 'Đang tạo…' : 'Tạo mã nạp'}</button>
            </div>
          </form>
          {lastCode && (
            <div className="card" style={{ marginTop: 14, marginBottom: 0 }}>
              {hasBank ? (
                <p style={{ margin: 0 }}>
                  Chuyển khoản <b>{vnd(Math.round(Number(amount)))}</b> tới {PAYMENT.bank}, số tài khoản <b>{PAYMENT.accountNumber}</b>
                  {PAYMENT.accountName && <>, chủ tài khoản {PAYMENT.accountName}</>}.
                  <br />Nội dung chuyển khoản: <b style={{ fontSize: 18 }}>{lastCode}</b>
                </p>
              ) : (
                <p style={{ margin: 0 }}>Mã nạp của bạn: <b style={{ fontSize: 18 }}>{lastCode}</b>. Liên hệ quản trị viên để nhận thông tin chuyển khoản và ghi đúng mã này.</p>
              )}
            </div>
          )}
          {msg && <p role="status" style={{ marginTop: 12, color: msg.type === 'err' ? 'var(--err, #b3261e)' : 'inherit' }}>{msg.text}</p>}
          <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>
            Số dư được cộng sau khi quản trị viên đối chiếu khoản chuyển khoản với mã nạp (thường trong ngày làm việc).
          </p>
        </div>
      )}

      {!isAdmin && topups.length > 0 && (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Yêu cầu nạp gần đây</h2>
          <table>
            <thead><tr><th>Thời gian</th><th>Mã</th><th>Số tiền</th><th>Trạng thái</th></tr></thead>
            <tbody>{topups.map(t => (
              <tr key={t.id}><td>{dateVi(t.created_at)}</td><td><b>{t.code}</b></td><td>{vnd(t.amount_vnd)}</td><td>{TOPUP_STATUS[t.status]}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Lịch sử số dư</h2>
        {ledger.length === 0 && <p className="muted">Chưa có biến động nào.</p>}
        {ledger.length > 0 && (
          <table>
            <thead><tr><th>Thời gian</th><th>Loại</th><th>Ghi chú</th><th style={{ textAlign: 'right' }}>Số tiền</th></tr></thead>
            <tbody>{ledger.map(r => (
              <tr key={r.id}>
                <td>{dateVi(r.created_at)}</td>
                <td>{LEDGER_KIND[r.kind] || r.kind}</td>
                <td className="muted">{r.note || r.ref}</td>
                <td style={{ textAlign: 'right', color: r.amount_vnd < 0 ? 'inherit' : 'var(--ok, #1d7a46)' }}>
                  {r.amount_vnd > 0 ? '+' : ''}{fmt(r.amount_vnd)} đ
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </section>
  );
}
