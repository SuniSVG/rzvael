'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';
import { PROVINCES, matchProvince } from '@/lib/provinces';
import { fmt, dateVi, safeUrl, shortSite, csvCell } from '@/lib/format';
import { companyPath } from '@/lib/slug';
import Icon from '@/components/Icon';
import SaveButton from '@/components/SaveButton';

const PAGE = 24;
// Khách chỉ đọc các cột này (khớp quyền GRANT trong schema.sql). Thành viên đăng nhập đọc được mọi cột.
const PUBLIC_COLS = 'id, short_key, company, emails, phone, website, address, category, rating, link, source, first_seen, created_at, updated_at';
const FULL_COLS = '*';
const REGION = { Bắc: 'Miền Bắc', Trung: 'Miền Trung', Nam: 'Miền Nam' };
const SOURCE = { scan: 'Quét từ ứng dụng desktop', upload: 'Tải lên từ file' };
const SORTS = { updated: 'Cập nhật mới nhất', name: 'Tên A → Z' };

// Làm sạch từ khóa để không phá cú pháp PostgREST.
const clean = s => String(s || '').replace(/[%_,()\"*\\\\]/g, ' ').trim();

const locate = address => {
  const p = matchProvince(address);
  return p ? { name: p.short, region: REGION[p.region] || p.region } : null;
};

const channels = x => [
  ['Email', (x.emails || []).length > 0],
  ['Điện thoại', !!x.phone],
  ['Website', !!x.website],
  ['Địa chỉ', !!x.address],
];

function applyFilters(qb, f) {
  const s = clean(f.q);
  if (s) qb = qb.or(`company.ilike.*${s}*,address.ilike.*${s}*,category.ilike.*${s}*`);
  if (f.prov) {
    const p = clean(f.prov);
    if (p) qb = qb.ilike('address', `*${p}*`);
  }
  if (f.em) qb = qb.neq('emails', '{}');
  if (f.ph) qb = qb.not('phone', 'is', null).neq('phone', '');
  return qb;
}

const origin = () => (typeof window !== 'undefined' ? window.location.origin : '');

function Detail({ x, authed, sb, loginNext, onClose, onPick, onCopy }) {
  const [related, setRelated] = useState(null);
  const loc = locate(x.address);
  const emails = x.emails || [];
  const ch = channels(x);
  const done = ch.filter(([, ok]) => ok).length;
  const permalink = companyPath(x);

  useEffect(() => {
    let alive = true;
    setRelated(null);
    if (!x.category) return undefined;
    sb.from('leads').select(PUBLIC_COLS).eq('category', x.category).neq('id', x.id)
      .order('updated_at', { ascending: false, nullsFirst: false }).limit(4)
      .then(r => { if (alive) setRelated(r.error ? [] : r.data || []); })
      .catch(() => { if (alive) setRelated([]); });
    return () => { alive = false; };
  }, [sb, x.id, x.category]);

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const meta = [x.category, x.rating && `★ ${x.rating} sao`, loc && `${loc.name} · ${loc.region}`].filter(Boolean);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal detail" role="dialog" aria-modal="true" aria-label={x.company} onClick={e => e.stopPropagation()}>
        <div className="row between">
          <h2>{x.company}</h2>
          <button className="sm" onClick={onClose}>Đóng</button>
        </div>
        <p className="muted detail-meta">{meta.length ? meta.join(' · ') : 'Chưa có ngành nghề'}</p>

        <div className="detail-chips" aria-label="Kênh liên hệ có sẵn">
          {ch.map(([label, ok]) => (
            <span key={label} className={`chip-ok${ok ? '' : ' miss'}`}>{ok ? '✓' : '–'} {label}</span>
          ))}
          <span className="muted small">Đủ {done}/4 kênh</span>
        </div>

        <section className="detail-sec">
          <h3>Liên hệ</h3>
          <dl className="kv">
            <dt>Email</dt>
            <dd>{emails.length ? emails.map((e, i) => (
              <span key={e}><a href={`mailto:${e}`}>{e}</a>{i < emails.length - 1 ? ', ' : ''}</span>
            )) : '—'}</dd>
            <dt>Điện thoại</dt>
            <dd>{x.phone ? <a href={`tel:${x.phone.replace(/[^\d+]/g, '')}`}>{x.phone}</a> : '—'}</dd>
            <dt>Website</dt>
            <dd>{x.website ? <a href={safeUrl(x.website)} target="_blank" rel="noopener noreferrer">{shortSite(x.website)}</a> : '—'}</dd>
          </dl>
        </section>

        <section className="detail-sec">
          <h3>Địa chỉ & khu vực</h3>
          <dl className="kv">
            <dt>Địa chỉ</dt>
            <dd>{x.address || '—'}</dd>
            <dt>Tỉnh / thành</dt>
            <dd>{loc ? loc.name : 'Chưa xác định từ địa chỉ'}</dd>
            <dt>Vùng</dt>
            <dd>{loc ? loc.region : '—'}</dd>
            {x.link && (
              <>
                <dt>Bản đồ</dt>
                <dd><a href={safeUrl(x.link)} target="_blank" rel="noopener noreferrer">Mở trên Google Maps</a></dd>
              </>
            )}
          </dl>
        </section>

        <section className="detail-sec">
          <h3>Thông tin dữ liệu</h3>
          <dl className="kv">
            <dt>Cập nhật gần nhất</dt>
            <dd>{dateVi(x.updated_at)}</dd>
            <dt>Ghi nhận lần đầu</dt>
            <dd>{dateVi(x.first_seen || x.created_at)}</dd>
            <dt>Nguồn</dt>
            <dd>{SOURCE[x.source] || 'Không rõ'}</dd>
          </dl>
        </section>

        <section className="detail-sec">
          <h3>Cùng ngành</h3>
          {!x.category ? (
            <p className="muted small">Doanh nghiệp này chưa có thông tin ngành nghề.</p>
          ) : related === null ? (
            <p className="muted small">Đang tải…</p>
          ) : related.length === 0 ? (
            <p className="muted small">Chưa có doanh nghiệp khác cùng ngành trong danh bạ.</p>
          ) : (
            <ul className="rel-list">
              {related.map(r => (
                <li key={r.id}>
                  <button className="link-btn" onClick={() => onPick(r)}>{r.company}</button>
                  <span className="muted small">{locate(r.address)?.name || 'Chưa rõ tỉnh / thành'}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="row detail-actions">
          <SaveButton leadId={x.id} compact />
          <button className="sm" onClick={() => onCopy(x)}>Sao chép thông tin</button>
          {x.short_key && (
            <button className="sm" onClick={() => onCopy(null, `${origin()}${permalink}`)}>Sao chép liên kết</button>
          )}
          {x.short_key && <Link className="btn sm" href={permalink}>Trang chi tiết →</Link>}
        </div>

        <details>
          <summary>Toàn bộ cột gốc</summary>
          {authed && x.raw && Object.keys(x.raw).length ? (
            <dl className="kv raw">
              {Object.entries(x.raw).filter(([, v]) => v !== '' && v != null).map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{typeof v === 'object' ? JSON.stringify(v) : String(v)}</dd></div>
              ))}
            </dl>
          ) : (
            <p className="muted" style={{ marginTop: 8 }}>
              Cột gốc chỉ dành cho thành viên. <Link href={`/login?next=${loginNext}`}>Đăng nhập để xem.</Link>
            </p>
          )}
        </details>
      </div>
    </div>
  );
}

function Directory() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [sb] = useState(() => createClient());
  const [authed, setAuthed] = useState(null);
  const [q, setQ] = useState(() => params.get('q') || '');
  const [prov, setProv] = useState(() => params.get('prov') || '');
  const [em, setEm] = useState(() => params.get('em') === '1');
  const [ph, setPh] = useState(() => params.get('ph') === '1');
  const [sort, setSort] = useState(() => (SORTS[params.get('sort')] ? params.get('sort') : 'updated'));
  const [page, setPage] = useState(() => Math.max(0, Number(params.get('page')) || 0));
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(null);
  const written = useRef(params.toString());

  useEffect(() => {
    let alive = true;
    sb.auth.getSession()
      .then(({ data }) => { if (alive) setAuthed(!!data.session); })
      .catch(() => { if (alive) setAuthed(false); });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => setAuthed(!!session));
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [sb]);

  // Khi URL đổi từ bên ngoài (ví dụ bấm liên kết khác trong cùng trang), đồng bộ lại bộ lọc.
  useEffect(() => {
    const s = params.toString();
    if (s === written.current) return;
    written.current = s;
    setQ(params.get('q') || '');
    setProv(params.get('prov') || '');
    setEm(params.get('em') === '1');
    setPh(params.get('ph') === '1');
    setSort(SORTS[params.get('sort')] ? params.get('sort') : 'updated');
    setPage(Math.max(0, Number(params.get('page')) || 0));
  }, [params]);

  // Ghi bộ lọc lên URL (có debounce) để chia sẻ và tải lại vẫn giữ nguyên kết quả.
  useEffect(() => {
    const t = setTimeout(() => {
      const u = new URLSearchParams();
      if (q) u.set('q', q);
      if (prov) u.set('prov', prov);
      if (em) u.set('em', '1');
      if (ph) u.set('ph', '1');
      if (sort !== 'updated') u.set('sort', sort);
      if (page) u.set('page', String(page));
      const s = u.toString();
      if (s === written.current) return;
      written.current = s;
      router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
    }, 300);
    return () => clearTimeout(t);
  }, [q, prov, em, ph, sort, page, pathname, router]);

  useEffect(() => {
    if (authed === null) return;
    let alive = true;
    setBusy(true);
    const t = setTimeout(async () => {
      let qb = applyFilters(sb.from('leads').select(authed ? FULL_COLS : PUBLIC_COLS, { count: 'exact' }), { q, prov, em, ph });
      qb = sort === 'name'
        ? qb.order('company', { ascending: true })
        : qb.order('updated_at', { ascending: false, nullsFirst: false });
      const r = await qb.range(page * PAGE, page * PAGE + PAGE - 1);
      if (!alive) return;
      setBusy(false);
      if (r.error) return setMsg(r.error.message);
      setMsg('');
      setRows(r.data || []);
      setTotal(r.count || 0);
    }, 250);
    return () => { alive = false; clearTimeout(t); };
  }, [sb, authed, q, prov, em, ph, sort, page]);

  const resetPage = setter => v => { setter(v); setPage(0); };

  async function exportCsv() {
    if (!authed) return;
    setMsg('Đang chuẩn bị file…');
    const out = []; let from = 0;
    for (;;) {
      let qb = applyFilters(
        sb.from('leads').select('company, emails, phone, website, address, category, rating, link, updated_at'),
        { q, prov, em, ph },
      );
      qb = sort === 'name' ? qb.order('company', { ascending: true }) : qb.order('updated_at', { ascending: false, nullsFirst: false });
      const r = await qb.range(from, from + 999);
      if (r.error) return setMsg(r.error.message);
      out.push(...r.data);
      if (r.data.length < 1000 || out.length >= 50000) break;
      from += 1000;
    }
    const head = ['Tên công ty', 'Email', 'Số điện thoại', 'Website', 'Địa chỉ', 'Ngành', 'Đánh giá', 'Google Maps', 'Cập nhật'];
    const lines = out.map(l => [l.company, (l.emails || []).join('; '), l.phone, l.website, l.address, l.category, l.rating, l.link, l.updated_at].map(csvCell).join(','));
    const blob = new Blob(['\ufeff' + [head.map(csvCell).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `RZVAEL-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg(`Đã xuất ${fmt(out.length)} dòng.`);
  }

  async function copy(x, text) {
    const value = text || (() => {
      const loc = locate(x.address);
      return [
        x.company,
        x.category && `Ngành: ${x.category}`,
        (x.emails || []).length && `Email: ${x.emails.join('; ')}`,
        x.phone && `Điện thoại: ${x.phone}`,
        x.website && `Website: ${x.website}`,
        x.address && `Địa chỉ: ${x.address}`,
        loc && `Tỉnh / thành: ${loc.name}`,
      ].filter(Boolean).join('\n');
    })();
    try { await navigator.clipboard.writeText(value); setMsg(text ? 'Đã sao chép liên kết.' : 'Đã sao chép thông tin.'); }
    catch { setMsg('Không sao chép được trên trình duyệt này.'); }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE));
  const loginNext = encodeURIComponent(pathname + (written.current ? `?${written.current}` : ''));
  const hasFilter = q || prov || em || ph;

  return (
    <section className="dir">
      <div className="dir-toolbar card">
        <div className="dir-search">
          <Icon name="search" size={18} />
          <input type="search" aria-label="Tìm doanh nghiệp" placeholder="Tìm tên, địa chỉ hoặc ngành nghề…"
            value={q} onChange={e => resetPage(setQ)(e.target.value)} />
        </div>
        <div className="dir-filters">
          <select aria-label="Lọc theo tỉnh thành" value={prov} onChange={e => resetPage(setProv)(e.target.value)}>
            <option value="">Tất cả 34 tỉnh / thành</option>
            {PROVINCES.map(p => <option key={p.name} value={p.q}>{p.short}</option>)}
          </select>
          <label className="chip-toggle"><input type="checkbox" checked={em} onChange={e => resetPage(setEm)(e.target.checked)} /> Có email</label>
          <label className="chip-toggle"><input type="checkbox" checked={ph} onChange={e => resetPage(setPh)(e.target.checked)} /> Có SĐT</label>
          <select aria-label="Sắp xếp" value={sort} onChange={e => resetPage(setSort)(e.target.value)} style={{ minWidth: 0 }}>
            {Object.entries(SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
          {hasFilter && (
            <button className="sm ghost-link" onClick={() => { setQ(''); setProv(''); setEm(false); setPh(false); setPage(0); }}>Xóa bộ lọc</button>
          )}
        </div>
        <div className="dir-meta">
          <span className="muted" role="status">{busy ? 'Đang tìm…' : `${fmt(total)} doanh nghiệp phù hợp`}</span>
          {authed ? (
            <button className="sm" onClick={exportCsv}>Xuất CSV theo bộ lọc</button>
          ) : (
            <Link className="btn sm" href={`/login?next=${loginNext}`}>Đăng nhập để xuất CSV</Link>
          )}
        </div>
        {msg && <p className="muted dir-msg" role="status">{msg}</p>}
      </div>

      {authed !== null && !busy && !rows.length && !msg && (
        <div className="empty card">
          <Icon name="search" size={28} />
          <h2>Không có doanh nghiệp nào khớp</h2>
          <p className="muted">Thử từ khóa ngắn hơn, bỏ bớt bộ lọc hoặc chọn tỉnh / thành khác.</p>
        </div>
      )}

      <div className="biz-grid">
        {rows.map(x => {
          const loc = locate(x.address);
          const done = channels(x).filter(([, ok]) => ok).length;
          return (
            <article key={x.id} className="biz card" tabIndex={0} onClick={() => setOpen(x)}
              onKeyDown={e => { if (e.key === 'Enter') setOpen(x); }} aria-label={`Xem chi tiết ${x.company}`}>
              <div className="biz-head">
                <h3>{x.company}</h3>
                {x.rating && <span className="biz-rating">★ {x.rating}</span>}
              </div>
              <div className="biz-sub">
                {x.category && <span className="biz-cat">{x.category}</span>}
                {loc && <span className="chip">{loc.name}</span>}
              </div>
              <ul className="biz-info">
                {x.address && <li><Icon name="pin" size={15} /><span>{x.address}</span></li>}
                {x.phone && <li><Icon name="phone" size={15} /><span>{x.phone}</span></li>}
                {x.emails?.length > 0 && <li><Icon name="mail" size={15} /><span>{x.emails[0]}{x.emails.length > 1 ? ` +${x.emails.length - 1}` : ''}</span></li>}
                {x.website && <li><Icon name="layers" size={15} /><span>{shortSite(x.website)}</span></li>}
              </ul>
              <div className="biz-foot">
                <span className="muted">Đủ {done}/4 kênh · {x.updated_at ? new Date(x.updated_at).toLocaleDateString('vi-VN') : '—'}</span>
                <span className="biz-more">Chi tiết →</span>
              </div>
            </article>
          );
        })}
      </div>

      {total > PAGE && (
        <nav className="pager" aria-label="Phân trang">
          <button className="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>‹ Trước</button>
          <span className="muted">Trang {fmt(page + 1)} / {fmt(totalPages)}</span>
          <button className="sm" disabled={page + 1 >= totalPages} onClick={() => setPage(page + 1)}>Sau ›</button>
        </nav>
      )}

      {open && (
        <Detail
          key={open.id}
          x={open}
          authed={authed}
          sb={sb}
          loginNext={loginNext}
          onClose={() => setOpen(null)}
          onPick={setOpen}
          onCopy={copy}
        />
      )}
    </section>
  );
}

export default function DirectoryClient() {
  return (
    <Suspense fallback={<p className="muted">Đang tải…</p>}>
      <Directory />
    </Suspense>
  );
}
