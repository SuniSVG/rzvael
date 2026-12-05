import { redirect } from 'next/navigation';
import AdminBillingClient from '@/components/AdminBillingClient';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Thanh toán', robots: { index: false, follow: false } };

// Chỉ quản trị viên. Quyền thật được kiểm tra trong Postgres (hàm admin_*), đây chỉ là lớp giao diện.
export default async function AdminBillingPage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: profile } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (profile?.role !== 'admin') redirect('/doanh-nghiep');
  return <AdminBillingClient />;
}
