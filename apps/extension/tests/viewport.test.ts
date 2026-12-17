import { describe, expect, it } from 'vitest';
import { devices, defaultDevice } from '../lib/devices';
import { geometry } from '../lib/hardware';
import { fit, restore, validDimension, viewport } from '../lib/viewport';

describe('device catalog', () => {
  it.each([
    ['iPhone X', 'notch', false],
    ['iPhone XR', 'notch', false],
    ['iPhone 13', 'notch', true],
    ['iPhone 17 Pro', 'island', false],
    ['Redmi 13C', 'drop', false],
    ['Redmi Note 9 Pro', 'camera', false],
  ] as const)('keeps the %s cutout consistent across views', (name, cutout, smallNotch) => {
    const device = devices.find(item => item.name === name)!;
    expect(geometry(device)).toMatchObject({ cutout, smallNotch });
  });

  it('uses unique keys and sourced portrait profiles', () => {
    expect(new Set(devices.map(item => item.id)).size).toBe(devices.length);
    for (const item of devices) {
      expect(item.source).toMatch(/^https:\/\//);
      expect(item.width).toBeLessThan(item.height);
      expect(item.width).toBeGreaterThan(0);
    }
  });

  it.each(devices)('keeps the $name viewport independent of its frame and scale', item => {
    const settings = restore({ device: item.id, system: false });
    const screen = viewport(settings);
    const rotated = viewport({ ...settings, rotated: true });
    expect(rotated).toMatchObject({ width: item.height, height: item.width,
      outerHeight: screen.outerWidth, outerWidth: screen.outerHeight });
    expect(viewport({ ...settings, frame: false, zoom: 2 })).toMatchObject({
      outerWidth: item.width, outerHeight: item.height, width: item.width, height: item.height,
    });
    const scale = fit({ width: 320, height: 400 }, screen);
    expect(scale).toBeGreaterThan(0);
    expect(screen.outerWidth * scale).toBeLessThanOrEqual(265);
    expect(screen.outerHeight * scale).toBeLessThanOrEqual(345);
  });
});

describe('simulated browser layout', () => {
  it.each(devices)('fits $name inside the physical shell', item => {
    const settings = restore({ device: item.id });
    const screen = viewport(settings);
    expect(screen.x).toBeGreaterThan(0);
    expect(screen.y).toBeGreaterThan(0);
    expect(screen.width).toBe(item.width);
    expect(screen.height + screen.inset.status + screen.inset.address + screen.inset.gesture).toBe(item.height);
    for (const rotated of [true, false]) {
      const view = viewport({ ...settings, rotated });
      expect(view.width).toBeGreaterThan(0);
      expect(view.height).toBeGreaterThan(0);
      expect(viewport({ ...settings, rotated, frame: false, zoom: 2 })).toMatchObject({
        width: view.width, height: view.height,
      });
    }
  });

  it('matches expanded browser references', () => {
    expect(viewport(restore({ rotated: true }))).toMatchObject({ width: 874, height: 338 });
    expect(viewport(restore(null))).toMatchObject({ width: 402, height: 714 });
    expect(viewport(restore({ device: 'galaxy-s26', rotated: true }))).toMatchObject({ width: 695, height: 274 });
    expect(viewport(restore({ device: 'galaxy-s26' }))).toMatchObject({ width: 360, height: 639 });
  });
});

describe('local settings', () => {
  it('drops corrupt or unrelated fields', () => {
    expect(restore({ device: 'removed', custom: { width: 30 }, frame: 0, rotated: 'false',
      zoom: Infinity, extra: true })).toEqual({
      device: defaultDevice.id, custom: null, rotated: false, zoom: null, frame: true, system: true,
    });
  });

  it('restores custom sizes and rotation', () => {
    const settings = restore({ custom: { width: 320, height: 480 }, rotated: true, zoom: 0.4 });
    expect(viewport(settings)).toMatchObject({ width: 480, height: 320 });
    expect(settings.zoom).toBe(0.4);
  });

  it.each([0, -1, 1.1, NaN, Infinity, 16385, '123', null])('rejects %s', value => {
    expect(validDimension(value)).toBe(false);
  });
});
