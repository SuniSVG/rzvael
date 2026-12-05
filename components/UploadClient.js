'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/browser';
import { parseLeads } from '@/lib/csv';
import { fmt } from '@/lib/format';

const BATCH = 200;

export default function UploadClient({ userId }) {
  const [file, setFile] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [progress, setProgress] = useState({ done: 0, all: 0 });
  const [auto, setAuto] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const [drag, setDrag] = useState(false);

  async function pick(f) {
    if (!f) return;
    if (!/\.(csv|json)$/i.test(f.name)) return setErr('Chỉ nhận file .csv hoặc .json');
    setErr(''); setResult(null); setParsed(null); setFile(f);
    try {
      const p = parseLeads(await f.text(), f.name);
      if (!p.leads.length) return setErr('Không đọc được dòng doanh nghiệp nào trong file.');
      setParsed(p);
      if (auto) sync(f, p);
    } catch (e) {
      setErr('Không đọc được file: ' + e.message);
    }
  }

  async function sync(f = file, p = parsed) {
    if (!p?.leads.length) return;
    setBusy(true); setErr(''); setResult(null);
    setProgress({ done: 0, all: p.leads.length });
    const sb = createClient();
    try {
      const imp = {
        id: 'imp-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        filename: f.name, source: 'upload', total_rows: p.leads.length, created_by: userId,
      };
      const ins = await sb.from('imports').insert(imp);
      if (ins.error) throw ins.error;

      const now = new Date().toISOString();
      let added = 0, updated = 0;
      for (let i = 0; i < p.leads.length; i += BATCH) {
        const chunk = p.leads.slice(i, i + BATCH);
        // Giữ first_seen cho doanh nghiệp đã có và đếm mới / cập nhật.
        const q = await sb.from('leads').select('id, first_seen')
          .in('id', chunk.map(l => '"' + l.id.replace(/["\\]/g, '\\$&') + '"'));
        if (q.error) throw q.error;
        const old = new Map(q.data.map(r => [r.id, r.first_seen]));
        const rows = chunk.map(l => ({
          id: l.id, company: l.company, emails: l.emails, phone: l.phone, website: l.website,
          address: l.address, category: l.category, rating: l.rating, link: l.link, raw: l.raw,
          source: 'upload', import_id: imp.id, first_seen: old.get(l.id) || now, updated_at: now,
        }));
        const up = await sb.from('leads').upsert(rows, { onConflict: 'id' });
        if (up.error) throw up.error;
        const fresh = chunk.filter(l => !old.has(l.id)).length;
        added += fresh; updated += chunk.length - fresh;
        setProgress({ done: Math.min(i + BATCH, p.leads.length), all: p.leads.length });
      }
      const fin = await sb.from('imports').update({ new_rows: added, updated_rows: updated }).eq('id', imp.id);
      if (fin.error) throw fin.error;
      setResult({ added, updated, total: p.leads.length });
    } catch (e) {
      setErr(e.code === '42501' ? 'Tài khoản không có quyền ghi. Chỉ quản trị viên được tải lên.' : (e.message || String(e)));
    } finally {
      setBusy(false);
    }
  }

  const pct = progress.all ? (progress.done / progress.all) * 100 : 0;
  const stats = parsed && [
    ['Dòng đọc được', parsed.total],
    ['Doanh nghiệp hợp lệ', parsed.leads.length],
    ['Có email', parsed.leads.filter(l => l.emails.length).length],
    ['Có SĐT', parsed.leads.filter(l => l.phone).length],
    ['Bỏ qua (trùng / thiếu tên)', parsed.total - parsed.leads.length],
  ];

  return (
    <section>
      <h1>Tải lên và đồng bộ</h1>
      <div className="card">
        <p className="muted">Chọn file CSV do RZVAEL Desktop tạo, hoặc file JSON xuất từ đó. Mọi cột gốc được lưu trong trường <b>raw</b>.</p>
        <label
          className={'drop' + (drag ? ' over' : '')}
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
        >
          Kéo thả file vào đây, hoặc <u>bấm để chọn</u>
          <br /><span className="muted">.csv hoặc .json</span>
          <input type="file" accept=".csv,.json" hidden disabled={busy}
            onChange={e => { pick(e.target.files[0]); e.target.value = ''; }} />
        </label>
        {file && <p className="muted">File: {file.name}</p>}
        {stats && (
          <div className="stat-row">
            {stats.map(([label, value]) => (
              <div className="stat" key={label}><b>{fmt(value)}</b><span>{label}</span></div>
            ))}
          </div>
        )}
        <label className="chk">
          <input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} />
          Đồng bộ lên cơ sở dữ liệu ngay sau khi chọn file
        </label>
        <div className="row">
          <button className="primary" disabled={busy || !parsed} onClick={() => sync()}>
            {busy ? 'Đang đồng bộ…' : 'Đồng bộ lên cơ sở dữ liệu'}
          </button>
        </div>
        <div className="bar"><i style={{ width: pct + '%' }} /></div>
        {busy && <p className="muted">Đang đồng bộ {fmt(progress.done)} / {fmt(progress.all)} doanh nghiệp…</p>}
        {result && (
          <div className="msg ok">
            Hoàn tất. Mới: {fmt(result.added)} · Cập nhật: {fmt(result.updated)} · Tổng file: {fmt(result.total)}
          </div>
        )}
        {err && <div className="msg err">{err}</div>}
      </div>
    </section>
  );
}
