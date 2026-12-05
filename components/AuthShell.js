import Link from 'next/link';
import Logo from '@/components/Logo';

// Khung chung cho các trang đăng nhập / đăng ký / quên mật khẩu.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main id="main" className="auth-page">
      <div className="auth-card">
        <Logo />
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
        {children}
        {footer && <div className="auth-footer">{footer}</div>}
      </div>
      <p className="auth-legal">
        <Link href="/">Trang chủ</Link> · <Link href="/terms">Điều khoản</Link> · <Link href="/privacy">Bảo mật</Link> · <Link href="/contact">Hỗ trợ</Link>
      </p>
    </main>
  );
}
