import Link from 'next/link';
import Icon from '@/components/Icon';
import { SITE } from '@/lib/site';

export const metadata = {
  title: 'Về RZVAEL',
  description: 'RZVAEL là nền tảng kết nối doanh nghiệp. Tìm hiểu sứ mệnh, giá trị và thông tin công ty.',
  alternates: { canonical: '/about' },
};

const VALUES = [
  ['Đơn giản', 'Giao diện gọn, đi thẳng vào việc: tìm, lọc, xuất, liên hệ.'],
  ['Minh bạch', 'Mỗi lần nhập dữ liệu đều có lịch sử; mỗi bản ghi giữ lại cột gốc để đối chiếu.'],
  ['An toàn', 'Phân quyền được kiểm tra ở cấp cơ sở dữ liệu, không chỉ ở giao diện.'],
];

export default function About() {
  const facts = [
    ['Tên thương hiệu', SITE.name],
    ['Tên pháp lý', SITE.legalName],
    ['Mã số thuế', SITE.taxCode],
    ['Địa chỉ', SITE.address],
    ['Email', SITE.email],
    ['Điện thoại', SITE.phone],
    ['Giờ làm việc', SITE.hours],
  ].filter(([, v]) => v);

  return (
    <>
      <section className="page-hero">
        <div className="container narrow">
          <p className="eyebrow">Về chúng tôi</p>
          <h1>RZVAEL — {SITE.tagline.toLowerCase()}</h1>
          <p className="lead">{SITE.description}</p>
        </div>
      </section>

      <section className="section">
        <div className="container narrow prose">
          <h2>Sứ mệnh</h2>
          <p>
            Doanh nghiệp nào cũng cần tìm đúng đối tác, đúng khách hàng, nhưng thông tin thường nằm rải rác và
            thiếu nhất quán. RZVAEL gom chúng về một nơi, chuẩn hóa và giúp bạn tìm được người cần liên hệ trong vài giây.
          </p>
          <h2>Chúng tôi làm gì</h2>
          <p>
            RZVAEL cung cấp ứng dụng web để tra cứu, lọc và xuất thông tin doanh nghiệp, cùng công cụ đồng bộ dữ
            liệu từ file CSV/JSON hoặc ứng dụng desktop dành cho quản trị viên.
          </p>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="section-head"><h2>Giá trị cốt lõi</h2></div>
          <div className="grid3">
            {VALUES.map(([t, d]) => (
              <article className="feature" key={t}><h3>{t}</h3><p>{d}</p></article>
            ))}
          </div>
        </div>
      </section>

      {facts.length > 0 && (
        <section className="section">
          <div className="container narrow">
            <div className="section-head"><h2>Thông tin công ty</h2></div>
            <dl className="facts">
              {facts.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
            </dl>
          </div>
        </section>
      )}

      <section className="cta-band">
        <div className="container row between">
          <div><h2>Cùng kết nối với RZVAEL</h2><p>Dùng thử hoặc gửi câu hỏi cho chúng tôi.</p></div>
          <div className="row">
            <Link href="/signup" className="btn primary lg">Đăng ký</Link>
            <Link href="/contact" className="btn outline-light lg"><Icon name="mail" size={18} /> Liên hệ</Link>
          </div>
        </div>
      </section>
    </>
  );
}
