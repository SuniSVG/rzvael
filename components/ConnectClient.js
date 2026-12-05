'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/browser';
import Icon from '@/components/Icon';

const STATUS_TEXT = { pending: 'Đang chờ', accepted: 'Đã kết nối', declined: 'Đã từ chối' };

export default function ConnectClient() {
  const [sb] = useState(() => createClient());
  const [q, setQ] = useState('');
  const [people, setPeople] = useState([]);
  const [conns, setConns] = useState([]);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState({ text: '', err: false });
  const [busy, setBusy] = useState(false);
  const [follows, setFollows] = useState(() => new Set());

  const loadConns = useCallback(async () => {
    const { data, error } = await sb.rpc('my_connections');
    if (error) return setMsg({ text: error.message, err: true });
    setConns(data || []);
  }, [sb]);

  const loadPeople = useCallback(async text => {
    const { data, error } = await sb.rpc('list_talent', { q: text, lim: 30, off: 0 });
    if (error) return setMsg({ text: error.message, err: true });
    setPeople(data || []);
  }, [sb]);

  const loadFollows = useCallback(async () => {
    const { data, error } = await sb.from('person_follows').select('followee_id');
    if (!error) setFollows(new Set((data || []).map(r => r.followee_id)));
  }, [sb]);

  useEffect(() => { loadConns(); loadFollows(); }, [loadConns, loadFollows]);
  useEffect(() => {
    const t = setTimeout(() => loadPeople(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q, loadPeople]);

  // Tra cứu nhanh: người đã có quan hệ với mình (để không gửi trùng).
  const related = new Map(conns.map(c => [c.other_id, c]));
  const incoming = conns.filter(c => c.direction === 'incoming' && c.status === 'pending');
  const accepted = conns.filter(c => c.status === 'accepted');
  const outgoing = conns.filter(c => c.direction === 'outgoing' && c.status === 'pending');

  async function invite(person) {
    setBusy(true);
    const { data: { user } } = await sb.auth.getUser();
    const { error } = await sb.from('connections').insert({
      requester_id: user.id, addressee_id: person.id, message: note.trim(),
    });
    setBusy(false);
    if (error) {
      return setMsg({ text: error.code === '23505' ? 'Bạn đã gửi lời mời cho người này.' : error.message, err: true });
    }
    setMsg({ text: `Đã gửi lời mời tới ${person.full_name || 'người này'}.`, err: false });
    loadConns();
  }

  // Theo dõi cá nhân: không cần chấp nhận kết nối; chỉ áp dụng cho người đã bật "Sẵn sàng kết nối".
  async function toggleFollow(person) {
    const on = follows.has(person.id);
    const { data: { user } } = await sb.auth.getUser();
    const { error } = on
      ? await sb.from('person_follows').delete().eq('followee_id', person.id)
      : await sb.from('person_follows').insert({ follower_id: user.id, followee_id: person.id });
    if (error) return setMsg({ text: error.message, err: true });
    setFollows(prev => {
      const next = new Set(prev);
      if (on) next.delete(person.id); else next.add(person.id);
      return next;
    });
    setMsg({
      text: on ? 'Đã bỏ theo dõi.' : `Đang theo dõi ${person.full_name || 'thành viên này'}. Xem trong mục Theo dõi.`,
      err: false,
    });
  }

  async function respond(conn, status) {
    const { error } = await sb.from('connections').update({ status }).eq('id', conn.id);
    if (error) return setMsg({ text: error.message, err: true });
    loadConns();
  }

  async function withdraw(conn) {
    const { error } = await sb.from('connections').delete().eq('id', conn.id);
    if (error) return setMsg({ text: error.message, err: true });
    loadConns();
  }

  return (
    <div className="stack wide">
      <section className="card">
        <h2>Lời mời đang chờ bạn</h2>
        {incoming.length === 0 && <p className="muted">Chưa có lời mời nào.</p>}
        {incoming.map(c => (
          <div className="conn-item" key={c.id}>
            <div>
              <b>{c.other_name || 'Thành viên'}</b>
              <p>{[c.other_title, c.other_company].filter(Boolean).join(' · ')}</p>
              {c.message && <div className="quote">{c.message}</div>}
            </div>
            <div className="conn-actions">
              <button className="sm primary" onClick={() => respond(c, 'accepted')}>Chấp nhận</button>
              <button className="sm" onClick={() => respond(c, 'declined')}>Từ chối</button>
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="row between" style={{ marginBottom: 10 }}>
          <h2>Tìm quản lý và nhân sự</h2>
          <span className="muted" style={{ fontSize: 13 }}>Chỉ hiện người đã bật “Sẵn sàng kết nối”</span>
        </div>
        <div className="form-grid">
          <label className="full">Tìm theo tên, công ty, chức danh hoặc khu vực
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Ví dụ: nhân sự, Hải Phòng, sản xuất" />
          </label>
          <label className="full">Lời nhắn kèm theo lời mời (tùy chọn, tối đa 500 ký tự)
            <input value={note} maxLength={500} onChange={e => setNote(e.target.value)}
              placeholder="Ví dụ: Tôi đang tìm đối tác cung ứng vật liệu tại Hải Phòng." />
          </label>
        </div>
        <div className="talent" style={{ marginTop: 14 }}>
          {people.length === 0 && <p className="muted">Không tìm thấy người phù hợp. Thử từ khóa khác.</p>}
          {people.map(p => {
            const rel = related.get(p.id);
            return (
              <article className="card talent-card" key={p.id}>
                <h3>{p.full_name || 'Thành viên'}</h3>
                <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>{p.job_title}</p>
                <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                  <Icon name="building" size={14} /> {p.company || '—'}{p.province ? ` · ${p.province}` : ''}
                </p>
                {p.headline && <p style={{ margin: '4px 0 0', fontSize: 13.5 }}>{p.headline}</p>}
                <div className="row">
                  {!rel && <button className="sm primary" disabled={busy} onClick={() => invite(p)}>Gửi lời mời</button>}
                  {rel && <span className="tag">{STATUS_TEXT[rel.status] || rel.status}</span>}
                  <button className="sm follow-btn" aria-pressed={follows.has(p.id)} onClick={() => toggleFollow(p)}>
                    {follows.has(p.id) ? '✓ Đang theo dõi' : '+ Theo dõi'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2>Kết nối của bạn</h2>
        {accepted.length === 0 && <p className="muted">Chưa có kết nối nào được chấp nhận.</p>}
        {accepted.map(c => (
          <div className="conn-item" key={c.id}>
            <div>
              <b>{c.other_name || 'Thành viên'}</b>
              <p>{[c.other_title, c.other_company].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="conn-actions"><button className="sm" onClick={() => withdraw(c)}>Hủy kết nối</button></div>
          </div>
        ))}
        {outgoing.length > 0 && <h3 style={{ marginTop: 16, fontSize: 14 }}>Lời mời bạn đã gửi</h3>}
        {outgoing.map(c => (
          <div className="conn-item" key={c.id}>
            <div>
              <b>{c.other_name || 'Thành viên'}</b>
              <p>Đang chờ phản hồi</p>
            </div>
            <div className="conn-actions"><button className="sm" onClick={() => withdraw(c)}>Thu hồi</button></div>
          </div>
        ))}
      </section>

      {msg.text && <div className={'msg ' + (msg.err ? 'err' : 'ok')} role="status">{msg.text}</div>}
    </div>
  );
}
