import { describe, expect, it } from 'vitest';
import { catalog, categories, deviceLabel, layouts, phoneGroups, readLibrary } from '../lib/library';
import { restore, viewport } from '../lib/viewport';

describe('device library', () => {
  it('groups all phones exactly once without moving small brands into their own sections', () => {
    const phones = catalog.filter(item => item.category === 'Phone');
    const groups = phoneGroups(phones);
    expect([...groups.keys()]).toEqual(['Apple', 'Samsung', 'Google', 'Xiaomi', 'Other phones']);
    const grouped = [...groups.values()].flat();
    expect(grouped).toHaveLength(phones.length);
    expect(new Set(grouped)).toEqual(new Set(phones));
    expect(groups.get('Other phones')!.map(deviceLabel)).toEqual(expect.arrayContaining([
      'OPPO A38', 'OnePlus 13', 'vivo Y19s', 'Huawei Mate 30 Pro',
    ]));
    const apple = groups.get('Apple')!.map(device => device.name);
    expect(apple.indexOf('iPhone 15 Pro Max')).toBe(apple.indexOf('iPhone 15') + 1);
    expect(phoneGroups(phones.filter(item => item.name === 'iPhone 17')).has('Apple')).toBe(true);
  });

  it('keeps stable unique identifiers and references for named profiles', () => {
    expect(new Set(catalog.map(item => item.id)).size).toBe(catalog.length);
    expect(new Set(catalog.map(item => item.category))).toEqual(new Set(categories));
    for (const item of catalog.filter(item => item.brand !== 'Generic')) {
      expect(item.source).toMatch(/^https:\/\//);
      expect(item.lastVerifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it.each(layouts)('keeps $name at the selected CSS dimensions when system bars are off', item => {
    const prefs = restore({ device: item.id, system: false });
    for (const open of [false, true]) {
      const { width, height } = open && item.inner ? item.inner : item;
      const rotated = item.name === 'iPhone Duo'
        ? open ? { width: 669, height: 867 } : { width: 594, height: 368 }
        : { width: height, height: width };
      for (const frame of [true, false]) {
        const settings = { ...prefs, frame, zoom: 0.2 };
        expect(viewport(settings, true, 'auto', { open })).toMatchObject({ width, height, system: false, overlay: 0 });
        expect(viewport({ ...settings, rotated: true }, false, 'auto', { open })).toMatchObject(rotated);
      }
    }
  });

  it.each([
    ['foldable-galaxy-z-fold-6', 'samsung', 'camera', 'udc'],
    ['foldable-galaxy-z-fold-5', 'samsung', 'camera', 'udc'],
    ['foldable-pixel-9-pro-fold', 'chrome', 'camera', 'corner-right'],
    ['foldable-surface-duo', 'chrome', 'none', 'none'],
    ['foldable-iphone-duo', 'safari', 'corner-right', 'none'],
  ] as const)('simulates hardware bezels and system bars on %s', (id, profile, closedCutout, openCutout) => {
    const prefs = restore({ device: id });
    for (const open of [false, true]) {
      const upright = viewport(prefs, false, 'auto', { open });
      const turned = viewport({ ...prefs, rotated: true }, false, 'auto', { open });
      expect(upright).toMatchObject({ system: true, supportsSystem: true, profile, cutout: open ? openCutout : closedCutout });
      expect(upright.height + upright.inset.status + upright.inset.address + upright.inset.gesture).toBe(upright.displayHeight);
      expect(turned.height + turned.inset.status + turned.inset.address + turned.inset.gesture).toBe(turned.displayHeight);
      expect(turned.outerWidth).toBe(upright.outerHeight);
      expect(turned.outerHeight).toBe(upright.outerWidth);
      if (open) {
        expect(viewport(prefs, false, 'auto', { open: true, pane: 'first' }).system).toBe(false);
        expect(viewport(prefs, false, 'auto', { open: true, pane: 'both' }).system).toBe(false);
      }
    }
    if (id === 'foldable-iphone-duo') {
      const small = viewport(prefs, false, 'auto', { open: true, large: false });
      const large = viewport(prefs, false, 'auto', { open: true, large: true });
      expect(small).toMatchObject({ width: 951, height: 585, displayWidth: 951, displayHeight: 669, landscape: true });
      expect(large).toMatchObject({ width: 951, height: 620, displayWidth: 951, displayHeight: 669 });
      const smallRot = viewport({ ...prefs, rotated: true }, false, 'auto', { open: true, large: false });
      expect(smallRot).toMatchObject({ width: 669, height: 867, displayWidth: 669, displayHeight: 951, landscape: false });
      expect(smallRot.outerWidth).toBe(small.outerHeight);
      expect(smallRot.outerHeight).toBe(small.outerWidth);
    }
  });

  it.each([
    ['foldable-galaxy-z-fold-6', 68.1, 132.6, 153.5],
    ['foldable-galaxy-z-fold-5', 67.1, 129.9, 154.9],
    ['foldable-pixel-9-pro-fold', 77.1, 150.2, 155.2],
    ['foldable-surface-duo', 93.3, 186.9, 145.2],
    ['foldable-iphone-duo', 84.1, 164.6, 117.8],
  ] as const)('keeps the framed %s within 1% of the published chassis aspect ratios', (device, closed, inner, height) => {
    for (const open of [false, true]) {
      const screen = viewport(restore({ device }), false, 'auto', { open });
      const ratio = (open ? inner : closed) / height;
      expect(Math.abs(screen.outerWidth / screen.outerHeight / ratio - 1)).toBeLessThan(0.01);
    }
  });

  it('reserves the Duo camera column and keeps the physical display stable on scroll', () => {
    for (const rotated of [false, true]) {
      const settings = restore({ device: 'foldable-iphone-duo', rotated });
      const cover = viewport(settings);
      expect(cover.inset).toMatchObject({ left: rotated ? 84 : 0, right: rotated ? 0 : 84 });
      expect(cover.displayWidth).toBe(cover.width + 84);
      expect(viewport(settings, true)).toMatchObject({
        width: cover.width, height: cover.height + 38,
        outerWidth: cover.outerWidth, outerHeight: cover.outerHeight,
      });
    }
  });

  it('keeps the Duo windows clear of the central seam at both Safari heights', () => {
    const settings = restore({ device: 'foldable-iphone-duo' });
    for (const large of [true, false]) {
      const both = viewport(settings, false, 'auto', { open: true, pane: 'both', large });
      expect(both.activePane).toMatchObject({ width: 385, height: large ? 609 : 571 });
      expect(both.secondWindow?.height).toBe(both.height);
      expect(both.activePane!.left + both.width).toBeLessThan(both.fold!.start);
      expect(both.secondWindow!.left).toBeGreaterThan(both.fold!.start);
    }
  });

  it('keeps Zenbook Fold without mobile system bars', () => {
    const zenbook = viewport(restore({ device: 'foldable-zenbook-fold' }), false, 'auto', { open: true });
    expect(zenbook).toMatchObject({ width: 1706, height: 1280, system: false, supportsSystem: false });
  });

  it('maps all four large Safari viewports independently', () => {
    for (const [rotated, open, width, height] of [
      [false, false, 382, 618], [true, false, 594, 406],
      [true, true, 669, 902], [false, true, 951, 620],
    ] as const) {
      const prefs = restore({ device: 'foldable-iphone-duo', rotated });
      expect(viewport(prefs, false, 'auto', { open, large: true })).toMatchObject({ width, height });
    }
  });

  it.each(layouts.filter(item => item.inner))('positions both windows inside $name', item => {
    for (const rotated of [false, true]) {
      const prefs = restore({ device: item.id, rotated });
      const both = viewport(prefs, false, 'auto', { open: true, pane: 'both' });
      const single = viewport(prefs, false, 'auto', { open: true, pane: 'second' });
      const first = both.activePane!;
      const second = both.secondWindow!;
      const span = viewport(prefs, false, 'auto', { open: true });
      expect(both.fold?.horizontal).toBe(rotated);
      for (const screen of [both, single, viewport(prefs, false, 'auto', { open: true, pane: 'first' })]) {
        expect([screen.outerWidth, screen.outerHeight]).toEqual([span.outerWidth, span.outerHeight]);
        expect(screen.fold?.start).toBe(span.fold?.start);
      }
      expect(single.activePane).toEqual(second);
      expect(single.secondWindow).toBeNull();
      expect(first.left + first.width <= second.left || first.top + first.height <= second.top).toBe(true);
      expect(second.left + second.width).toBeLessThanOrEqual(both.displayWidth);
      expect(second.top + second.height).toBeLessThanOrEqual(both.displayHeight);
      if (item.name === 'Surface Duo') expect(both.fold?.gap).toBe(34);
      if (item.name === 'iPhone Duo' && !rotated) expect(first).toMatchObject({ width: 385, height: 571 });
    }
  });

  it('applies desktop scaling before reserving browser space and keeps tablet panes integral', () => {
    const desktop = restore({ device: 'monitor-full-hd' });
    expect(viewport(desktop, false, 'auto', { scale: 1.25, desktopBars: true }))
      .toMatchObject({ width: 1536, height: 736, displayHeight: 864 });
    const tablet = restore({ device: 'ipad-mini-6th-gen-' });
    expect(viewport(tablet, false, 'auto', { split: 0.5 }))
      .toMatchObject({ width: 372, height: 1133, system: false });
  });

  it('reads favorites and recent selections for catalog devices only', () => {
    const data = readLibrary({
      'star:monitor-full-hd': true,
      'star:removed': true,
      'seen:monitor-full-hd': 2,
      'seen:laptop-hd-laptop': 1,
      'seen:removed': 3,
    });
    expect(data).toEqual({
      favorites: ['monitor-full-hd'],
      recent: ['monitor-full-hd', 'laptop-hd-laptop'],
    });
    expect(restore({ device: 'custom-' + 'a'.repeat(32) }).device).not.toMatch(/^custom-/);
  });
});
