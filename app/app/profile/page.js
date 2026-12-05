import { createClient } from '@/lib/supabase/server';
import ProfileForm from '@/components/ProfileForm';

export default async function ProfilePage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data: p } = await sb.from('profiles')
    .select('full_name, company, job_title, headline, province, open_to_connect')
    .eq('id', user.id).maybeSingle();
  return (
    <section>
      <h1>Hồ sơ</h1>
      <ProfileForm
        email={user.email}
        initial={{
          fullName: p?.full_name || '',
          company: p?.company || '',
          jobTitle: p?.job_title || '',
          headline: p?.headline || '',
          province: p?.province || '',
          openToConnect: !!p?.open_to_connect,
        }}
      />
    </section>
  );
}
