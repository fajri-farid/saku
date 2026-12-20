import { defaults, toolbarScroll } from '../lib/simulation';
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

  it.each([
    ['iphone-17-pro', 714, 754, 812],
    ['iphone-17-pro-max', 796, 836, 894],
    ['iphone-17', 714, 754, 812],
    ['iphone-air', 746, 786, 844],
  ] as const)('extends Safari under both toolbar states on %s', (device, small, large, renderHeight) => {
    const prefs = restore({ device });
    expect(viewport(prefs)).toMatchObject({ height: small, renderHeight, overlay: 98 });
    expect(viewport(prefs, true)).toMatchObject({ height: large, renderHeight, overlay: 58 });
    expect(viewport({ ...prefs, rotated: true }).overlay).toBe(0);
  });

  it('ignores a saved Chrome override on Galaxy and retracts Chrome on Pixel', () => {
    const prefs = restore({ device: 'galaxy-s26', profile: 'chrome' });
    expect(viewport(prefs).height).toBe(639);
    expect(viewport(prefs, true)).toMatchObject({ profile: 'samsung', height: 671, overlay: 0 });
    const pixel = viewport(restore({ device: 'pixel-8a' }), true);
    expect(pixel.renderHeight + pixel.inset.status).toBe(pixel.displayHeight);
  });
});

describe('local settings', () => {
  it('drops corrupt or unrelated fields', () => {
    expect(restore({ device: 'removed', custom: { width: 30 }, frame: 0, realistic: 'false', rotated: 'false',
      zoom: Infinity, extra: true })).toEqual({
      ...defaults, device: defaultDevice.id, custom: null, rotated: false, zoom: null, frame: true, realistic: true, system: true,
    });
    expect(restore({ realistic: false }).realistic).toBe(false);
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

describe('simulation profiles', () => {
  it('validates stored controls and keeps old preferences', () => {
    expect(restore({ profile: 'constructor', toolbar: [], appearance: 1, finish: null, system: false }))
      .toMatchObject({ ...defaults, system: false });
    const saved = { profile: 'samsung', toolbar: 'minimized', appearance: 'dark', finish: 'blue' };
    const prefs = restore(saved);
    expect(prefs).toMatchObject({ toolbar: 'minimized', appearance: 'dark' });
    expect(prefs).not.toHaveProperty('profile');
    expect(prefs).not.toHaveProperty('finish');
  });

  it.each(devices)('uses the device browser for $name in both orientations', device => {
    const expected = device.brand === 'Apple' ? 'safari' : device.brand === 'Samsung' ? 'samsung' : 'chrome';
    for (const rotated of [true, false]) {
      const prefs = restore({ profile: 'standalone', rotated, device: device.id });
      const full = viewport(prefs);
      const mini = viewport(prefs, true);
      expect(full.profile).toBe(expected);
      expect(mini).toMatchObject({ profile: expected, width: full.width, outerWidth: full.outerWidth, outerHeight: full.outerHeight });
      expect(mini.height - full.height).toBe(full.inset.address - mini.inset.address);
      expect(mini.height).toBeGreaterThan(full.height);
      expect(viewport({ ...prefs, toolbar: 'expanded' }, true)).toEqual(full);
      expect(viewport({ ...prefs, toolbar: 'minimized' })).toEqual(mini);
      expect(viewport({ ...prefs, system: false }, true).height).toBe(full.displayHeight);
    }
  });

  it('ignores incompatible browser selections from older preferences', () => {
    expect(viewport(restore({ profile: 'chrome' }))).toMatchObject({ bottom: true, profile: 'safari' });
    expect(viewport(restore({ device: 'galaxy-s26' }))).toMatchObject({ bottom: true, profile: 'samsung' });
    expect(viewport(restore({ device: 'pixel-8a', profile: 'safari' }))).toMatchObject({ bottom: false, profile: 'chrome' });
    expect(viewport(restore({ device: 'iphone-13-mini' })).model.smallNotch).toBe(true);
    expect(viewport(restore({ profile: 'safari', custom: { width: 320, height: 480 } }), true))
      .toMatchObject({ width: 320, height: 480, minimized: false });
  });

  it('accumulates scroll, ignores jitter and resists a clamp at the bottom', () => {
    const decide = toolbarScroll(0);
    expect(decide(15, 200, false)).toBe(false);
    expect(decide(30, 200, false)).toBe(true);
    expect(decide(200, 200, true)).toBe(true);
    expect(decide(146, 146, true)).toBe(true);
    expect(decide(139, 146, true)).toBe(true);
    expect(decide(120, 146, true)).toBe(false);
    expect(decide(0, 146, true)).toBe(false);
  });
});
