import type { Size } from './viewport';

// Only rewrite plain numeric dimensions in CSS declarations, never URLs or strings.
export interface LayoutSize extends Size {
  small?: number;
  large?: number;
}

export function layoutUnits(value: string, { width, height, small = height, large = height }: LayoutSize) {
  if (/["'\\]|url\(/i.test(value)) return value;
  return value.replace(/(?<![\w.#-])(-?(?:\d*\.)?\d+)([lds]?)v(w|h|min|max)\b/gi,
    (_, number: string, mode: string, unit: string) => {
      const sizes = { s: small, d: height, l: large };
      const h = sizes[mode.toLowerCase() as keyof typeof sizes] ?? large;
      const dimensions = { w: width, h, min: Math.min(width, h), max: Math.max(width, h) };
      const basis = dimensions[unit.toLowerCase() as keyof typeof dimensions];
      return Number(number) * basis / 100 + 'px';
    });
}
