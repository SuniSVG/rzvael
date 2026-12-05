import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import { PROVINCES } from '@/lib/provinces';
import { companyPath, provincePath, slugify } from '@/lib/slug';
import { getProvinceStats } from '@/lib/data';
import { absUrl, breadcrumbLd } from '@/lib/seo';
import { fmt } from '@/lib/format';
import { SITE } from '@/lib/site';

// Mỗi tỉnh / thành có một trang riêng; chỉ 34 đường dẫn đã biết.
export const revalidate = 1800;
export const dynamicParams = false;

export function generateStaticParams() {
  return PROVINCES.map(p => ({ slug: slugify(p.short) }));
}

const findProvince = slug => PROVINCES.find(p => slugify(p.short) === slug);
const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = findProvince(slug);
  if (!p) return {};
  const title = `Doanh nghiệp tại ${p.short}`;
  const description = `Tra cứu doanh nghiệp tại ${p.short}: địa chỉ, số điện thoại, email, website và ngành nghề. Lọc doanh nghiệp có thông tin liên hệ trên ${SITE.name}.`;
  return {
    title,
    description,
    alternates: { canonical: provincePath(p) },
    openGraph: { title, description, url: provincePath(p), type: 'website', locale: 'vi_VN', siteName: SITE.name, images: [{ url: '/logo.png', alt: SITE.name }] },
    twitter: { card: 'summary', title, description, images: ['/logo.png'] },
  };
}

export default async function ProvincePage({ params }) {
  const { slug } = await params;
  const p = findProvince(slug);
  if (!p) notFound();
  const s = await getProvinceStats(p);
  const path = provincePath(p);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Doanh nghiệp tại ${p.short}`,
    url: absUrl(path),
    inLanguage: 'vi-VN',
    isPartOf: { '@id': absUrl('/#website') },
    about: {
      '@type': 'AdministrativeArea',
      name: p.name,
      geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng },
    },
    ...(s && { numberOfItems: s.total }),
    ...(s?.latest?.length && {
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: s.latest.length,
        itemListElement: s.latest.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.company, url: absUrl(companyPath(x)) })),
      },
    }),
  };

  return (
    <>
      <JsonLd data={ld} />
      <JsonLd data={breadcrumbLd([['Trang chủ', '/'], ['Tỉnh / thành', '/tinh-thanh'], [p.short, path]])} />

      <section className="page-hero">
        <div className="container">
          <nav aria-label="Đường dẫn"><ol className="crumbs">
            <li><Link href="/">Trang chủ</Link></li>
            <li><Link href="/tinh-thanh">Tỉnh / thành</Link></li>
            <li><span aria-current="page">{p.short}</span></li>
          </ol></nav>
          <h1>Doanh nghiệp tại {p.short}</h1>
          <p className="lead">Danh bạ doanh nghiệp tại {p.short}, cập nhật theo dữ liệu đăng ký công khai. Mở từng hồ sơ để xem địa chỉ, cách liên hệ và các doanh nghiệp cùng ngành.</p>
          <div className="row" style={{ marginTop: 16 }}>
            <Link className="btn primary" href={`/doanh-nghiep?prov=${encodeURIComponent(p.q)}`}>Lọc danh bạ {p.short}</Link>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          {!s ? (
            <p className="muted">Dữ liệu của {p.short} đang được cập nhật. Vui lòng quay lại sau.</p>
          ) : (
            <>
              <div className="stat-row">
                <div><b>{fmt(s.total)}</b><span>doanh nghiệp tìm thấy</span></div>
                <div><b>{pct(s.withEmail, s.total)}%</b><span>có địa chỉ email</span></div>
                <div><b>{pct(s.withPhone, s.total)}%</b><span>có số điện thoại</span></div>
              </div>

              {s.total > 0 && (
                <p className="muted" style={{ marginTop: 16 }}>
                  {p.short} hiện có {fmt(s.total)} doanh nghiệp trong danh bạ, trong đó {fmt(s.withEmail)} doanh nghiệp có email
                  và {fmt(s.withPhone)} có số điện thoại.
                  {s.categories[0] && <> Ngành nhiều nhất là {s.categories[0].label.toLowerCase()} ({fmt(s.categories[0].count)} doanh nghiệp).</>}
                </p>
              )}

              {s.categories.length > 0 && (
                <section aria-label="Ngành nghề nổi bật">
                  <h2 className="sec-title">Ngành nghề nổi bật tại {p.short}</h2>
                  <div className="company-meta">
                    {s.categories.map(c => (
                      <Link key={c.label} className="chip" href={`/doanh-nghiep?q=${encodeURIComponent(c.label)}&prov=${encodeURIComponent(p.q)}`}>
                        {c.label} · {fmt(c.count)}
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              <section aria-label="Doanh nghiệp mới cập nhật">
                <h2 className="sec-title">Mới cập nhật</h2>
                {s.latest.length === 0 ? (
                  <p className="muted">Chưa có doanh nghiệp nào tại {p.short} trong danh bạ.</p>
                ) : (
                  <div className="biz-grid">
                    {s.latest.map(x => (
                      <Link key={x.id} href={companyPath(x)} className="biz card">
                        <div className="biz-head"><h3>{x.company}</h3></div>
                        {x.category && <span className="biz-cat">{x.category}</span>}
                        <ul className="biz-info">
                          {x.address && <li><span>{x.address}</span></li>}
                        </ul>
                        <div className="biz-foot"><span className="biz-more">Xem hồ sơ →</span></div>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </section>
    </>
  );
}
