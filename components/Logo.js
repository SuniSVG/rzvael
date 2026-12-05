import Link from 'next/link';

// Logo RZVAEL: biểu tượng rZ (ảnh trong public/logo.png) kèm tên thương hiệu viết hoa.
export default function Logo({ href = '/', light = false }) {
  return (
    <Link href={href} className={`logo${light ? ' light' : ''}`} aria-label="RZVAEL – trang chủ">
      <img className="logo-img" src="/logo.png" alt="" width={62} height={26} />
      <span className="logo-word">RZVAEL</span>
    </Link>
  );
}
