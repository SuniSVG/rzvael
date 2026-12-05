import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import UploadClient from '@/components/UploadClient';

export default async function UploadPage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: profile } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (profile?.role !== 'admin') redirect('/doanh-nghiep');
  return <UploadClient userId={user.id} />;
}
