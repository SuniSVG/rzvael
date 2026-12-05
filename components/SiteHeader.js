'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '@/components/Logo';
import { NAV } from '@/lib/site';
import { createClient } from '@/lib/supabase/browser';

// Header công khai dùng cho mọi trang. Khách vẫn xem được dữ liệu; trạng thái đăng nhập chỉ đổi nút ở góc phải.
export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState(false);
  const path = usePathname();

  useEffect(() => {
    createClient().auth.getSession().then(({ data }) => setAuthed(!!data.session)).catch(() => {});
  }, []);
  useEffect(() => { setOpen(false); }, [path]);

  return (
    <header className="site-header">
      <div className="container bar">
        <Logo />
        <button className="menu-btn" aria-label="Mở menu" aria-expanded={open} aria-controls="site-menu"
          onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
        <div id="site-menu" className={`menu${open ? ' open' : ''}`}>
          <nav className="site-nav" aria-label="Điều hướng chính">
            {NAV.map(n => (
              <Link key={n.href} href={n.href} aria-current={path === n.href ? 'page' : undefined}>{n.label}</Link>
            ))}
          </nav>
          <div className="nav-actions">
            {authed ? (
              <Link href="/app/profile" className="btn primary">Tài khoản</Link>
            ) : (
              <>
                <Link href="/login" className="btn ghost-dark">Đăng nhập</Link>
                <Link href="/signup" className="btn primary">Dùng thử miễn phí</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
