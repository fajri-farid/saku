import { memo } from 'react';
import type { Profile } from '../lib/library';
import { hasMacNotch } from '../lib/chassis';
import { foldableGeometry, mobileCutout } from '../lib/hardware';

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export const DeviceGlyph = memo(function DeviceGlyph({ device }: { device: Profile }) {
  const { category, width, height, inner, round, body, name } = device;

  if (category === 'Phone') {
    const h = 25;
    const w = body === 'classic' ? 12 : clamp(h * width / height + 0.7, 11.5, 13.5);
    const x = (40 - w) / 2;
    const y = 2.5;
    const rx = name === 'Galaxy S24 Ultra' ? .6 : body === 'ultra' ? 1.5 : body === 'classic' ? 2.2 : 3;
    const cutout = mobileCutout(device);
    return <svg className="device-glyph" viewBox="0 0 40 30" aria-hidden="true">
      <rect x={x} y={y} width={w} height={h} rx={rx} className="glyph-screen" />
      <path d={`M${x + w + .6} 10v3 M${x - .6} 8v4`} strokeWidth=".8" />
      {(cutout === 'island' || cutout === 'compact') &&
        <rect className="glyph-fill" x={cutout === 'compact' ? 18.2 : 17.6} y={y + 2} width={cutout === 'compact' ? 3.6 : 4.8} height={1.5} rx={0.75} />}
      {cutout === 'notch' &&
        <path className="glyph-fill" d={`M17 ${y} H23 V${y + 1.5} A1 1 0 0 1 22 ${y + 2.3} H18 A1 1 0 0 1 17 ${y + 1.5} Z`} />}
      {cutout === 'drop' &&
        <path className="glyph-fill" d={`M18.3 ${y} H21.7 Q20 ${y + 3.2} 18.3 ${y} Z`} />}
      {(cutout === 'camera' || cutout === 'ultra') &&
        <circle className="glyph-fill" cx={20} cy={y + 2.5} r={0.95} />}
      {body === 'classic' && <>
        <line x1={x} y1={y + 3.4} x2={x + w} y2={y + 3.4} strokeWidth={0.9} />
        <line x1={x} y1={y + h - 3.6} x2={x + w} y2={y + h - 3.6} strokeWidth={0.9} />
        <circle cx={20} cy={y + h - 1.8} r={0.95} strokeWidth={0.9} />
      </>}
    </svg>;
  }

  if (category === 'Tablet') {
    const h = 25;
    const w = clamp(Math.round(h * (width / height)), 16, 22);
    const x = (40 - w) / 2;
    const y = 2.5;
    return <svg className="device-glyph" viewBox="0 0 40 30" aria-hidden="true">
      <rect x={x} y={y} width={w} height={h} rx={2.2} className="glyph-screen" />
      {name === 'Galaxy Tab S9 Ultra'
        ? <rect className="glyph-fill" x={x + w - 1.2} y="12" width="1.3" height="6" rx=".5" />
        : <circle className="glyph-fill" cx={20} cy={y + 1.9} r={0.7} />}
      {/^iPad (mini \(5th|\(9th)/.test(name) && <circle cx="20" cy="25.5" r=".85" strokeWidth=".7" />}
    </svg>;
  }

  if (category === 'Foldable') {
    const { surface, laptopFold, cutout, outerRadius } = foldableGeometry(device, true);
    const panel = inner ?? device;
    const ratio = panel.width / panel.height;
    const w = Math.min(32, 24 * ratio);
    const h = w / ratio;
    const x = 20 - w / 2;
    const y = 15 - h / 2;
    if (surface) return <svg className="device-glyph" viewBox="0 0 40 30" aria-hidden="true">
      {[5.5, 21.2].map(left => <g key={left}>
        <rect x={left} y="4" width="13.3" height="22" rx="1.7" className="glyph-screen" />
        <path d={`M${left} 6h13.3 M${left} 24h13.3`} strokeWidth=".8" />
      </g>)}
      <path d="M19 5h2M19 25h2" strokeWidth="2" />
    </svg>;
    const r = clamp(outerRadius[0] * h / panel.height, 1, 3);
    const tilt = laptopFold ? 0 : 2;
    const hinge = 20 - tilt;
    const right = 40 - x;
    return <svg className="device-glyph" viewBox="0 0 40 30" aria-hidden="true">
      <path fill="currentColor" fillOpacity=".16" d={`M${hinge} ${y} L${x + r} ${y + tilt}
        Q${x} ${y + tilt} ${x} ${y + tilt + r} V${y + h - tilt - r}
        Q${x} ${y + h - tilt} ${x + r} ${y + h - tilt} L${hinge} ${y + h} Z`} />
      <path className="glyph-screen" d={`M${hinge} ${y} H${right - r} Q${right} ${y} ${right} ${y + r}
        V${y + h - r} Q${right} ${y + h} ${right - r} ${y + h} H${hinge} Z`} />
      {cutout === 'corner-right' && <circle className="glyph-fill" cx={20 + w / 2 - 2.6} cy={y + 2.9} r=".85" />}
      {cutout === 'udc' && <circle className="glyph-fill" cx={20 + w / 4} cy={y + 3.1} r=".7" opacity=".5" />}
      {laptopFold && <path d="M18.8 3.4v23.2M21.2 3.4v23.2" opacity=".35" strokeWidth=".7" />}
    </svg>;
  }

  if (category === 'Laptop') {
    const h = 26 * height / width;
    return <svg className="device-glyph" viewBox="0 0 40 30" aria-hidden="true">
      <rect x="7" y={22 - h} width="26" height={h} rx="1.5" className="glyph-screen" />
      {hasMacNotch(device)
        ? <rect x="18" y={22 - h} width="4" height="1.55" rx=".55" className="glyph-fill" />
        : <circle cx="20" cy={23.5 - h} r=".5" className="glyph-fill" />}
      <path className="glyph-fill" d="M3.5 22H17q0 1 1 1h4q1 0 1-1h13.5q0 2.6-2.8 2.6H6.3Q3.5 24.6 3.5 22" />
    </svg>;
  }

  if (category === 'Monitor' || category === 'TV') {
    const tv = category === 'TV';
    const ratio = width / height;
    const wide = ratio > 2.15;
    const w = Math.min(tv ? 32 : wide ? 35 : 28, ratio * 21);
    const h = w / ratio;
    const y = (26 - h) / 2;
    return <svg className="device-glyph" viewBox="0 0 40 30" aria-hidden="true">
      <rect className="glyph-screen" x={20 - w / 2} y={y} width={w} height={h} rx=".9" />
      <g transform={`translate(20 ${y + h})`}>
        {tv ? <path d="M-12 0l-2.6 3M12 0l2.6 3" /> : <>
          <path d="M0 0v3.8" strokeWidth="2.2" />
          <path d={wide ? 'M-9 5.4L0 3.6l9 1.8' : 'M-5 4h10'} />
        </>}
      </g>
    </svg>;
  }

  const ultra = device.id === 'watch-apple-watch-ultra-2';
  return <svg className="device-glyph" viewBox="0 0 40 30" aria-hidden="true">
    <path d="M14.8 6.6L16 2h8l1.2 4.6M14.8 23.4L16 28h8l1.2-4.6" />
    {round
      ? <circle className="glyph-screen" cx="20" cy="15" r="9" />
      : <rect className="glyph-screen" x="12" y="6" width="16" height="18" rx={ultra ? 3.8 : 5} />}
    {ultra && <path d="M28 10h1.5v10H28M11 13v4" />}
    <path d={round ? 'M29 11l.7 2.4' : 'M29 11v2.5'} strokeWidth="2" />
  </svg>;
});
