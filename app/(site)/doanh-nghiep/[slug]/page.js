import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import Icon from '@/components/Icon';
import JsonLd from '@/components/JsonLd';
import SaveButton from '@/components/SaveButton';
import FollowButton from '@/components/FollowButton';
import { getLeadByKey, getRelatedLeads } from '@/lib/data';
import { companyPath, keyFromSlug, provincePath } from '@/lib/slug';
import { matchProvince } from '@/lib/provinces';
import { absUrl, breadcrumbLd } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { dateVi, shortSite } from '@/lib/format';

// Trang hồ sơ có địa chỉ cố định, được render trên server để công cụ tìm kiếm đọc được.
export const revalidate = 3600;

const REGION = { Bắc: 'Miền Bắc', Trung: 'Miền Trung', Nam: 'Miền Nam' };
const SOURCE = { scan: 'Quét từ ứng dụng desktop', upload: 'Tải lên từ file' };

async function load(slug) {
  const key = keyFromSlug(slug);
  return key ? getLeadByKey(key) : null;
}

// Mô tả thẻ meta: 120–160 ký tự là vùng hiển thị tốt nhất trên kết quả tìm kiếm.
function describe(x, p) {
  const head = `${x.company}${x.category ? ` — ${x.category}` : ''}${p ? ` tại ${p.short}` : ''}.`;
  const addr = x.address ? ` Địa chỉ: ${x.address}.` : '';
  const ch = [x.phone && 'điện thoại', (x.emails || []).length && 'email', x.website && 'website'].filter(Boolean);
  const contact = ch.length ? ` Liên hệ qua ${ch.join(', ')}.` : ' Thông tin liên hệ đang được cập nhật.';
  return `${head}${addr}${contact} Xem hồ sơ đầy đủ trên ${SITE.name}.`.slice(0, 300);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const x = await load(slug);
  if (!x) return { title: 'Không tìm thấy doanh nghiệp', robots: { index: false, follow: false } };
  const p = matchProvince(x.address);
  const title = `${x.company}${p ? ` · ${p.short}` : ''}`;
  const description = describe(x, p);
  const url = companyPath(x);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', locale: 'vi_VN', siteName: SITE.name, images: [{ url: '/logo.png', alt: SITE.name }] },
    twitter: { card: 'summary', title, description, images: ['/logo.png'] },
  };
}

export default async function CompanyPage({ params }) {
  const { slug } = await params;
  const x = await load(slug);
  if (!x) notFound();

  // Tên doanh nghiệp đổi thì đường dẫn cũ vẫn dùng được và chuyển về đường dẫn chuẩn.
  const canonical = companyPath(x);
  if (`/doanh-nghiep/${slug}` !== canonical) permanentRedirect(canonical);

  const p = matchProvince(x.address);
  const related = await getRelatedLeads(x.category, x.id);
  const website = /^https?:\/\//i.test(x.website || '') ? x.website : null;
  const emails = x.emails || [];
  const pageUrl = absUrl(canonical);
  const published = x.first_seen || x.created_at;

  const org = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${pageUrl}#organization`,
    name: x.company,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    ...(x.phone && { telephone: x.phone }),
    ...(emails[0] && { email: emails[0] }),
    ...(website && { sameAs: [website] }),
    ...(x.address && { address: { '@type': 'PostalAddress', streetAddress: x.address, ...(p && { addressRegion: p.short }), addressCountry: 'VN' } }),
    ...(x.category && { description: x.category }),
  };
  const webpage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': pageUrl,
    url: pageUrl,
    name: `${x.company}${p ? ` · ${p.short}` : ''}`,
    inLanguage: 'vi-VN',
    isPartOf: { '@id': absUrl('/#website') },
    about: { '@id': `${pageUrl}#organization` },
    ...(x.updated_at && { dateModified: x.updated_at }),
    ...(published && { datePublished: published }),
  };
  const crumbs = [['Trang chủ', '/'], ['Doanh nghiệp', '/doanh-nghiep']];
  if (p) crumbs.push([p.short, provincePath(p)]);
  crumbs.push([x.company, canonical]);

  return (
    <>
      <JsonLd data={org} />
      <JsonLd data={webpage} />
      <JsonLd data={breadcrumbLd(crumbs)} />

      <section className="page-hero">
        <div className="container">
          <nav aria-label="Đường dẫn"><ol className="crumbs">
            {crumbs.map(([name, href], i) => (
              <li key={href}>{i === crumbs.length - 1 ? <span aria-current="page">{name}</span> : <Link href={href}>{name}</Link>}</li>
            ))}
          </ol></nav>
          <h1>{x.company}</h1>
          <div className="company-meta">
            {x.category && <span className="chip">{x.category}</span>}
            {p && <span className="chip">{p.short} · {REGION[p.region] || p.region}</span>}
            {x.rating && <span className="chip">★ {x.rating} sao</span>}
          </div>
          <div className="row" style={{ marginTop: 16 }}>
            <SaveButton leadId={x.id} />
            <FollowButton leadId={x.id} />
            {website && <a className="btn" href={website} target="_blank" rel="noopener noreferrer">Truy cập website</a>}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container company-grid">
          <div>
            <article className="card">
              <h2>Liên hệ</h2>
              <dl className="kv">
                <dt>Email</dt>
                <dd>{emails.length ? emails.map((e, i) => <span key={e}><a href={`mailto:${e}`}>{e}</a>{i < emails.length - 1 ? ', ' : ''}</span>) : '—'}</dd>
                <dt>Điện thoại</dt>
                <dd>{x.phone ? <a href={`tel:${x.phone.replace(/[^\d+]/g, '')}`}>{x.phone}</a> : '—'}</dd>
                <dt>Website</dt>
                <dd>{website ? <a href={website} target="_blank" rel="noopener noreferrer">{shortSite(website)}</a> : '—'}</dd>
              </dl>
            </article>

            <article className="card">
              <h2>Địa chỉ & khu vực</h2>
              <dl className="kv">
                <dt>Địa chỉ</dt>
                <dd>{x.address || '—'}</dd>
                <dt>Tỉnh / thành</dt>
                <dd>{p ? <Link href={provincePath(p)}>{p.short}</Link> : 'Chưa xác định từ địa chỉ'}</dd>
                {x.link && (<><dt>Bản đồ</dt><dd><a href={x.link} target="_blank" rel="noopener noreferrer">Mở trên Google Maps</a></dd></>)}
              </dl>
            </article>

            {related.length > 0 && (
              <section aria-label="Doanh nghiệp cùng ngành">
                <h2 className="sec-title">Cùng ngành: {x.category}</h2>
                <div className="biz-grid">
                  {related.map(r => (
                    <Link key={r.id} href={companyPath(r)} className="biz card">
                      <div className="biz-head"><h3>{r.company}</h3></div>
                      <ul className="biz-info">
                        {r.address && <li><Icon name="pin" size={15} /><span>{r.address}</span></li>}
                      </ul>
                      <div className="biz-foot"><span className="biz-more">Xem hồ sơ →</span></div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="company-side">
            <article className="card">
              <h2>Thông tin dữ liệu</h2>
              <dl className="kv">
                <dt>Cập nhật</dt><dd><time dateTime={x.updated_at || undefined}>{dateVi(x.updated_at)}</time></dd>
                <dt>Ghi nhận</dt><dd><time dateTime={published || undefined}>{dateVi(published)}</time></dd>
                <dt>Nguồn</dt><dd>{SOURCE[x.source] || 'Không rõ'}</dd>
              </dl>
              <p className="muted small">Thông tin được tổng hợp từ nguồn công khai và có thể thay đổi. Hãy kiểm tra lại trước khi liên hệ.</p>
            </article>
            <article className="card">
              <h2>Khám phá thêm</h2>
              <div className="row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <Link className="btn" href="/doanh-nghiep">Tra cứu danh bạ</Link>
                {p && <Link className="btn" href={provincePath(p)}>Doanh nghiệp tại {p.short}</Link>}
              </div>
            </article>
          </aside>
        </div>
      </section>
    </>
  );
}
