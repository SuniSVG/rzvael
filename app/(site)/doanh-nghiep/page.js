import Link from 'next/link';
import DirectoryClient from '@/components/DirectoryClient';
import JsonLd from '@/components/JsonLd';
import { getLatestLeads } from '@/lib/data';
import { PROVINCES, matchProvince } from '@/lib/provinces';
import { companyPath, provincePath } from '@/lib/slug';
import { absUrl, breadcrumbLd } from '@/lib/seo';

// Danh bạ tương tác nằm ở client; phần dưới render trên server để công cụ tìm kiếm đọc được các liên kết.
export const revalidate = 1800;

export const metadata = {
  title: 'Danh bạ doanh nghiệp Việt Nam',
  description: 'Tra cứu danh bạ doanh nghiệp theo tên, địa chỉ, ngành nghề và 34 tỉnh / thành. Lọc doanh nghiệp có email hoặc số điện thoại, mở hồ sơ chi tiết.',
  alternates: { canonical: '/doanh-nghiep' },
};

export default async function DirectoryPage() {
  const latest = await getLatestLeads(24);

  const list = latest.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Doanh nghiệp mới cập nhật',
    numberOfItems: latest.length,
    itemListElement: latest.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.company, url: absUrl(companyPath(x)) })),
  } : null;

  return (
    <>
      <JsonLd data={breadcrumbLd([['Trang chủ', '/'], ['Doanh nghiệp', '/doanh-nghiep']])} />
      {list && <JsonLd data={list} />}
      <div className="page-hero">
        <div className="container">
          <p className="eyebrow">Danh bạ</p>
          <h1>Doanh nghiệp</h1>
          <p className="lead">Tìm theo tên, địa chỉ hoặc ngành nghề, lọc theo tỉnh thành và mở hồ sơ chi tiết. Không cần đăng nhập để xem.</p>
        </div>
      </div>
      <section className="section-tight">
        <div className="container">
          <DirectoryClient />
        </div>
      </section>

      {latest.length > 0 && (
        <section className="section-tight" aria-label="Doanh nghiệp mới cập nhật">
          <div className="container">
            <h2 className="sec-title">Mới cập nhật</h2>
            <div className="biz-grid">
              {latest.map(x => {
                const p = matchProvince(x.address);
                return (
                  <Link key={x.id} href={companyPath(x)} className="biz card">
                    <div className="biz-head"><h3>{x.company}</h3></div>
                    <div className="biz-sub">
                      {x.category && <span className="biz-cat">{x.category}</span>}
                      {p && <span className="chip">{p.short}</span>}
                    </div>
                    <div className="biz-foot"><span className="biz-more">Xem hồ sơ →</span></div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="section-tight" aria-label="Tỉnh / thành">
        <div className="container">
          <h2 className="sec-title">Xem theo tỉnh / thành</h2>
          <div className="region-grid">
            {PROVINCES.map(p => <Link key={p.name} href={provincePath(p)}>{p.short}</Link>)}
          </div>
        </div>
      </section>
    </>
  );
}
