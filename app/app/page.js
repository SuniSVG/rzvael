import { createClient } from '@/lib/supabase/server';
import DashboardView from '@/components/dashboard/DashboardView';
import { buildDashboard } from '@/lib/analytics';

export const metadata = { title: 'Tổng quan', robots: { index: false, follow: false } };

const LEAD_COLS = 'id, category, emails, phone, website, address, first_seen, created_at';
const MAX_ROWS = 20000;

// Đọc toàn bộ doanh nghiệp theo từng trang (thành viên đăng nhập được đọc mọi bản ghi).
async function fetchLeads(sb) {
  const out = [];
  for (let from = 0; from < MAX_ROWS; from += 1000) {
    const { data, error } = await sb.from('leads').select(LEAD_COLS).order('id').range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

export default async function Dashboard() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: profile } = await sb.from('profiles').select('full_name, role').eq('id', user.id).maybeSingle();

  const [leads, imports] = await Promise.all([
    fetchLeads(sb),
    sb.from('imports').select('id, filename, source, total_rows, new_rows, updated_rows, created_at')
      .order('created_at', { ascending: false }).limit(8),
  ]);

  const data = buildDashboard(leads, imports.data || []);
  const name = profile?.full_name || user.email?.split('@')[0] || 'bạn';

  return <DashboardView name={name} isAdmin={profile?.role === 'admin'} data={data} />;
}
