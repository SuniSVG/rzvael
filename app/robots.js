import { SITE } from '@/lib/site';

export default function robots() {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/app/', '/auth/', '/reset-password'] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
