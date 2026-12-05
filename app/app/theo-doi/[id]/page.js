import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import TrackCompany from '@/components/TrackCompany';

export const metadata = { title: 'Theo dõi doanh nghiệp', robots: { index: false, follow: false } };

const LEAD_COLS = 'id, short_key, company, emails, phone, website, address, category, rating, link, updated_at';

export default async function TrackCompanyPage({ params }) {
  const { id } = await params;
  const sb = await createClient();
  const { data: lead } = await sb.from('leads').select(LEAD_COLS).eq('id', id).maybeSingle();
  if (!lead) notFound();
  return (
    <section>
      <TrackCompany lead={lead} />
    </section>
  );
}
