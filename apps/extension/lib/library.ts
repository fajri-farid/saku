import { devices, type Body } from './devices';
import type { Size } from './viewport';

export const categories = ['Phone', 'Tablet', 'Foldable', 'Laptop', 'Monitor', 'TV', 'Watch'] as const;
export type Category = typeof categories[number];
export interface Profile extends Size {
  id: string;
  name: string;
  category: Category;
  brand: string;
  body?: Body;
  inner?: Size;
  round?: boolean;
  source?: string;
  lastVerifiedAt?: string;
}

const chrome = 'https://github.com/ChromeDevTools/devtools-frontend/blob/main/front_end/models/emulation/EmulatedDevices.ts';
const safari = 'https://webkit.org/blog/18486/webkit-features-for-safari-27-1/';
const mac = 'https://doesitfit.lol/blog/macbook-screen-resolution-css-pixels';
const watch = 'https://www.ios-resolution.com/';

// Generic profiles are explicit CSS test sizes. Named profiles use logical display
// dimensions or a published browser viewport, never inferred panel resolutions.
function profile(category: Category, name: string, width: number, height: number,
  brand = 'Generic', source?: string, inner?: Size): Profile {
  return {
    id: category.toLowerCase() + '-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''),
    category, name, width, height, brand, source, inner,
    lastVerifiedAt: source ? '2026-12-20' : undefined,
  };
}

export const layouts: Profile[] = [
  profile('Foldable', 'iPhone Duo', 382, 580, 'Apple', safari, { width: 951, height: 585 }),
  profile('Foldable', 'Pixel 9 Pro Fold', 412, 922, 'Google', chrome, { width: 836, height: 842 }),
  profile('Foldable', 'Galaxy Z Fold 5', 344, 882, 'Samsung', chrome, { width: 690, height: 829 }),
  profile('Foldable', 'Galaxy Z Fold 6', 412, 968, 'Samsung', chrome, { width: 744, height: 860 }),
  profile('Foldable', 'Surface Duo', 540, 720, 'Microsoft', chrome, { width: 1114, height: 720 }),
  profile('Foldable', 'Zenbook Fold', 853, 1280, 'ASUS', chrome, { width: 1706, height: 1280 }),
  profile('Laptop', 'MacBook Air 13″ M1', 1440, 900, 'Apple', mac),
  profile('Laptop', 'MacBook Air 13″ M2', 1470, 956, 'Apple', mac),
  profile('Laptop', 'MacBook Air 15″', 1710, 1107, 'Apple', mac),
  profile('Laptop', 'MacBook Pro 14″', 1512, 982, 'Apple', mac),
  profile('Laptop', 'MacBook Pro 16″', 1728, 1117, 'Apple', mac),
  profile('Laptop', 'MacBook Neo 13″', 1408, 881, 'Apple', mac),
  profile('Laptop', 'HD laptop', 1366, 768),
  profile('Laptop', 'Compact laptop', 1280, 800),
  profile('Laptop', 'Small laptop', 1280, 720),
  profile('Laptop', 'Wide laptop', 1600, 900),
  profile('Laptop', 'Full HD at 125%', 1536, 864),
  profile('Laptop', 'Full HD laptop', 1920, 1080),
  profile('Laptop', '3:2 laptop', 1440, 960),
  profile('Laptop', '16:10 laptop', 1920, 1200),
  profile('Monitor', 'HD monitor', 1280, 720),
  profile('Monitor', 'Office 5:4', 1280, 1024),
  profile('Monitor', 'Full HD', 1920, 1080),
  profile('Monitor', 'WUXGA', 1920, 1200),
  profile('Monitor', 'QHD', 2560, 1440),
  profile('Monitor', '4K UHD', 3840, 2160),
  profile('Monitor', 'Ultrawide Full HD', 2560, 1080),
  profile('Monitor', 'Ultrawide QHD', 3440, 1440),
  profile('Monitor', 'Super ultrawide', 5120, 1440),
  profile('Monitor', 'Portrait monitor', 1080, 1920),
  profile('TV', 'HD TV', 1280, 720),
  profile('TV', 'Full HD TV', 1920, 1080),
  profile('TV', '4K TV', 3840, 2160),
  profile('TV', '8K TV', 7680, 4320),
  profile('Watch', 'Apple Watch SE 3 40mm', 162, 197, 'Apple', watch),
  profile('Watch', 'Apple Watch SE 3 44mm', 184, 224, 'Apple', watch),
  profile('Watch', 'Apple Watch Series 9 45mm', 198, 242, 'Apple', watch),
  profile('Watch', 'Apple Watch Ultra 2', 205, 251, 'Apple', watch),
  { ...profile('Watch', 'Round watch S', 192, 192), round: true },
  { ...profile('Watch', 'Round watch L', 240, 240), round: true },
];

export const catalog: Profile[] = [...devices, ...layouts];

// Use the full catalog so a brand keeps its section when the result set shrinks.
const minPhoneSectionSize = 4;
const phoneCounts = new Map<string, number>();
for (const item of catalog) {
  if (item.category === 'Phone') phoneCounts.set(item.brand, (phoneCounts.get(item.brand) ?? 0) + 1);
}

// Keep variants of a model together when new presets are appended to the catalog.
function phoneFamily(item: Profile) {
  return item.name.match(/^(?:iPhone (?:\d+|SE)|Galaxy [AS]\d+|Pixel \d+)/)?.[0] ?? item.name;
}

export function groupProfiles(items: Profile[], keyOf: (item: Profile) => string) {
  const groups = new Map<string, Profile[]>();
  for (const item of items) {
    const key = keyOf(item);
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }
  return groups;
}

function smallPhoneBrand(item: Profile) {
  return item.category === 'Phone' && (phoneCounts.get(item.brand) ?? 0) < minPhoneSectionSize;
}

export function phoneGroups(phones: Profile[]) {
  const groups = groupProfiles(phones.filter(item => !smallPhoneBrand(item)), item => item.brand);
  for (const [brand, list] of groups) {
    groups.set(brand, [...groupProfiles(list, phoneFamily).values()].flat());
  }
  const others = phones.filter(smallPhoneBrand);
  if (others.length) groups.set('Other phones', others.sort((a, b) => a.brand.localeCompare(b.brand, 'en')));
  return groups;
}

export function deviceLabel(item: Profile) {
  if (!smallPhoneBrand(item) || item.name.startsWith(item.brand)) return item.name;
  return item.brand + ' ' + item.name;
}

export function validDimension(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 16384;
}

export function layoutSize(item: Profile, open: boolean, rotated: boolean, large: boolean): Size {
  // WebKit publishes distinct small and large viewports for each pose.
  if (item.source === safari) {
    // Opening the upright phone preserves the vertical fold and reveals a landscape display.
    if (open) return rotated ? { width: 669, height: large ? 902 : 867 } : { width: 951, height: large ? 620 : 585 };
    return rotated ? { width: 594, height: large ? 406 : 368 } : { width: 382, height: large ? 618 : 580 };
  }
  const { width, height } = open && item.inner ? item.inner : item;
  return rotated ? { width: height, height: width } : { width, height };
}

export function readLibrary(data: Record<string, unknown>) {
  const favorites: string[] = [];
  const recent: string[] = [];
  for (const { id } of catalog) {
    if (data['star:' + id] === true) favorites.push(id);
    if (typeof data['seen:' + id] === 'number') recent.push(id);
  }
  recent.sort((a, b) => Number(data['seen:' + b]) - Number(data['seen:' + a]));
  return { favorites, recent: recent.slice(0, 10) };
}

export type LibraryData = ReturnType<typeof readLibrary>;

export type PaneMode = 'span' | 'first' | 'second' | 'both';

export function foldGeometry(item: Profile, display: Size, rotated: boolean, large: boolean) {
  const duo = item.source === safari;
  const horizontal = rotated;
  const length = horizontal ? display.height : display.width;
  const surface = item.id === 'foldable-surface-duo';
  const zenbook = item.id === 'foldable-zenbook-fold';
  const gap = surface ? 34 : zenbook ? 107 : 0;
  const start = zenbook ? 800 : Math.floor((length - gap) / 2);
  const end = start + gap;
  // WebKit publishes the size of each side-by-side window in landscape.
  const safariWindows = duo && !rotated;
  const width = safariWindows ? 385 : display.width;
  const height = safariWindows ? (large ? 609 : 571) : display.height;
  const top = Math.floor((display.height - height) / 2);
  const margin = safariWindows ? Math.floor((display.width - width * 2 - 8) / 2) : 0;
  const first = horizontal
    ? { left: 0, top: 0, width, height: start }
    : { left: margin, top, width: Math.min(width, start), height };
  const second = horizontal
    ? { left: 0, top: end, width, height: length - end }
    : { left: Math.max(end, display.width - width - margin), top, width: Math.min(width, length - end), height };
  return { horizontal, gap, start, first, second, surface, safariWindows };
}
