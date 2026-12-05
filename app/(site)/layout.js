import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import JsonLd from '@/components/JsonLd';
import { siteLd } from '@/lib/seo';

// Khung cho các trang công khai: header + nội dung + footer. Dữ liệu có cấu trúc toàn site nằm ở đây.
export default function SiteLayout({ children }) {
  return (
    <>
      <JsonLd data={siteLd()} />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
