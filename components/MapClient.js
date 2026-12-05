'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/browser';
import { PROVINCES, PROVINCE_COUNT, countByProvince } from '@/lib/provinces';
import { fmt } from '@/lib/format';
import VietnamMap from '@/components/VietnamMap';

const MAX_ROWS = 20000;
const REGIONS = [['Tất cả', null], ['Bắc', 'Bắc'], ['Trung', 'Trung'], ['Nam', 'Nam']];

// Đọc địa chỉ theo trang, đếm theo tỉnh. Chỉ đọc cột address (được phép cho khách).
async function loadAddresses(sb) {
  const all = [];
  for (let from = 0; from < MAX_ROWS; from += 1000) {
    const { data, error } = await sb.from('leads').select('id, address').order('id').range(from, from + 999);
    if (error) throw new Error(error.message);
    all.push(...data.map(r => r.address || ''));
    if (data.length < 1000) break;
  }
  return all;
}

export default function MapClient() {
  const [sb] = useState(() => createClient());
  const [data, setData] = useState(null);      // { counts, unknown, total }
  const [err, setErr] = useState('');
  const [selected, setSelected] = useState(null);
  const [region, setRegion] = useState(null);

  useEffect(() => {
    let alive = true;
    loadAddresses(sb)
      .then(addresses => { if (alive) setData(countByProvince(addresses)); })
      .catch(e => { if (alive) setErr(e.message || 'Không tải được dữ liệu.'); });
    return () => { alive = false; };
  }, [sb]);

  const rows = useMemo(() => {
    if (!data) return [];
    return PROVINCES
      .filter(p => !region || p.region === region)
      .map(p => ({ ...p, count: data.counts[p.name] || 0 }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'vi'));
  }, [data, region]);

  const mapped = data ? data.total - data.unknown : 0;
  const covered = data ? Object.values(data.counts).filter(c => c > 0).length : 0;
  const maxCount = rows[0]?.count || 1;
  const selP = selected ? PROVINCES.find(p => p.name === selected) : null;
  const selCount = selP && data ? data.counts[selP.name] || 0 : 0;

  return (
    <div className="map-layout">
      <div className="card map-stage">
        <VietnamMap counts={data?.counts || {}} selected={selected} onSelect={setSelected} />
        <div className="map-hint">Nhấn vào điểm hoặc tên tỉnh bên phải để xem chi tiết. Điểm càng lớn là càng nhiều doanh nghiệp.</div>
      </div>

      <aside className="card map-side" aria-label="Thống kê theo tỉnh thành">
        {err && <div className="msg err">{err}</div>}
        {!data && !err && <p className="muted" role="status">Đang tải dữ liệu bản đồ…</p>}
        {data && (
          <>
            <div className="map-kpis">
              <div><b>{fmt(data.total)}</b><span>Doanh nghiệp</span></div>
              <div><b>{fmt(covered)}/{PROVINCE_COUNT}</b><span>Tỉnh / thành có dữ liệu</span></div>
              <div><b>{fmt(mapped)}</b><span>Đã xác định tỉnh</span></div>
            </div>

            {selP && (
              <div className="map-detail">
                <div className="row between">
                  <h2>{selP.name}</h2>
                  <button className="sm" onClick={() => setSelected(null)}>Bỏ chọn</button>
                </div>
                <p className="muted" style={{ margin: '4px 0 10px' }}>
                  {fmt(selCount)} doanh nghiệp · {mapped ? ((selCount / mapped) * 100).toFixed(1) : '0'}% trong tổng số đã xác định
                </p>
                <Link className="btn primary" href={`/doanh-nghiep?q=${encodeURIComponent(selP.q)}`}>
                  Xem danh sách doanh nghiệp
                </Link>
              </div>
            )}

            <div className="region-tabs" role="tablist" aria-label="Lọc theo vùng">
              {REGIONS.map(([label, val]) => (
                <button key={label} role="tab" aria-selected={region === val} className={region === val ? 'on' : ''}
                  onClick={() => setRegion(val)}>{label}</button>
              ))}
            </div>

            <ul className="prov-list">
              {rows.map(p => (
                <li key={p.name}>
                  <button className="prov-btn" aria-pressed={selected === p.name}
                    onClick={() => setSelected(selected === p.name ? null : p.name)}>
                    <span>{p.short}</span>
                    <small>{fmt(p.count)}</small>
                    <span className="meter"><i style={{ width: `${(p.count / maxCount) * 100}%` }} /></span>
                  </button>
                </li>
              ))}
            </ul>

            {data.unknown > 0 && (
              <p className="muted" style={{ fontSize: 12.5, marginTop: 12 }}>
                {fmt(data.unknown)} doanh nghiệp có địa chỉ chưa khớp tỉnh / thành nên chưa hiển thị trên bản đồ. Vị trí là tọa độ trung tâm tỉnh / thành, không phải vị trí chính xác của từng doanh nghiệp.
              </p>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
