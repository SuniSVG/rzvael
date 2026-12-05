'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/browser';

export default function ContactForm() {
  const [f, setF] = useState({ name: '', email: '', company: '', phone: '', message: '', hp: '' });
  const [state, setState] = useState({ busy: false, err: '', done: false });
  const set = k => e => setF({ ...f, [k]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    if (f.hp) return setState({ busy: false, err: '', done: true }); // ô ẩn dành cho bot: giả vờ thành công
    setState({ busy: true, err: '', done: false });
    const { error } = await createClient().from('contact_messages').insert({
      name: f.name.trim(), email: f.email.trim(), company: f.company.trim() || null,
      phone: f.phone.trim() || null, message: f.message.trim(),
    });
    setState(error
      ? { busy: false, err: 'Chưa gửi được tin nhắn. Vui lòng thử lại sau.', done: false }
      : { busy: false, err: '', done: true });
  }

  if (state.done) return <div className="msg ok" role="status">Cảm ơn bạn! RZVAEL đã nhận tin nhắn và sẽ phản hồi sớm.</div>;

  return (
    <form className="stack" onSubmit={onSubmit}>
      <div className="two">
        <label>Họ và tên<input required maxLength={120} autoComplete="name" value={f.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required maxLength={200} autoComplete="email" value={f.email} onChange={set('email')} /></label>
      </div>
      <div className="two">
        <label>Công ty<input maxLength={200} autoComplete="organization" value={f.company} onChange={set('company')} /></label>
        <label>Điện thoại<input type="tel" maxLength={40} autoComplete="tel" value={f.phone} onChange={set('phone')} /></label>
      </div>
      <label>Nội dung
        <textarea required minLength={10} maxLength={4000} rows={5} value={f.message} onChange={set('message')} />
      </label>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.hp} onChange={set('hp')} />
      {state.err && <div className="msg err" role="alert">{state.err}</div>}
      <button className="primary" disabled={state.busy}>{state.busy ? 'Đang gửi…' : 'Gửi tin nhắn'}</button>
    </form>
  );
}
