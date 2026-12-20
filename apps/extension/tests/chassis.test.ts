import { describe, expect, it } from 'vitest';
import { layouts } from '../lib/library';
import { hasMacNotch, supportsRealisticChassis } from '../lib/chassis';
import { fit, restore, viewport } from '../lib/viewport';

const realisticProfiles = layouts.filter(supportsRealisticChassis);

describe('realistic hardware chassis', () => {
  it('defaults realistic frame to on and restores boolean overrides', () => {
    expect(restore({}).realistic).toBe(true);
    expect(restore({ realistic: false }).realistic).toBe(false);
    expect(restore({ realistic: 0 as unknown as boolean }).realistic).toBe(true);
  });

  it.each(realisticProfiles)('keeps exact CSS viewport across realistic, bezel-only, and frameless modes for $name', item => {
    const realistic = viewport(restore({ device: item.id, frame: true, realistic: true }));
    const bezelOnly = viewport(restore({ device: item.id, frame: true, realistic: false }));
    const frameless = viewport(restore({ device: item.id, frame: false, realistic: true }));

    expect(realistic.supportsRealistic).toBe(true);
    expect(realistic.width).toBe(item.width);
    expect(realistic.height).toBe(item.height);
    expect(bezelOnly.width).toBe(item.width);
    expect(bezelOnly.height).toBe(item.height);
    expect(frameless.width).toBe(item.width);
    expect(frameless.height).toBe(item.height);

    expect(realistic.chassis?.realistic).toBe(true);
    expect(bezelOnly.chassis?.realistic).toBe(false);
    expect(frameless.chassis).toBeNull();

    // Realistic hardware adds external body geometry (deck, stand, legs, or straps)
    // while bezel-only strips it back to a compact screen border.
    expect(realistic.outerHeight).toBeGreaterThan(bezelOnly.outerHeight);
    expect(bezelOnly.outerWidth).toBeGreaterThan(item.width);
    expect(bezelOnly.outerHeight).toBeGreaterThan(item.height);
    expect(frameless.outerWidth).toBe(item.width);
    expect(frameless.outerHeight).toBe(item.height);

    // Every framed state provides a valid non-empty vector mask path and fits cleanly.
    expect(realistic.chassis!.maskPath.length).toBeGreaterThan(20);
    expect(bezelOnly.chassis!.maskPath.length).toBeGreaterThan(20);
    expect(fit({ width: 1280, height: 800 }, realistic)).toBeGreaterThan(0);
    expect(fit({ width: 1280, height: 800 }, bezelOnly)).toBeGreaterThanOrEqual(
      fit({ width: 1280, height: 800 }, realistic),
    );
  });

  it.each(layouts.filter(item => item.category === 'Laptop'))('matches the $name camera and chin to the library', item => {
    const frame = viewport(restore({ device: item.id })).chassis!.laptop!;
    expect(frame.notch).toBe(hasMacNotch(item));
    expect(frame.chinLabel).toBe(item.id === 'laptop-macbook-air-13-m1' ? 'MacBook Air' : null);
  });

  it('distinguishes MacBook front views by generation', () => {
    const m1 = viewport(restore({ device: 'laptop-macbook-air-13-m1' })).chassis!.laptop!;
    const m2 = viewport(restore({ device: 'laptop-macbook-air-13-m2' })).chassis!.laptop!;
    const air15 = viewport(restore({ device: 'laptop-macbook-air-15' })).chassis!.laptop!;
    const pro14 = viewport(restore({ device: 'laptop-macbook-pro-14' })).chassis!.laptop!;
    const pro16 = viewport(restore({ device: 'laptop-macbook-pro-16' })).chassis!.laptop!;
    const neo = viewport(restore({ device: 'laptop-macbook-neo-13' })).chassis!.laptop!;

    expect(m1).toMatchObject({ notch: false, chinLabel: 'MacBook Air' });
    expect(neo).toMatchObject({ notch: false, chinLabel: null });
    for (const model of [m2, air15, pro14, pro16]) {
      expect(model).toMatchObject({ notch: true, chinLabel: null });
    }
    for (const model of [m1, m2, air15, pro14, pro16, neo]) {
      expect(model).toMatchObject({ finish: 'silver', deckHeight: 0, hingeHeight: 0 });
    }
    expect(pro14.lipHeight).toBeGreaterThan(m2.lipHeight);
    expect(m2.lipHeight).toBeGreaterThan(m1.lipHeight);

    // Generic 13–14" compact laptops omit numpad; 15–16" large laptops include a numpad.
    expect(viewport(restore({ device: 'laptop-full-hd-at-125' })).chassis!.laptop!.numpad).toBe(false);
    expect(viewport(restore({ device: 'laptop-full-hd-laptop' })).chassis!.laptop!.numpad).toBe(true);
    expect(viewport(restore({ device: 'laptop-16-10-laptop' })).chassis!.laptop!.numpad).toBe(true);
  });

  it('scales monitor and TV hardware proportionally and keeps rotated monitor stands upright', () => {
    const hd = viewport(restore({ device: 'monitor-hd-monitor' })).chassis!;
    const fhd = viewport(restore({ device: 'monitor-full-hd' })).chassis!;
    const uhd = viewport(restore({ device: 'monitor-4k-uhd' })).chassis!;
    const superUltra = viewport(restore({ device: 'monitor-super-ultrawide' })).chassis!;
    const portrait = viewport(restore({ device: 'monitor-portrait-monitor' })).chassis!;
    const rotatedFhd = viewport(restore({ device: 'monitor-full-hd', rotated: true })).chassis!;

    expect(hd.monitor!.variant).toBe('office');
    expect(fhd.monitor!.variant).toBe('modern');
    expect(superUltra.monitor!.variant).toBe('ultrawide');
    expect(superUltra.monitor!.vStand).toBe(true);
    expect(portrait.monitor!.variant).toBe('portrait');
    expect(rotatedFhd.monitor!.variant).toBe('portrait');

    // 4K UHD bezel and stand scale proportionally (~2x FHD) so physical proportions stay identical.
    expect(uhd.bezel.left / fhd.bezel.left).toBeCloseTo(2, 1);
    expect(uhd.extend.bottom / fhd.extend.bottom).toBeCloseTo(2, 1);

    const tvFhd = viewport(restore({ device: 'tv-full-hd-tv' })).chassis!;
    const tv8k = viewport(restore({ device: 'tv-8k-tv' })).chassis!;
    expect(tv8k.extend.bottom / tvFhd.extend.bottom).toBeCloseTo(4, 1);
  });

  it.each([
    ['watch-apple-watch-se-3-40mm', 34, 40],
    ['watch-apple-watch-se-3-44mm', 38, 44],
    ['watch-apple-watch-series-9-45mm', 38, 45],
    ['watch-apple-watch-ultra-2', 44, 49],
  ] as const)('keeps %s near the published case aspect ratio', (device, width, height) => {
    const { head, watch, maskPath, outerWidth } = viewport(restore({ device })).chassis!;
    const caseWidth = watch!.crownGuard ? outerWidth - head.x : head.width;
    expect(Math.abs(caseWidth / head.height - width / height)).toBeLessThan(0.01);
    for (const path of [watch!.crown, watch!.band, watch!.button]) {
      expect(maskPath).toContain(path);
    }
  });

  it.each(['watch-round-watch-s', 'watch-round-watch-l'])('anchors %s controls inside the dial', device => {
    const { watch, head, maskPath } = viewport(restore({ device })).chassis!;
    const radius = head.width / 2;
    const offset = watch!.crownY + watch!.crownHeight / 2 - head.y - radius;
    expect(watch!.crownX).toBeLessThan(radius + Math.sqrt(radius ** 2 - offset ** 2));
    expect(maskPath).toContain(watch!.lugs);
  });

  it('models distinct Apple Watch and round watch hardware including Ultra 2 crown guard and Action Button', () => {
    const se = viewport(restore({ device: 'watch-apple-watch-se-3-40mm' })).chassis!;
    const s9 = viewport(restore({ device: 'watch-apple-watch-series-9-45mm' })).chassis!;
    const ultra = viewport(restore({ device: 'watch-apple-watch-ultra-2' })).chassis!;
    const round = viewport(restore({ device: 'watch-round-watch-l' })).chassis!;

    expect(se.watch).toMatchObject({ round: false, crownGuard: false, actionButton: false });
    expect(s9.bezel.left).toBeLessThan(se.bezel.left);
    expect(ultra.watch).toMatchObject({ round: false, crownGuard: true, actionButton: true, finish: 'titanium' });
    expect(ultra.extend.left).toBeGreaterThan(0);
    expect(ultra.extend.right).toBeGreaterThan(se.extend.right);
    expect(round.watch!.round).toBe(true);
    expect(round.extend.top).toBeGreaterThan(0);
    expect(round.extend.bottom).toBeGreaterThan(0);
  });
});
