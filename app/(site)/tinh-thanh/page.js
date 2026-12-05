import Link from 'next/link';
import { PROVINCES } from '@/lib/provinces';
import { provincePath } from '@/lib/slug';
import JsonLd from '@/components/JsonLd';
import { breadcrumbLd } from '@/lib/seo';

export const metadata = {
  title: 'Doanh nghiệp theo tỉnh / thành',
  description: 'Chọn tỉnh / thành để xem danh bạ doanh nghiệp: 34 tỉnh / thành sau sắp xếp đơn vị hành chính 2025.',
  alternates: { canonical: '/tinh-thanh' },
};

const REGIONS = [['Bắc', 'Miền Bắc'], ['Trung', 'Miền Trung'], ['Nam', 'Miền Nam']];

export default function ProvinceIndex() {
  return (
    <>
      <JsonLd data={breadcrumbLd([['Trang chủ', '/'], ['Tỉnh / thành', '/tinh-thanh']])} />
      <section className="page-hero">
        <div className="container">
          <nav aria-label="Đường dẫn"><ol className="crumbs"><li><Link href="/">Trang chủ</Link></li><li><span aria-current="page">Tỉnh / thành</span></li></ol></nav>
          <h1>Doanh nghiệp theo tỉnh / thành</h1>
          <p className="lead">Chọn một trong 34 tỉnh / thành để xem danh bạ doanh nghiệp tại địa bàn đó.</p>
        </div>
      </section>
      <section className="section-tight">
        <div className="container">
          {REGIONS.map(([key, label]) => (
            <section key={key} aria-label={label}>
              <h2 className="sec-title">{label}</h2>
              <div className="region-grid">
                {PROVINCES.filter(p => p.region === key).map(p => (
                  <Link key={p.name} href={provincePath(p)}>{p.short}</Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
