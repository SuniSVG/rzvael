import { SITE } from '@/lib/site';
import { PROVINCES } from '@/lib/provinces';
import { companyPath, provincePath } from '@/lib/slug';
import { getSitemapLeads } from '@/lib/data';
import { absUrl } from '@/lib/seo';

// Sơ đồ trang động: trang tĩnh, 34 tỉnh / thành và toàn bộ hồ sơ doanh nghiệp (tối đa 50.000 theo chuẩn sitemap).
export const revalidate = 3600;

const STATIC_LASTMOD = new Date('2026-12-05T00:00:00+07:00');

export default async function sitemap() {
  const statics = [
    ['/', 1.0, 'daily'],
    ['/doanh-nghiep', 0.9, 'daily'],
    ['/tinh-thanh', 0.8, 'weekly'],
    ['/changelog', 0.5, 'monthly'],
    ['/about', 0.5, 'monthly'],
    ['/contact', 0.4, 'yearly'],
    ['/terms', 0.2, 'yearly'],
    ['/privacy', 0.2, 'yearly'],
  ].map(([path, priority, changeFrequency]) => ({
    url: absUrl(path), lastModified: STATIC_LASTMOD, changeFrequency, priority,
  }));

  const provinces = PROVINCES.map(p => ({
    url: absUrl(provincePath(p)), lastModified: STATIC_LASTMOD, changeFrequency: 'weekly', priority: 0.7,
  }));

  const leads = (await getSitemapLeads(50000)).map(x => ({
    url: absUrl(companyPath(x)),
    lastModified: x.updated_at ? new Date(x.updated_at) : STATIC_LASTMOD,
    changeFrequency: 'weekly',
    priority: 0.6,
  }));

  return [...statics, ...provinces, ...leads];
}
