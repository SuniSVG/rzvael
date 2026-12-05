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
