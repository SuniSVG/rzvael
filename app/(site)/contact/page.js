import Icon from '@/components/Icon';
import ContactForm from '@/components/ContactForm';
import { SITE } from '@/lib/site';

export const metadata = {
  title: 'Liên hệ',
  description: 'Gửi câu hỏi, đề xuất hợp tác hoặc yêu cầu hỗ trợ tới đội ngũ RZVAEL.',
  alternates: { canonical: '/contact' },
};

export default function Contact() {
  const info = [
    ['building', 'Công ty', SITE.legalName],
    ['pin', 'Địa chỉ', SITE.address],
    ['mail', 'Email', SITE.email && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>],
    ['phone', 'Điện thoại', SITE.phone && <a href={`tel:${SITE.phone.replace(/[^\d+]/g, '')}`}>{SITE.phone}</a>],
    ['clock', 'Giờ làm việc', SITE.hours],
  ].filter(([, , v]) => v);

  return (
    <>
      <section className="page-hero">
        <div className="container narrow">
          <p className="eyebrow">Liên hệ</p>
          <h1>Chúng tôi luôn sẵn sàng lắng nghe</h1>
          <p className="lead">Hỏi về sản phẩm, đề xuất hợp tác hoặc cần hỗ trợ tài khoản — hãy gửi tin nhắn cho RZVAEL.</p>
        </div>
      </section>
      <section className="section">
        <div className="container contact-grid">
          <div className="card"><h2>Gửi tin nhắn</h2><ContactForm /></div>
          {info.length > 0 && (
            <aside className="card">
              <h2>Thông tin liên hệ</h2>
              <ul className="info-list">
                {info.map(([icon, label, v]) => (
                  <li key={label}><Icon name={icon} size={20} /><div><b>{label}</b><div>{v}</div></div></li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </section>
    </>
  );
}
