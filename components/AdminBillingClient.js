'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/browser';
import { dateVi, fmt } from '@/lib/format';
import { vnd, JOB_STATUS, TOPUP_STATUS } from '@/lib/billing';

// Quản trị thanh toán: đổi bảng giá, xác nhận / từ chối nạp, điều chỉnh số dư, xem yêu cầu cào.
export default function AdminBillingClient() {
  const sb = createClient();
  const [pricing, setPricing] = useState({ price: 5000, block: 10 });
  const [pending, setPending] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [emails, setEmails] = useState(new Map());
  const [adj, setAdj] = useState({ email: '', amount: '', note: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [p, t, j] = await Promise.all([
      sb.from('pricing').select('price_vnd, block_size').eq('id', 'crawl').maybeSingle(),
      sb.from('topup_requests').select('id, user_id, amount_vnd, code, created_at').eq('status', 'pending').order('created_at'),
      sb.from('crawl_jobs').select('id, user_id, companies, units, charged_vnd, status, created_at').order('created_at', { ascending: false }).limit(40),
    ]);
    if (p.data) setPricing({ price: p.data.price_vnd, block: p.data.block_size });
    setPending(t.data || []); setJobs(j.data || []);
    const ids = [...new Set([...(t.data || []), ...(j.data || [])].map(x => x.user_id))];
    if (ids.length) {
      const { data } = await sb.from('profiles').select('id, email').in('id', ids);
      setEmails(new Map((data || []).map(x => [x.id, x.email])));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  async function run(fn, okText) {
    setBusy(true); setMsg(null);
    const { error } = await fn();
    setBusy(false);
    if (error) return setMsg({ type: 'err', text: error.message });
    setMsg({ type: 'ok', text: okText });
    load();
  }

  const savePricing = e => {
    e.preventDefault();
    run(() => sb.rpc('admin_set_pricing', { p_price: Math.round(+pricing.price), p_block: Math.round(+pricing.block) }),
      `Đã lưu bảng giá: ${vnd(pricing.price)} cho mỗi ${pricing.block} doanh nghiệp.`);
  };
  const resolve = (id, ok) => run(() => sb.rpc('admin_resolve_topup', { p_id: id, p_ok: ok }),
    ok ? 'Đã xác nhận nạp tiền và cộng số dư.' : 'Đã từ chối yêu cầu nạp.');
  const adjust = e => {
    e.preventDefault();
    run(() => sb.rpc('admin_adjust_credit', { p_email: adj.email, p_amount: Math.round(+adj.amount), p_note: adj.note }),
      `Đã điều chỉnh ${fmt(Math.round(+adj.amount))} đ cho ${adj.email}.`)
      .then?.(() => setAdj({ email: '', amount: '', note: '' }));
  };

  return (
    <section>
      <h1>Thanh toán và bảng giá</h1>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Bảng giá cào thông tin</h2>
        <form onSubmit={savePricing} className="row">
          <label style={{ flex: 1, minWidth: 160 }}>Giá mỗi khối (đ)
            <input type="number" min={0} step={500} value={pricing.price} onChange={e => setPricing({ ...pricing, price: e.target.value })} />
          </label>
          <label style={{ flex: 1, minWidth: 160 }}>Doanh nghiệp mỗi khối
            <input type="number" min={1} max={100} value={pricing.block} onChange={e => setPricing({ ...pricing, block: e.target.value })} />
          </label>
          <button className="primary" disabled={busy}>Lưu bảng giá</button>
        </form>
        <p className="muted" style={{ fontSize: 13 }}>Quản trị viên cào miễn phí. Thay đổi giá chỉ áp dụng cho các yêu cầu gửi sau đó.</p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Yêu cầu nạp chờ xác nhận ({pending.length})</h2>
        {pending.length === 0 && <p className="muted">Không có yêu cầu nào.</p>}
        {pending.length > 0 && (
          <table>
            <thead><tr><th>Thời gian</th><th>Thành viên</th><th>Mã (nội dung CK)</th><th>Số tiền</th><th /></tr></thead>
            <tbody>{pending.map(t => (
              <tr key={t.id}>
                <td>{dateVi(t.created_at)}</td>
                <td>{emails.get(t.user_id) || t.user_id.slice(0, 8)}</td>
                <td><b>{t.code}</b></td>
                <td>{vnd(t.amount_vnd)}</td>
                <td className="row">
                  <button className="sm primary" disabled={busy} onClick={() => resolve(t.id, true)}>Đã nhận tiền</button>
                  <button className="sm" disabled={busy} onClick={() => resolve(t.id, false)}>Từ chối</button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Điều chỉnh số dư</h2>
        <form onSubmit={adjust} className="row">
          <label style={{ flex: 2, minWidth: 200 }}>Email thành viên
            <input type="email" required value={adj.email} onChange={e => setAdj({ ...adj, email: e.target.value })} />
          </label>
          <label style={{ flex: 1, minWidth: 120 }}>Số tiền (đ, âm để trừ)
            <input type="number" required value={adj.amount} onChange={e => setAdj({ ...adj, amount: e.target.value })} />
          </label>
          <label style={{ flex: 2, minWidth: 200 }}>Ghi chú
            <input type="text" maxLength={300} value={adj.note} onChange={e => setAdj({ ...adj, note: e.target.value })} />
          </label>
          <button disabled={busy}>Ghi điều chỉnh</button>
        </form>
      </div>

      {msg && <p role="status" style={{ color: msg.type === 'err' ? 'var(--err, #b3261e)' : 'inherit' }}>{msg.text}</p>}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Yêu cầu cào gần đây</h2>
        <p className="muted" style={{ fontSize: 13, marginTop: 0 }}>Máy chủ quét (VPS) nhận các yêu cầu này và cập nhật trạng thái khi đang chạy.</p>
        {jobs.length === 0 && <p className="muted">Chưa có yêu cầu nào.</p>}
        {jobs.length > 0 && (
          <table>
            <thead><tr><th>Thời gian</th><th>Thành viên</th><th>Doanh nghiệp</th><th>Phí</th><th>Trạng thái</th></tr></thead>
            <tbody>{jobs.map(j => (
              <tr key={j.id}>
                <td>{dateVi(j.created_at)}</td>
                <td>{emails.get(j.user_id) || j.user_id.slice(0, 8)}</td>
                <td>{fmt(j.companies)} ({fmt(j.units)} khối)</td>
                <td>{j.charged_vnd ? vnd(j.charged_vnd) : 'Miễn phí'}</td>
                <td>{JOB_STATUS[j.status] || j.status}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </section>
  );
}
