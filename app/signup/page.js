'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/browser';
import { authError } from '@/lib/messages';
import AuthShell from '@/components/AuthShell';
import GoogleButton from '@/components/GoogleButton';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', company: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const set = k => e => setForm({ ...form, [k]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const sb = createClient();
    const { data, error } = await sb.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: { full_name: form.fullName.trim(), company: form.company.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setErr(authError(error.message));
      setBusy(false);
      return;
    }
    if (data.session) {
      router.replace('/app');
      router.refresh();
    } else {
      setInfo('Đã tạo tài khoản. Hãy mở email, bấm liên kết xác nhận rồi đăng nhập.');
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Tạo tài khoản" subtitle="Đăng ký để kết nối với các doanh nghiệp trên RZVAEL."
      footer={<Link href="/login">Đã có tài khoản? Đăng nhập</Link>}>
      <div className="stack">
        <GoogleButton next="/app" label="Đăng ký với Google" onError={setErr} />
        <div className="divider"><span>hoặc dùng email</span></div>
      </div>
      <form className="stack" onSubmit={onSubmit}>
        <label>Họ và tên
          <input required value={form.fullName} onChange={set('fullName')} />
        </label>
        <label>Công ty
          <input value={form.company} onChange={set('company')} />
        </label>
        <label>Email
          <input type="email" required autoComplete="username" value={form.email} onChange={set('email')} />
        </label>
        <label>Mật khẩu (ít nhất 6 ký tự)
          <input type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={set('password')} />
        </label>
        {err && <div className="msg err">{err}</div>}
        {info && <div className="msg ok">{info}</div>}
        <button className="primary" disabled={busy}>{busy ? 'Đang tạo…' : 'Tạo tài khoản'}</button>
      </form>
    </AuthShell>
  );
}
