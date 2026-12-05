import Link from 'next/link';
import { fmt } from '@/lib/format';

// Màu theo vùng, dùng chung cho biểu đồ tròn, sơ đồ và bảng.
export const REGION_COLOR = { 'Bắc': '#0e4f4a', 'Trung': '#14a38f', 'Nam': '#e0a526', 'Chưa xác định': '#c9d4d7' };

const pctText = n => `${n.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;

// Chia hình chữ nhật (đơn vị %) theo giá trị: mỗi nhánh chia đôi tổng, luân phiên ngang / dọc.
function tile(items, x, y, w, h, out) {
  if (!items.length) return;
  if (items.length === 1) { out.push({ ...items[0], x, y, w, h }); return; }
  const total = items.reduce((s, i) => s + i.count, 0);
  let acc = 0, k = 0;
  while (k < items.length - 1 && acc + items[k].count <= total / 2) { acc += items[k].count; k++; }
  if (k === 0) { acc = items[0].count; k = 1; }
  const a = items.slice(0, k), b = items.slice(k);
  const f = acc / total;
  if (w >= h) {
    tile(a, x, y, w * f, h, out);
    tile(b, x + w * f, y, w * (1 - f), h, out);
  } else {
    tile(a, x, y, w, h * f, out);
    tile(b, x, y + h * f, w, h * (1 - f), out);
  }
}

function Kpi({ value, label, sub }) {
  return (
    <div className="st-kpi">
      <b>{value}</b>
      <span>{label}</span>
      {sub && <small className="muted">{sub}</small>}
    </div>
  );
}

function Section({ id, title, desc, children }) {
  return (
    <section className="card st-section" id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      {desc && <p className="muted st-desc">{desc}</p>}
      {children}
    </section>
  );
}

function Pie({ s }) {
  const segs = [
    ...s.regions.map(r => ({ name: r.name, count: r.count, pct: pct(r.count, s.total) })),
    { name: 'Chưa xác định', count: s.unknown, pct: pct(s.unknown, s.total) },
  ];
  let acc = 0;
  const stops = segs.filter(x => x.count > 0).map(x => {
    const start = acc; acc += x.pct;
    return `${REGION_COLOR[x.name]} ${start}% ${acc}%`;
  });
  const bg = stops.length ? `conic-gradient(${stops.join(', ')})` : 'var(--line)';
  return (
    <div className="st-pie-wrap">
      <div className="st-pie" style={{ background: bg }} role="img"
        aria-label={segs.map(x => `${x.name}: ${pctText(x.pct)}`).join('; ')}>
        <div className="st-pie-hole"><b>{fmt(s.total)}</b><span>doanh nghiệp</span></div>
      </div>
      <table className="tbl st-legend">
        <thead><tr><th>Vùng</th><th>Số DN</th><th>Tỷ trọng</th></tr></thead>
        <tbody>
          {segs.map(x => (
            <tr key={x.name}>
              <td><i className="st-dot" style={{ background: REGION_COLOR[x.name] }} />{x.name}</td>
              <td>{fmt(x.count)}</td>
              <td>{pctText(x.pct)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function pct(part, whole) { return whole ? (part / whole) * 100 : 0; }

function Treemap({ provinces }) {
  const items = provinces.filter(p => p.count > 0);
  if (!items.length) return <p className="muted">Chưa có doanh nghiệp nào được xác định tỉnh / thành.</p>;
  const out = [];
  tile(items, 0, 0, 100, 100, out);
  return (
    <div className="st-tree" role="img" aria-label="Sơ đồ diện tích theo số doanh nghiệp từng tỉnh thành">
      {out.map(t => (
        <Link key={t.name} href={`/doanh-nghiep?q=${encodeURIComponent(t.short)}`} className="st-tile"
          title={`${t.name}: ${fmt(t.count)} doanh nghiệp (${pctText(t.share)})`}
          style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.w}%`, height: `${t.h}%`, background: REGION_COLOR[t.region] }}>
          {t.w * t.h > 90 && (
            <>
              <b>{t.short}</b>
              <span>{fmt(t.count)} · {pctText(t.share)}</span>
            </>
          )}
        </Link>
      ))}
    </div>
  );
}

function Bars({ items, max, valueText }) {
  const top = max || 1;
  return (
    <ul className="hbars">
      {items.map(it => (
        <li key={it.label}>
          <div className="hbar-top">
            <span>{it.label}</span>
            <b>{valueText(it)}</b>
          </div>
          <span className="meter"><i style={{ width: `${(it.value / top) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}

export default function StatsView({ s }) {
  if (s.total === 0) {
    return (
      <div className="card empty">
        <h2>Chưa có dữ liệu</h2>
        <p className="muted">Quản trị viên cần tải doanh nghiệp lên để thống kê hiển thị tại đây.</p>
      </div>
    );
  }

  const top10 = s.provinces.filter(p => p.count > 0).slice(0, 10);
  const maxTop = top10[0]?.count || 1;
  const kwMax = s.keywords[0]?.count || 1;
  const catMax = s.categories[0]?.count || 1;

  return (
    <div className="st">
      <div className="st-kpis">
        <Kpi value={fmt(s.total)} label="Doanh nghiệp" />
        <Kpi value={`${s.covered}/${s.provinceTotal}`} label="Tỉnh / thành có dữ liệu" sub={s.uncovered ? `${s.uncovered} tỉnh chưa có` : 'Đủ 34 tỉnh / thành'} />
        <Kpi value={pctText(s.coverage.email)} label="Có email" sub={`${fmt(Math.round(s.total * s.coverage.email / 100))} doanh nghiệp`} />
        <Kpi value={pctText(s.coverage.phone)} label="Có số điện thoại" sub={`${fmt(Math.round(s.total * s.coverage.phone / 100))} doanh nghiệp`} />
        <Kpi value={pctText(100 - s.unknownPct)} label="Xác định được tỉnh" sub={`${fmt(s.unknown)} địa chỉ chưa khớp`} />
      </div>

      <div className="st-grid">
        <Section id="vung" title="Cơ cấu theo vùng" desc="Tỷ trọng doanh nghiệp theo ba vùng. Phần xám là doanh nghiệp có địa chỉ chưa khớp tỉnh / thành.">
          <Pie s={s} />
        </Section>

        <Section id="top" title="Top 10 tỉnh / thành" desc="Tỉnh / thành có số doanh nghiệp nhiều nhất.">
          {top10.length ? (
            <Bars items={top10.map(p => ({ label: p.short, value: p.count, share: p.share }))} max={maxTop}
              valueText={it => <>{fmt(it.value)} <small className="muted">· {pctText(it.share)}</small></>} />
          ) : <p className="muted">Chưa có dữ liệu.</p>}
        </Section>
      </div>

      <Section id="so-do" title="Sơ đồ phân bố" desc="Mỗi ô là một tỉnh / thành, diện tích tỷ lệ với số doanh nghiệp. Màu theo vùng. Nhấn để xem danh sách.">
        <div className="st-legend-row">
          {['Bắc', 'Trung', 'Nam'].map(r => (
            <span key={r}><i className="st-dot" style={{ background: REGION_COLOR[r] }} />Vùng {r}</span>
          ))}
        </div>
        <Treemap provinces={s.provinces} />
      </Section>

      <Section id="bang" title="Bảng chi tiết 34 tỉnh / thành" desc="Sắp xếp theo số doanh nghiệp. Tỷ lệ email và điện thoại tính trên số doanh nghiệp của từng tỉnh.">
        <div className="st-table-wrap">
          <table className="tbl st-table">
            <thead>
              <tr>
                <th>#</th><th>Tỉnh / thành</th><th>Vùng</th><th>Số DN</th><th>Tỷ trọng</th>
                <th>Có email</th><th>Có SĐT</th><th>Có website</th><th>Phân bố</th>
              </tr>
            </thead>
            <tbody>
              {s.provinces.map((p, i) => (
                <tr key={p.name} className={p.count === 0 ? 'st-zero' : ''}>
                  <td>{i + 1}</td>
                  <td><Link href={`/doanh-nghiep?q=${encodeURIComponent(p.short)}`}>{p.short}</Link></td>
                  <td>{p.region}</td>
                  <td><b>{fmt(p.count)}</b></td>
                  <td>{pctText(p.share)}</td>
                  <td>{p.count ? pctText(p.emailPct) : '—'}</td>
                  <td>{p.count ? pctText(p.phonePct) : '—'}</td>
                  <td>{p.count ? pctText(p.webPct) : '—'}</td>
                  <td className="st-bar-cell"><span className="meter"><i style={{ width: `${(p.count / (s.provinces[0].count || 1)) * 100}%` }} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <div className="st-grid">
        <Section id="lien-he" title="Độ đầy đủ thông tin liên hệ" desc="Tỷ lệ doanh nghiệp có từng loại thông tin, trên tổng số doanh nghiệp.">
          <Bars
            items={[
              { label: 'Email', value: s.coverage.email },
              { label: 'Số điện thoại', value: s.coverage.phone },
              { label: 'Website', value: s.coverage.web },
            ]}
            max={100}
            valueText={it => pctText(it.value)}
          />
        </Section>

        <Section id="chi-so" title="Chỉ số đo lường" desc="Các chỉ số tổng hợp để đánh giá độ phủ và mức tập trung của dữ liệu.">
          <table className="tbl">
            <tbody>
              <tr><td>Tổng doanh nghiệp</td><td><b>{fmt(s.total)}</b></td></tr>
              <tr><td>Doanh nghiệp xác định được tỉnh / thành</td><td><b>{fmt(s.mapped)}</b> <small className="muted">({pctText(100 - s.unknownPct)})</small></td></tr>
              <tr><td>Tỉnh / thành dẫn đầu</td><td><b>{s.top ? s.top.short : '—'}</b></td></tr>
              <tr><td>Ba tỉnh / thành dẫn đầu chiếm</td><td><b>{pctText(s.top3Pct)}</b> <small className="muted">của tổng</small></td></tr>
              <tr><td>Trung bình mỗi tỉnh có dữ liệu</td><td><b>{fmt(s.avgPerCovered)}</b> doanh nghiệp</td></tr>
              <tr><td>Tỉnh / thành chưa có doanh nghiệp</td><td><b>{s.uncovered}</b></td></tr>
              <tr><td>Số ngành nghề khác nhau</td><td><b>{fmt(s.distinctCategories)}</b></td></tr>
            </tbody>
          </table>
        </Section>
      </div>

      <div className="st-grid">
        <Section id="tu-khoa" title="Từ khóa nổi bật" desc="Các từ xuất hiện nhiều nhất trong ngành nghề. Nhấn một từ để tra cứu doanh nghiệp tương ứng.">
          <form action="/doanh-nghiep" method="get" className="st-kw-form" role="search">
            <input type="search" name="q" placeholder="Nhập từ khóa, ví dụ: vận tải, xây dựng…" aria-label="Tìm theo từ khóa" />
            <button className="primary" type="submit">Tìm</button>
          </form>
          {s.keywords.length ? (
            <div className="st-cloud">
              {s.keywords.map(k => (
                <Link key={k.word} href={`/doanh-nghiep?q=${encodeURIComponent(k.word)}`} className="st-kw"
                  title={`${fmt(k.count)} doanh nghiệp`}
                  style={{ fontSize: `${12 + (k.count / kwMax) * 12}px`, opacity: 0.55 + 0.45 * (k.count / kwMax) }}>
                  {k.word}
                </Link>
              ))}
            </div>
          ) : <p className="muted">Chưa đủ dữ liệu ngành nghề.</p>}
        </Section>

        <Section id="nganh" title="Top ngành nghề" desc="Mười ngành nghề có nhiều doanh nghiệp nhất.">
          {s.categories.length ? (
            <Bars items={s.categories.map(c => ({ label: c.label, value: c.count, pct: c.pct }))} max={catMax}
              valueText={it => <>{fmt(it.value)} <small className="muted">· {pctText(it.pct)}</small></>} />
          ) : <p className="muted">Chưa có dữ liệu ngành nghề.</p>}
        </Section>
      </div>

      <p className="muted st-foot">Số liệu tính trên dữ liệu công khai hiện có và làm mới tối đa mỗi 10 phút. Doanh nghiệp chưa khớp tỉnh / thành được tính riêng, không đoán vị trí.</p>
    </div>
  );
}
