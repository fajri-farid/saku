import { useId } from 'react';
import {
  roundedRectPath,
  type ChassisSpec,
  type LaptopChassis,
  type LaptopFinish,
  type MonitorChassis,
  type TvChassis,
  type WatchChassis,
} from '../lib/chassis';

interface LaptopPalette {
  lid: [string, string, string];
  deck: [string, string, string];
  lip: [string, string, string];
  lipEdge: string;
  well: string;
  key: string;
  keyHighlight: string;
  trackpad: string;
  trackpadBorder: string;
  chinInk: string;
}

const laptopPalettes: Record<LaptopFinish, LaptopPalette> = {
  silver: {
    lid: ['#c8c8c8', '#f1f1f1', '#bababa'],
    deck: ['#bbbbbb', '#e1e1e1', '#777777'],
    lip: ['#a7a7a7', '#cdcdcd', '#575757'],
    lipEdge: '#ffffff44',
    well: '#cdcdcd',
    key: '#191919',
    keyHighlight: '#ffffff1c',
    trackpad: '#d3d3d3',
    trackpadBorder: '#999999',
    chinInk: '#bdbdbd',
  },
  graphite: {
    lid: ['#313131', '#555555', '#272727'],
    deck: ['#383838', '#494949', '#2d2d2d'],
    lip: ['#282828', '#4f4f4f', '#191919'],
    lipEdge: '#ffffff28',
    well: '#262626',
    key: '#1a1a1a',
    keyHighlight: '#ffffff14',
    trackpad: '#343434',
    trackpadBorder: '#232323',
    chinInk: '#888888',
  },
};

function fmt(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function quad(
  proj: (u: number, v: number) => [number, number],
  u0: number,
  v0: number,
  u1: number,
  v1: number,
): string {
  const [ax, ay] = proj(u0, v0);
  const [bx, by] = proj(u1, v0);
  const [cx, cy] = proj(u1, v1);
  const [dx, dy] = proj(u0, v1);
  return `${fmt(ax)},${fmt(ay)} ${fmt(bx)},${fmt(by)} ${fmt(cx)},${fmt(cy)} ${fmt(dx)},${fmt(dy)}`;
}

// Standard relative key widths (sum ~ 14.5 units) for 6-row ANSI laptop decks.
const ansiRows: number[][] = [
  [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.05], // Fn + Touch ID / Power
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],     // Number row + Delete
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],     // Tab + QWERTY
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75],    // Caps + ASDF + Return
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],       // Shift + ZXCV + Shift
  [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 1],             // Bottom modifiers + Space + Arrows
];

const numpadRows: number[][] = [
  [1, 1, 1, 1],
  [1, 1, 1, 1],
  [1, 1, 1, 1],
  [1, 1, 1, 1],
  [1, 1, 1, 1],
  [2, 1, 1],
];

function SimpleBezelSvg({ spec, id }: { spec: ChassisSpec; id: string }) {
  const { head, outerWidth, outerHeight } = spec;
  const round = spec.watch?.round || (spec.kind === 'Watch' && spec.innerRadius[0] >= Math.min(head.width, head.height) / 3 && head.width === head.height);
  const rimInset = Math.max(2, Math.min(5, Math.round(Math.min(head.width, head.height) * 0.008)));
  return <svg className="chassis-svg" viewBox={`0 0 ${outerWidth} ${outerHeight}`} width={outerWidth} height={outerHeight} aria-hidden="true">
    <defs>
      <linearGradient id={id + '-metal'} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#404040" />
        <stop offset="30%" stopColor="#898989" />
        <stop offset="65%" stopColor="#2a2a2a" />
        <stop offset="100%" stopColor="#707070" />
      </linearGradient>
    </defs>
    {round ? <>
      <circle cx={head.width / 2} cy={head.height / 2} r={head.width / 2} fill={`url(#${id}-metal)`} />
      <circle cx={head.width / 2} cy={head.height / 2} r={head.width / 2 - rimInset} fill="#0c0c0c" />
    </> : <>
      <path d={roundedRectPath(0, 0, head.width, head.height, head.radius)} fill={`url(#${id}-metal)`} />
      <path d={roundedRectPath(
        rimInset,
        rimInset,
        head.width - rimInset * 2,
        head.height - rimInset * 2,
        head.radius.map(r => Math.max(0, r - rimInset)) as [number, number, number, number],
      )} fill="#0c0c0c" />
    </>}
  </svg>;
}

function LaptopSvg({ spec, laptop, id }: { spec: ChassisSpec; laptop: LaptopChassis; id: string }) {
  const p = laptopPalettes[laptop.finish];
  const { head, bezel, outerWidth, outerHeight } = spec;
  const rim = Math.max(2, Math.round(head.width * 0.0025));
  const gasket = Math.max(1.5, Math.round(head.width * 0.0014));
  const deckTopY = head.height + laptop.hingeHeight;
  const deckBotY = deckTopY + laptop.deckHeight;
  const hingeW = Math.round(head.width * 0.72);
  const hingeX = head.x + (head.width - hingeW) / 2;

  // Perspective projection from normalized deck space (u, v) in [0..1] to SVG (x, y).
  const proj = (u: number, v: number): [number, number] => {
    const leftX = (head.x + 2) * (1 - v);
    const rightX = (head.x + head.width - 2) * (1 - v) + outerWidth * v;
    return [leftX + (rightX - leftX) * u, deckTopY + laptop.deckHeight * v];
  };

  const kbLeft = laptop.numpad ? 0.055 : 0.075;
  const kbRight = 1 - kbLeft;
  const kbTop = 0.075;
  const kbBottom = 0.595;

  const numpadGap = laptop.numpad ? 0.018 : 0;
  const mainRight = laptop.numpad ? kbLeft + (kbRight - kbLeft) * 0.77 : kbRight;
  const numLeft = mainRight + numpadGap;

  const rowWeights = [0.92, 1, 1, 1, 1, 1.06];
  const rowGapV = 0.014;
  const totalWeight = rowWeights.reduce((a, b) => a + b, 0);
  const usableV = (kbBottom - kbTop - 0.032) - rowGapV * (rowWeights.length - 1);
  const rowRanges: [number, number][] = [];
  let cursorV = kbTop + 0.016;
  for (const weight of rowWeights) {
    const span = (usableV * weight) / totalWeight;
    rowRanges.push([cursorV, cursorV + span]);
    cursorV += span + rowGapV;
  }

  const keyQuads: string[] = [];
  const buildBlock = (rows: number[][], uStart: number, uEnd: number, mainBlock: boolean) => {
    const padU = 0.008;
    const innerStart = uStart + padU;
    const innerWidth = uEnd - uStart - padU * 2;
    const keyGapU = 0.0055;
    rows.forEach((row, rIndex) => {
      const range = rowRanges[rIndex];
      if (!range) return;
      const [v0, v1] = range;
      const totalUnits = row.reduce((a, b) => a + b, 0);
      const gaps = keyGapU * (row.length - 1);
      const avail = innerWidth - gaps;
      let u = innerStart;
      row.forEach((unit, kIndex) => {
        const w = (avail * unit) / totalUnits;
        const isArrowPair = mainBlock && rIndex === 5 && kIndex === row.length - 2;
        if (isArrowPair) {
          // Inverted-T up/down half-height arrow keys
          const midV = (v0 + v1) / 2;
          const halfGap = rowGapV * 0.35;
          keyQuads.push(quad(proj, u, v0, u + w, midV - halfGap));
          keyQuads.push(quad(proj, u, midV + halfGap, u + w, v1));
        } else {
          keyQuads.push(quad(proj, u, v0, u + w, v1));
        }
        u += w + keyGapU;
      });
    });
  };
  if (!laptop.apple) buildBlock(ansiRows, kbLeft, mainRight, true);
  if (laptop.numpad) buildBlock(numpadRows, numLeft, kbRight, false);

  // Trackpad bounds (centered on spacebar / keyboard center)
  const tpCenterU = laptop.numpad ? (kbLeft + mainRight) / 2 : 0.5;
  const tpHalfW = 0.145;
  const tpTopV = 0.645;
  const tpBotV = 0.94;

  // Front lip & thumb scoop dimensions
  const scoopW = Math.round(outerWidth * (laptop.apple ? 0.17 : 0.128));
  const scoopH = Math.max(5, Math.round(laptop.lipHeight * 0.31));
  const scoopX = (outerWidth - scoopW) / 2;

  // Camera lens in top bezel (for non-notched laptops: M1 Air, Neo 13, and generic laptops)
  const camX = head.x + head.width / 2;
  const camY = Math.round(bezel.top * 0.52);
  const camR = Math.max(3.5, Math.min(7, Math.round(bezel.top * 0.14)));

  return <svg className="chassis-svg" viewBox={`0 0 ${outerWidth} ${outerHeight}`} width={outerWidth} height={outerHeight} aria-hidden="true">
    <defs>
      <linearGradient id={id + '-lid'} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={p.lid[0]} />
        <stop offset="48%" stopColor={p.lid[1]} />
        <stop offset="100%" stopColor={p.lid[2]} />
      </linearGradient>
      <linearGradient id={id + '-deck'} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={p.deck[2]} />
        <stop offset="28%" stopColor={p.deck[0]} />
        <stop offset="86%" stopColor={p.deck[1]} />
        <stop offset="100%" stopColor={p.deck[0]} />
      </linearGradient>
      <linearGradient id={id + '-lip'} x1="0" y1="0" x2="1" y2="0">
        <stop stopColor={p.lip[2]} />
        <stop offset=".009" stopColor={p.lip[1]} />
        <stop offset=".023" stopColor={p.lip[0]} />
        <stop offset=".06" stopColor={p.lip[1]} />
        <stop offset=".48" stopColor={p.lip[0]} />
        <stop offset=".94" stopColor={p.lip[1]} />
        <stop offset=".977" stopColor={p.lip[0]} />
        <stop offset=".991" stopColor={p.lip[1]} />
        <stop offset="1" stopColor={p.lip[2]} />
      </linearGradient>
      <linearGradient id={id + '-lip-v'} x2="0" y2="1">
        <stop stopColor="#ffffff88" />
        <stop offset=".12" stopColor="#ffffff00" />
        <stop offset=".48" stopColor="#0000000a" />
        <stop offset=".8" stopColor="#00000044" />
        <stop offset="1" stopColor="#000000ad" />
      </linearGradient>
      <linearGradient id={id + '-scoop'}>
        <stop stopColor="#0009" />
        <stop offset=".08" stopColor="#0002" />
        <stop offset=".5" stopColor="#0004" />
        <stop offset=".92" stopColor="#0002" />
        <stop offset="1" stopColor="#0009" />
      </linearGradient>
      <linearGradient id={id + '-hinge'} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#060606" />
        <stop offset="45%" stopColor="#2c2c2c" />
        <stop offset="100%" stopColor="#0a0a0a" />
      </linearGradient>
      <radialGradient id={id + '-lens'} cx="42%" cy="35%" r="60%">
        <stop offset="0%" stopColor="#868686" />
        <stop offset="35%" stopColor="#292929" />
        <stop offset="72%" stopColor="#0c0c0c" />
        <stop offset="100%" stopColor="#202020" />
      </radialGradient>
    </defs>

    {/* Display lid outer anodized shell */}
    <path d={roundedRectPath(head.x, head.y, head.width, head.height, head.radius)} fill={`url(#${id}-lid)`} />
    {/* Rubber gasket + black display glass bezel */}
    <path d={roundedRectPath(
      head.x + rim,
      head.y + rim,
      head.width - rim * 2,
      head.height - rim * 2,
      head.radius.map(r => Math.max(0, r - rim)) as [number, number, number, number],
    )} fill="#1a1a1a" />
    <path d={roundedRectPath(
      head.x + rim + gasket,
      head.y + rim + gasket,
      head.width - (rim + gasket) * 2,
      head.height - (rim + gasket) * 2,
      head.radius.map(r => Math.max(0, r - rim - gasket)) as [number, number, number, number],
    )} fill="#080808" />

    {/* Top bezel camera for non-notched models */}
    {!laptop.notch && <g>
      <circle cx={camX} cy={camY} r={camR * 1.35} fill="#151515" />
      <circle cx={camX} cy={camY} r={camR} fill={`url(#${id}-lens)`} />
      {!laptop.apple && <>
        <circle cx={camX - camR * 3.4} cy={camY} r={Math.max(1.5, camR * 0.36)} fill="#272727" />
        <circle cx={camX + camR * 3.4} cy={camY} r={Math.max(1.5, camR * 0.36)} fill="#272727" />
      </>}
    </g>}

    {/* Only the M1 Air in this catalog has a wordmark on the chin. */}
    {laptop.chinLabel && <text
      x={head.x + head.width / 2}
      y={head.height - bezel.bottom * 0.38}
      textAnchor="middle"
      dominantBaseline="central"
      fill={p.chinInk}
      fontFamily="'Saku Sans', -apple-system, BlinkMacSystemFont, system-ui, sans-serif"
      fontSize={Math.max(12, Math.round(bezel.bottom * 0.35))}
      fontWeight="430"
      letterSpacing="-0.01em"
      opacity="0.88"
    >{laptop.chinLabel}</text>}

    {!laptop.apple && <>
      {/* Hinge recess and barrel */}
      <rect x={head.x + 4} y={head.height - 2} width={head.width - 8} height={laptop.hingeHeight + 4} fill={p.deck[2]} />
      <rect x={hingeX} y={head.height - 1} width={hingeW} height={laptop.hingeHeight + 2} rx={3} fill={`url(#${id}-hinge)`} />

      {/* Foreshortened keyboard deck top surface */}
      <polygon points={quad(proj, 0, 0, 1, 1)} fill={`url(#${id}-deck)`} />
      {/* Subtle edge highlight along the left and right slanted deck shoulders */}
      <line x1={head.x + 2} y1={deckTopY} x2={1} y2={deckBotY} stroke={p.lipEdge} strokeWidth={1.5} opacity="0.6" />
      <line x1={head.x + head.width - 2} y1={deckTopY} x2={outerWidth - 1} y2={deckBotY} stroke={p.lipEdge} strokeWidth={1.5} opacity="0.6" />

      <polygon
        points={quad(proj, kbLeft, kbTop, kbRight, kbBottom)}
        fill={p.well}
        stroke="#00000033"
        strokeWidth={1.2}
      />

      {/* Perspective-projected individual keycaps */}
      {keyQuads.map((points, idx) =>
        <polygon key={idx} points={points} fill={p.key} stroke={p.keyHighlight} strokeWidth={0.7} />)}

      {/* Force Touch / Precision Trackpad */}
      <polygon
        points={quad(proj, tpCenterU - tpHalfW, tpTopV, tpCenterU + tpHalfW, tpBotV)}
        fill={p.trackpad}
        stroke={p.trackpadBorder}
        strokeWidth={1.4}
      />
    </>}

    {/* Metallic front chassis lip + thumb opening scoop + subtle rubber feet */}
    <path d={laptop.front} fill={`url(#${id}-lip)`} />
    <path d={laptop.front} fill={`url(#${id}-lip-v)`} />
    <line x1={3} y1={deckBotY} x2={outerWidth - 3} y2={deckBotY} stroke={p.lipEdge} strokeWidth={1.5} />
    {/* Thumb opening scoop */}
    <path
      d={roundedRectPath(scoopX, deckBotY - 1, scoopW, scoopH + 1, [0, 0, Math.round(scoopH * 0.8), Math.round(scoopH * 0.8)])}
      fill={`url(#${id}-scoop)`}
      stroke="#ffffff2e"
      strokeWidth={1}
    />
    <path d={laptop.feet} fill="#222" />
  </svg>;
}

function MonitorSvg({ spec, monitor, id }: { spec: ChassisSpec; monitor: MonitorChassis; id: string }) {
  const { head, bezel, outerWidth, outerHeight } = spec;
  const office = monitor.variant === 'office';
  const rim = Math.max(3, Math.round(Math.min(head.width, head.height) * 0.004));
  const cx = outerWidth / 2;
  const neckTopW = monitor.neckWidth;
  const neckBotW = office ? monitor.neckWidth : Math.round(monitor.neckWidth * 1.04);
  const neckBotY = head.height + monitor.neckHeight;

  // Cable management cutout in modern/portrait/ultrawide aluminum column stands
  const slotH = Math.round(monitor.neckHeight * 0.4);
  const slotW = Math.min(slotH, Math.round(neckTopW * 0.34));
  const slotY = head.height + Math.round(monitor.neckHeight * 0.38);

  // Chin & indicator dimensions
  const chinTopY = head.height - bezel.bottom;
  const ledR = Math.max(2.2, Math.round(bezel.bottom * 0.09));

  return <svg className="chassis-svg" viewBox={`0 0 ${outerWidth} ${outerHeight}`} width={outerWidth} height={outerHeight} aria-hidden="true">
    <defs>
      <linearGradient id={id + '-bezel'} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={office ? '#2e2e2e' : '#3b3b3b'} />
        <stop offset="50%" stopColor={office ? '#1f1f1f' : '#242424'} />
        <stop offset="100%" stopColor={office ? '#181818' : '#1b1b1b'} />
      </linearGradient>
      <linearGradient id={id + '-chin'} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={office ? '#262626' : '#2f2f2f'} />
        <stop offset="50%" stopColor={office ? '#313131' : '#454545'} />
        <stop offset="100%" stopColor={office ? '#262626' : '#2f2f2f'} />
      </linearGradient>
      <linearGradient id={id + '-metal'} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor={office ? '#272727' : '#929292'} />
        <stop offset="28%" stopColor={office ? '#424242' : '#dedede'} />
        <stop offset="68%" stopColor={office ? '#323232' : '#b9b9b9'} />
        <stop offset="100%" stopColor={office ? '#212121' : '#818181'} />
      </linearGradient>
      <linearGradient id={id + '-neck-shadow'} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0000007a" />
        <stop offset="28%" stopColor="#00000018" />
        <stop offset="100%" stopColor="#00000000" />
      </linearGradient>
      <linearGradient id={id + '-base'} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={office ? '#414141' : '#d3d3d3'} />
        <stop offset="60%" stopColor={office ? '#303030' : '#e8e8e8'} />
        <stop offset="100%" stopColor={office ? '#1e1e1e' : '#979797'} />
      </linearGradient>
      {monitor.curvedEdge && <>
        <linearGradient id={id + '-curve-l'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff2e" />
          <stop offset="100%" stopColor="#ffffff00" />
        </linearGradient>
        <linearGradient id={id + '-curve-r'} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#ffffff2e" />
          <stop offset="100%" stopColor="#ffffff00" />
        </linearGradient>
      </>}
    </defs>

    <path d={monitor.neckPath} fill={`url(#${id}-metal)`} />
    <path d={monitor.neckPath} fill={`url(#${id}-neck-shadow)`} />
    {/* Inner chamfer stroke around the transparent cable cutout */}
    {!office && <rect
      x={cx - slotW / 2}
      y={slotY}
      width={slotW}
      height={slotH}
      rx={slotW / 2}
      fill="none"
      stroke="#00000038"
      strokeWidth={1.5}
    />}

    {/* Stand base (V-stand wings for ultrawide, flat weighted plate for office/modern/portrait) */}
    {monitor.vStand ? (() => {
      const legThick = Math.max(14, Math.round(monitor.baseHeight * 0.56));
      const apexY = neckBotY - Math.round(monitor.baseHeight * 0.15);
      const footY = outerHeight;
      return <g>
        <path d={monitor.basePath} fill={`url(#${id}-base)`} stroke="#00000036" strokeWidth={1.5} />
        <line x1={cx - neckBotW * 0.32} y1={apexY + 3} x2={cx - monitor.baseWidth * 0.47} y2={footY - legThick * 0.32} stroke="#ffffff55" strokeWidth={2} />
        <line x1={cx + neckBotW * 0.32} y1={apexY + 3} x2={cx + monitor.baseWidth * 0.47} y2={footY - legThick * 0.32} stroke="#ffffff55" strokeWidth={2} />
      </g>;
    })() : (() => {
      const baseTopY = neckBotY;
      const baseMidY = baseTopY + monitor.baseHeight * 0.58;
      const baseR = Math.max(4, Math.round(monitor.baseHeight * 0.25));
      return <g>
        <path d={monitor.basePath} fill={`url(#${id}-base)`} />
        <path
          d={roundedRectPath(cx - monitor.baseWidth / 2, baseMidY - 1, monitor.baseWidth, outerHeight - baseMidY + 1, [2, 2, baseR, baseR])}
          fill={office ? '#1d1d1d' : '#8c8c8c'}
        />
        <line x1={cx - monitor.baseWidth / 2 + 4} y1={baseMidY} x2={cx + monitor.baseWidth / 2 - 4} y2={baseMidY} stroke={office ? '#ffffff22' : '#ffffff88'} strokeWidth={1.5} />
      </g>;
    })()}

    {/* Monitor display housing */}
    <path d={roundedRectPath(0, 0, head.width, head.height, head.radius)} fill={`url(#${id}-bezel)`} />
    <path d={roundedRectPath(
      rim,
      rim,
      head.width - rim * 2,
      head.height - rim * 2,
      head.radius.map(r => Math.max(0, r - rim)) as [number, number, number, number],
    )} fill="#0a0a0a" />

    {/* Curved-panel specular shading on ultrawide side bezels */}
    {monitor.curvedEdge && <>
      <rect x={0} y={0} width={bezel.left} height={head.height} fill={`url(#${id}-curve-l)`} />
      <rect x={head.width - bezel.right} y={0} width={bezel.right} height={head.height} fill={`url(#${id}-curve-r)`} />
    </>}

    {/* Bottom chin strip */}
    <path
      d={roundedRectPath(rim, chinTopY, head.width - rim * 2, bezel.bottom - rim, [0, 0, Math.max(0, head.radius[2] - rim), Math.max(0, head.radius[3] - rim)])}
      fill={`url(#${id}-chin)`}
    />
    <line x1={rim} y1={chinTopY} x2={head.width - rim} y2={chinTopY} stroke="#ffffff1c" strokeWidth={1} />

    {/* Chin hardware details: office OSD ticks + power LED, or modern sleek center indicator */}
    {monitor.osdTicks ? <g>
      {[0, 1, 2, 3].map(idx => <rect
        key={idx}
        x={head.width - bezel.right - (idx + 2) * Math.max(16, Math.round(bezel.bottom * 0.45))}
        y={chinTopY + bezel.bottom * 0.45}
        width={Math.max(8, Math.round(bezel.bottom * 0.22))}
        height={Math.max(2, Math.round(bezel.bottom * 0.08))}
        rx={1}
        fill="#5f5f5f"
      />)}
      <circle cx={head.width - bezel.right - Math.max(12, Math.round(bezel.bottom * 0.3))} cy={chinTopY + bezel.bottom * 0.5} r={ledR} fill="#dedede" opacity="0.85" />
    </g> : <rect
      x={cx - Math.max(18, Math.round(bezel.bottom * 0.65))}
      y={chinTopY + bezel.bottom * 0.45}
      width={Math.max(36, Math.round(bezel.bottom * 1.3))}
      height={Math.max(2.5, Math.round(bezel.bottom * 0.09))}
      rx={2}
      fill="#979797"
      opacity="0.6"
    />}
  </svg>;
}

function TvSvg({ spec, tv, id }: { spec: ChassisSpec; tv: TvChassis; id: string }) {
  const { head, bezel, outerWidth, outerHeight } = spec;
  const rim = Math.max(2.5, Math.round(Math.min(head.width, head.height) * 0.003));
  const leftLeg = ([
    [tv.footInset, head.height - 2],
    [tv.footInset + tv.footWidth, head.height - 2],
    [tv.footInset - tv.footSpread + tv.footWidth, outerHeight],
    [tv.footInset - tv.footSpread, outerHeight],
  ] as [number, number][]).map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ');
  const rightLeg = ([
    [head.width - tv.footInset - tv.footWidth, head.height - 2],
    [head.width - tv.footInset, head.height - 2],
    [head.width - tv.footInset + tv.footSpread, outerHeight],
    [head.width - tv.footInset + tv.footSpread - tv.footWidth, outerHeight],
  ] as [number, number][]).map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ');

  return <svg className="chassis-svg" viewBox={`0 0 ${outerWidth} ${outerHeight}`} width={outerWidth} height={outerHeight} aria-hidden="true">
    <defs>
      <linearGradient id={id + '-tv-rim'} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#414141" />
        <stop offset="45%" stopColor="#6b6b6b" />
        <stop offset="100%" stopColor="#272727" />
      </linearGradient>
      <linearGradient id={id + '-leg'} x2="0" y2="1">
        <stop offset="0%" stopColor="#2e2e2e" />
        <stop offset="45%" stopColor="#7f7f7f" />
        <stop offset="100%" stopColor="#212121" />
      </linearGradient>
    </defs>

    {/* Splayed metallic TV legs */}
    <polygon points={leftLeg} fill={`url(#${id}-leg)`} />
    <polygon points={rightLeg} fill={`url(#${id}-leg)`} />
    {/* Subtle foot pad base lines */}
    <line
      x1={tv.footInset - tv.footSpread}
      y1={outerHeight - 1}
      x2={tv.footInset - tv.footSpread + tv.footWidth}
      y2={outerHeight - 1}
      stroke="#121212"
      strokeWidth={Math.max(2, Math.round(tv.footHeight * 0.04))}
    />
    <line
      x1={head.width - tv.footInset + tv.footSpread - tv.footWidth}
      y1={outerHeight - 1}
      x2={head.width - tv.footInset + tv.footSpread}
      y2={outerHeight - 1}
      stroke="#121212"
      strokeWidth={Math.max(2, Math.round(tv.footHeight * 0.04))}
    />

    {[false, true].map(right => <g key={String(right)} transform={right ? `translate(${outerWidth} 0) scale(-1 1)` : undefined}>
      <path d={`M${tv.footInset} ${head.height} l${-tv.footSpread} ${tv.footHeight} h${tv.footWidth * .32} L${tv.footInset + tv.footWidth * .5} ${head.height}Z`} fill="#0007" />
    </g>)}
    {/* Central IR receiver & standby pill under bottom bezel */}
    <path
      d={roundedRectPath(
        head.width / 2 - tv.irWidth / 2,
        head.height - 1,
        tv.irWidth,
        tv.irHeight + 1,
        [0, 0, Math.round(tv.irHeight * 0.6), Math.round(tv.irHeight * 0.6)],
      )}
      fill="#151515"
    />
    <rect
      x={head.width / 2 - Math.max(4, Math.round(tv.irWidth * 0.14))}
      y={head.height + Math.round(tv.irHeight * 0.42)}
      width={Math.max(8, Math.round(tv.irWidth * 0.28))}
      height={Math.max(2, Math.round(tv.irHeight * 0.22))}
      rx={1}
      fill="#e0e0e0"
      opacity="0.55"
    />

    {/* Ultra-slim cinema TV housing */}
    <path d={roundedRectPath(0, 0, head.width, head.height, head.radius)} fill={`url(#${id}-tv-rim)`} />
    <path d={roundedRectPath(
      rim,
      rim,
      head.width - rim * 2,
      head.height - rim * 2,
      head.radius.map(r => Math.max(0, r - rim)) as [number, number, number, number],
    )} fill="#080808" />
    <rect x={rim} y={head.height - bezel.bottom * .58} width={head.width - 2 * rim} height={bezel.bottom * .44} fill={`url(#${id}-tv-rim)`} opacity=".65" />
    <line x1={rim} y1={head.height - bezel.bottom} x2={head.width - rim} y2={head.height - bezel.bottom} stroke="#ffffff14" strokeWidth={1} />
  </svg>;
}

const watchCases: Record<WatchChassis['finish'], [string, string, string]> = {
  black: ['#343434', '#858585', '#141414'],
  starlight: ['#b7b7b7', '#f4f4f4', '#737373'],
  graphite: ['#404040', '#b2b2b2', '#171717'],
  titanium: ['#a5a5a5', '#f0f0f0', '#5e5e5e'],
  steel: ['#a7a7a7', '#fafafa', '#505050'],
  'matte-black': ['#323232', '#606060', '#121212'],
};

function WatchSvg({ spec, watch, id }: { spec: ChassisSpec; watch: WatchChassis; id: string }) {
  const { head, outerWidth, outerHeight } = spec;
  const cx = head.x + head.width / 2;
  const cy = outerHeight / 2;
  const [mid, light, dark] = watchCases[watch.finish];
  const pale = watch.bandStyle === 'sport-starlight';
  const ribbed = watch.bandStyle === 'ocean';
  const rim = watch.crownGuard ? 10 : watch.round ? 7 : 5;
  const paint = (name: string) => `url(#${id}-${name})`;
  const inset = (d: number) => roundedRectPath(head.x + d, head.y + d,
    head.width - d * 2, head.height - d * 2, head.radius.map(r => r - d) as typeof head.radius);

  return <svg className="chassis-svg" viewBox={`0 0 ${outerWidth} ${outerHeight}`} width={outerWidth} height={outerHeight} aria-hidden="true">
    <defs>
      <linearGradient id={id + '-metal'} x2=".88" y2=".48">
        {[dark, mid, light, mid, dark, mid, light, mid, dark].map((color, i) =>
          <stop key={i} offset={i / 8} stopColor={color} />)}
      </linearGradient>
      <linearGradient id={id + '-band'}>
        <stop stopColor={pale ? '#858585' : '#151515'} />
        <stop offset=".16" stopColor={pale ? '#d5d5d5' : '#353535'} />
        <stop offset=".52" stopColor={pale ? '#e5e5e5' : '#414141'} />
        <stop offset=".86" stopColor={pale ? '#d1d1d1' : '#313131'} />
        <stop offset="1" stopColor={pale ? '#767676' : '#101010'} />
      </linearGradient>
      <linearGradient id={id + '-wrap'} x2="0" y2="1">
        <stop stopColor="#000b" />
        <stop offset=".07" stopColor="#fff1" />
        <stop offset=".12" stopColor="#0000" />
        <stop offset=".21" stopColor="#0006" />
        <stop offset=".79" stopColor="#0006" />
        <stop offset=".88" stopColor="#0000" />
        <stop offset=".93" stopColor="#fff1" />
        <stop offset="1" stopColor="#000b" />
      </linearGradient>
      <linearGradient id={id + '-rib'} x2="0" y2="1">
        <stop stopColor="#000c" />
        <stop offset=".32" stopColor="#fff2" />
        <stop offset=".65" stopColor="#0000" />
        <stop offset="1" stopColor="#000a" />
      </linearGradient>
      <pattern id={id + '-ribs'} width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill={paint('rib')} />
      </pattern>
      <pattern id={id + '-knurl'} width="4" height="3" patternUnits="userSpaceOnUse">
        <rect width="4" height="1" fill="#0009" />
        <rect y="1" width="4" height=".7" fill="#fff6" />
      </pattern>
      <linearGradient id={id + '-glass'} x2=".85" y2=".45">
        <stop stopColor="#777" />
        <stop offset=".1" stopColor="#151515" />
        <stop offset=".39" stopColor="#050505" />
        <stop offset=".72" stopColor="#252525" />
        <stop offset=".9" stopColor="#090909" />
        <stop offset="1" stopColor="#494949" />
      </linearGradient>
    </defs>

    <path d={watch.lugs} fill={paint('metal')} />
    <path d={watch.band} fill={paint('band')} />
    {ribbed && <path d={watch.band} fill={paint('ribs')} />}
    {watch.round && [-1, 1].map(side =>
      <path key={side} d={`M${cx + side * (watch.strapWidth / 2 - 7)} 9 v${head.y} m0 ${head.height - 18} v${head.y}`}
        stroke="#ffffff50" strokeWidth="1.4" strokeDasharray="4 4" />)}
    <path d={watch.band} fill={paint('wrap')} />

    {watch.actionButton && <path d={watch.action} fill={paint('metal')} />}
    {watch.crownGuard && <path d={watch.guard} fill={paint('metal')} stroke={dark} />}
    <path d={watch.button} fill={paint('metal')} stroke={dark} />
    <path d={watch.crown} fill={paint('metal')} stroke={dark} />
    <path d={watch.crown} fill={paint('knurl')} />
    <rect x={watch.crownX + watch.crownWidth - 3} y={watch.crownY + 1}
      width="1.5" height={watch.crownHeight - 2} rx=".75" fill={light} opacity=".65" />

    <path d={inset(0)} fill={paint('metal')} />
    <path d={inset(1.4)} fill="none" stroke={light} opacity=".65" />
    {watch.crownGuard && <path d={inset(4)} stroke={dark} fill={mid} />}
    <path d={inset(rim)} fill={paint('glass')} stroke="#111" />
    <path d={inset(rim + (watch.crownGuard ? 2 : 6))} fill="#050505" />
    {!watch.round && !watch.crownGuard && <>
      <ellipse cx={cx} cy={head.y + rim + 4} rx={head.width * .28} ry="3.4" fill="#fff5" />
      <ellipse cx={cx} cy={head.y + head.height - rim - 4} rx={head.width * .27} ry="3" fill="#fff3" />
      {[-1, 1].map(side => <ellipse key={side} cx={cx + side * (head.width / 2 - rim - 4)}
        cy={cy} rx="3.3" ry={head.height * .28} fill={side > 0 ? '#fff5' : '#fff2'} />)}
    </>}
    {watch.round && Array.from({ length: 60 }, (_, i) =>
      <path key={i} transform={`rotate(${i * 6} ${cx} ${cy})`}
        d={`M${cx} ${head.y + rim + 2} v${i % 5 ? 2.5 : 6}`}
        stroke={i % 5 ? '#525252' : '#bdbdbd'} strokeWidth={i % 5 ? .8 : 1.4} />)}
  </svg>;
}

export function Chassis({ spec }: { spec: ChassisSpec }) {
  const reactId = useId().replace(/:/g, '');
  const tag = spec.laptop?.variant ?? spec.monitor?.variant ?? spec.watch?.variant ?? spec.kind.toLowerCase();
  const id = `${tag}-${spec.outerWidth}x${spec.outerHeight}-${spec.realistic ? 'r' : 'b'}-${reactId}`;
  if (!spec.realistic) return <SimpleBezelSvg spec={spec} id={id} />;
  if (spec.laptop) return <LaptopSvg spec={spec} laptop={spec.laptop} id={id} />;
  if (spec.monitor) return <MonitorSvg spec={spec} monitor={spec.monitor} id={id} />;
  if (spec.tv) return <TvSvg spec={spec} tv={spec.tv} id={id} />;
  if (spec.watch) return <WatchSvg spec={spec} watch={spec.watch} id={id} />;
  return <SimpleBezelSvg spec={spec} id={id} />;
}
