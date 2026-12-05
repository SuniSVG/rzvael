'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/browser';
import { companyPath } from '@/lib/slug';
import { dateVi, shortSite } from '@/lib/format';
import { STAGES, ACTIVITY_KINDS, KIND_LABEL, changeTitle, shown } from '@/lib/track';

const EMPTY_CONTACT = { full_name: '', job_title: '', email: '', phone: '', note: '' };
// Giờ địa phương theo định dạng của ô datetime-local.
const localNow = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

// Hồ sơ theo dõi riêng của một doanh nghiệp: giai đoạn, ghi chú, cá nhân đầu mối, nhật ký và lịch sử thay đổi.
export default function TrackCompany({ lead }) {
  const [sb] = useState(() => createClient());
  const [uid, setUid] = useState(null);
  const [follow, setFollow] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [acts, setActs] = useState([]);
  const [changes, setChanges] = useState([]);
  const [note, setNote] = useState('');
  const [cf, setCf] = useState(EMPTY_CONTACT);
  const [af, setAf] = useState({ kind: 'note', body: '', contact_id: '', occurred_at: localNow() });
  const [msg, setMsg] = useState({ text: '', err: false });
  const [loaded, setLoaded] = useState(false);

  const say = (text, err = false) => setMsg({ text, err });
  const setC = k => e => setCf(s => ({ ...s, [k]: e.target.value }));
  const setA = k => e => setAf(s => ({ ...s, [k]: e.target.value }));

  const load = useCallback(async () => {
    const [f, c, a, h] = await Promise.all([
      sb.from('company_follows').select('stage, note, updated_at').eq('lead_id', lead.id).maybeSingle(),
      sb.from('company_contacts').select('id, full_name, job_title, email, phone, note')
        .eq('lead_id', lead.id).order('created_at'),
      sb.from('company_activities').select('id, kind, body, occurred_at, contact_id, company_contacts(full_name)')
        .eq('lead_id', lead.id).order('occurred_at', { ascending: false }).limit(200),
      sb.from('lead_changes').select('id, change_type, field, old_value, new_value, changed_at')
        .eq('lead_id', lead.id).order('changed_at', { ascending: false }).limit(300),
    ]);
    const firstErr = [f, c, a, h].find(r => r.error);
    if (firstErr) say(firstErr.error.message, true);
    setFollow(f.data || null);
    setNote(f.data?.note || '');
    setContacts(c.data || []);
    setActs(a.data || []);
    setChanges(h.data || []);
    setLoaded(true);
  }, [sb, lead.id]);

  useEffect(() => { sb.auth.getUser().then(({ data }) => setUid(data.user?.id || null)); }, [sb]);
  useEffect(() => { load(); }, [load]);

  async function startFollowing() {
    const { error } = await sb.from('company_follows').insert({ user_id: uid, lead_id: lead.id });
    if (error) return say(error.message, true);
    say('Đã bật theo dõi doanh nghiệp này.');
    load();
  }

  async function stopFollowing() {
    if (!window.confirm('Bỏ theo dõi? Giai đoạn và ghi chú theo dõi sẽ bị xóa. Cá nhân đầu mối và nhật ký vẫn được giữ.')) return;
    const { error } = await sb.from('company_follows').delete().eq('lead_id', lead.id);
    if (error) return say(error.message, true);
    say('Đã bỏ theo dõi.');
    load();
  }

  async function setStage(stage) {
    const { error } = await sb.from('company_follows').update({ stage }).eq('lead_id', lead.id);
    if (error) return say(error.message, true);
    setFollow(f => ({ ...f, stage }));
    say('Đã cập nhật giai đoạn.');
  }

  async function saveNote() {
    const { error } = await sb.from('company_follows').update({ note: note.trim() }).eq('lead_id', lead.id);
    if (error) return say(error.message, true);
    say('Đã lưu ghi chú.');
  }

  async function addContact(e) {
    e.preventDefault();
    if (!cf.full_name.trim()) return say('Nhập họ tên cá nhân đầu mối.', true);
    const row = {
      user_id: uid, lead_id: lead.id, full_name: cf.full_name.trim(), job_title: cf.job_title.trim(),
      email: cf.email.trim(), phone: cf.phone.trim(), note: cf.note.trim(),
    };
    const { error } = await sb.from('company_contacts').insert(row);
    if (error) return say(error.message, true);
    setCf(EMPTY_CONTACT);
    say('Đã thêm cá nhân đầu mối.');
    load();
  }

  async function removeContact(id) {
    if (!window.confirm('Xóa cá nhân này? Nhật ký đã ghi với người này vẫn được giữ lại.')) return;
    const { error } = await sb.from('company_contacts').delete().eq('id', id);
    if (error) return say(error.message, true);
    load();
  }

  async function addActivity(e) {
    e.preventDefault();
    if (!af.body.trim()) return say('Nhập nội dung tương tác.', true);
    const row = {
      user_id: uid, lead_id: lead.id, kind: af.kind, body: af.body.trim(),
      contact_id: af.contact_id || null,
      occurred_at: af.occurred_at ? new Date(af.occurred_at).toISOString() : new Date().toISOString(),
    };
    const { error } = await sb.from('company_activities').insert(row);
    if (error) return say(error.message, true);
    setAf(s => ({ ...s, body: '', occurred_at: localNow() }));
    say('Đã ghi nhật ký.');
    load();
  }

  async function removeActivity(id) {
    const { error } = await sb.from('company_activities').delete().eq('id', id);
    if (error) return say(error.message, true);
    load();
  }

  const following = !!follow;

  return (
    <div className="stack wide">
      <div className="row between">
        <div>
          <p className="eyebrow" style={{ margin: 0 }}>Theo dõi doanh nghiệp</p>
          <h1 style={{ margin: '4px 0 0' }}>{lead.company}</h1>
          <p className="muted small">{[lead.category, lead.address].filter(Boolean).join(' · ') || '—'}</p>
        </div>
        <Link className="btn" href={companyPath(lead)}>Xem hồ sơ công khai</Link>
      </div>

      {msg.text && <div className={'msg ' + (msg.err ? 'err' : 'ok')} role="status">{msg.text}</div>}

      <div className="track-grid">
        <section className="card">
          <h2>Trạng thái theo dõi</h2>
          {!loaded && <p className="muted">Đang tải…</p>}
          {loaded && !following && (
            <>
              <p className="muted">Bạn chưa theo dõi doanh nghiệp này. Khi theo dõi, mọi biến động dữ liệu sẽ hiện ở mục Theo dõi.</p>
              <button className="primary" onClick={startFollowing}>+ Bắt đầu theo dõi</button>
            </>
          )}
          {loaded && following && (
            <>
              <label>Giai đoạn
                <select value={follow.stage} onChange={e => setStage(e.target.value)}>
                  {STAGES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <label style={{ marginTop: 12 }}>Ghi chú riêng
                <textarea value={note} maxLength={4000} onChange={e => setNote(e.target.value)}
                  placeholder="Điều cần nhớ về doanh nghiệp này…" />
              </label>
              <div className="row" style={{ marginTop: 10 }}>
                <button className="sm primary" onClick={saveNote}>Lưu ghi chú</button>
                <button className="sm" onClick={stopFollowing}>Bỏ theo dõi</button>
              </div>
            </>
          )}
        </section>

        <section className="card">
          <h2>Thông tin hiện tại</h2>
          <dl className="kv">
            <dt>Email</dt><dd>{lead.emails?.length ? lead.emails.join(', ') : '—'}</dd>
            <dt>Điện thoại</dt><dd>{lead.phone || '—'}</dd>
            <dt>Website</dt><dd>{lead.website ? shortSite(lead.website) : '—'}</dd>
            <dt>Địa chỉ</dt><dd>{lead.address || '—'}</dd>
            <dt>Đánh giá</dt><dd>{lead.rating ? `${lead.rating} sao` : '—'}</dd>
            <dt>Cập nhật</dt><dd>{dateVi(lead.updated_at)}</dd>
          </dl>
        </section>

        <section className="card">
          <h2>Cá nhân đầu mối ({contacts.length})</h2>
          {loaded && contacts.length === 0 && (
            <p className="muted">Chưa có cá nhân nào. Thêm người bạn làm việc cùng tại công ty này.</p>
          )}
          {contacts.map(c => (
            <div className="track-item" key={c.id}>
              <div>
                <b>{c.full_name}</b>
                <p className="muted small">{[c.job_title, c.phone, c.email].filter(Boolean).join(' · ') || '—'}</p>
                {c.note && <p className="small">{c.note}</p>}
              </div>
              <button className="sm" onClick={() => removeContact(c.id)}>Xóa</button>
            </div>
          ))}
          <form className="form-grid" onSubmit={addContact} style={{ marginTop: 14 }}>
            <label>Họ tên *<input value={cf.full_name} maxLength={160} onChange={setC('full_name')} /></label>
            <label>Chức danh<input value={cf.job_title} maxLength={160} onChange={setC('job_title')} /></label>
            <label>Email<input type="email" value={cf.email} maxLength={200} onChange={setC('email')} /></label>
            <label>Điện thoại<input value={cf.phone} maxLength={40} onChange={setC('phone')} /></label>
            <label className="full">Ghi chú<textarea value={cf.note} maxLength={2000} onChange={setC('note')} /></label>
            <div className="full"><button className="primary sm" type="submit">Thêm cá nhân</button></div>
          </form>
        </section>

        <section className="card" style={{ gridColumn: '1 / -1' }}>
          <h2>Nhật ký tương tác</h2>
          <form className="form-grid" onSubmit={addActivity}>
            <label>Loại
              <select value={af.kind} onChange={setA('kind')}>
                {ACTIVITY_KINDS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label>Với cá nhân
              <select value={af.contact_id} onChange={setA('contact_id')}>
                <option value="">Cả công ty</option>
                {contacts.map(c => <option key={c.id} value={c.id}>{c.full_name}</option>)}
              </select>
            </label>
            <label>Thời điểm
              <input type="datetime-local" value={af.occurred_at} onChange={setA('occurred_at')} />
            </label>
            <label className="full">Nội dung *
              <textarea value={af.body} maxLength={4000} onChange={setA('body')} placeholder="Đã trao đổi gì, kết quả, việc cần làm tiếp…" />
            </label>
            <div className="full"><button className="primary sm" type="submit">Ghi nhật ký</button></div>
          </form>
          <div style={{ marginTop: 18 }}>
            {loaded && acts.length === 0 && <p className="muted">Chưa có nhật ký nào.</p>}
            {acts.map(a => (
              <div className="track-item" key={a.id}>
                <div>
                  <span className="act-kind">{KIND_LABEL[a.kind] || a.kind}</span>
                  {' '}<span className="muted small">{dateVi(a.occurred_at)}{a.company_contacts?.full_name ? ` · ${a.company_contacts.full_name}` : ' · Cả công ty'}</span>
                  <p style={{ margin: '6px 0 0', whiteSpace: 'pre-wrap' }}>{a.body}</p>
                </div>
                <button className="sm" onClick={() => removeActivity(a.id)}>Xóa</button>
              </div>
            ))}
          </div>
        </section>

        <section className="card" style={{ gridColumn: '1 / -1' }}>
          <h2>Lịch sử thay đổi thông tin</h2>
          {loaded && changes.length === 0 && (
            <p className="muted">
              {following
                ? 'Chưa ghi nhận thay đổi nào. Lịch sử ghi lại khi dữ liệu nhập vào khác với dữ liệu cũ.'
                : 'Bật theo dõi để xem lịch sử thay đổi của doanh nghiệp này.'}
            </p>
          )}
          {changes.map(c => (
            <div className="track-item" key={c.id}>
              <div>
                <b>{changeTitle(c)}</b>
                {c.change_type === 'update' && (
                  <p className="diff"><s>{shown(c.old_value)}</s> → <b>{shown(c.new_value)}</b></p>
                )}
                {c.change_type === 'created' && <p className="diff">{shown(c.new_value)}</p>}
              </div>
              <span className="muted small">{dateVi(c.changed_at)}</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
