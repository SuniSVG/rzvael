'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/browser';
import { dateVi, fmt } from '@/lib/format';
import { vnd, unitsFor, MAX_PER_REQUEST, JOB_STATUS } from '@/lib/billing';

// Cào thông tin: chọn doanh nghiệp có website, trả theo khối, xem nhân sự và trang đã mở khóa.
export default function CrawlClient({ userId, isAdmin }) {
  const sb = createClient();
  const [pricing, setPricing] = useState(null);
  const [balance, setBalance] = useState(0);
  const [unlocked, setUnlocked] = useState(new Set());
  const [jobs, setJobs] = useState([]);
  const [q, setQ] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState(new Map());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [detail, setDetail] = useState(null);

  const loadAccount = useCallback(async () => {
    const [p, b, u, j] = await Promise.all([
      sb.from('pricing').select('price_vnd, block_size').eq('id', 'crawl').maybeSingle(),
      sb.rpc('my_balance'),
      sb.from('crawl_unlocks').select('lead_id').eq('user_id', userId),
      sb.from('crawl_jobs').select('id, companies, units, charged_vnd, status, error, pages_found, staff_found, created_at, finished_at, lead_ids')
        .eq('user_id', userId).order('created_at', { ascending: false }).limit(20),
    ]);
    setPricing(p.data);
    setBalance(b.data ?? 0);
    setUnlocked(new Set((u.data || []).map(x => x.lead_id)));
    setJobs(j.data || []);
  }, [userId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function search(term = q) {
    setLoading(true);
    const t = term.trim().replace(/[%_,()]/g, ' ');
    let query = sb.from('leads').select('id, company, website, address, category')
      .not('website', 'is', null).neq('website', '').order('company').limit(60);
    if (t) query = query.ilike('company', `%${t}%`);
    const { data, error } = await query;
    setLoading(false);
    if (error) return setMsg({ type: 'err', text: 'Không tải được danh sách: ' + error.message });
    setRows(data || []);
  }

  useEffect(() => { loadAccount(); search(''); }, [loadAccount]); // eslint-disable-line react-hooks/exhaustive-deps

  const price = pricing?.price_vnd ?? 5000;
  const block = pricing?.block_size ?? 10;
  const n = sel.size;
  const units = unitsFor(n, block);
  const cost = isAdmin ? 0 : units * price;
  const enough = isAdmin || balance >= cost;

  function toggle(r) {
    if (unlocked.has(r.id)) return;
    setSel(prev => {
      const next = new Map(prev);
      if (next.has(r.id)) next.delete(r.id);
      else if (next.size < MAX_PER_REQUEST) next.set(r.id, r.company);
      else setMsg({ type: 'err', text: `Mỗi yêu cầu tối đa ${MAX_PER_REQUEST} doanh nghiệp.` });
      return next;
    });
  }

  async function submit() {
    if (!n) return;
    setBusy(true); setMsg(null);
    const { error } = await sb.rpc('request_crawl', { p_lead_ids: [...sel.keys()] });
    setBusy(false);
    if (error) return setMsg({ type: 'err', text: error.message });
    setMsg({ type: 'ok', text: isAdmin
      ? 'Đã gửi yêu cầu cào (quản trị viên miễn phí). Máy chủ sẽ xử lý trong vài phút.'
      : `Đã gửi yêu cầu cào, trừ ${vnd(cost)} từ số dư. Máy chủ sẽ xử lý trong vài phút.` });
    setSel(new Map());
    await loadAccount();
    await search();
  }

  async function toggleJob(j) {
    if (openId === j.id) { setOpenId(null); return; }
    setOpenId(j.id); setDetail(null);
    const ids = j.lead_ids || [];
    const [pg, st, ls] = await Promise.all([
      sb.from('website_pages').select('lead_id, path, title, h1, description, status').in('lead_id', ids).eq('status', 200).order('lead_id'),
      sb.from('company_staff').select('lead_id, full_name, job_title, email, phone, confidence, source_url').in('lead_id', ids).order('lead_id'),
      sb.from('leads').select('id, company').in('id', ids),
    ]);
    const names = new Map((ls.data || []).map(x => [x.id, x.company]));
    setDetail({
      error: pg.error?.message || st.error?.message || '',
      pages: pg.data || [], staff: st.data || [], names,
    });
  }

  return (
    <section>
      <h1>Cào thông tin doanh nghiệp</h1>
      <p className="muted" style={{ margin: '4px 0 16px' }}>
        Máy chủ đọc website của doanh nghiệp đã chọn để tìm nhân sự, email, số điện thoại và nội dung trang.
        Kết quả là gợi ý tự động, cần kiểm tra trước khi dùng.
      </p>

      <div className="card">
        <p style={{ margin: 0 }}>
          <b>Giá:</b> {vnd(price)} cho mỗi {block} doanh nghiệp (làm tròn lên theo khối). Các công ty đã mở khóa không bị tính lại.
        </p>
        <p className="muted" style={{ margin: '6px 0 0' }}>
          {isAdmin
            ? 'Bạn là quản trị viên: cào miễn phí.'
            : <>Số dư hiện có: <b>{vnd(balance)}</b>. <a href="/app/vi">Nạp thêm</a></>}
        </p>
      </div>

      <div className="card">
        <div className="row" style={{ marginBottom: 10 }}>
          <input type="search" placeholder="Tìm tên doanh nghiệp…" value={q} style={{ flex: 1, minWidth: 200 }}
            onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') search(); }} aria-label="Tìm doanh nghiệp" />
          <button onClick={() => search()} disabled={loading}>{loading ? 'Đang tìm…' : 'Tìm'}</button>
        </div>
        <div style={{ overflowX: 'auto', maxHeight: 420, overflowY: 'auto' }}>
          <table>
            <thead><tr><th style={{ width: 40 }} /><th>Doanh nghiệp</th><th>Website</th><th>Trạng thái</th></tr></thead>
            <tbody>
              {rows.map(r => {
                const done = unlocked.has(r.id);
                return (
                  <tr key={r.id}>
                    <td><input type="checkbox" aria-label={`Chọn ${r.company}`} disabled={done}
                      checked={done || sel.has(r.id)} onChange={() => toggle(r)} /></td>
                    <td>{r.company}{r.address && <div className="muted" style={{ fontSize: 12 }}>{r.address}</div>}</td>
                    <td className="muted" style={{ fontSize: 13, wordBreak: 'break-all' }}>{r.website}</td>
                    <td>{done ? <span className="chip">Đã mở khóa</span> : ''}</td>
                  </tr>
                );
              })}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={4} className="muted">Không có doanh nghiệp nào có website khớp tìm kiếm.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
          <div>
            <b>{fmt(n)}</b> doanh nghiệp đã chọn
            {n > 0 && <span className="muted"> · {fmt(units)} khối · {isAdmin ? 'miễn phí' : vnd(cost)}</span>}
            {n > 0 && !enough && <div style={{ color: 'var(--err, #b3261e)', fontSize: 13 }}>Số dư không đủ, cần thêm {vnd(cost - balance)}.</div>}
          </div>
          <div className="row">
            {n > 0 && <button className="ghost" onClick={() => setSel(new Map())}>Bỏ chọn</button>}
            <button className="primary" disabled={!n || !enough || busy} onClick={submit}>
              {busy ? 'Đang gửi…' : 'Gửi yêu cầu cào'}
            </button>
          </div>
        </div>
        {msg && <p role="status" style={{ marginTop: 12, color: msg.type === 'err' ? 'var(--err, #b3261e)' : 'inherit' }}>{msg.text}</p>}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Yêu cầu của bạn</h2>
        {jobs.length === 0 && <p className="muted">Chưa có yêu cầu nào.</p>}
        {jobs.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>Thời gian</th><th>Doanh nghiệp</th><th>Phí</th><th>Trạng thái</th><th /></tr></thead>
              <tbody>
                {jobs.map(j => (
                  <Fragment key={j.id}>
                    <tr>
                      <td>{dateVi(j.created_at)}</td>
                      <td>{fmt(j.companies)}</td>
                      <td>{j.charged_vnd ? vnd(j.charged_vnd) : 'Miễn phí'}</td>
                      <td>{JOB_STATUS[j.status] || j.status}{j.status === 'done' && <span className="muted"> · {fmt(j.pages_found)} trang, {fmt(j.staff_found)} nhân sự</span>}
                        {j.status === 'failed' && j.error && <div style={{ color: 'var(--err, #b3261e)', fontSize: 12 }}>{j.error}</div>}</td>
                      <td><button className="sm" onClick={() => toggleJob(j)}>{openId === j.id ? 'Ẩn' : 'Xem kết quả'}</button></td>
                    </tr>
                    {openId === j.id && (
                      <tr><td colSpan={5}>
                        {!detail && <p className="muted">Đang tải…</p>}
                        {detail && detail.error && <p className="muted">Không tải được kết quả: {detail.error}</p>}
                        {detail && !detail.error && j.status !== 'done' && <p className="muted">Kết quả sẽ hiện khi máy chủ cào xong.</p>}
                        {detail && !detail.error && j.status === 'done' && (
                          <div>
                            <h3 style={{ margin: '8px 0 4px' }}>Nhân sự</h3>
                            {detail.staff.length === 0 ? <p className="muted">Không tìm thấy nhân sự trên website.</p> : (
                              <table><thead><tr><th>Doanh nghiệp</th><th>Họ tên</th><th>Chức danh</th><th>Email</th><th>SĐT</th><th>Độ tin cậy</th></tr></thead>
                                <tbody>{detail.staff.map((s, i) => (
                                  <tr key={i}><td>{detail.names.get(s.lead_id)}</td><td>{s.full_name}</td><td>{s.job_title}</td>
                                    <td>{s.email}</td><td>{s.phone}</td><td>{s.confidence === 'high' ? 'Cao' : s.confidence === 'medium' ? 'Trung bình' : 'Thấp'}</td></tr>
                                ))}</tbody></table>
                            )}
                            <h3 style={{ margin: '12px 0 4px' }}>Trang đã đọc</h3>
                            {detail.pages.length === 0 ? <p className="muted">Không đọc được trang nào.</p> : (
                              <ul style={{ margin: 0, paddingLeft: 18 }}>
                                {detail.pages.map((p, i) => (
                                  <li key={i}><b>{detail.names.get(p.lead_id)}</b> · {p.path} — {p.title || p.h1 || '(không tiêu đề)'}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                      </td></tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
