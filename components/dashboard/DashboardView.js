import Link from 'next/link';
import Icon from '@/components/Icon';
import { fmt, dateVi } from '@/lib/format';

const C = 2 * Math.PI * 40; // chu vi vòng tròn r=40 (biểu đồ donut)

function Donut({ value, label, sub }) {
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 100 100" width="132" height="132" role="img" aria-label={`${label}: ${value}%`}>
        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--line)" strokeWidth="11" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent)" strokeWidth="11"
          strokeLinecap="round" strokeDasharray={`${(value / 100) * C} ${C}`} transform="rotate(-90 50 50)" />
        <text x="50" y="54" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--brand)">{value}%</text>
      </svg>
      <div>
        <b>{label}</b>
        <p className="muted">{sub}</p>
      </div>
    </div>
  );
}

function Bars({ items, empty, href }) {
  if (!items.length) return <p className="muted">{empty}</p>;
  const max = items[0].count || 1;
  return (
    <ul className="hbars">
      {items.map(it => (
        <li key={it.label}>
          <div className="hbar-top">
            <span>{href ? <Link href={`${href}${encodeURIComponent(it.label)}`}>{it.label}</Link> : it.label}</span>
            <b>{fmt(it.count)} <small className="muted">· {it.pct}%</small></b>
          </div>
          <span className="meter"><i style={{ width: `${(it.count / max) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}

const QUICK = [
  ['search', 'Tra cứu doanh nghiệp', '/doanh-nghiep', 'Tìm và lọc danh bạ'],
  ['download', 'Xuất danh sách CSV', '/doanh-nghiep', 'Chọn bộ lọc rồi xuất'],
  ['check', 'Doanh nghiệp đã lưu', '/app/da-luu', 'Danh sách theo dõi của bạn'],
  ['list', 'Changelog', '/changelog', 'Cập nhật phiên bản mới nhất'],
];

export default function DashboardView({ name, isAdmin, data }) {
  const { total, newWeek, withEmail, withPhone, coverage, topCategories, topProvinces, mappedProvinces, unknownProv, imports, lastImport } = data;
  const empty = total === 0;
  const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });

  const kpis = [
    ['building', 'Tổng doanh nghiệp', fmt(total), `${fmt(mappedProvinces)} tỉnh / thành được nhận diện`],
    ['sync', 'Thêm trong 7 ngày', fmt(newWeek), 'Doanh nghiệp mới xuất hiện'],
    ['mail', 'Có email', fmt(withEmail), `${coverage.email}% danh bạ`],
    ['phone', 'Có số điện thoại', fmt(withPhone), `${coverage.phone}% danh bạ`],
  ];

  return (
    <div className="dash">
      <header className="dash-head">
        <div>
          <p className="eyebrow dark">{today}</p>
          <h1>Xin chào, {name}</h1>
          <p className="muted">Đây là tình hình dữ liệu doanh nghiệp của bạn hôm nay.</p>
        </div>
        <div className="qa-row">
          {QUICK.map(([icon, label, href]) => (
            <Link key={label} href={href} className="qa">
              <span className="qa-ic"><Icon name={icon} size={18} /></span>
              <span>{label}</span>
            </Link>
          ))}
          {isAdmin && (
            <Link href="/app/upload" className="qa qa-admin">
              <span className="qa-ic"><Icon name="sync" size={18} /></span>
              <span>Tải dữ liệu lên</span>
            </Link>
          )}
        </div>
      </header>

      {empty ? (
        <section className="card onboard">
          <h2>Bắt đầu với RZVAEL</h2>
          <p className="muted">Chưa có dữ liệu nào trong hệ thống. Ba bước để có danh bạ đầu tiên:</p>
          <ol className="steps-mini">
            <li><b>Nhập dữ liệu</b><span>{isAdmin ? 'Tải file CSV/JSON tại mục Tải lên.' : 'Nhờ quản trị viên tải file CSV/JSON hoặc đồng bộ từ ứng dụng desktop.'}</span></li>
            <li><b>Kiểm tra chất lượng</b><span>Xem tỉ lệ có email và số điện thoại ngay trên trang này.</span></li>
            <li><b>Khai thác</b><span>Tra cứu, lọc theo tỉnh thành và xuất danh sách theo nhu cầu.</span></li>
          </ol>
        </section>
      ) : (
        <>
          <section className="kpis" aria-label="Chỉ số chính">
            {kpis.map(([icon, label, value, sub]) => (
              <article className="card kpi" key={label}>
                <span className="kpi-ic"><Icon name={icon} size={20} /></span>
                <span className="kpi-label">{label}</span>
                <b className="kpi-value">{value}</b>
                <span className="kpi-sub">{sub}</span>
              </article>
            ))}
          </section>

          <section className="dash-grid">
            <article className="card">
              <h2>Chất lượng hồ sơ</h2>
              <p className="muted small">Tỉ lệ bản ghi có đủ thông tin để liên hệ.</p>
              <div className="quality">
                <Donut value={coverage.complete} label="Đủ email & SĐT" sub="Có thể liên hệ đa kênh" />
                <div className="cov-list">
                  {[['Email', coverage.email], ['Số điện thoại', coverage.phone], ['Website', coverage.website], ['Địa chỉ', coverage.address]].map(([l, v]) => (
                    <div key={l}>
                      <div className="hbar-top"><span>{l}</span><b>{v}%</b></div>
                      <span className="meter"><i style={{ width: `${v}%` }} /></span>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <article className="card">
              <div className="row between">
                <h2>Ngành nghề nổi bật</h2>
                <Link href="/doanh-nghiep" className="small">Xem tất cả →</Link>
              </div>
              <p className="muted small">Top {topCategories.length} ngành theo số doanh nghiệp.</p>
              <Bars items={topCategories} empty="Chưa có dữ liệu ngành." href="/doanh-nghiep?q=" />
            </article>

            <article className="card">
              <div className="row between">
                <h2>Địa bàn tập trung</h2>
                <Link href="/doanh-nghiep" className="small">Tra cứu →</Link>
              </div>
              <p className="muted small">Số doanh nghiệp theo tỉnh / thành. {unknownProv > 0 ? `${fmt(unknownProv)} bản ghi chưa xác định được địa bàn.` : ''}</p>
              <Bars items={topProvinces} empty="Chưa xác định được địa bàn nào từ địa chỉ." href="/doanh-nghiep?q=" />
            </article>

            <article className="card">
              <h2>Lần nhập gần đây</h2>
              {lastImport ? (
                <p className="muted small">Lần gần nhất: {dateVi(lastImport.created_at)} · {fmt(lastImport.total_rows)} dòng</p>
              ) : <p className="muted small">Chưa có lần nhập nào.</p>}
              {imports.length ? (
                <div className="tbl" style={{ marginTop: 10 }}>
                  <table>
                    <thead><tr><th>Nguồn</th><th>Thời gian</th><th>Mới</th><th>Cập nhật</th></tr></thead>
                    <tbody>
                      {imports.map(i => (
                        <tr key={i.id}>
                          <td>{i.filename || (i.source === 'scan' ? 'Quét desktop' : 'Tải lên')}</td>
                          <td className="muted">{dateVi(i.created_at)}</td>
                          <td>{fmt(i.new_rows)}</td>
                          <td>{fmt(i.updated_rows)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
              <Link href="/changelog" className="small" style={{ display: 'inline-block', marginTop: 10 }}>Xem toàn bộ changelog →</Link>
            </article>
          </section>
        </>
      )}
    </div>
  );
}
