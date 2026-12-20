import { restoreSimulation, type Simulation } from './simulation';
import { foldGeometry, layouts, layoutSize, validDimension, type PaneMode } from './library';
export { validDimension } from './library';
import { bars, foldableBars, foldableGeometry, geometry, type Corners, type Cutout, type FoldableSpec } from './hardware';
import { chassisGeometry, supportsRealisticChassis } from './chassis';
import { defaultDevice, devices, type Body } from './devices';

export interface Size {
  width: number;
  height: number;
}

export interface Preferences extends Simulation {
  device: string;
  custom: Size | null;
  rotated: boolean;
  frame: boolean;
  realistic: boolean;
  system: boolean;
  zoom: number | null;
}

export function restore(input: unknown): Preferences {
  const raw = (input ?? {}) as Partial<Preferences>;
  const custom = raw.custom;
  const selected = [...devices, ...layouts].find(item => item.id === raw.device);
  return {
    ...restoreSimulation(raw),
    device: selected?.id ?? defaultDevice.id,
    custom: validDimension(custom?.width) && validDimension(custom?.height)
      ? { width: custom.width, height: custom.height } : null,
    rotated: raw.rotated === true,
    frame: raw.frame !== false,
    realistic: raw.realistic !== false,
    system: raw.system !== false,
    zoom: typeof raw.zoom === 'number' && raw.zoom >= 0.1 && raw.zoom <= 3 ? raw.zoom : null,
  };
}

export type Navigation = 'auto' | 'gestures' | 'buttons';

interface ViewOptions {
  open?: boolean;
  pane?: PaneMode;
  large?: boolean;
  desktopBars?: boolean;
  scale?: number;
  split?: number;
}

function rotateCorners([tl, tr, br, bl]: Corners): Corners {
  return [tr, br, bl, tl];
}

export function formatCorners(value: Corners | number): string {
  if (typeof value === 'number') return value + 'px';
  const [tl, tr, br, bl] = value;
  if (tl === tr && tr === br && br === bl) return tl + 'px';
  return `${tl}px ${tr}px ${br}px ${bl}px`;
}

export function viewport(settings: Preferences, collapsed = false, navigation: Navigation = 'auto',
  { open = false, pane = 'span', large = false, desktopBars = false, scale = 1, split = 1 }: ViewOptions = {}) {
  const layout = settings.custom ? undefined : layouts.find(item => item.id === settings.device);
  const foldable: FoldableSpec | null = layout?.category === 'Foldable' ? foldableGeometry(layout, open) : null;
  const device = devices.find(item => item.id === settings.device) ?? defaultDevice;
  const size = settings.custom ?? device;
  const desktop = layout?.category === 'Laptop' || layout?.category === 'Monitor';
  const tablet = layout ? layout.category === 'Tablet' : !settings.custom && device.category === 'Tablet';
  const supportsSystem = !settings.custom && (!layout || !!foldable?.mobileSystem);
  const splitView = tablet && split < 1;
  const canTrySystem = supportsSystem && !splitView && settings.system;
  const safariLarge = large || (!!foldable?.safariViewport && canTrySystem && pane === 'span' &&
    (settings.toolbar === 'minimized' || (settings.toolbar === 'dynamic' && collapsed)));
  const target = layout && layoutSize(layout, open, settings.rotated, safariLarge);
  const divisor = desktop ? scale : 1;
  const baseWidth = Math.max(1, Math.round((target?.width ?? (settings.rotated ? size.height : size.width)) / divisor));
  const baseHeight = Math.max(1, Math.round((target?.height ?? (settings.rotated ? size.width : size.height)) / divisor));
  const duo = foldable?.safariViewport && canTrySystem;
  const displayWidth = baseWidth + (duo && !open ? 84 : 0);
  const displayHeight = duo ? (open ? (settings.rotated ? 951 : 669) : (settings.rotated ? 466 : 678)) : baseHeight;
  const fold = layout?.inner && open
    ? foldGeometry(layout, { width: displayWidth, height: displayHeight }, settings.rotated, safariLarge) : null;
  const canSplit = !!fold && fold.first.width > 0 && fold.first.height > 0;
  const activePane = canSplit && pane !== 'span' ? (pane === 'second' ? fold.second : fold.first) : null;
  const system = canTrySystem && !activePane;
  const baseModel = geometry(device);
  const model = foldable ? {
    ...baseModel,
    apple: foldable.apple,
    tablet: false,
    tabletNotch: false,
    cutout: foldable.cutout,
    lensSize: foldable.lensSize,
    smallNotch: false,
    cameraControl: false,
    radius: foldable.innerRadius[1],
  } : baseModel;
  const body: Body = settings.custom ? 'tablet' : foldable
    ? (foldable.cutout === 'compact' ? 'compact' : foldable.surface || foldable.laptopFold ? 'tablet' : 'camera')
    : layout ? 'tablet' : device.body;
  const landscape = foldable?.safariViewport && open ? !settings.rotated
    : foldable ? settings.rotated : baseWidth > baseHeight;
  const profile: 'safari' | 'samsung' | 'chrome' = foldable ? foldable.profile
    : model.apple ? 'safari' : device.brand === 'Samsung' ? 'samsung' : 'chrome';
  const inset = foldable
    ? foldableBars(foldable, open, settings.rotated, system, safariLarge)
    : bars(device, landscape, system);
  const androidPhone = system && !model.apple && !model.tablet;
  const buttons = androidPhone && (navigation === 'buttons' ||
    (!foldable && navigation === 'auto' && profile === 'samsung' && (!landscape || !inset.gesture)));
  // Preserve the original device insets unless a navigation style is selected.
  if (androidPhone && navigation !== 'auto') {
    inset.gesture = buttons ? (foldable && open ? 44 : 48) : landscape ? 18 : foldable && open ? 18 : 24;
    if (landscape && !open) inset.right = inset.left;
  }
  const safeSide = system && landscape && model.apple && !model.tablet && !foldable && body !== 'classic' ? 62 : 0;
  const bottom = foldable
    ? (!open && (profile === 'safari' || (!settings.rotated && profile === 'samsung')))
    : (!layout && !landscape && !model.tablet && (profile === 'safari' || profile === 'samsung'));
  const floating = !foldable && system && bottom && profile === 'safari';
  const retract = system && profile === 'chrome' && !model.tablet && (!landscape || (!!foldable && open));
  const minimized = system && (foldable?.safariViewport
    ? safariLarge
    : (settings.toolbar === 'minimized' || (settings.toolbar === 'dynamic' && collapsed)));
  // These are visual layout estimates. Never apply browser chrome to custom sizes.
  if (system && !foldable?.safariViewport) {
    if (minimized && retract) inset.address = 0;
    else if (minimized && floating) inset.address = 38;
    else if (minimized) inset.address = foldable && open ? 28 : bottom ? 24 : 34;
    else if (model.tablet) inset.address = 82;
    else if (!landscape && !foldable) inset.address = profile === 'safari' ? 78 : 56;
  }
  const windowed = desktop && desktopBars && baseWidth >= 320 && baseHeight >= 240;
  if (windowed) {
    inset.address = layout.brand === 'Apple' ? 92 : 80;
    inset.gesture = layout.brand === 'Apple' ? 64 : 48;
  }
  if (splitView) inset.right = baseWidth - Math.max(1, Math.floor(baseWidth * split));

  const supportsRealistic = !settings.custom && supportsRealisticChassis(layout);
  const chassis = settings.frame && supportsRealistic
    ? chassisGeometry(layout, displayWidth, displayHeight, settings.realistic) : null;

  let bezelLeft = 0;
  let bezelRight = 0;
  let bezelTop = 0;
  let bezelBottom = 0;
  if (settings.frame && !chassis) {
    if (foldable) {
      const b = foldable.bezel;
      if (settings.rotated) {
        bezelLeft = b.top;
        bezelRight = b.bottom;
        bezelTop = b.right;
        bezelBottom = b.left;
      } else {
        bezelLeft = b.left;
        bezelRight = b.right;
        bezelTop = b.top;
        bezelBottom = b.bottom;
      }
    } else {
      const border = layout?.category === 'Laptop' ? 24 : layout?.category === 'Monitor' ? 18 : 12;
      const side = settings.custom || layout ? border : model.side;
      const end = settings.custom || layout ? border : model.end;
      const x = landscape ? end : side;
      const y = landscape ? side : end;
      bezelLeft = x;
      bezelRight = x;
      bezelTop = y;
      bezelBottom = y;
    }
  }
  const x = chassis ? chassis.head.x + chassis.bezel.left : bezelLeft;
  const y = chassis ? chassis.head.y + chassis.bezel.top : bezelTop;
  const innerRadius: Corners | number = !settings.frame ? 0 : chassis ? chassis.innerRadius : foldable
    ? (settings.rotated ? rotateCorners(foldable.innerRadius) : foldable.innerRadius)
    : system ? model.radius
    : layout?.round ? displayWidth / 2 : layout?.category === 'Watch' ? 38 : layout?.category === 'Phone' ? 26 : 0;
  const outerRadius: Corners | number = !settings.frame ? 0 : chassis ? chassis.outerRadius : foldable
    ? foldable.outerRadius
    : !system ? (typeof innerRadius === 'number' ? innerRadius : innerRadius[0]) + Math.min(x, y)
    : body === 'classic' ? 53 : (typeof innerRadius === 'number' ? innerRadius : innerRadius[0]) + Math.min(x, y) * (model.tablet ? 0.45 : 0.95);
  const cutout: Cutout = settings.frame && system ? model.cutout : 'none';

  // Safari lets scrolling content paint past its layout viewport. Chrome
  // retracts the address bar and, with gesture navigation, the lower chin.
  const height = activePane?.height ?? (displayHeight - inset.status - inset.address - inset.gesture);
  const overlay = floating ? inset.address + inset.gesture : 0;
  const underGesture = minimized && retract && !buttons ? inset.gesture : 0;
  return {
    desktop, tablet, windowed, splitView, layout, foldable, chassis, supportsRealistic, supportsSystem, fold, activePane, canSplit,
    secondWindow: activePane && pane === 'both' ? fold?.second : null,
    androidPhone, buttons, safeSide, cutout, innerRadius, outerRadius,
    profile, bottom, minimized, floating, appearance: settings.appearance,
    displayWidth, displayHeight, model, system, inset, body, landscape, x, y,
    rotatedHardware: foldable ? settings.rotated : !layout && landscape,
    width: activePane?.width ?? (displayWidth - inset.left - inset.right),
    height, renderHeight: height + overlay + underGesture,
    overlay: overlay + underGesture,
    name: settings.custom ? 'Custom size' : layout?.name ?? device.name,
    outerWidth: chassis ? chassis.outerWidth : displayWidth + bezelLeft + bezelRight,
    outerHeight: chassis ? chassis.outerHeight : displayHeight + bezelTop + bezelBottom,
  };
}

export function fit(area: Size, screen: ReturnType<typeof viewport>) {
  return Math.min(1, Math.max(1, area.width - 56) / screen.outerWidth,
    Math.max(1, area.height - 56) / screen.outerHeight);
}
