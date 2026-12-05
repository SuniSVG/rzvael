import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

// Khung cho các trang công khai: header + nội dung + footer.
export default function SiteLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
