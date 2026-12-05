import { SITE } from '@/lib/site';

// Cho phép toàn bộ nội dung công khai. Chặn khu vực thành viên, trang đăng nhập và các tổ hợp bộ lọc
// của danh bạ (trùng nội dung, lãng phí lượt thu thập của công cụ tìm kiếm).
export default function robots() {
  return {
    rules: [{
      userAgent: '*',
      allow: '/',
      disallow: ['/app/', '/auth/', '/login', '/signup', '/forgot-password', '/reset-password', '/doanh-nghiep?*'],
    }],
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
