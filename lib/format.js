export const fmt = n => Number(n || 0).toLocaleString('vi-VN');

export const dateVi = d => (d ? new Date(d).toLocaleString('vi-VN') : '—');

// Chỉ cho phép link http(s) để tránh javascript: trong dữ liệu quét về.
export const safeUrl = u => (/^https?:\/\//i.test(u || '') ? u : '#');

export const shortSite = u => (u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

// Ô CSV an toàn: bọc ngoặc kép, nhân đôi dấu ngoặc.
export const csvCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
