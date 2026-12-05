import Link from 'next/link';
import { publicClient } from '@/lib/supabase/public';
import { dateVi } from '@/lib/format';

export const revalidate = 300;

export const metadata = {
  title: 'Tuyển dụng',
  description: 'Tin tuyển dụng từ quản lý và nhân sự doanh nghiệp trên rzvael. Tìm vị trí theo khu vực và kết nối trực tiếp.',
};

async function getJobs() {
  const sb = publicClient();
  if (!sb) return [];
  try {
    const { data, error } = await sb.from('job_posts')
      .select('id, title, company, province, description, created_at')
      .eq('status', 'open').order('created_at', { ascending: false }).limit(60);
    return error ? [] : data || [];
  } catch {
    return [];
  }
}

export default async function JobsPage() {
  const jobs = await getJobs();
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <p className="eyebrow">Tuyển dụng</p>
          <h1>Tin tuyển dụng từ quản lý và nhân sự</h1>
          <p className="lead">Xem vị trí đang mở theo doanh nghiệp và khu vực. Đăng nhập để kết nối trực tiếp với người đăng tin.</p>
        </div>
      </div>
      <section className="section-tight">
        <div className="container">
          {jobs.length === 0 ? (
            <div className="empty card">
              <h2>Chưa có tin tuyển dụng nào</h2>
              <p className="muted">Quản lý hoặc nhân sự có thể đăng tin sau khi tạo tài khoản.</p>
              <Link className="btn primary" href="/signup">Tạo tài khoản</Link>
            </div>
          ) : (
            <div className="job-list">
              {jobs.map(j => (
                <article key={j.id} className="card job-card">
                  <span className="tag">{[j.province, dateVi(j.created_at).slice(0, 10)].filter(Boolean).join(' · ')}</span>
                  <h3>{j.title}</h3>
                  <p className="muted" style={{ margin: 0, fontSize: 14 }}>{j.company}</p>
                  {j.description && <p className="job-desc">{j.description}</p>}
                </article>
              ))}
            </div>
          )}
          <div className="row" style={{ marginTop: 20 }}>
            <Link className="btn" href="/login?next=/app/ket-noi">Đăng nhập để kết nối</Link>
            <Link className="btn" href="/login?next=/app/tuyen-dung">Đăng tin tuyển dụng</Link>
          </div>
        </div>
      </section>
    </>
  );
}
