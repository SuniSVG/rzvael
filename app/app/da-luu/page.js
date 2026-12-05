import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import SaveButton from '@/components/SaveButton';
import { companyPath } from '@/lib/slug';
import { matchProvince } from '@/lib/provinces';

export const metadata = { title: 'Doanh nghiệp đã lưu', robots: { index: false, follow: false } };

export default async function SavedPage() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const { data, error } = await sb.from('saved_leads')
    .select('created_at, leads ( id, short_key, company, category, address, phone, emails, website, updated_at )')
    .eq('user_id', user.id).order('created_at', { ascending: false }).limit(200);
  const rows = (data || []).filter(r => r.leads);

  return (
    <section>
      <h1>Doanh nghiệp đã lưu</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Danh sách theo dõi riêng của bạn. Chỉ bạn nhìn thấy.</p>
      {error && <p className="muted">Chưa tải được danh sách: {error.message}</p>}
      {!error && rows.length === 0 && (
        <div className="empty card">
          <h2>Chưa có doanh nghiệp nào được lưu</h2>
          <p className="muted">Mở một hồ sơ trong danh bạ và nhấn “Lưu” để theo dõi tại đây.</p>
          <Link className="btn primary" href="/doanh-nghiep">Mở danh bạ</Link>
        </div>
      )}
      <div className="biz-grid">
        {rows.map(r => {
          const x = r.leads;
          const p = matchProvince(x.address);
          return (
            <article key={x.id} className="biz card">
              <div className="biz-head"><h3><Link href={companyPath(x)}>{x.company}</Link></h3></div>
              <div className="biz-sub">
                {x.category && <span className="biz-cat">{x.category}</span>}
                {p && <span className="chip">{p.short}</span>}
              </div>
              <ul className="biz-info">
                {x.address && <li><span>{x.address}</span></li>}
                {x.phone && <li><span>{x.phone}</span></li>}
                {x.emails?.length > 0 && <li><span>{x.emails[0]}</span></li>}
              </ul>
              <div className="biz-foot">
                <SaveButton leadId={x.id} compact />
                <Link className="biz-more" href={companyPath(x)}>Chi tiết →</Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
