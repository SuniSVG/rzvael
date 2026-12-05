'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '@/components/Logo';

// Thanh điều hướng khu vực thành viên: dashboard, dữ liệu, tài khoản và quản trị. Thu gọn trên điện thoại.
export default function AppNav({ isAdmin, name }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(false); }, [path]);

  const items = [
    ['/app', 'Tổng quan', true, true],
    ['/doanh-nghiep', 'Doanh nghiệp', true, false],
    ['/app/da-luu', 'Đã lưu', true, false],
    ['/app/theo-doi', 'Theo dõi', true, false],
    ['/app/ket-noi', 'Kết nối', true, false],
    ['/app/cao', 'Cào thông tin', true, false],
    ['/app/vi', 'Số dư', true, false],
    ['/app/upload', 'Tải lên', isAdmin, false],
    ['/app/admin/thanh-toan', 'Thanh toán', isAdmin, false],
    ['/app/admin/users', 'Quản trị', isAdmin, false],
    ['/changelog', 'Cập nhật', true, false],
    ['/app/profile', 'Hồ sơ', true, false],
  ].filter(i => i[2]);
  const active = (href, exact) => (exact ? path === href : path.startsWith(href));

  return (
    <header className="topbar">
      <Logo href="/app" light />
      <button className="menu-btn light" aria-label="Mở menu" aria-expanded={open} aria-controls="app-menu"
        onClick={() => setOpen(!open)}>
        <span /><span /><span />
      </button>
      <div id="app-menu" className={`menu${open ? ' open' : ''}`}>
        <nav className="nav" aria-label="Điều hướng thành viên">
          {items.map(([href, label, , exact]) => (
            <Link key={href} href={href} aria-current={active(href, exact) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="grow" />
        <Link href="/" className="topbar-link">Trang công khai</Link>
        <span className="who">{name}{isAdmin ? ' · Quản trị' : ''}</span>
        <form action="/auth/signout" method="post">
          <button className="ghost">Đăng xuất</button>
        </form>
      </div>
    </header>
  );
}
