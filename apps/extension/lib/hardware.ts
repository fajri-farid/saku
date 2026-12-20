import type { devices, originalDevices } from './devices';
import type { Profile } from './library';

type Device = (typeof devices)[number];
const apple = (id: number) => 'https://support.apple.com/en-us/' + id;
const pixel = 'https://support.google.com/pixelphone/answer/7158570?hl=en';

export type Corners = [tl: number, tr: number, br: number, bl: number];
export interface Bezel { left: number; right: number; top: number; bottom: number; }
export type Cutout = 'none' | 'notch' | 'island' | 'compact' | 'camera' | 'ultra' | 'drop' | 'udc' | 'corner-right';

export interface FoldableSpec {
  bezel: Bezel;
  innerRadius: Corners;
  outerRadius: Corners;
  cutout: Cutout;
  lensSize: number;
  mobileSystem: boolean;
  safariViewport: boolean;
  surface: boolean;
  laptopFold: boolean;
  apple: boolean;
  profile: 'safari' | 'samsung' | 'chrome';
}

// Chassis dimensions in mm. The panel scale uses logical pixels per inch
// where known, otherwise the advertised full rectangular diagonal in inches.
// The residual border includes the enclosure and the inactive display area.
type Hardware = [widthMm: number, heightMm: number, scale: { ppi: number } | { inches: number }, source: string];
export const hardware: Record<(typeof originalDevices)[number]['name'], Hardware> = {
  'iPhone 18 Pro Max': [78, 163.4, { ppi: 460 / 3 }, apple(148591)],
  'iPhone 18 Pro': [71.9, 150, { ppi: 460 / 3 }, apple(148590)],
  'iPhone 17 Pro Max': [78, 163.4, { ppi: 460 / 3 }, apple(125091)],
  'iPhone 17 Pro': [71.9, 150, { ppi: 460 / 3 }, apple(125090)],
  'iPhone 17': [71.5, 149.6, { ppi: 460 / 3 }, apple(125089)],
  'iPhone Air': [74.7, 156.2, { ppi: 460 / 3 }, apple(125092)],
  'iPhone 16 Pro Max': [77.6, 163, { ppi: 460 / 3 }, apple(121032)],
  'iPhone 16 Pro': [71.5, 149.6, { ppi: 460 / 3 }, apple(121031)],
  'iPhone 15': [71.6, 147.6, { ppi: 460 / 3 }, apple(111831)],
  'iPhone 14 Pro': [71.5, 147.5, { ppi: 460 / 3 }, apple(111849)],
  'iPhone 13': [71.5, 146.7, { ppi: 460 / 3 }, apple(111872)],
  'iPhone 13 mini': [64.2, 131.5, { inches: 5.42 }, apple(111873)],
  'iPhone 11': [75.7, 150.9, { ppi: 163 }, apple(111865)],
  'iPhone 12 mini': [64.2, 131.5, { inches: 5.42 }, apple(111877)],
  'iPhone XR': [75.7, 150.9, { ppi: 163 }, apple(111868)],
  'iPhone X': [70.9, 143.6, { ppi: 458 / 3 }, apple(111864)],
  'iPhone SE (3rd gen)': [67.3, 138.4, { ppi: 163 }, apple(111866)],
  'iPhone 8': [67.3, 138.4, { ppi: 163 }, apple(111976)],
  'Galaxy S26 Ultra': [78.1, 163.6, { inches: 6.9 }, 'https://www.samsung.com/ca/business/smartphones/galaxy-s/galaxy-s26-ultra-sm-s948wzsfxac/'],
  'Galaxy S26': [71.7, 149.6, { inches: 6.3 }, 'https://news.samsung.com/global/samsung-unveils-galaxy-s26-series-the-most-intuitive-galaxy-ai-phone-yet'],
  'Galaxy S25 Ultra': [77.6, 162.8, { inches: 6.9 }, 'https://www.samsung.com/uk/business/smartphones/galaxy-s/galaxy-s25-ultra-titanium-grey-256gb-sm-s938bztdeub/'],
  'Galaxy S24 Ultra': [79, 162.3, { inches: 6.8 }, 'https://www.samsung.com/in/business/smartphones/galaxy-s/galaxy-s24-ultra-sm-s928bzycins/'],
  'Galaxy A57 5G': [76.8, 161.5, { inches: 6.736 }, 'https://www.samsung.com/uk/smartphones/galaxy-a/galaxy-a57-5g-awesome-navy-128gb-sm-a576bdbbeub/'],
  'Galaxy A55 5G': [77.4, 161.1, { inches: 6.626 }, 'https://www.samsung.com/au/smartphones/galaxy-a/galaxy-a55-5g-awesome-navy-128gb-sm-a556ezkbats/'],
  'Galaxy A37 5G': [78.2, 162.9, { inches: 6.697 }, 'https://www.samsung.com/uk/smartphones/galaxy-a/galaxy-a37-5g-awesome-graygreen-256gb-sm-a376bdggeub/'],
  'Galaxy A15': [76.8, 160.1, { inches: 6.5 }, 'https://www.samsung.com/uk/business/smartphones/galaxy-a/galaxy-a15-blue-128gb-sm-a155fzbdeub/'],
  'Galaxy A12': [75.8, 164, { inches: 6.5 }, 'https://news.samsung.com/us/samsung-introduces-galaxy-a-series-for-the-u-s/'],
  'Pixel 11 Pro XL': [76.5, 162.7, { inches: 6.8 }, pixel],
  'Pixel 11': [72, 152.8, { inches: 6.3 }, pixel],
  'Pixel 10a': [73, 153.9, { inches: 6.3 }, pixel],
  'Pixel 9 Pro XL': [76.6, 162.8, { inches: 6.8 }, pixel],
  'Pixel 8 Pro': [76.5, 162.6, { inches: 6.7 }, pixel],
  'Pixel 8a': [72.7, 152.1, { inches: 6.1 }, pixel],
  'Pixel 7': [73.2, 155.6, { inches: 6.3 }, pixel],
  'Redmi 13C': [78, 168, { inches: 6.74 }, 'https://www.mi.com/uk/product/redmi-13c/specs/'],
  'Redmi Note 9 Pro': [76.68, 165.75, { inches: 6.67 }, 'https://www.mi.com/bd/redmi-note-9-pro/specs/'],
  'Y19s': [76.1, 165.75, { inches: 6.68 }, 'https://www.vivo.com/eu/products/param/y19s'],
  'iPad mini (6th gen)': [134.8, 195.4, { ppi: 163 }, apple(111886)],
  'iPad (10th gen)': [179.5, 248.6, { ppi: 132 }, apple(111840)],
  'iPad Air 11″ M2': [178.5, 247.6, { ppi: 132 }, apple(119894)],
  'iPad Pro 13″ M4': [215.5, 281.6, { ppi: 132 }, apple(119891)],
  'Galaxy Tab S9': [165.8, 254.3, { inches: 11 }, 'https://news.samsung.com/global/samsung-galaxy-tab-s9-sets-the-new-standard-to-bring-galaxys-premium-experience-to-a-tablet'],
  'Galaxy Tab S9 Ultra': [208.6, 326.4, { inches: 14.6 }, 'https://news.samsung.com/global/samsung-galaxy-tab-s9-sets-the-new-standard-to-bring-galaxys-premium-experience-to-a-tablet'],
};

export function mobileCutout({ name, body }: Pick<Profile, 'name' | 'body'>): Cutout {
  if (!body || body === 'tablet' || body === 'classic') return 'none';
  if (['Galaxy A15', 'Galaxy A12', 'Redmi 13C', 'Redmi 14C', 'A38', 'Note 50'].includes(name)) return 'drop';
  return body;
}

export function geometry(device: Device) {
  const measurements: Partial<Record<Device['name'], Hardware>> = hardware;
  const chassis = measurements[device.name];
  let side = device.body === 'tablet' ? 26 : 13;
  let end = device.body === 'classic' ? 92 : side;
  if (chassis) {
    const [width, height, scale] = chassis;
    const factor = ('ppi' in scale ? scale.ppi : Math.hypot(device.width, device.height) / scale.inches) / 25.4;
    side = (width * factor - device.width) / 2;
    end = (height * factor - device.height) / 2;
  }
  const tablet = device.body === 'tablet';
  const apple = device.brand === 'Apple';
  const tabletNotch = device.name === 'Galaxy Tab S9 Ultra';
  const cutout = mobileCutout(device);
  // Corner curves, sensors and buttons are visual approximations.
  const radius = device.name === 'Galaxy S24 Ultra' ? 4 : device.body === 'ultra' ? 20
    : device.body === 'classic' ? 0 : tablet ? 18 : device.body === 'notch' ? 40
    : apple ? 58 : device.brand === 'Google' ? 40 : 32;
  return {
    apple, tablet, tabletNotch, cutout, radius, smallNotch: device.name.startsWith('iPhone 13'),
    cameraControl: device.name !== 'iPhone 16e' && /^iPhone (16|17|18|Air)/.test(device.name),
    lensSize: device.brand === 'Google' ? 16 : device.body === 'ultra' ? 12 : 14,
    side, end,
  };
}

// Expanded browser layout, in CSS pixels. Reference profiles for iPhone 17,
// 17 Pro, 17 Pro Max, Air and Galaxy S26: https://www.effectiveviewport.com/devices/
// Other profiles approximate system bars. Android landscape reserves space for sensors.
export function bars(device: Device, wide: boolean, enabled: boolean) {
  if (!enabled) return { status: 0, address: 0, gesture: 0, left: 0, right: 0 };
  const { apple, tablet, cutout } = geometry(device);
  const classic = device.body === 'classic';
  if (tablet) return { status: 24, address: 42, gesture: 20, left: 0, right: 0 };
  if (wide) {
    if (device.name === 'Galaxy S26') {
      return { status: 30, address: 56, gesture: 0, left: 37, right: 48 };
    }
    const side = apple ? 0 : 42;
    return { status: 0, address: 46, gesture: classic ? 0 : 18, left: side, right: side };
  }
  if (!apple) {
    const samsung = device.brand === 'Samsung';
    return { status: samsung ? 37 : 40, address: 56, gesture: samsung ? 48 : 40, left: 0, right: 0 };
  }
  const status = classic ? 20 : cutout === 'notch' ? (device.name.startsWith('iPhone 13') ? 47 : 44) : device.name === 'iPhone Air' ? 68
    : device.width === 393 ? 59 : 62;
  return { status, address: 78, gesture: classic ? 0 : 20, left: 0, right: 0 };
}

function corners(r: number): Corners {
  return [r, r, r, r];
}

export function supportsSystemBars(item: Profile | undefined) {
  if (!item) return true;
  if (item.category !== 'Foldable') return false;
  return item.brand !== 'Custom' && item.id !== 'foldable-zenbook-fold';
}

// Fit the chassis to the manufacturer's width/height ratio. Individual bezels,
// camera sizes and corner radii are visual estimates, independent of the CSS viewport.
// https://www.samsung.com/uk/support/mobile-devices/what-is-the-difference-between-the-galaxy-z-fold6-and-z-fold5/
// https://support.google.com/pixelphone/answer/7158570
// https://www.apple.com/iphone-duo/specs/
// https://support.microsoft.com/en-us/surface/models/surface-duo-1st-gen-features-and-specs
export function foldableGeometry(item: Profile, open: boolean): FoldableSpec {
  const appleBrand = item.brand === 'Apple';
  const samsungBrand = item.brand === 'Samsung';
  const profile: FoldableSpec['profile'] = appleBrand ? 'safari' : samsungBrand ? 'samsung' : 'chrome';

  if (item.id === 'foldable-galaxy-z-fold-6') {
    return {
      bezel: open ? { left: 18, right: 18, top: 21, bottom: 21 } : { left: 22, right: 12, top: 19, bottom: 19 },
      innerRadius: open ? corners(6) : [4, 7, 7, 4],
      outerRadius: open ? corners(14) : [6, 14, 14, 6],
      cutout: open ? 'udc' : 'camera',
      lensSize: 13,
      mobileSystem: true,
      safariViewport: false,
      surface: false,
      laptopFold: false,
      apple: false,
      profile,
    };
  }
  if (item.id === 'foldable-galaxy-z-fold-5') {
    return {
      bezel: open ? { left: 18, right: 18, top: 19, bottom: 19 } : { left: 39, right: 17, top: 21, bottom: 21 },
      innerRadius: open ? corners(24) : [10, 26, 26, 10],
      outerRadius: open ? corners(36) : [16, 36, 36, 16],
      cutout: open ? 'udc' : 'camera',
      lensSize: 13,
      mobileSystem: true,
      safariViewport: false,
      surface: false,
      laptopFold: false,
      apple: false,
      profile,
    };
  }
  if (item.id === 'foldable-pixel-9-pro-fold') {
    return {
      bezel: open ? { left: 15, right: 15, top: 26, bottom: 26 } : { left: 45, right: 18, top: 17, bottom: 17 },
      innerRadius: open ? corners(34) : corners(54),
      outerRadius: open ? corners(44) : [12, 75, 75, 12],
      cutout: open ? 'corner-right' : 'camera',
      lensSize: open ? 16 : 22,
      mobileSystem: true,
      safariViewport: false,
      surface: false,
      laptopFold: false,
      apple: false,
      profile,
    };
  }
  if (item.id === 'foldable-iphone-duo') {
    return {
      bezel: open ? { left: 19, right: 19, top: 19, bottom: 19 } : { left: 28, right: 14, top: 17, bottom: 17 },
      innerRadius: open ? corners(52) : [9, 67, 67, 9],
      outerRadius: open ? corners(72) : [13, 82, 82, 13],
      cutout: open ? 'none' : 'corner-right',
      lensSize: 36,
      mobileSystem: true,
      safariViewport: true,
      surface: false,
      laptopFold: false,
      apple: true,
      profile,
    };
  }
  if (item.id === 'foldable-surface-duo') {
    return {
      bezel: { left: 17, right: 17, top: 86, bottom: 86 },
      innerRadius: corners(1),
      outerRadius: open ? corners(57) : [8, 57, 57, 8],
      cutout: 'none',
      lensSize: 12,
      mobileSystem: true,
      safariViewport: false,
      surface: true,
      laptopFold: false,
      apple: false,
      profile,
    };
  }
  if (item.id === 'foldable-zenbook-fold') {
    return {
      bezel: open ? { left: 38, right: 38, top: 36, bottom: 36 } : { left: 32, right: 26, top: 34, bottom: 34 },
      innerRadius: open ? corners(14) : [12, 16, 16, 12],
      outerRadius: open ? corners(28) : [20, 28, 28, 20],
      cutout: 'none',
      lensSize: 12,
      mobileSystem: false,
      safariViewport: false,
      surface: false,
      laptopFold: true,
      apple: false,
      profile,
    };
  }
  return {
    bezel: open ? { left: 18, right: 18, top: 18, bottom: 18 } : { left: 22, right: 14, top: 16, bottom: 16 },
    innerRadius: open ? corners(22) : [10, 24, 24, 10],
    outerRadius: open ? corners(34) : [16, 34, 34, 16],
    cutout: 'none',
    lensSize: 14,
    mobileSystem: false,
    safariViewport: false,
    surface: false,
    laptopFold: false,
    apple: appleBrand,
    profile,
  };
}

export function foldableBars(spec: FoldableSpec, open: boolean, rotated: boolean, enabled: boolean, large: boolean) {
  if (!enabled || !spec.mobileSystem) return { status: 0, address: 0, gesture: 0, left: 0, right: 0 };
  if (spec.safariViewport) {
    if (open) {
      return large
        ? { status: 24, address: 25, gesture: 0, left: 0, right: 0 }
        : { status: 28, address: 40, gesture: 16, left: 0, right: 0 };
    }
    // Safari uses an 84-point side column on the 466 × 678 outer display.
    // https://webkit.org/blog/18486/webkit-features-for-safari-27-1/
    return {
      status: 0, address: large ? 44 : 78, gesture: large ? 16 : 20,
      left: rotated ? 84 : 0, right: rotated ? 0 : 84,
    };
  }
  if (open) {
    if (spec.surface) return { status: 24, address: 46, gesture: 18, left: 0, right: 0 };
    return { status: 28, address: 48, gesture: 18, left: 0, right: 0 };
  }
  if (rotated) {
    if (spec.surface) return { status: 24, address: 44, gesture: 16, left: 0, right: 0 };
    return { status: 28, address: 46, gesture: 18, left: 32, right: 32 };
  }
  if (spec.surface) return { status: 28, address: 48, gesture: 20, left: 0, right: 0 };
  return { status: spec.profile === 'samsung' ? 37 : 40, address: 56, gesture: 24, left: 0, right: 0 };
}
