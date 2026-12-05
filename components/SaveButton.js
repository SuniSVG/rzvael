'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';

// Nút lưu doanh nghiệp vào danh sách theo dõi. Khách được chuyển sang đăng nhập.
export default function SaveButton({ leadId, compact = false }) {
  const path = usePathname();
  const [sb] = useState(() => createClient());
  const [st, setSt] = useState({ ready: false, uid: null, saved: false, busy: false, err: '' });

  useEffect(() => {
    let alive = true;
    sb.auth.getSession().then(async ({ data }) => {
      const uid = data.session?.user?.id || null;
      if (!uid) return alive && setSt({ ready: true, uid: null, saved: false, busy: false, err: '' });
      const r = await sb.from('saved_leads').select('lead_id').eq('lead_id', leadId).maybeSingle();
      if (alive) setSt({ ready: true, uid, saved: !!r.data, busy: false, err: '' });
    }).catch(() => { if (alive) setSt(s => ({ ...s, ready: true })); });
    return () => { alive = false; };
  }, [sb, leadId]);

  async function toggle() {
    if (!st.uid || st.busy) return;
    setSt(s => ({ ...s, busy: true, err: '' }));
    const res = st.saved
      ? await sb.from('saved_leads').delete().eq('lead_id', leadId)
      : await sb.from('saved_leads').insert({ user_id: st.uid, lead_id: leadId });
    setSt(s => ({ ...s, busy: false, saved: res.error ? s.saved : !s.saved, err: res.error ? 'Chưa lưu được, thử lại.' : '' }));
  }

  if (!st.ready) return <button className="sm save-btn" disabled>Lưu</button>;
  if (!st.uid) {
    return <Link className={compact ? 'btn sm' : 'btn'} href={`/login?next=${encodeURIComponent(path)}`}>Đăng nhập để lưu</Link>;
  }
  return (
    <span className="save-wrap">
      <button className={`${compact ? 'sm' : ''} save-btn`} aria-pressed={st.saved} onClick={toggle} disabled={st.busy}>
        {st.saved ? '★ Đã lưu' : '☆ Lưu'}
      </button>
      {st.err && <span role="status" className="muted small">{st.err}</span>}
    </span>
  );
}
