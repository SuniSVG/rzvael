'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/browser';
import AuthShell from '@/components/AuthShell';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    const sb = createClient();
    await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    // Luôn báo đã gửi để không lộ email nào đã có tài khoản.
    setSent(true);
    setBusy(false);
  }

  return (
    <AuthShell title="Quên mật khẩu" subtitle="Nhập email, chúng tôi sẽ gửi liên kết đặt lại mật khẩu."
      footer={<Link href="/login">← Quay lại đăng nhập</Link>}>
      {sent ? (
        <div className="msg ok">Nếu email này có tài khoản, liên kết đặt lại mật khẩu đã được gửi.</div>
      ) : (
        <form className="stack" onSubmit={onSubmit}>
          <label>Email
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <button className="primary" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi liên kết'}</button>
        </form>
      )}
    </AuthShell>
  );
}
