import Link from 'next/link';
import Icon from '@/components/Icon';
import { SITE } from '@/lib/site';
import { publicClient } from '@/lib/supabase/public';
import { fmt } from '@/lib/format';
import { PROVINCE_COUNT } from '@/lib/provinces';
import { FEATURED } from '@/lib/featured';

// Trang chủ làm mới mỗi 10 phút; số liệu lấy bằng quyền công khai (không cần đăng nhập).
export const revalidate = 600;

async function getStats() {
  const sb = publicClient();
  if (!sb) return null;
  try {
    const [all, withEmail] = await Promise.all([
      sb.from('leads').select('id', { count: 'exact', head: true }),
      sb.from('leads').select('id', { count: 'exact', head: true }).neq('emails', '{}'),
    ]);
    if (all.error) return null;
    return { companies: all.count ?? 0, withEmail: withEmail.count ?? 0 };
  } catch {
    return null;
  }
}

const PAIN = [
  ['layers', 'Dữ liệu rải rác', 'Danh sách khách hàng và đối tác nằm trong nhiều file, trùng lặp, khó cập nhật và khó chia sẻ trong đội.'],
  ['mail', 'Thiếu thông tin liên hệ', 'Nhiều bản ghi thiếu email hoặc số điện thoại. Đội kinh doanh mất hàng giờ để tìm thủ công từng doanh nghiệp.'],
  ['map', 'Không nhìn thấy địa bàn', 'Doanh nghiệp tập trung ở đâu, ngành nào đang đông, nơi nào còn trống? Quyết định mở rộng thường dựa trên cảm tính.'],
];

const FEATURES = [
  ['search', 'Tra cứu theo ngành & địa bàn', 'Tìm theo tên, địa chỉ hoặc ngành nghề, lọc đúng một trong 34 tỉnh / thành.'],
  ['check', 'Lọc theo liên hệ', 'Chỉ hiển thị doanh nghiệp có email hoặc số điện thoại để tiếp cận ngay.'],
  ['building', 'Hồ sơ chi tiết', 'Mỗi doanh nghiệp có đủ kênh liên hệ, địa chỉ, tỉnh / thành, vùng và danh sách doanh nghiệp cùng ngành.'],
  ['users', 'Kết nối quản lý & nhân sự', 'Tìm người phụ trách nhân sự, gửi lời mời có lời nhắn và trao đổi khi được chấp nhận.'],
  ['download', 'Xuất CSV theo bộ lọc', 'Xuất đúng danh sách bạn đang xem, mở tốt trong Excel và sẵn sàng đưa vào CRM.'],
  ['sync', 'Cập nhật theo phiên bản', 'Mọi thay đổi về dữ liệu và tính năng được ghi lại tại trang Cập nhật.'],
];

const STEPS = [
  ['Tìm kiếm', 'Nhập tên, ngành nghề hoặc khu vực. Bộ lọc giúp thu hẹp đến đúng nhóm doanh nghiệp bạn cần.'],
  ['Xem chi tiết', 'Mở hồ sơ để xem đủ kênh liên hệ, địa chỉ, khu vực và các doanh nghiệp cùng ngành.'],
  ['Kết nối', 'Gửi lời mời kèm lời nhắn ngắn gọn tới quản lý hoặc nhân sự phù hợp.'],
  ['Xuất & theo dõi', 'Sao chép thông tin hoặc xuất CSV theo bộ lọc để đưa vào quy trình làm việc của bạn.'],
];

const USECASES = [
  ['users', 'Đội kinh doanh', 'Lọc doanh nghiệp trong một ngành tại một tỉnh, chỉ giữ những ai có email hoặc số điện thoại, xuất CSV và bắt đầu tiếp cận trong ngày.'],
  ['building', 'Tìm nhà cung cấp & đối tác', 'Tìm đơn vị cùng ngành theo khu vực, mở hồ sơ chi tiết để đối chiếu địa chỉ và cách liên hệ trước khi chọn.'],
  ['chart', 'Nghiên cứu thị trường', 'So sánh số doanh nghiệp giữa các tỉnh / thành trong cùng một ngành để nhận ra địa bàn đông đúc hoặc còn trống.'],
];

const TRUST = [
  ['shield', 'Dữ liệu được bảo vệ', 'Mỗi tài khoản chỉ thấy phần thông tin được phép. Email và số điện thoại cá nhân không hiển thị nếu bạn chưa bật chế độ kết nối.'],
  ['users', 'Phân quyền rõ ràng', 'Khách xem danh bạ và hồ sơ chi tiết. Thành viên xuất dữ liệu và kết nối. Chỉ quản trị viên được tải dữ liệu lên.'],
  ['check', 'Bạn luôn kiểm soát', 'Bạn chọn có xuất hiện trong danh sách kết nối hay không và có thể thay đổi lựa chọn đó bất cứ lúc nào.'],
];

const FAQ = [
  ['RZVAEL là gì?', 'RZVAEL là nền tảng kết nối doanh nghiệp: tra cứu, lọc, xem hồ sơ chi tiết và xuất dữ liệu doanh nghiệp để tìm đúng đối tác, khách hàng và cơ hội hợp tác.'],
  ['Làm sao để kết nối với quản lý hoặc nhân sự?', 'Bật “Sẵn sàng kết nối” trong hồ sơ, sau đó tìm người phù hợp trong mục Kết nối và gửi lời mời. Hai bên chỉ trao đổi thông tin liên hệ khi lời mời được chấp nhận.'],
  ['Tôi có cần đăng ký để xem dữ liệu không?', 'Không. Bạn có thể xem danh bạ, tìm kiếm và mở hồ sơ chi tiết ngay. Đăng ký tài khoản chỉ cần khi muốn xuất CSV, xem toàn bộ dữ liệu gốc hoặc kết nối.'],
  ['Ai được thêm hoặc sửa dữ liệu?', 'Chỉ tài khoản quản trị. Thành viên thông thường xem, tìm kiếm, xuất dữ liệu và quản lý hồ sơ cá nhân.'],
  ['Tỉnh / thành của doanh nghiệp được xác định thế nào?', 'Doanh nghiệp được gán vào đúng tỉnh / thành dựa trên địa chỉ trụ sở. Địa chỉ không ghi rõ tỉnh / thành sẽ được báo là chưa xác định, không đoán.'],
  ['Cập nhật dữ liệu thế nào?', 'Mỗi khi có thay đổi về dữ liệu hoặc tính năng, nội dung được ghi tại trang Cập nhật theo phiên bản.'],
  ['Dữ liệu của tôi có an toàn không?', 'Quyền truy cập được kiểm soát chặt chẽ và thông tin cá nhân chỉ hiển thị khi bạn cho phép. Xem thêm tại Chính sách bảo mật.'],
];

export default async function Home() {
  const stats = await getStats();
  const org = {
    '@context': 'https://schema.org', '@type': 'Organization',
    name: SITE.legalName || SITE.name, alternateName: SITE.name, url: SITE.url, description: SITE.description,
    ...(SITE.email && { email: SITE.email }), ...(SITE.phone && { telephone: SITE.phone }),
    ...(SITE.address && { address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressCountry: 'VN' } }),
  };
  const faqLd = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
  const safe = o => JSON.stringify(o).replace(/</g, '\\u003c');
  const site = {
    '@context': 'https://schema.org', '@type': 'WebSite',
    name: SITE.name, url: SITE.url, description: SITE.description, inLanguage: 'vi-VN',
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE.url}/doanh-nghiep?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safe(org) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safe(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safe(site) }} />

      {/* HERO */}
      <section className="lp-hero">
        <div className="container lp-hero-in">
          <div>
            <p className="eyebrow">Tra cứu và kết nối doanh nghiệp</p>
            <h1>Tìm đúng doanh nghiệp.<br />Liên hệ đúng người, đúng lúc.</h1>
            <p className="lead">
              Tra cứu doanh nghiệp theo ngành và tỉnh thành, xem hồ sơ chi tiết với đầy đủ kênh liên hệ,
              rồi kết nối trực tiếp với quản lý và nhân sự để hợp tác.
            </p>
            <form className="hero-search" action="/doanh-nghiep" method="get" role="search">
              <Icon name="search" size={18} />
              <input type="search" name="q" aria-label="Tìm doanh nghiệp" placeholder="Tên, ngành nghề hoặc địa chỉ…" />
              <button className="btn primary" type="submit">Tìm</button>
            </form>
            <div className="row cta">
              <Link href="/doanh-nghiep" className="btn primary lg">Khám phá danh bạ</Link>
              <Link href="/signup" className="btn outline-light lg">Tạo tài khoản</Link>
            </div>
            <ul className="ticks">
              <li><Icon name="check" size={16} /> Không cần đăng nhập để xem</li>
              <li><Icon name="check" size={16} /> Đủ 34 tỉnh / thành</li>
              <li><Icon name="check" size={16} /> Hồ sơ chi tiết từng doanh nghiệp</li>
              <li><Icon name="check" size={16} /> Xuất CSV theo bộ lọc</li>
            </ul>
          </div>

          {/* Minh họa giao diện với doanh nghiệp thật (nguồn đăng ký công khai) */}
          <div className="lp-mock" aria-hidden="true">
            <div className="lp-mock-bar"><i /><i /><i /><span>RZVAEL · Danh bạ</span></div>
            <div className="lp-mock-body">
              <div className="lp-mock-search"><span>Ngành xây dựng · Hải Phòng</span><span className="lp-pill">Có email</span></div>
              <div className="lp-mock-cards">
                {FEATURED.slice(0, 2).map(c => (
                  <div key={c.taxCode}><b>{c.short}</b><span>{c.province} · MST {c.taxCode}</span></div>
                ))}
              </div>
              <p className="lp-mock-note">Doanh nghiệp thật, nguồn đăng ký công khai</p>
            </div>
          </div>
        </div>
      </section>

      {/* SỐ LIỆU THẬT */}
      <section className="stats-band" aria-label="Số liệu tổng quan">
        <div className="container">
          <div><b>{stats ? fmt(stats.companies) : '—'}</b><span>Doanh nghiệp trong danh bạ</span></div>
          <div><b>{stats ? fmt(stats.withEmail) : '—'}</b><span>Có địa chỉ email</span></div>
          <div><b>{PROVINCE_COUNT}</b><span>Tỉnh / thành phố được phủ</span></div>
        </div>
      </section>

      {/* VẤN ĐỀ */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow dark">Vì sao cần RZVAEL</p>
            <h2>Dữ liệu doanh nghiệp không nên nằm rải rác</h2>
            <p>Ba vấn đề phổ biến khiến đội kinh doanh và đối tác mất thời gian mỗi tuần.</p>
          </div>
          <div className="grid3">
            {PAIN.map(([icon, title, text]) => (
              <article className="feature" key={title}>
                <span className="icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* TOUR SẢN PHẨM */}
      <section id="tour" className="section alt">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow dark">Trải nghiệm sản phẩm</p>
            <h2>Từ danh sách thô đến quyết định rõ ràng</h2>
          </div>

          <div className="tour">
            <div className="tour-text">
              <p className="eyebrow dark">01 · Tra cứu</p>
              <h3>Tìm đúng doanh nghiệp trong vài giây</h3>
              <p>Gõ tên, địa chỉ hoặc ngành nghề, chọn tỉnh thành và bật bộ lọc có email hoặc số điện thoại. Nhấn vào một doanh nghiệp để mở hồ sơ.</p>
              <Link href="/doanh-nghiep" className="small strong">Mở danh bạ →</Link>
            </div>
            <div className="tour-visual" aria-hidden="true">
              <div className="lp-mock-search"><span>🔍 Ngành xây dựng · Hải Phòng</span><span className="lp-pill">Có email</span></div>
              <div className="lp-mock-cards">
                {FEATURED.map(c => (
                  <div key={c.taxCode}><b>{c.short}</b><span>{c.category} · {c.province}</span></div>
                ))}
              </div>
            </div>
          </div>

          <div className="tour flip">
            <div className="tour-text">
              <p className="eyebrow dark">02 · Hồ sơ chi tiết</p>
              <h3>Mỗi doanh nghiệp có một hồ sơ đầy đủ</h3>
              <p>Email, số điện thoại, website, địa chỉ, tỉnh / thành và vùng, cùng thời điểm cập nhật. Hồ sơ đánh dấu rõ kênh liên hệ nào đang có và liệt kê các doanh nghiệp cùng ngành.</p>
              <Link href="/doanh-nghiep" className="small strong">Xem hồ sơ mẫu →</Link>
            </div>
            <div className="tour-visual" aria-hidden="true">
              <div className="detail-chips">
                {['Email', 'Điện thoại', 'Website', 'Địa chỉ'].map(l => <span key={l} className="chip-ok">✓ {l}</span>)}
              </div>
              <div className="lp-mock-cards">
                <div><b>{FEATURED[0].short}</b><span>{FEATURED[0].category} · {FEATURED[0].province}</span></div>
                <div><b>Cùng ngành</b><span>{FEATURED[1].short} · {FEATURED[2].short}</span></div>
              </div>
            </div>
          </div>

          <div className="tour">
            <div className="tour-text">
              <p className="eyebrow dark">03 · Xuất dữ liệu</p>
              <h3>Xuất đúng danh sách bạn đang xem</h3>
              <p>Thành viên đăng nhập có thể xuất CSV theo bộ lọc hiện tại, mở tốt trong Excel và sẵn sàng đưa vào CRM hoặc chiến dịch email.</p>
              <Link href="/signup" className="small strong">Tạo tài khoản →</Link>
            </div>
            <div className="tour-visual" aria-hidden="true">
              <div className="lp-mock-kpis">
                <div><b>CSV</b><span>theo bộ lọc</span></div>
                <div><b>Excel</b><span>mở ngay</span></div>
              </div>
              <div className="lp-mock-chart">
                {[30, 50, 42, 66, 58, 80, 64, 90].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TÍNH NĂNG */}
      <section id="tinh-nang" className="section">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow dark">Tính năng</p>
            <h2>Mọi thứ để tìm và kết nối doanh nghiệp</h2>
            <p>Từ tra cứu đến xuất dữ liệu, RZVAEL gói gọn quy trình trong một giao diện đơn giản.</p>
          </div>
          <div className="grid3">
            {FEATURES.map(([icon, title, text]) => (
              <article className="feature" key={title}>
                <span className="icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* QUY TRÌNH */}
      <section id="cach-hoat-dong" className="section alt">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow dark">Quy trình</p>
            <h2>Cách RZVAEL hoạt động</h2>
            <p>Bốn bước từ tìm kiếm đến kết nối thực tế.</p>
          </div>
          <ol className="steps">
            {STEPS.map(([title, text], i) => (
              <li key={title}><span className="num">{i + 1}</span><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      {/* KẾT NỐI */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow dark">Kết nối</p>
            <h2>Quản lý và nhân sự cùng tìm nhau trên một nơi</h2>
            <p>Hồ sơ rõ ràng và lời mời kết nối có lời nhắn để đưa đúng người vào đúng cuộc trao đổi.</p>
          </div>
          <div className="grid3">
            {[
              ['users', 'Hồ sơ quản lý & nhân sự', 'Chức danh, công ty và khu vực hoạt động. Bạn quyết định khi nào hồ sơ được hiển thị.'],
              ['mail', 'Lời mời có lời nhắn', 'Gửi lời mời kèm mục đích ngắn gọn. Chỉ trao đổi thông tin liên hệ khi lời mời được chấp nhận.'],
              ['check', 'Chia sẻ có kiểm soát', 'Thông tin liên hệ cá nhân không hiển thị công khai. Hai bên chỉ thấy nhau sau khi kết nối.'],
            ].map(([icon, title, text]) => (
              <article className="feature" key={title}>
                <span className="icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="row" style={{ marginTop: 28, justifyContent: 'center' }}>
            <Link href="/signup" className="btn primary">Tạo hồ sơ kết nối</Link>
          </div>
        </div>
      </section>

      {/* ỨNG DỤNG */}
      <section className="section alt">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow dark">Ứng dụng</p>
            <h2>RZVAEL dành cho ai?</h2>
          </div>
          <div className="grid3">
            {USECASES.map(([icon, title, text]) => (
              <article className="feature" key={title}>
                <span className="icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BẢO MẬT */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow dark">Bảo mật</p>
            <h2>Bảo vệ thông tin của bạn</h2>
            <p>Quyền truy cập được kiểm soát ở mọi lớp. Bạn luôn biết thông tin nào đang hiển thị và ai được xem.</p>
          </div>
          <div className="trust-grid">
            {TRUST.map(([icon, title, text]) => (
              <article className="trust" key={title}>
                <span className="icon"><Icon name={icon} /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="section alt">
        <div className="container narrow">
          <div className="section-head"><p className="eyebrow dark">Hỏi đáp</p><h2>Câu hỏi thường gặp</h2></div>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA CUỐI */}
      <section className="cta-band">
        <div className="container row between">
          <div>
            <h2>Sẵn sàng khám phá dữ liệu doanh nghiệp?</h2>
            <p>Bắt đầu xem danh bạ ngay. Tạo tài khoản khi bạn cần xuất dữ liệu hoặc kết nối.</p>
          </div>
          <div className="row">
            <Link href="/doanh-nghiep" className="btn primary lg">Xem danh bạ</Link>
            <Link href="/contact" className="btn outline-light lg">Liên hệ chúng tôi</Link>
          </div>
        </div>
      </section>
    </>
  );
}
