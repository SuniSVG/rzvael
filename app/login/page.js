'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';
import { authError } from '@/lib/messages';
import { reasonMessage } from '@/lib/auth/errors';
import { safeNext } from '@/lib/auth/next';
import AuthShell from '@/components/AuthShell';
import GoogleButton from '@/components/GoogleButton';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState(reasonMessage(params.get('error')));
  const next = safeNext(params.get('next'), '/app');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const sb = createClient();
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setErr(authError(error.message));
      setBusy(false);
      return;
    }
    // Quay lại trang người dùng đang xem (chỉ nhận đường dẫn nội bộ để tránh chuyển hướng ra ngoài).
    router.replace(next);
    router.refresh();
  }

  return (
    <AuthShell
      title="Đăng nhập"
      subtitle="Chào mừng trở lại RZVAEL."
      footer={
        <>
          <Link href="/forgot-password">Quên mật khẩu?</Link>
          <span> · </span>
          <Link href="/signup">Chưa có tài khoản? Đăng ký</Link>
        </>
      }
    >
      <div className="stack">
        <GoogleButton next={next} label="Tiếp tục với Google" onError={setErr} />
        <div className="divider"><span>hoặc dùng email</span></div>
      </div>
      <form className="stack" onSubmit={onSubmit}>
        <label>Email
          <input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label>Mật khẩu
          <input type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
        </label>
        {err && <div className="msg err">{err}</div>}
        <button className="primary" disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
