// Đọc CSV (có ngoặc kép, xuống dòng trong ô) và chuẩn hóa thành danh sách doanh nghiệp.
// Mỗi doanh nghiệp giữ `raw`: toàn bộ cột gốc của file.

export function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const BAD_EXT = /\.(png|jpe?g|gif|webp|svg|css|js)$/i;

export function extractEmails(s) {
  const found = String(s ?? '').match(EMAIL_RE) || [];
  return [...new Set(found.map(e => e.toLowerCase()).filter(e => !BAD_EXT.test(e)))];
}

function normalize(o) {
  const g = (...keys) => {
    for (const k of keys) if (o[k] != null && String(o[k]).trim() !== '') return String(o[k]).trim();
    return '';
  };
  return {
    company: g('title', 'company'),
    emails: extractEmails(Array.isArray(o.emails) ? o.emails.join(' ') : o.emails),
    phone: g('phone'),
    website: g('website'),
    address: g('address'),
    category: g('category'),
    rating: g('review_rating', 'rating'),
    link: g('link'),
    raw: o,
  };
}

// Trả về { leads, total }. Loại dòng thiếu tên và dòng trùng (theo link, hoặc tên + địa chỉ).
export function parseLeads(text, filename) {
  let objs;
  if (/\.json$/i.test(filename)) {
    const j = JSON.parse(text);
    objs = Array.isArray(j) ? j : [j];
  } else {
    const rows = parseCSV(text);
    if (rows.length < 2) return { leads: [], total: 0 };
    const h = rows[0].map(x => x.trim());
    objs = rows.slice(1)
      .filter(r => r.length >= h.length / 2)
      .map(r => {
        const o = {};
        h.forEach((k, j) => { if (k) o[k] = (r[j] ?? '').trim(); });
        return o;
      });
  }
  const seen = new Set(), leads = [];
  for (const o of objs) {
    const l = normalize(o);
    if (!l.company) continue;
    const key = (l.link || l.company + '|' + l.address).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    l.id = key;
    leads.push(l);
  }
  return { leads, total: objs.length };
}
