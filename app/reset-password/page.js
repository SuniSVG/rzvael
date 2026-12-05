'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';
import { authError } from '@/lib/messages';
import AuthShell from '@/components/AuthShell';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [ready, setReady] = useState(null); // null: đang kiểm tra, true/false
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sb = createClient();
    sb.auth.getSession().then(({ data }) => setReady(!!data.session));
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    if (pw !== pw2) return setErr('Hai mật khẩu chưa khớp.');
    setBusy(true);
    setErr('');
    const sb = createClient();
    const { error } = await sb.auth.updateUser({ password: pw });
    if (error) {
      setErr(authError(error.message));
      setBusy(false);
      return;
    }
    router.replace('/app');
    router.refresh();
  }

  return (
    <AuthShell title="Đặt mật khẩu mới">
      {ready === null && <p className="muted">Đang kiểm tra liên kết…</p>}
      {ready === false && (
        <div className="msg err">Liên kết đã hết hạn. <a href="/forgot-password">Yêu cầu liên kết mới</a>.</div>
      )}
      {ready === true && (
        <form className="stack" onSubmit={onSubmit}>
          <label>Mật khẩu mới (ít nhất 6 ký tự)
            <input type="password" required minLength={6} autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} />
          </label>
          <label>Nhập lại mật khẩu
            <input type="password" required minLength={6} autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} />
          </label>
          {err && <div className="msg err">{err}</div>}
          <button className="primary" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu mật khẩu'}</button>
        </form>
      )}
    </AuthShell>
  );
}
