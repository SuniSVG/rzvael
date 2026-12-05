import { createClient } from '@/lib/supabase/server';
import RecruitClient from '@/components/RecruitClient';

export const metadata = { title: 'Tuyển dụng', robots: { index: false, follow: false } };

export default async function RecruitPage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: p } = await sb.from('profiles').select('company, province').eq('id', user.id).maybeSingle();
  return (
    <section>
      <h1>Tuyển dụng</h1>
      <RecruitClient defaults={{ company: p?.company || '', province: p?.province || '' }} />
    </section>
  );
}
