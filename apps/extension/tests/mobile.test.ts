import { describe, expect, it } from 'vitest';
import { devices } from '../lib/devices';
import { keyboardLayout, keyboardRows, keyboardStyle, mobileBounds, type KeyboardStyle, type Layout } from '../lib/mobile';
import { restore, viewport } from '../lib/viewport';

describe('mobile preview', () => {
  it.each(devices)('keeps the page separate from covered areas on $name', device => {
    const prefs = restore({ device: device.id });
    for (const rotated of [false, true]) {
      for (const collapsed of [false, true]) {
        for (const navigation of ['auto', 'gestures', 'buttons'] as const) {
          const screen = viewport({ ...prefs, rotated }, collapsed, navigation);
          const normal = mobileBounds(screen, null);
          const typing = mobileBounds(screen, 'text');
          expect(normal.visible).toBe(screen.height);
          expect(typing.visible).toBeGreaterThan(0);
          expect(typing.visible).toBeLessThan(normal.visible);
          expect(typing.bottom).toBe(Math.max(normal.bottom, typing.keyboardHeight));
          expect(typing.top + typing.visible + typing.bottom).toBe(screen.displayHeight);
          expect(screen.width - 2 * screen.safeSide).toBeGreaterThan(0);
          expect(screen.renderHeight).toBe(screen.height + screen.overlay);
          expect(mobileBounds(viewport({ ...prefs, rotated, frame: false, zoom: 2 }, collapsed, navigation), 'text'))
            .toEqual(typing);
          if (!screen.androidPhone) expect(screen).toEqual(viewport({ ...prefs, rotated }, collapsed));
        }
      }
    }
  });

  it('counts the floating Safari toolbar only once while typing', () => {
    for (const collapsed of [true, false]) {
      const screen = viewport(restore(null), collapsed);
      expect(screen.renderHeight).toBe(812);
      expect(mobileBounds(screen, 'text')).toMatchObject({ visible: 471, bottom: 341 });
    }
  });

  it('reserves the button bar when Chrome retracts and keeps the Galaxy landscape default', () => {
    const pixel = restore({ device: 'pixel-8a' });
    expect(viewport(pixel, true, 'buttons')).toMatchObject({ buttons: true, overlay: 0, inset: { gesture: 48 } });
    expect(viewport(pixel, true, 'gestures')).toMatchObject({ buttons: false, overlay: 24 });
    const galaxy = restore({ device: 'galaxy-s26', rotated: true });
    expect(viewport(galaxy)).toMatchObject({ buttons: true, width: 695, height: 274 });
    expect(viewport(galaxy, false, 'gestures')).toMatchObject({ buttons: false, inset: { gesture: 18 } });
  });

  it('leaves custom dimensions and full screen previews alone', () => {
    for (const prefs of [restore({ system: false }), restore({ custom: { width: 1, height: 1 } })]) {
      const screen = viewport(prefs, true, 'buttons');
      expect(mobileBounds(screen, 'text')).toEqual({ top: 0, bottom: 0, visible: screen.height, keyboardHeight: 0 });
    }
  });

  it.each([
    ['email', '', 'email'], ['text', 'tel', 'tel'], ['number', '', 'numeric'],
    ['password', 'numeric', 'numeric'], ['number', 'decimal', 'decimal'],
    ['search', '', 'search'], ['url', '', 'url'], ['password', '', 'text'],
    ['textarea', '', 'multiline'], ['text', 'none', null], ['date', '', null],
    ['checkbox', 'numeric', null], ['range', '', null], ['file', '', null],
  ] as const)('selects a keyboard for %s with inputmode "%s"', (type, mode, expected) => {
    expect(keyboardLayout(type, mode)).toBe(expected);
  });

  it.each(devices)('maps $name to its simulated keyboard family', device => {
    const screen = viewport(restore({ device: device.id }));
    const expected: KeyboardStyle = device.body === 'classic' ? 'classic' : device.brand === 'Apple' ? (device.body === 'tablet' ? 'ipados' : 'ios')
      : device.brand === 'Samsung' ? (device.body === 'tablet' ? 'galaxy-tab' : 'samsung')
      : device.brand === 'Google' ? 'pixel' : 'android';
    expect(keyboardStyle(screen)).toBe(expected);
  });

  it('accounts for the Galaxy number row and navigation without covering the full page', () => {
    const prefs = restore({ device: 'galaxy-s26' });
    const full = viewport(prefs);
    const gestures = viewport(prefs, false, 'gestures');
    expect(mobileBounds(full, 'text').visible).toBeLessThan(mobileBounds(full, 'tel').visible);
    expect(mobileBounds(gestures, 'text').visible).toBeGreaterThan(mobileBounds(full, 'text').visible);
  });

  it('builds distinct, unique-key layouts per OS family and input mode', () => {
    const styles: KeyboardStyle[] = ['ios', 'classic', 'ipados', 'samsung', 'galaxy-tab', 'pixel', 'android'];
    const layouts: Layout[] = ['text', 'multiline', 'email', 'url', 'search', 'numeric', 'decimal', 'tel'];
    for (const style of styles) {
      for (const layout of layouts) {
        const rows = keyboardRows(style, layout);
        expect(rows.length).toBeGreaterThanOrEqual(4);
        for (const row of rows) {
          const ids = row.map(cap => cap.id);
          expect(new Set(ids).size).toBe(ids.length);
        }
      }
    }
    expect(keyboardRows('samsung', 'text')).toHaveLength(5);
    expect(keyboardRows('samsung', 'text')[4]?.[0]?.label).toBe('!#1');
    expect(keyboardRows('pixel', 'text')[3]?.[0]?.label).toBe('?123');
    expect(keyboardRows('ios', 'text')[3]?.[0]?.label).toBe('123');
    expect(keyboardRows('ipados', 'text')[3]?.at(-1)?.role).toBe('dismiss');
    expect(keyboardRows('ios', 'tel')[0]?.[1]?.sub).toBe('ABC');
    expect(keyboardRows('ios', 'numeric')[0]).toHaveLength(3);
    expect(keyboardRows('pixel', 'numeric')[0]).toHaveLength(4);
  });
});
