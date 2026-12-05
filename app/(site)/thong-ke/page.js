import { fmt } from "@/lib/format";
import StatsView from '@/components/stats/StatsView';
import { publicClient } from '@/lib/supabase/public';
import { computeStats } from '@/lib/stats';

// Số liệu làm mới tối đa mỗi 10 phút; đọc bằng quyền công khai (không cần đăng nhập).
export const revalidate = 600;

export const metadata = {
  title: 'Thống kê',
  description: 'Thống kê doanh nghiệp theo tỉnh thành: bảng chi tiết 34 tỉnh / thành, sơ đồ phân bố, biểu đồ tròn theo vùng, từ khóa và chỉ số đo lường.',
};

const CAP = 20000;

async function fetchRows() {
  const sb = publicClient();
  if (!sb) return null;
  const out = [];
  for (let from = 0; from < CAP; from += 1000) {
    const { data, error } = await sb.from('leads')
      .select('address, category, emails, phone, website')
      .order('id').range(from, from + 999);
    if (error) return null;
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

export default async function StatsPage() {
  const rows = await fetchRows();
  const stats = rows ? computeStats(rows) : null;
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <p className="eyebrow">Thống kê</p>
          <h1>Doanh nghiệp theo tỉnh thành</h1>
          <p className="lead">Bảng chi tiết, sơ đồ phân bố, biểu đồ tròn theo vùng, từ khóa ngành nghề và các chỉ số đo lường.</p>
        </div>
      </div>
      <section className="section-tight">
        <div className="container">
          {stats ? <StatsView s={stats} /> : (
            <div className="card empty">
              <h2>Chưa thể tải số liệu</h2>
              <p className="muted">Hệ thống chưa kết nối được cơ sở dữ liệu. Thử lại sau ít phút.</p>
            </div>
          )}
          {rows && rows.length >= CAP && <p className="muted st-foot">Thống kê dựa trên {fmt(CAP)} doanh nghiệp đầu tiên.</p>}
        </div>
      </section>
    </>
  );
}
