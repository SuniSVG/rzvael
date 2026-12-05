import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const metadata = { title: 'Không tìm thấy trang' };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="container center" style={{ padding: '90px 20px' }}>
        <p className="eyebrow">404</p>
        <h1>Không tìm thấy trang</h1>
        <p className="muted">Trang bạn tìm không tồn tại hoặc đã được chuyển đi.</p>
        <Link href="/" className="btn primary">Về trang chủ</Link>
      </main>
      <SiteFooter />
    </>
  );
}
