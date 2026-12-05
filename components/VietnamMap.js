'use client';

import { PROVINCES } from '@/lib/provinces';
import { VN_PATH, VN_VIEWBOX, projectPoint } from '@/lib/vn-geo';
import { fmt } from '@/lib/format';

// Bản đồ Việt Nam tự dựng bằng SVG: không phụ thuộc dịch vụ bản đồ bên ngoài.
// counts: số doanh nghiệp theo tên tỉnh. selected: tên tỉnh đang chọn. onSelect(name | null).
export default function VietnamMap({ counts = {}, selected = null, onSelect }) {
  const max = Math.max(1, ...Object.values(counts));
  const pick = name => onSelect?.(name === selected ? null : name);

  return (
    <svg
      className="vn-svg"
      viewBox={VN_VIEWBOX}
      role="group"
      aria-label="Bản đồ Việt Nam theo tỉnh thành"
      onClick={() => onSelect?.(null)}
    >
      <path className="vn-land" d={VN_PATH} />
      {PROVINCES.map(p => {
        const [x, y] = projectPoint(p.lng, p.lat);
        const c = counts[p.name] || 0;
        const r = c ? 0.2 + 0.6 * Math.sqrt(c / max) : 0.13;
        const on = selected === p.name;
        const label = `${p.name}: ${fmt(c)} doanh nghiệp`;
        return (
          <g
            key={p.name}
            role="button"
            tabIndex={0}
            aria-label={label}
            aria-pressed={on}
            onClick={e => { e.stopPropagation(); pick(p.name); }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(p.name); }
            }}
          >
            <circle cx={x} cy={y} r={r} className={`vn-dot${c ? '' : ' empty'}${on ? ' on' : ''}`}>
              <title>{label}</title>
            </circle>
            {on && (
              <text x={x + r + 0.12} y={y + 0.12} className="vn-label">{p.short}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
