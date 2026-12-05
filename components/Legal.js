import { SITE } from '@/lib/site';

export default function Legal({ title, updated, children }) {
  return (
    <>
      <section className="page-hero">
        <div className="container narrow">
          <h1>{title}</h1>
          <p className="muted">Cập nhật lần cuối: {updated}</p>
        </div>
      </section>
      <section className="section">
        <div className="container narrow prose">
          {children}
          <h2>Liên hệ</h2>
          <p>Mọi thắc mắc về nội dung này, vui lòng gửi qua trang <a href="/contact">Liên hệ</a>{SITE.email ? <> hoặc email <a href={`mailto:${SITE.email}`}>{SITE.email}</a></> : null}.</p>
        </div>
      </section>
    </>
  );
}
