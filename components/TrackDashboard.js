'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/browser';
import { companyPath } from '@/lib/slug';
import { dateVi } from '@/lib/format';
import { STAGES, changeTitle, shown } from '@/lib/track';

const TABS = [['feed', 'Biến động'], ['companies', 'Doanh nghiệp'], ['people', 'Cá nhân']];

// Trang tổng hợp theo dõi: biến động mới nhất, doanh nghiệp đang theo dõi và cá nhân đang theo dõi.
export default function TrackDashboard() {
  const [sb] = useState(() => createClient());
  const [tab, setTab] = useState('feed');
  const [feed, setFeed] = useState(null);
  const [companies, setCompanies] = useState(null);
  const [people, setPeople] = useState(null);
  const [msg, setMsg] = useState({ text: '', err: false });

  const fail = error => setMsg({ text: error.message, err: true });

  const loadFeed = useCallback(async () => {
    const { data, error } = await sb.from('lead_changes')
      .select('id, lead_id, change_type, field, old_value, new_value, changed_at, leads(company, short_key, address)')
      .order('changed_at', { ascending: false }).limit(150);
    if (error) return fail(error);
    setFeed(data || []);
  }, [sb]);

  const loadCompanies = useCallback(async () => {
    const { data, error } = await sb.from('company_follows')
      .select('lead_id, stage, note, updated_at, leads(id, short_key, company, category, address)')
      .order('updated_at', { ascending: false });
    if (error) return fail(error);
    setCompanies(data || []);
  }, [sb]);

  const loadPeople = useCallback(async () => {
    const { data, error } = await sb.rpc('my_followed_people');
    if (error) return fail(error);
    setPeople(data || []);
  }, [sb]);

  useEffect(() => {
    if (tab === 'feed') loadFeed();
    if (tab === 'companies') loadCompanies();
    if (tab === 'people') loadPeople();
  }, [tab, loadFeed, loadCompanies, loadPeople]);

  async function setStage(leadId, stage) {
    const { error } = await sb.from('company_follows').update({ stage }).eq('lead_id', leadId);
    if (error) return fail(error);
    setCompanies(list => list.map(r => (r.lead_id === leadId ? { ...r, stage } : r)));
  }

  async function unfollowCompany(leadId) {
    if (!window.confirm('Bỏ theo dõi doanh nghiệp này?')) return;
    const { error } = await sb.from('company_follows').delete().eq('lead_id', leadId);
    if (error) return fail(error);
    setCompanies(list => list.filter(r => r.lead_id !== leadId));
  }

  async function unfollowPerson(id) {
    const { error } = await sb.from('person_follows').delete().eq('followee_id', id);
    if (error) return fail(error);
    setPeople(list => list.filter(p => p.id !== id));
  }

  return (
    <div className="stack wide">
      <div className="track-tabs" role="tablist" aria-label="Mục theo dõi">
        {TABS.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'primary sm' : 'sm'}
            onClick={() => { setMsg({ text: '', err: false }); setTab(k); }}>
            {label}{k === 'companies' && companies ? ` (${companies.length})` : ''}{k === 'people' && people ? ` (${people.length})` : ''}
          </button>
        ))}
      </div>

      {msg.text && <div className={'msg ' + (msg.err ? 'err' : 'ok')} role="status">{msg.text}</div>}

      {tab === 'feed' && (
        <section className="card">
          <h2>Biến động gần đây</h2>
          <p className="muted small">Thay đổi của các doanh nghiệp bạn đang theo dõi, mới nhất trước.</p>
          {feed === null && <p className="muted">Đang tải…</p>}
          {feed?.length === 0 && (
            <div className="empty">
              <p className="muted">Chưa có biến động nào. Hãy theo dõi vài doanh nghiệp trong danh bạ.</p>
              <Link className="btn primary" href="/doanh-nghiep">Mở danh bạ</Link>
            </div>
          )}
          {feed?.filter(r => r.leads).map(r => (
            <div className="track-item" key={r.id}>
              <div>
                <Link href={`/app/theo-doi/${encodeURIComponent(r.lead_id)}`}><b>{r.leads.company}</b></Link>
                <p className="small" style={{ margin: '4px 0 0' }}>{changeTitle(r)}</p>
                {r.change_type === 'update' && (
                  <p className="diff"><s>{shown(r.old_value)}</s> → <b>{shown(r.new_value)}</b></p>
                )}
                {r.change_type === 'created' && <p className="diff">{shown(r.new_value)}</p>}
              </div>
              <span className="muted small">{dateVi(r.changed_at)}</span>
            </div>
          ))}
        </section>
      )}

      {tab === 'companies' && (
        <section className="card">
          <h2>Doanh nghiệp đang theo dõi</h2>
          {companies === null && <p className="muted">Đang tải…</p>}
          {companies?.length === 0 && (
            <div className="empty">
              <p className="muted">Bạn chưa theo dõi doanh nghiệp nào.</p>
              <Link className="btn primary" href="/doanh-nghiep">Tìm doanh nghiệp</Link>
            </div>
          )}
          {companies?.filter(r => r.leads).map(r => (
            <div className="track-item" key={r.lead_id}>
              <div>
                <Link href={`/app/theo-doi/${encodeURIComponent(r.lead_id)}`}><b>{r.leads.company}</b></Link>
                <p className="muted small" style={{ margin: '4px 0 0' }}>{[r.leads.category, r.leads.address].filter(Boolean).join(' · ') || '—'}</p>
                {r.note && <p className="small" style={{ margin: '6px 0 0' }}>{r.note.length > 140 ? `${r.note.slice(0, 140)}…` : r.note}</p>}
              </div>
              <div className="track-actions">
                <select aria-label="Giai đoạn" value={r.stage} onChange={e => setStage(r.lead_id, e.target.value)}>
                  {STAGES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <button className="sm" onClick={() => unfollowCompany(r.lead_id)}>Bỏ theo dõi</button>
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === 'people' && (
        <section className="card">
          <h2>Cá nhân đang theo dõi</h2>
          <p className="muted small">Chỉ hiện người đã bật “Sẵn sàng kết nối”. Thông tin liên hệ chỉ xem được khi kết nối đã được chấp nhận.</p>
          {people === null && <p className="muted">Đang tải…</p>}
          {people?.length === 0 && (
            <div className="empty">
              <p className="muted">Bạn chưa theo dõi cá nhân nào.</p>
              <Link className="btn primary" href="/app/ket-noi">Tìm quản lý và nhân sự</Link>
            </div>
          )}
          {people?.map(p => (
            <div className="track-item" key={p.id}>
              <div>
                <b>{p.full_name || 'Thành viên'}</b>
                <p className="muted small" style={{ margin: '4px 0 0' }}>
                  {[p.job_title, p.company, p.province].filter(Boolean).join(' · ') || '—'}
                </p>
                {p.headline && <p className="small" style={{ margin: '6px 0 0' }}>{p.headline}</p>}
              </div>
              <div className="track-actions">
                <Link className="sm btn" href="/app/ket-noi">Kết nối</Link>
                <button className="sm" onClick={() => unfollowPerson(p.id)}>Bỏ theo dõi</button>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
