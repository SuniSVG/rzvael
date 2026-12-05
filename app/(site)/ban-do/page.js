import MapClient from '@/components/MapClient';

export const metadata = {
  title: 'Bản đồ tỉnh thành',
  description: 'Bản đồ Việt Nam: xem số doanh nghiệp ở đủ 34 tỉnh / thành, nhấn vào tỉnh để xem danh sách.',
};

export default function MapPage() {
  return (
    <>
      <div className="page-hero">
        <div className="container">
          <p className="eyebrow">Bản đồ</p>
          <h1>Bản đồ doanh nghiệp theo tỉnh thành</h1>
          <p className="lead">Đủ 34 tỉnh / thành sau sắp xếp đơn vị hành chính. Điểm càng lớn là càng nhiều doanh nghiệp.</p>
        </div>
      </div>
      <section className="section-tight">
        <div className="container">
          <MapClient />
        </div>
      </section>
    </>
  );
}
