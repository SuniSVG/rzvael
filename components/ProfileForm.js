'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/browser';
import { authError } from '@/lib/messages';
import { PROVINCES } from '@/lib/provinces';

export default function ProfileForm({ email, initial }) {
  const [f, setF] = useState(initial);
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState({ text: '', err: false });
  const [busy, setBusy] = useState(false);

  const set = k => e => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setF(prev => ({ ...prev, [k]: v }));
  };

  async function saveInfo(e) {
    e.preventDefault();
    setBusy(true);
    const sb = createClient();
    const { data: { user } } = await sb.auth.getUser();
    const { error } = await sb.from('profiles').update({
      full_name: f.fullName.trim(),
      company: f.company.trim(),
      job_title: f.jobTitle.trim(),
      headline: f.headline.trim(),
      province: f.province,
      open_to_connect: f.openToConnect,
    }).eq('id', user.id);
    setMsg(error ? { text: error.message, err: true } : { text: 'Đã lưu thông tin.', err: false });
    setBusy(false);
  }

  async function savePassword(e) {
    e.preventDefault();
    if (pw.length < 6) return setMsg({ text: 'Mật khẩu cần ít nhất 6 ký tự.', err: true });
    setBusy(true);
    const sb = createClient();
    const { error } = await sb.auth.updateUser({ password: pw });
    setMsg(error ? { text: authError(error.message), err: true } : { text: 'Đã đổi mật khẩu.', err: false });
    if (!error) setPw('');
    setBusy(false);
  }

  return (
    <div className="stack wide">
      <form className="card stack" onSubmit={saveInfo}>
        <h2>Thông tin cá nhân</h2>
        <label>Email<input value={email} disabled /></label>
        <div className="form-grid">
          <label>Họ và tên<input value={f.fullName} onChange={set('fullName')} /></label>
          <label>Công ty<input value={f.company} onChange={set('company')} /></label>
          <label>Chức danh<input value={f.jobTitle} onChange={set('jobTitle')} placeholder="Ví dụ: Quản lý nhân sự" /></label>
          <label>Khu vực hoạt động
            <select value={f.province} onChange={set('province')}>
              <option value="">Chưa chọn</option>
              {PROVINCES.map(p => <option key={p.name} value={p.short}>{p.short}</option>)}
            </select>
          </label>
          <label className="full">Giới thiệu ngắn
            <input value={f.headline} maxLength={160} onChange={set('headline')}
              placeholder="Ví dụ: Trưởng bộ phận nhân sự tại Hải Phòng" />
          </label>
        </div>
        <label className="chk">
          <input type="checkbox" checked={f.openToConnect} onChange={set('openToConnect')} />
          Sẵn sàng kết nối: cho phép người khác tìm thấy hồ sơ này trong mục Kết nối (chỉ hiện tên, công ty, chức danh và khu vực, không hiện email)
        </label>
        <div className="row"><button className="primary" disabled={busy}>Lưu thông tin</button></div>
      </form>
      <form className="card stack" onSubmit={savePassword}>
        <h2>Đổi mật khẩu</h2>
        <label>Mật khẩu mới<input type="password" minLength={6} autoComplete="new-password" value={pw} onChange={e => setPw(e.target.value)} /></label>
        <div className="row"><button disabled={busy}>Đổi mật khẩu</button></div>
      </form>
      {msg.text && <div className={'msg ' + (msg.err ? 'err' : 'ok')}>{msg.text}</div>}
    </div>
  );
}
