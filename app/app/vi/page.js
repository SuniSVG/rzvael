import WalletClient from '@/components/WalletClient';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Số dư', robots: { index: false, follow: false } };

export default async function WalletPage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: profile } = await sb.from('profiles').select('role').eq('id', user.id).maybeSingle();
  return <WalletClient userId={user.id} isAdmin={profile?.role === 'admin'} />;
}
