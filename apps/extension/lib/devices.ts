export type Body = 'classic' | 'notch' | 'island' | 'compact' | 'camera' | 'ultra' | 'tablet';

const sources = {
  iphone: 'https://viewport.al/guides/iphone-viewport-sizes',
  galaxy: 'https://mobilepreview.lirobi.com/devices',
  s24: 'https://www.webmobilefirst.com/en/devices/samsung-galaxy-s24-ultra-2024/',
  a12: 'https://www.webmobilefirst.com/en/devices/samsung-galaxy-a12-2021/',
  pixel8a: 'https://getbreakpoints.com/devices/pixel-8a',
  pixel: 'https://ihatebugs.dev/screen-sizes/pixel',
  ipad: 'https://1440px.com/screen-sizes/ipad/',
  tab: 'https://1440px.com/screen-sizes/android-tablets/',
  a15: 'https://ihatebugs.dev/devices/galaxy-a15',
  a37: 'https://simlord.eu/en/viewport-sizes/galaxy-a37/',
  a55: 'https://ihatebugs.dev/devices/galaxy-a55',
  a57: 'https://mobileviewer.app/devices/samsung-galaxy-a57-5g/',
  redmi: 'https://1440px.com/screen-sizes/xiaomi-redmi-13c/',
  xiaomi: 'https://www.webmobilefirst.com/en/devices/xiaomi-redmi-note-9-pro/',
  vivo: 'https://deviceatlas.com/blog/viewport-resolution-diagonal-screen-size-and-dpi-most-popular-smartphones',
};

// Portrait CSS profiles without browser chrome. Android display settings can vary.
function preset<Name extends string>(brand: string, name: Name, width: number, height: number, body: Body, source: keyof typeof sources, lastVerifiedAt = '2026-12-14') {
  return {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    brand, name, width, height, body,
    category: body === 'tablet' ? 'Tablet' : 'Phone',
    source: sources[source],
    lastVerifiedAt,
  };
}

export const defaultDevice = preset('Apple', 'iPhone 17 Pro', 402, 874, 'island', 'iphone');

export const devices = [
  preset('Apple', 'iPhone 18 Pro Max', 440, 956, 'compact', 'iphone'),
  preset('Apple', 'iPhone 18 Pro', 402, 874, 'compact', 'iphone'),
  preset('Apple', 'iPhone 17 Pro Max', 440, 956, 'island', 'iphone'),
  defaultDevice,
  preset('Apple', 'iPhone 17', 402, 874, 'island', 'iphone'),
  preset('Apple', 'iPhone Air', 420, 912, 'island', 'iphone'),
  preset('Apple', 'iPhone 16 Pro Max', 440, 956, 'island', 'iphone'),
  preset('Apple', 'iPhone 16 Pro', 402, 874, 'island', 'iphone'),
  preset('Apple', 'iPhone 15', 393, 852, 'island', 'iphone'),
  preset('Apple', 'iPhone 14 Pro', 393, 852, 'island', 'iphone'),
  preset('Apple', 'iPhone 13', 390, 844, 'notch', 'iphone'),
  preset('Apple', 'iPhone 13 mini', 375, 812, 'notch', 'iphone', '2026-12-19'),
  preset('Apple', 'iPhone 11', 414, 896, 'notch', 'iphone', '2026-12-19'),
  preset('Apple', 'iPhone 12 mini', 375, 812, 'notch', 'iphone'),
  preset('Apple', 'iPhone XR', 414, 896, 'notch', 'iphone'),
  preset('Apple', 'iPhone X', 375, 812, 'notch', 'iphone'),
  preset('Apple', 'iPhone SE (3rd gen)', 375, 667, 'classic', 'iphone'),
  preset('Apple', 'iPhone 8', 375, 667, 'classic', 'iphone'),
  preset('Samsung', 'Galaxy S26 Ultra', 412, 891, 'ultra', 'galaxy'),
  preset('Samsung', 'Galaxy S26', 360, 780, 'camera', 'galaxy'),
  preset('Samsung', 'Galaxy S25 Ultra', 420, 915, 'ultra', 'galaxy'),
  preset('Samsung', 'Galaxy S24 Ultra', 384, 832, 'ultra', 's24'),
  preset('Samsung', 'Galaxy A57 5G', 384, 832, 'camera', 'a57'),
  preset('Samsung', 'Galaxy A55 5G', 411, 891, 'camera', 'a55', '2026-12-19'),
  preset('Samsung', 'Galaxy A37 5G', 384, 832, 'camera', 'a37'),
  preset('Samsung', 'Galaxy A15', 411, 891, 'camera', 'a15'),
  preset('Samsung', 'Galaxy A12', 360, 800, 'camera', 'a12'),
  preset('Google', 'Pixel 11 Pro XL', 448, 997, 'camera', 'pixel'),
  preset('Google', 'Pixel 11', 411, 923, 'camera', 'pixel'),
  preset('Google', 'Pixel 10a', 411, 923, 'camera', 'pixel'),
  preset('Google', 'Pixel 9 Pro XL', 448, 997, 'camera', 'pixel'),
  preset('Google', 'Pixel 8 Pro', 448, 997, 'camera', 'pixel'),
  preset('Google', 'Pixel 8a', 412, 915, 'camera', 'pixel8a', '2026-12-19'),
  preset('Google', 'Pixel 7', 412, 915, 'camera', 'pixel'),
  preset('Xiaomi', 'Redmi 13C', 360, 800, 'camera', 'redmi'),
  preset('Xiaomi', 'Redmi Note 9 Pro', 393, 873, 'camera', 'xiaomi'),
  preset('vivo', 'Y19s', 360, 804, 'camera', 'vivo'),
  preset('Apple', 'iPad mini (6th gen)', 744, 1133, 'tablet', 'ipad'),
  preset('Apple', 'iPad (10th gen)', 820, 1180, 'tablet', 'ipad'),
  preset('Apple', 'iPad Air 11″ M2', 820, 1180, 'tablet', 'ipad'),
  preset('Apple', 'iPad Pro 13″ M4', 1032, 1376, 'tablet', 'ipad'),
  preset('Samsung', 'Galaxy Tab S9', 800, 1280, 'tablet', 'tab'),
  preset('Samsung', 'Galaxy Tab S9 Ultra', 924, 1480, 'tablet', 'tab'),
];
