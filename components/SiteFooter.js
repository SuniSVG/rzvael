import Link from 'next/link';
import Logo from '@/components/Logo';
import Icon from '@/components/Icon';
import { SITE } from '@/lib/site';

const COLS = [
  ['Sản phẩm', [['Tính năng', '/#tinh-nang'], ['Doanh nghiệp', '/doanh-nghiep'], ['Tỉnh / thành', '/tinh-thanh'], ['Cập nhật', '/changelog']]],
  ['Hỗ trợ', [['Câu hỏi thường gặp', '/#faq'], ['Liên hệ', '/contact'], ['Về chúng tôi', '/about']]],
  ['Pháp lý', [['Điều khoản sử dụng', '/terms'], ['Chính sách bảo mật', '/privacy']]],
];

// compact = bản gọn dùng trong khu vực tài khoản (/app).
export default function SiteFooter({ compact = false }) {
  const year = new Date().getFullYear();
  const info = [
    ['building', SITE.legalName],
    ['pin', SITE.address],
    ['mail', SITE.email && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>],
    ['phone', SITE.phone && <a href={`tel:${SITE.phone.replace(/[^\d+]/g, '')}`}>{SITE.phone}</a>],
    ['clock', SITE.hours],
  ].filter(([, v]) => v);

  if (compact) {
    return (
      <footer className="app-footer">
        <span>© {year} {SITE.name} · {SITE.tagline}</span>
        <nav aria-label="Liên kết chân trang">
          <Link href="/about">Giới thiệu</Link>
          <Link href="/contact">Hỗ trợ</Link>
          <Link href="/terms">Điều khoản</Link>
          <Link href="/privacy">Bảo mật</Link>
        </nav>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo light />
          <p>{SITE.description}</p>
          {SITE.social.length > 0 && (
            <div className="social">
              {SITE.social.map(s => <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
            </div>
          )}
        </div>
        {COLS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h3>{title}</h3>
            <ul>{links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </nav>
        ))}
        {info.length > 0 && (
          <div>
            <h3>Thông tin liên hệ</h3>
            <ul className="contact-list">
              {info.map(([icon, v], i) => <li key={i}><Icon name={icon} size={16} /><span>{v}</span></li>)}
            </ul>
          </div>
        )}
      </div>
      <div className="container footer-bottom">
        <span>© {year} {SITE.legalName || SITE.name}. Bảo lưu mọi quyền.{SITE.taxCode ? ` MST: ${SITE.taxCode}.` : ''}</span>
        <span>{SITE.name} · {SITE.tagline}</span>
      </div>
    </footer>
  );
}
