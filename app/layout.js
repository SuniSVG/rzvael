import './globals.css';
import { SITE } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} · ${SITE.tagline}`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website', locale: 'vi_VN', siteName: SITE.name, url: '/',
    title: `${SITE.name} · ${SITE.tagline}`, description: SITE.description,
  },
  twitter: { card: 'summary', title: `${SITE.name} · ${SITE.tagline}`, description: SITE.description },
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
