import { bars, geometry } from './hardware';
import { defaultDevice, devices, type Body } from './devices';

export interface Size {
  width: number;
  height: number;
}

export interface Preferences {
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
    device: devices.find(item => item.id === raw.device)?.id ?? defaultDevice.id,
    custom: validDimension(custom?.width) && validDimension(custom?.height)
      ? { width: custom.width, height: custom.height } : null,
    rotated: raw.rotated === true,
    frame: raw.frame !== false,
    system: raw.system !== false,
    zoom: typeof raw.zoom === 'number' && raw.zoom >= 0.1 && raw.zoom <= 3 ? raw.zoom : null,
  };
}

export function viewport(settings: Preferences) {
  const device = devices.find(item => item.id === settings.device) ?? defaultDevice;
  const size = settings.custom ?? device;
  const displayWidth = settings.rotated ? size.height : size.width;
  const displayHeight = settings.rotated ? size.width : size.height;
  const body: Body = settings.custom ? 'tablet' : device.body;
  const landscape = displayWidth > displayHeight;
  const model = geometry(device);
  const system = !settings.custom && settings.system;
  const inset = bars(device, landscape, system);
  const side = settings.frame ? (settings.custom ? 12 : model.side) : 0;
  const end = settings.frame ? (settings.custom ? 12 : model.end) : 0;
  const x = landscape ? end : side;
  const y = landscape ? side : end;
  return {
    displayWidth, displayHeight, model, system, inset, body, landscape, x, y,
    width: displayWidth - inset.left - inset.right,
    height: displayHeight - inset.status - inset.address - inset.gesture,
    name: settings.custom ? 'Custom size' : device.name,
    outerWidth: displayWidth + 2 * x,
    outerHeight: displayHeight + 2 * y,
  };
}

export function fit(area: Size, screen: ReturnType<typeof viewport>) {
  return Math.min(1, Math.max(1, area.width - 56) / screen.outerWidth,
    Math.max(1, area.height - 56) / screen.outerHeight);
}
