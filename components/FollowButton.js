'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';

// Nút theo dõi doanh nghiệp: bật để xem mọi biến động dữ liệu và ghi chú riêng. Khách được chuyển sang đăng nhập.
export default function FollowButton({ leadId, compact = false }) {
  const path = usePathname();
  const [sb] = useState(() => createClient());
  const [st, setSt] = useState({ ready: false, uid: null, following: false, busy: false, err: '' });

  useEffect(() => {
    let alive = true;
    sb.auth.getSession().then(async ({ data }) => {
      const uid = data.session?.user?.id || null;
      if (!uid) return alive && setSt({ ready: true, uid: null, following: false, busy: false, err: '' });
      const r = await sb.from('company_follows').select('lead_id').eq('lead_id', leadId).maybeSingle();
      if (alive) setSt({ ready: true, uid, following: !!r.data, busy: false, err: '' });
    }).catch(() => { if (alive) setSt(s => ({ ...s, ready: true })); });
    return () => { alive = false; };
  }, [sb, leadId]);

  async function toggle() {
    if (!st.uid || st.busy) return;
    setSt(s => ({ ...s, busy: true, err: '' }));
    const res = st.following
      ? await sb.from('company_follows').delete().eq('lead_id', leadId)
      : await sb.from('company_follows').insert({ user_id: st.uid, lead_id: leadId });
    setSt(s => ({
      ...s,
      busy: false,
      following: res.error ? s.following : !s.following,
      err: res.error ? 'Chưa cập nhật được, thử lại.' : '',
    }));
  }

  const cls = compact ? 'sm follow-btn' : 'follow-btn';
  if (!st.ready) return <button className={cls} disabled>+ Theo dõi</button>;
  if (!st.uid) {
    return <Link className={compact ? 'btn sm' : 'btn'} href={`/login?next=${encodeURIComponent(path)}`}>Đăng nhập để theo dõi</Link>;
  }
  return (
    <span className="save-wrap">
      <button className={cls} aria-pressed={st.following} onClick={toggle} disabled={st.busy}>
        {st.following ? '✓ Đang theo dõi' : '+ Theo dõi'}
      </button>
      {st.following && <Link className="small" href={`/app/theo-doi/${encodeURIComponent(leadId)}`}>Quản lý</Link>}
      {st.err && <span role="status" className="muted small">{st.err}</span>}
    </span>
  );
}
