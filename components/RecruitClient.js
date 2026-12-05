'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/browser';
import { PROVINCES } from '@/lib/provinces';
import { dateVi } from '@/lib/format';

export default function RecruitClient({ defaults }) {
  const [sb] = useState(() => createClient());
  const [form, setForm] = useState({ title: '', company: defaults.company, province: defaults.province, description: '' });
  const [jobs, setJobs] = useState([]);
  const [msg, setMsg] = useState({ text: '', err: false });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return;
    const { data, error } = await sb.from('job_posts').select('*')
      .eq('author_id', user.id).order('created_at', { ascending: false });
    if (error) return setMsg({ text: error.message, err: true });
    setJobs(data || []);
  }, [sb]);

  useEffect(() => { load(); }, [load]);

  const set = k => e => setForm(prev => ({ ...prev, [k]: e.target.value }));

  async function publish(e) {
    e.preventDefault();
    if (form.title.trim().length < 3) return setMsg({ text: 'Tiêu đề cần ít nhất 3 ký tự.', err: true });
    setBusy(true);
    const { data: { user } } = await sb.auth.getUser();
    const { error } = await sb.from('job_posts').insert({
      author_id: user.id,
      title: form.title.trim(),
      company: form.company.trim(),
      province: form.province,
      description: form.description.trim(),
    });
    setBusy(false);
    if (error) return setMsg({ text: error.message, err: true });
    setForm(prev => ({ ...prev, title: '', description: '' }));
    setMsg({ text: 'Đã đăng tin tuyển dụng.', err: false });
    load();
  }

  async function toggle(job) {
    const next = job.status === 'open' ? 'closed' : 'open';
    const { error } = await sb.from('job_posts').update({ status: next }).eq('id', job.id);
    if (error) return setMsg({ text: error.message, err: true });
    load();
  }

  async function remove(job) {
    if (!window.confirm('Xóa tin tuyển dụng này?')) return;
    const { error } = await sb.from('job_posts').delete().eq('id', job.id);
    if (error) return setMsg({ text: error.message, err: true });
    load();
  }

  return (
    <div className="stack wide">
      <form className="card stack" onSubmit={publish}>
        <h2>Đăng tin tuyển dụng</h2>
        <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>
          Tin đăng hiển thị công khai tại trang <Link href="/tuyen-dung">Tuyển dụng</Link>. Không ghi số điện thoại hay email cá nhân trong mô tả; người quan tâm liên hệ qua mục Kết nối.
        </p>
        <div className="form-grid">
          <label className="full">Vị trí tuyển dụng<input value={form.title} maxLength={160} onChange={set('title')} placeholder="Ví dụ: Nhân viên kinh doanh vật liệu xây dựng" /></label>
          <label>Công ty<input value={form.company} maxLength={200} onChange={set('company')} /></label>
          <label>Khu vực làm việc
            <select value={form.province} onChange={set('province')}>
              <option value="">Chưa chọn</option>
              {PROVINCES.map(p => <option key={p.name} value={p.short}>{p.short}</option>)}
            </select>
          </label>
          <label className="full">Mô tả công việc
            <textarea value={form.description} maxLength={4000} onChange={set('description')}
              placeholder={'Trách nhiệm chính\nYêu cầu\nQuyền lợi'} />
          </label>
        </div>
        <div className="row"><button className="primary" disabled={busy}>Đăng tin</button></div>
      </form>

      <section className="card">
        <h2>Tin của bạn</h2>
        {jobs.length === 0 && <p className="muted">Bạn chưa đăng tin nào.</p>}
        {jobs.map(j => (
          <div className="conn-item" key={j.id}>
            <div>
              <b>{j.title}</b>
              <p>{[j.company, j.province].filter(Boolean).join(' · ')} · {dateVi(j.created_at)}</p>
              <span className="tag">{j.status === 'open' ? 'Đang mở' : 'Đã đóng'}</span>
            </div>
            <div className="conn-actions">
              <button className="sm" onClick={() => toggle(j)}>{j.status === 'open' ? 'Đóng tin' : 'Mở lại'}</button>
              <button className="sm" onClick={() => remove(j)}>Xóa</button>
            </div>
          </div>
        ))}
        {msg.text && <div className={'msg ' + (msg.err ? 'err' : 'ok')} role="status" style={{ marginTop: 12 }}>{msg.text}</div>}
      </section>
    </div>
  );
}
