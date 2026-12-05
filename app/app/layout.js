import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AppNav from '@/components/AppNav';
import SiteFooter from '@/components/SiteFooter';

export const metadata = { title: 'Ứng dụng', robots: { index: false, follow: false } };

// Khung chung cho mọi trang /app. Middleware đã chặn người chưa đăng nhập; đây là lớp kiểm tra thứ hai.
export default async function AppLayout({ children }) {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await sb.from('profiles').select('full_name, role').eq('id', user.id).maybeSingle();

  return (
    <div className="shell">
      <AppNav isAdmin={profile?.role === 'admin'} name={profile?.full_name || user.email} />
      <main id="main" className="content">{children}</main>
      <SiteFooter compact />
    </div>
  );
}
