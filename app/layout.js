import './globals.css';
import { SITE } from '@/lib/site';

// Metadata gốc. Không đặt canonical hay og:url ở đây: nếu đặt, mọi trang con không khai báo sẽ kế thừa
// và trỏ về trang chủ. Mỗi trang tự khai báo canonical của mình.
const TITLE = `${SITE.name} · ${SITE.tagline}`;

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: ['doanh nghiệp Việt Nam', 'danh bạ doanh nghiệp', 'tra cứu doanh nghiệp', 'tìm đối tác', 'khách hàng tiềm năng', '34 tỉnh thành'],
  authors: [{ name: SITE.name }],
  formatDetection: { email: false, address: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  openGraph: {
    type: 'website', locale: 'vi_VN', siteName: SITE.name,
    title: TITLE, description: SITE.description,
    images: [{ url: '/logo.png', alt: SITE.name }],
  },
  twitter: { card: 'summary', title: TITLE, description: SITE.description, images: ['/logo.png'] },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0e4f4a' };

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>
        <a className="skip" href="#main">Bỏ qua đến nội dung</a>
        {children}
      </body>
    </html>
  );
}
