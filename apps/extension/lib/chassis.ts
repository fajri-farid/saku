import type { Bezel, Corners } from './hardware';
import type { Profile } from './library';

export type ChassisKind = 'Laptop' | 'Monitor' | 'TV' | 'Watch';

export type LaptopVariant =
  | 'macbook-air-m1'
  | 'macbook-air-m2'
  | 'macbook-air-15'
  | 'macbook-pro-14'
  | 'macbook-pro-16'
  | 'macbook-neo-13'
  | 'generic-compact'
  | 'generic-3-2'
  | 'generic-large';

export type LaptopFinish = 'silver' | 'graphite';

export type MonitorVariant = 'office' | 'modern' | 'ultrawide' | 'portrait';
export type WatchVariant = 'se-40' | 'se-44' | 'series-9' | 'ultra-2' | 'round-s' | 'round-l';

export interface ChassisHead {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: Corners;
}

export interface LaptopChassis {
  variant: LaptopVariant;
  apple: boolean;
  finish: LaptopFinish;
  front: string;
  feet: string;
  hingeHeight: number;
  deckHeight: number;
  lipHeight: number;
  notch: boolean;
  notchWidth: number;
  notchHeight: number;
  chinLabel: string | null;
  numpad: boolean;
}

export interface MonitorChassis {
  variant: MonitorVariant;
  neckPath: string;
  basePath: string;
  neckWidth: number;
  neckHeight: number;
  baseWidth: number;
  baseHeight: number;
  curvedEdge: boolean;
  vStand: boolean;
  osdTicks: boolean;
}

export interface TvChassis {
  footInset: number;
  footSpread: number;
  footWidth: number;
  footHeight: number;
  irWidth: number;
  irHeight: number;
}

export interface WatchChassis {
  variant: WatchVariant;
  round: boolean;
  strapWidth: number;
  band: string;
  lugs: string;
  crown: string;
  guard: string;
  button: string;
  action: string;
  crownX: number;
  crownWidth: number;
  crownHeight: number;
  crownY: number;
  crownGuard: boolean;
  actionButton: boolean;
  finish: 'black' | 'starlight' | 'graphite' | 'titanium' | 'steel' | 'matte-black';
  bandStyle: 'sport-dark' | 'sport-starlight' | 'ocean' | 'classic-dark';
}

export interface ChassisSpec {
  kind: ChassisKind;
  realistic: boolean;
  bezel: Bezel;
  extend: Bezel;
  head: ChassisHead;
  outerWidth: number;
  outerHeight: number;
  innerRadius: Corners;
  outerRadius: Corners;
  maskPath: string;
  laptop?: LaptopChassis;
  monitor?: MonitorChassis;
  tv?: TvChassis;
  watch?: WatchChassis;
}

export function supportsRealisticChassis(item: Profile | undefined): item is Profile & { category: ChassisKind } {
  return !!item && (item.category === 'Laptop' || item.category === 'Monitor' ||
    item.category === 'TV' || item.category === 'Watch');
}

function sameCorners(r: number): Corners {
  return [r, r, r, r];
}

function n(value: number): string {
  return String(Math.round(value * 100) / 100);
}

export function roundedRectPath(x: number, y: number, w: number, h: number, radius: Corners): string {
  const maxR = Math.min(w, h) / 2;
  const tl = Math.max(0, Math.min(maxR, radius[0]));
  const tr = Math.max(0, Math.min(maxR, radius[1]));
  const br = Math.max(0, Math.min(maxR, radius[2]));
  const bl = Math.max(0, Math.min(maxR, radius[3]));
  return [
    `M${n(x + tl)} ${n(y)}`,
    `H${n(x + w - tr)}`,
    tr ? `A${n(tr)} ${n(tr)} 0 0 1 ${n(x + w)} ${n(y + tr)}` : '',
    `V${n(y + h - br)}`,
    br ? `A${n(br)} ${n(br)} 0 0 1 ${n(x + w - br)} ${n(y + h)}` : '',
    `H${n(x + bl)}`,
    bl ? `A${n(bl)} ${n(bl)} 0 0 1 ${n(x)} ${n(y + h - bl)}` : '',
    `V${n(y + tl)}`,
    tl ? `A${n(tl)} ${n(tl)} 0 0 1 ${n(x + tl)} ${n(y)}` : '',
    'Z',
  ].filter(Boolean).join(' ');
}

function circlePath(cx: number, cy: number, r: number): string {
  return `M${n(cx - r)} ${n(cy)} A${n(r)} ${n(r)} 0 1 0 ${n(cx + r)} ${n(cy)} A${n(r)} ${n(r)} 0 1 0 ${n(cx - r)} ${n(cy)} Z`;
}

function polyPath(points: [number, number][]): string {
  return 'M' + points.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L') + ' Z';
}

function ccwPillHole(x: number, y: number, w: number, h: number): string {
  const r = Math.min(w, h) / 2;
  return [
    `M${n(x + w - r)} ${n(y)}`,
    `H${n(x + r)}`,
    `A${n(r)} ${n(r)} 0 0 0 ${n(x)} ${n(y + r)}`,
    `V${n(y + h - r)}`,
    `A${n(r)} ${n(r)} 0 0 0 ${n(x + r)} ${n(y + h)}`,
    `H${n(x + w - r)}`,
    `A${n(r)} ${n(r)} 0 0 0 ${n(x + w)} ${n(y + h - r)}`,
    `V${n(y + r)}`,
    `A${n(r)} ${n(r)} 0 0 0 ${n(x + w - r)} ${n(y)}`,
    'Z',
  ].join(' ');
}

function laptopVariant(item: Profile): LaptopVariant {
  switch (item.id) {
    case 'laptop-macbook-air-13-m1': return 'macbook-air-m1';
    case 'laptop-macbook-air-13-m2': return 'macbook-air-m2';
    case 'laptop-macbook-air-15': return 'macbook-air-15';
    case 'laptop-macbook-pro-14': return 'macbook-pro-14';
    case 'laptop-macbook-pro-16': return 'macbook-pro-16';
    case 'laptop-macbook-neo-13': return 'macbook-neo-13';
    case 'laptop-3-2-laptop': return 'generic-3-2';
    case 'laptop-wide-laptop':
    case 'laptop-full-hd-laptop':
    case 'laptop-16-10-laptop': return 'generic-large';
    default: return 'generic-compact';
  }
}

// Front-view proportions are visual estimates independent of the CSS viewport.
const laptopPresets: Record<LaptopVariant, {
  side: number; top: number; bottom: number;
  innerTop: number; innerBottom: number; lidTop: number; lidBottom: number;
  notchW: number; notchH: number;
  chinLabel: string | null; numpad: boolean;
  finish: LaptopFinish;
}> = {
  'macbook-air-m1': {
    side: 0.027, top: 0.072, bottom: 0.069,
    innerTop: 0.002, innerBottom: 0, lidTop: 0.028, lidBottom: 0.008,
    notchW: 0, notchH: 0,
    chinLabel: 'MacBook Air', numpad: false,
    finish: 'silver',
  },
  'macbook-air-m2': {
    side: 0.0235, top: 0.036, bottom: 0.056,
    innerTop: 0.0085, innerBottom: 0, lidTop: 0.028, lidBottom: 0.008,
    notchW: 0.132, notchH: 0.034,
    chinLabel: null, numpad: false,
    finish: 'silver',
  },
  'macbook-air-15': {
    side: 0.021, top: 0.032, bottom: 0.052,
    innerTop: 0.008, innerBottom: 0, lidTop: 0.026, lidBottom: 0.008,
    notchW: 0.116, notchH: 0.031,
    chinLabel: null, numpad: false,
    finish: 'silver',
  },
  'macbook-pro-14': {
    side: 0.017, top: 0.026, bottom: 0.048,
    innerTop: 0.009, innerBottom: 0, lidTop: 0.027, lidBottom: 0.008,
    notchW: 0.128, notchH: 0.035,
    chinLabel: null, numpad: false,
    finish: 'silver',
  },
  'macbook-pro-16': {
    side: 0.0148, top: 0.023, bottom: 0.045,
    innerTop: 0.0085, innerBottom: 0, lidTop: 0.025, lidBottom: 0.008,
    notchW: 0.113, notchH: 0.031,
    chinLabel: null, numpad: false,
    finish: 'silver',
  },
  'macbook-neo-13': {
    side: 0.032, top: 0.052, bottom: 0.081,
    innerTop: 0.006, innerBottom: 0.006, lidTop: 0.029, lidBottom: 0.009,
    notchW: 0, notchH: 0,
    chinLabel: null, numpad: false,
    finish: 'silver',
  },
  'generic-3-2': {
    side: 0.017, top: 0.034, bottom: 0.052,
    innerTop: 0.003, innerBottom: 0.003, lidTop: 0.018, lidBottom: 0.006,
    notchW: 0, notchH: 0,
    chinLabel: null, numpad: false,
    finish: 'graphite',
  },
  'generic-compact': {
    side: 0.020, top: 0.040, bottom: 0.062,
    innerTop: 0.002, innerBottom: 0.002, lidTop: 0.016, lidBottom: 0.005,
    notchW: 0, notchH: 0,
    chinLabel: null, numpad: false,
    finish: 'graphite',
  },
  'generic-large': {
    side: 0.016, top: 0.034, bottom: 0.054,
    innerTop: 0.002, innerBottom: 0.002, lidTop: 0.014, lidBottom: 0.005,
    notchW: 0, notchH: 0,
    chinLabel: null, numpad: true,
    finish: 'graphite',
  },
};

export function hasMacNotch(item: Profile) {
  return laptopPresets[laptopVariant(item)].notchW > 0;
}

function buildLaptop(item: Profile, width: number, height: number, realistic: boolean): ChassisSpec {
  const variant = laptopVariant(item);
  const short = Math.min(width, height);
  const apple = item.brand === 'Apple';

  if (!realistic) {
    const border = Math.max(12, Math.round(short * 0.018));
    const headWidth = width + border * 2;
    const headHeight = height + border * 2;
    const radius = sameCorners(Math.max(10, Math.round(border * 0.9)));
    const head: ChassisHead = { x: 0, y: 0, width: headWidth, height: headHeight, radius };
    return {
      kind: 'Laptop',
      realistic: false,
      bezel: { left: border, right: border, top: border, bottom: border },
      extend: { left: 0, right: 0, top: 0, bottom: 0 },
      head,
      outerWidth: headWidth,
      outerHeight: headHeight,
      innerRadius: sameCorners(0),
      outerRadius: radius,
      maskPath: roundedRectPath(0, 0, headWidth, headHeight, radius),
    };
  }

  const spec = laptopPresets[variant];
  const bezel: Bezel = {
    left: Math.max(12, Math.round(width * spec.side)),
    right: Math.max(12, Math.round(width * spec.side)),
    top: Math.max(16, Math.round(height * spec.top)),
    bottom: Math.max(24, Math.round(height * spec.bottom)),
  };
  const headWidth = width + bezel.left + bezel.right;
  const headHeight = height + bezel.top + bezel.bottom;
  const overhang = Math.max(24, Math.round(headWidth * (variant === 'macbook-neo-13' ? 0.085 : apple ? 0.102 : 0.062)));
  const hingeHeight = apple ? 0 : Math.round(short * 0.006);
  const deckHeight = apple ? 0 : Math.round(short * 0.105);
  // Apple notebooks are viewed straight on. Generic models show a shallow keyboard deck.
  const lipHeight = Math.round(short * (variant === 'macbook-air-m1' ? 0.032 : variant.startsWith('macbook-pro') ? 0.07 : apple ? 0.048 : 0.042));
  const extend: Bezel = {
    left: overhang,
    right: overhang,
    top: 0,
    bottom: hingeHeight + deckHeight + lipHeight,
  };
  const outerWidth = headWidth + extend.left + extend.right;
  const outerHeight = headHeight + extend.bottom;
  const lidTopR = Math.max(10, Math.round(headWidth * spec.lidTop));
  const lidBotR = Math.max(4, Math.round(headWidth * spec.lidBottom));
  const headRadius: Corners = [lidTopR, lidTopR, lidBotR, lidBotR];
  const inTopR = Math.round(width * spec.innerTop);
  const inBotR = Math.round(width * spec.innerBottom);
  const innerRadius: Corners = [inTopR, inTopR, inBotR, inBotR];
  const head: ChassisHead = { x: extend.left, y: 0, width: headWidth, height: headHeight, radius: headRadius };

  // Build composite mask silhouette: lid + foreshortened trapezoid deck + rounded bottom front lip.
  const deckTopY = headHeight + hingeHeight;
  const deckBotY = deckTopY + deckHeight;
  const footH = Math.round(lipHeight * 0.16);
  const footW = Math.round(outerWidth * 0.062);
  const edgeY = outerHeight - footH;
  const curve = variant === 'macbook-air-m1' ? outerWidth * 0.075 : lipHeight * 0.68;
  const front = `M0 ${deckBotY - 1} H${outerWidth} Q${outerWidth} ${edgeY} ${outerWidth - curve} ${edgeY} H${curve} Q0 ${edgeY} 0 ${deckBotY - 1} Z`;
  const feet = [0.096, 0.904].map(x => roundedRectPath(
    outerWidth * x - footW / 2, edgeY - 1, footW, footH + 1, [0, 0, footH, footH],
  )).join(' ');
  const deckPoly = polyPath([
    [head.x + 2, headHeight - 2],
    [head.x + headWidth - 2, headHeight - 2],
    [head.x + headWidth - 2, deckTopY],
    [outerWidth, deckBotY],
    [0, deckBotY],
    [head.x + 2, deckTopY],
  ]);
  const maskPath = [
    roundedRectPath(head.x, head.y, head.width, head.height, head.radius),
    apple ? '' : deckPoly,
    front, feet,
  ].join(' ');

  return {
    kind: 'Laptop',
    realistic: true,
    bezel,
    extend,
    head,
    outerWidth,
    outerHeight,
    innerRadius,
    outerRadius: headRadius,
    maskPath,
    laptop: {
      variant,
      apple,
      finish: spec.finish,
      front, feet,
      hingeHeight,
      deckHeight,
      lipHeight,
      notch: spec.notchW > 0 && width >= height,
      notchWidth: Math.round(width * spec.notchW),
      notchHeight: Math.max(18, Math.round(height * spec.notchH)),
      chinLabel: spec.chinLabel,
      numpad: spec.numpad,
    },
  };
}

function monitorVariant(item: Profile, width: number, height: number): MonitorVariant {
  if (item.id === 'monitor-portrait-monitor' || height > width) return 'portrait';
  if (width / height >= 2.15) return 'ultrawide';
  if (item.id === 'monitor-office-5-4' || item.id === 'monitor-hd-monitor') return 'office';
  return 'modern';
}

function buildMonitor(item: Profile, width: number, height: number, realistic: boolean): ChassisSpec {
  const variant = monitorVariant(item, width, height);
  const short = Math.min(width, height);

  if (!realistic) {
    const border = Math.max(12, Math.round(short * 0.016));
    const headWidth = width + border * 2;
    const headHeight = height + border * 2;
    const radius = sameCorners(Math.max(8, Math.round(border * 0.65)));
    const head: ChassisHead = { x: 0, y: 0, width: headWidth, height: headHeight, radius };
    return {
      kind: 'Monitor',
      realistic: false,
      bezel: { left: border, right: border, top: border, bottom: border },
      extend: { left: 0, right: 0, top: 0, bottom: 0 },
      head,
      outerWidth: headWidth,
      outerHeight: headHeight,
      innerRadius: sameCorners(0),
      outerRadius: radius,
      maskPath: roundedRectPath(0, 0, headWidth, headHeight, radius),
    };
  }

  const sideRatio = variant === 'office' ? 0.026 : variant === 'ultrawide' ? 0.016 : 0.014;
  const topRatio = variant === 'office' ? 0.026 : 0.014;
  const bottomRatio = variant === 'office' ? 0.048 : variant === 'modern' ? 0.038 : 0.035;
  const bezel: Bezel = {
    left: Math.max(12, Math.round(short * sideRatio)),
    right: Math.max(12, Math.round(short * sideRatio)),
    top: Math.max(12, Math.round(short * topRatio)),
    bottom: Math.max(24, Math.round(short * bottomRatio)),
  };
  const headWidth = width + bezel.left + bezel.right;
  const headHeight = height + bezel.top + bezel.bottom;

  let neckWidth: number;
  let neckHeight: number;
  let baseWidth: number;
  let baseHeight: number;

  if (variant === 'portrait') {
    neckWidth = Math.round(width * 0.16);
    neckHeight = Math.round(width * 0.165);
    baseWidth = Math.round(width * 0.56);
    baseHeight = Math.round(width * 0.048);
  } else if (variant === 'ultrawide') {
    neckWidth = Math.round(Math.min(width * 0.095, height * 0.24));
    neckHeight = Math.round(height * 0.175);
    baseWidth = Math.round(Math.min(width * 0.42, height * 1.15));
    baseHeight = Math.round(height * 0.056);
  } else if (variant === 'office') {
    neckWidth = Math.round(width * 0.125);
    neckHeight = Math.round(height * 0.145);
    baseWidth = Math.round(width * 0.34);
    baseHeight = Math.round(height * 0.044);
  } else {
    neckWidth = Math.round(width * 0.071);
    neckHeight = Math.round(height * 0.19);
    baseWidth = Math.round(width * 0.335);
    baseHeight = Math.round(height * 0.032);
  }

  const extend: Bezel = { left: 0, right: 0, top: 0, bottom: neckHeight + baseHeight };
  const outerWidth = headWidth;
  const outerHeight = headHeight + extend.bottom;
  const headR = Math.max(6, Math.round(short * 0.012));
  const headRadius = sameCorners(headR);
  const head: ChassisHead = { x: 0, y: 0, width: headWidth, height: headHeight, radius: headRadius };

  const cx = outerWidth / 2;
  const neckTopW = neckWidth;
  const neckBotW = variant === 'office' ? neckWidth : Math.round(neckWidth * 1.04);
  const slotH = Math.round(neckHeight * 0.4);
  const slotW = Math.min(slotH, Math.round(neckTopW * 0.34));
  const slotY = headHeight + Math.round(neckHeight * 0.38);
  const neckPath = [
    polyPath([
      [cx - neckTopW / 2, headHeight - 2],
      [cx + neckTopW / 2, headHeight - 2],
      [cx + neckBotW / 2, headHeight + neckHeight + 2],
      [cx - neckBotW / 2, headHeight + neckHeight + 2],
    ]),
    variant !== 'office' ? ccwPillHole(cx - slotW / 2, slotY, slotW, slotH) : '',
  ].filter(Boolean).join(' ');

  let basePath: string;
  if (variant === 'ultrawide') {
    const legThick = Math.max(14, Math.round(baseHeight * 0.56));
    const apexY = headHeight + neckHeight - Math.round(baseHeight * 0.15);
    const footY = outerHeight;
    basePath = polyPath([
      [cx - neckBotW * 0.45, apexY],
      [cx + neckBotW * 0.45, apexY],
      [cx + baseWidth / 2, footY - Math.round(legThick * 0.35)],
      [cx + baseWidth / 2 - Math.round(legThick * 0.35), footY],
      [cx + baseWidth * 0.32, footY],
      [cx, apexY + legThick],
      [cx - baseWidth * 0.32, footY],
      [cx - baseWidth / 2 + Math.round(legThick * 0.35), footY],
      [cx - baseWidth / 2, footY - Math.round(legThick * 0.35)],
    ]);
  } else {
    const baseTopY = headHeight + neckHeight;
    const baseR = Math.max(4, Math.round(baseHeight * 0.25));
    basePath = [
      polyPath([
        [cx - baseWidth * 0.44, baseTopY],
        [cx + baseWidth * 0.44, baseTopY],
        [cx + baseWidth / 2, baseTopY + baseHeight * 0.58],
        [cx - baseWidth / 2, baseTopY + baseHeight * 0.58],
      ]),
      roundedRectPath(cx - baseWidth / 2, baseTopY + baseHeight * 0.58 - 1, baseWidth, baseHeight * 0.42 + 1, [2, 2, baseR, baseR]),
    ].join(' ');
  }

  return {
    kind: 'Monitor',
    realistic: true,
    bezel,
    extend,
    head,
    outerWidth,
    outerHeight,
    innerRadius: sameCorners(0),
    outerRadius: headRadius,
    maskPath: [roundedRectPath(0, 0, headWidth, headHeight, headRadius), neckPath, basePath].join(' '),
    monitor: {
      variant,
      neckPath, basePath,
      neckWidth,
      neckHeight,
      baseWidth,
      baseHeight,
      curvedEdge: variant === 'ultrawide',
      vStand: variant === 'ultrawide',
      osdTicks: variant === 'office',
    },
  };
}

function buildTv(width: number, height: number, realistic: boolean): ChassisSpec {
  const short = Math.min(width, height);

  if (!realistic) {
    const border = Math.max(10, Math.round(short * 0.012));
    const headWidth = width + border * 2;
    const headHeight = height + border * 2;
    const radius = sameCorners(Math.max(4, Math.round(border * 0.45)));
    const head: ChassisHead = { x: 0, y: 0, width: headWidth, height: headHeight, radius };
    return {
      kind: 'TV',
      realistic: false,
      bezel: { left: border, right: border, top: border, bottom: border },
      extend: { left: 0, right: 0, top: 0, bottom: 0 },
      head,
      outerWidth: headWidth,
      outerHeight: headHeight,
      innerRadius: sameCorners(0),
      outerRadius: radius,
      maskPath: roundedRectPath(0, 0, headWidth, headHeight, radius),
    };
  }

  const side = Math.max(10, Math.round(short * 0.008));
  const bottom = Math.max(14, Math.round(short * 0.018));
  const bezel: Bezel = { left: side, right: side, top: side, bottom };
  const headWidth = width + bezel.left + bezel.right;
  const headHeight = height + bezel.top + bezel.bottom;
  const footHeight = Math.max(44, Math.round(height * 0.083));
  const footInset = Math.round(headWidth * 0.115);
  const footSpread = Math.round(headWidth * 0.044);
  const footWidth = Math.max(12, Math.round(short * 0.017));
  const irWidth = Math.max(42, Math.round(width * 0.041));
  const irHeight = Math.max(6, Math.round(short * 0.012));
  const extend: Bezel = { left: 0, right: 0, top: 0, bottom: footHeight };
  const outerWidth = headWidth;
  const outerHeight = headHeight + footHeight;
  const headRadius = sameCorners(Math.max(4, Math.round(short * 0.006)));
  const head: ChassisHead = { x: 0, y: 0, width: headWidth, height: headHeight, radius: headRadius };

  const leftLeg = polyPath([
    [footInset, headHeight - 2],
    [footInset + footWidth, headHeight - 2],
    [footInset - footSpread + footWidth, outerHeight],
    [footInset - footSpread, outerHeight],
  ]);
  const rightLeg = polyPath([
    [headWidth - footInset - footWidth, headHeight - 2],
    [headWidth - footInset, headHeight - 2],
    [headWidth - footInset + footSpread, outerHeight],
    [headWidth - footInset + footSpread - footWidth, outerHeight],
  ]);
  const irPod = roundedRectPath(
    headWidth / 2 - irWidth / 2,
    headHeight - 1,
    irWidth,
    irHeight + 1,
    [0, 0, Math.round(irHeight * 0.6), Math.round(irHeight * 0.6)],
  );

  return {
    kind: 'TV',
    realistic: true,
    bezel,
    extend,
    head,
    outerWidth,
    outerHeight,
    innerRadius: sameCorners(0),
    outerRadius: headRadius,
    maskPath: [roundedRectPath(0, 0, headWidth, headHeight, headRadius), irPod, leftLeg, rightLeg].join(' '),
    tv: { footInset, footSpread, footWidth, footHeight, irWidth, irHeight },
  };
}

function watchVariant(item: Profile): WatchVariant {
  switch (item.id) {
    case 'watch-apple-watch-se-3-40mm': return 'se-40';
    case 'watch-apple-watch-se-3-44mm': return 'se-44';
    case 'watch-apple-watch-series-9-45mm': return 'series-9';
    case 'watch-apple-watch-ultra-2': return 'ultra-2';
    case 'watch-round-watch-l': return 'round-l';
    default: return 'round-s';
  }
}

function buildWatch(item: Profile, width: number, height: number, realistic: boolean): ChassisSpec {
  const variant = watchVariant(item);
  const round = !!item.round;
  const presets: Record<WatchVariant, {
    side: number; end: number; innerR: number; outerR: number;
    strapWidth: number; strapLength: number; lugSpan: number;
    crownW: number; crownH: number; crownGuard: boolean; actionButton: boolean;
    finish: WatchChassis['finish']; bandStyle: WatchChassis['bandStyle'];
  }> = {
    'se-40': {
      side: 24, end: 25, innerR: 36, outerR: 60,
      strapWidth: 140, strapLength: 76, lugSpan: 165,
      crownW: 11, crownH: 40, crownGuard: false, actionButton: false,
      finish: 'black', bandStyle: 'sport-dark',
    },
    'se-44': {
      side: 26, end: 25, innerR: 40, outerR: 66,
      strapWidth: 156, strapLength: 84, lugSpan: 182,
      crownW: 12, crownH: 44, crownGuard: false, actionButton: false,
      finish: 'starlight', bandStyle: 'sport-starlight',
    },
    'series-9': {
      side: 18, end: 18, innerR: 49, outerR: 67,
      strapWidth: 156, strapLength: 86, lugSpan: 182,
      crownW: 12, crownH: 44, crownGuard: false, actionButton: false,
      finish: 'graphite', bandStyle: 'sport-dark',
    },
    'ultra-2': {
      side: 25, end: 26, innerR: 48, outerR: 71,
      strapWidth: 162, strapLength: 92, lugSpan: 192,
      crownW: 15, crownH: 52, crownGuard: true, actionButton: true,
      finish: 'titanium', bandStyle: 'ocean',
    },
    'round-s': {
      side: 18, end: 18, innerR: 96, outerR: 114,
      strapWidth: 102, strapLength: 76, lugSpan: 126,
      crownW: 10, crownH: 26, crownGuard: false, actionButton: false,
      finish: 'matte-black', bandStyle: 'classic-dark',
    },
    'round-l': {
      side: 22, end: 22, innerR: 120, outerR: 142,
      strapWidth: 126, strapLength: 90, lugSpan: 156,
      crownW: 12, crownH: 32, crownGuard: false, actionButton: false,
      finish: 'steel', bandStyle: 'classic-dark',
    },
  };

  const p = presets[variant];
  const bezel: Bezel = {
    left: realistic ? p.side : (round ? 14 : 16),
    right: realistic ? p.side : (round ? 14 : 16),
    top: realistic ? p.end : (round ? 14 : 16),
    bottom: realistic ? p.end : (round ? 14 : 16),
  };
  const headWidth = width + bezel.left + bezel.right;
  const headHeight = height + bezel.top + bezel.bottom;
  const innerR = round ? Math.min(width, height) / 2 : Math.min(p.innerR, width / 2, height / 2);
  const outerR = round ? Math.min(headWidth, headHeight) / 2 : Math.min(p.outerR, headWidth / 2, headHeight / 2);
  const innerRadius = sameCorners(innerR);
  const headRadius = sameCorners(outerR);

  if (!realistic) {
    const head: ChassisHead = { x: 0, y: 0, width: headWidth, height: headHeight, radius: headRadius };
    return {
      kind: 'Watch',
      realistic: false,
      bezel,
      extend: { left: 0, right: 0, top: 0, bottom: 0 },
      head,
      outerWidth: headWidth,
      outerHeight: headHeight,
      innerRadius,
      outerRadius: headRadius,
      maskPath: round
        ? circlePath(headWidth / 2, headHeight / 2, outerR)
        : roundedRectPath(0, 0, headWidth, headHeight, headRadius),
    };
  }

  const strapWidth = Math.min(p.strapWidth, Math.round(headWidth * 0.68));
  const lugSpan = Math.min(p.lugSpan, Math.round(headWidth * 0.8));
  const strapLength = p.strapLength;
  const extendLeft = p.actionButton ? 4 : 0;
  const extendRight = p.crownGuard ? p.crownW + 3 : round ? 3 : p.crownW;
  const extend: Bezel = { left: extendLeft, right: extendRight, top: strapLength, bottom: strapLength };
  const outerWidth = headWidth + extend.left + extend.right;
  const outerHeight = headHeight + extend.top + extend.bottom;
  const head: ChassisHead = { x: extend.left, y: extend.top, width: headWidth, height: headHeight, radius: headRadius };

  const cx = head.x + headWidth / 2;
  const right = head.x + headWidth;
  const crownY = head.y + Math.round(headHeight * (round ? 0.29 : 0.225));
  const sideY = head.y + Math.round(headHeight * (round ? 0.6 : 0.555));
  const sideH = Math.round(headHeight * (round ? 0.115 : 0.215));

  // Both halves wind clockwise so overlaps remain solid in the canvas clip.
  function bandHalf(bottom: boolean) {
    const y = (depth: number) => bottom ? outerHeight - depth : depth;
    const half = strapWidth / 2;
    const span = round ? half : lugSpan / 2;
    const x = (offset: number) => cx + (bottom ? -offset : offset);
    const length = strapLength + (round ? 32 : 24);
    return [
      `M${x(-half + 16)} ${y(0)} H${x(half - 16)}`,
      `Q${x(half)} ${y(0)} ${x(half)} ${y(25)}`,
      `C${x(half)} ${y(strapLength - 12)} ${x(span)} ${y(strapLength - 6)} ${x(span)} ${y(length)}`,
      `H${x(-span)} C${x(-span)} ${y(strapLength - 6)} ${x(-half)} ${y(strapLength - 12)} ${x(-half)} ${y(25)}`,
      `Q${x(-half)} ${y(0)} ${x(-half + 16)} ${y(0)}Z`,
    ].join(' ');
  }
  const band = bandHalf(false) + ' ' + bandHalf(true);
  const lugs = round ? [head.y - 11, head.y + headHeight - 39].map(y =>
    roundedRectPath(cx - lugSpan / 2, y, lugSpan, 50, sameCorners(9)),
  ).join(' ') : '';
  // Recess the stems into the curved case so neither control floats off the dial.
  const crownX = outerWidth - p.crownW;
  const stem = round ? 18 : p.crownGuard ? 2 : 5;
  const crown = roundedRectPath(crownX - stem, crownY, p.crownW + stem, p.crownH, [2, 4, 4, 2]);
  const guard = p.crownGuard ? roundedRectPath(right - 15, crownY - 18, 26,
    sideY + sideH - crownY + 29, [0, 13, 13, 0]) : '';
  const button = roundedRectPath(right - stem, sideY, stem + (p.crownGuard ? 14 : 3), sideH, [0, 4, 4, 0]);
  const action = p.actionButton ? roundedRectPath(0, head.y + headHeight * .38, 9, headHeight * .24, [4, 0, 0, 4]) : '';
  const maskParts = [band, lugs, crown, guard, action, button,
    roundedRectPath(head.x, head.y, headWidth, headHeight, headRadius)];

  return {
    kind: 'Watch',
    realistic: true,
    bezel,
    extend,
    head,
    outerWidth,
    outerHeight,
    innerRadius,
    outerRadius: headRadius,
    maskPath: maskParts.join(' '),
    watch: {
      variant,
      round,
      strapWidth,
      band, lugs, crown, guard, button, action, crownX,
      crownWidth: p.crownW,
      crownHeight: p.crownH,
      crownY,
      crownGuard: p.crownGuard,
      actionButton: p.actionButton,
      finish: p.finish,
      bandStyle: p.bandStyle,
    },
  };
}

export function chassisGeometry(
  item: Profile | undefined,
  displayWidth: number,
  displayHeight: number,
  realistic: boolean,
): ChassisSpec | null {
  if (!supportsRealisticChassis(item)) return null;
  switch (item.category) {
    case 'Laptop': return buildLaptop(item, displayWidth, displayHeight, realistic);
    case 'Monitor': return buildMonitor(item, displayWidth, displayHeight, realistic);
    case 'TV': return buildTv(displayWidth, displayHeight, realistic);
    case 'Watch': return buildWatch(item, displayWidth, displayHeight, realistic);
  }
}
