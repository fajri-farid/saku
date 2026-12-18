import type { Size } from './viewport';

// Only rewrite plain numeric dimensions in CSS declarations, never URLs or strings.
export function layoutUnits(value: string, { width, height }: Size) {
  if (/["'\\]|url\(/i.test(value)) return value;
  return value.replace(/(?<![\w.#-])(-?(?:\d*\.)?\d+)[lds]?v(w|h|min|max)\b/gi,
    (_, number: string, unit: string) => {
      const dimensions = { w: width, h: height, min: Math.min(width, height), max: Math.max(width, height) };
      const basis = dimensions[unit.toLowerCase() as keyof typeof dimensions];
      return Number(number) * basis / 100 + 'px';
    });
}
