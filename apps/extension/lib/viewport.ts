import { restoreSimulation, type Simulation } from './simulation';
import { bars, geometry } from './hardware';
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
  system: boolean;
  zoom: number | null;
}

export function validDimension(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 16384;
}

export function restore(input: unknown): Preferences {
  const raw = (input ?? {}) as Partial<Preferences>;
  const custom = raw.custom;
  return {
    ...restoreSimulation(raw),
    device: devices.find(item => item.id === raw.device)?.id ?? defaultDevice.id,
    custom: validDimension(custom?.width) && validDimension(custom?.height)
      ? { width: custom.width, height: custom.height } : null,
    rotated: raw.rotated === true,
    frame: raw.frame !== false,
    system: raw.system !== false,
    zoom: typeof raw.zoom === 'number' && raw.zoom >= 0.1 && raw.zoom <= 3 ? raw.zoom : null,
  };
}

export type Navigation = 'auto' | 'gestures' | 'buttons';

export function viewport(settings: Preferences, collapsed = false, navigation: Navigation = 'auto') {
  const device = devices.find(item => item.id === settings.device) ?? defaultDevice;
  const size = settings.custom ?? device;
  const displayWidth = settings.rotated ? size.height : size.width;
  const displayHeight = settings.rotated ? size.width : size.height;
  const body: Body = settings.custom ? 'tablet' : device.body;
  const landscape = displayWidth > displayHeight;
  const model = geometry(device);
  const system = !settings.custom && settings.system;
  const inset = bars(device, landscape, system);
  const profile: 'safari' | 'samsung' | 'chrome' = model.apple ? 'safari'
    : device.brand === 'Samsung' ? 'samsung' : 'chrome';
  const androidPhone = system && !model.apple && !model.tablet;
  const buttons = androidPhone && (navigation === 'buttons' ||
    (navigation === 'auto' && profile === 'samsung' && (!landscape || !inset.gesture)));
  // Preserve the original device insets unless a navigation style is selected.
  if (androidPhone && navigation !== 'auto') {
    inset.gesture = buttons ? 48 : landscape ? 18 : 24;
    if (landscape) inset.right = inset.left;
  }
  const safeSide = system && landscape && model.apple && !model.tablet && body !== 'classic' ? 62 : 0;
  const bottom = !landscape && !model.tablet && (profile === 'safari' || profile === 'samsung');
  const floating = system && bottom && profile === 'safari';
  const retract = system && profile === 'chrome' && !model.tablet && !landscape;
  const minimized = system &&
    (settings.toolbar === 'minimized' || (settings.toolbar === 'dynamic' && collapsed));
  // These are visual layout estimates. Never apply browser chrome to custom sizes.
  if (system) {
    if (minimized && retract) inset.address = 0;
    else if (minimized && floating) inset.address = 38;
    else if (minimized) inset.address = bottom ? 24 : 34;
    else if (model.tablet) inset.address = 82;
    else if (!landscape) inset.address = profile === 'safari' ? 78 : 56;
  }
  const side = settings.frame ? (settings.custom ? 12 : model.side) : 0;
  const end = settings.frame ? (settings.custom ? 12 : model.end) : 0;
  const x = landscape ? end : side;
  const y = landscape ? side : end;
  // Safari lets scrolling content paint past its layout viewport. Chrome
  // retracts the address bar and, with gesture navigation, the lower chin.
  const height = displayHeight - inset.status - inset.address - inset.gesture;
  const overlay = floating ? inset.address + inset.gesture : 0;
  const underGesture = minimized && retract && !buttons ? inset.gesture : 0;
  return {
    androidPhone, buttons, safeSide,
    profile, bottom, minimized, floating, appearance: settings.appearance,
    displayWidth, displayHeight, model, system, inset, body, landscape, x, y,
    width: displayWidth - inset.left - inset.right,
    height, renderHeight: height + overlay + underGesture,
    overlay: overlay + underGesture,
    name: settings.custom ? 'Custom size' : device.name,
    outerWidth: displayWidth + 2 * x,
    outerHeight: displayHeight + 2 * y,
  };
}

export function fit(area: Size, screen: ReturnType<typeof viewport>) {
  return Math.min(1, Math.max(1, area.width - 56) / screen.outerWidth,
    Math.max(1, area.height - 56) / screen.outerHeight);
}
