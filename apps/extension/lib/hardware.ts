import type { devices } from './devices';

type Device = (typeof devices)[number];
const apple = (id: number) => 'https://support.apple.com/en-us/' + id;
const pixel = 'https://support.google.com/pixelphone/answer/7158570?hl=en';

// Chassis dimensions in mm. The panel scale uses logical pixels per inch
// where known, otherwise the advertised full rectangular diagonal in inches.
// The residual border includes the enclosure and the inactive display area.
type Hardware = [widthMm: number, heightMm: number, scale: { ppi: number } | { inches: number }, source: string];
export const hardware: Record<Device['name'], Hardware> = {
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

export function geometry(device: Device) {
  const [width, height, scale] = hardware[device.name];
  const factor = ('ppi' in scale ? scale.ppi : Math.hypot(device.width, device.height) / scale.inches) / 25.4;
  const tablet = device.body === 'tablet';
  const apple = device.brand === 'Apple';
  const tabletNotch = device.name === 'Galaxy Tab S9 Ultra';
  const cutout = tablet || device.body === 'classic' ? 'none'
    : ['Galaxy A15', 'Galaxy A12', 'Redmi 13C'].includes(device.name) ? 'drop' : device.body;
  // Corner curves, sensors and buttons are visual approximations.
  const radius = device.name === 'Galaxy S24 Ultra' ? 4 : device.body === 'ultra' ? 20
    : device.body === 'classic' ? 0 : tablet ? 18 : device.body === 'notch' ? 40
    : apple ? 58 : device.brand === 'Google' ? 40 : 32;
  return {
    apple, tablet, tabletNotch, cutout, radius, smallNotch: device.name.startsWith('iPhone 13'),
    cameraControl: /^iPhone (16|17|18|Air)/.test(device.name),
    lensSize: device.brand === 'Google' ? 16 : device.body === 'ultra' ? 12 : 14,
    side: (width * factor - device.width) / 2,
    end: (height * factor - device.height) / 2,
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
