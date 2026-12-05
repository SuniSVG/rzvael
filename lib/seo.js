import { SITE } from '@/lib/site';

export const absUrl = path => `${SITE.url}${path}`;

// Chuỗi JSON an toàn để nhúng vào <script type="application/ld+json">.
export const jsonLd = obj => JSON.stringify(obj).replace(/</g, '\\u003c');

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem', position: i + 1, name, item: absUrl(path),
    })),
  };
}

// Dữ liệu có cấu trúc toàn site: Organization + WebSite (kèm ô tìm kiếm sitelinks).
// Chỉ đưa vào các trường đã điền trong lib/site.js, không bịa thông tin.
export function siteLd() {
  const org = {
    '@type': 'Organization',
    '@id': absUrl('/#organization'),
    name: SITE.legalName || SITE.name,
    alternateName: SITE.name,
    url: SITE.url,
    logo: absUrl('/logo.png'),
    description: SITE.description,
    ...(SITE.email && { email: SITE.email }),
    ...(SITE.phone && { telephone: SITE.phone }),
    ...(SITE.taxCode && { vatID: SITE.taxCode }),
    ...(SITE.address && { address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressCountry: 'VN' } }),
    ...(SITE.social?.length && { sameAs: SITE.social.map(s => s.href) }),
  };
  const site = {
    '@type': 'WebSite',
    '@id': absUrl('/#website'),
    url: SITE.url,
    name: SITE.name,
    description: SITE.description,
    inLanguage: 'vi-VN',
    publisher: { '@id': absUrl('/#organization') },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: absUrl('/doanh-nghiep?q={search_term_string}') },
      'query-input': 'required name=search_term_string',
    },
  };
  return { '@context': 'https://schema.org', '@graph': [org, site] };
}
