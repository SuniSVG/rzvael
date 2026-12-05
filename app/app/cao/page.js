import CrawlClient from '@/components/CrawlClient';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Cào thông tin', robots: { index: false, follow: false } };

export default async function CrawlPage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: profile } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle();
  return <CrawlClient userId={user.id} isAdmin={profile?.role === 'admin'} />;
}
