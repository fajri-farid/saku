import { expect, it } from 'vitest';
import { cropBounds, elapsed, planPage } from '../lib/capture';

const area = { width: 1280, height: 800 };
const bitmap = { width: 1920, height: 1200 };

it('converts a scaled device rectangle to screenshot pixels', () => {
  expect(cropBounds({ left: 440, top: 10, width: 400, height: 780 }, area, bitmap))
    .toEqual({ x: 660, y: 15, width: 600, height: 1170 });
});

it('rounds the far edge independently at fractional zoom', () => {
  expect(cropBounds({ left: 1.4, top: 2.6, width: 10.4, height: 9.6 }, area, area))
    .toEqual({ x: 1, y: 3, width: 11, height: 9 });
});

it.each([-8, 1200, NaN, Infinity])('rejects an invalid crop origin %s', left => {
  expect(() => cropBounds({ left, top: 0, width: 400, height: 780 }, area, bitmap)).toThrow();
});

it('formats recording duration without date or time zone conversion', () => {
  expect(elapsed(0)).toBe('00:00');
  expect(elapsed(69)).toBe('01:09');
  expect(elapsed(300)).toBe('05:00');
});

it('keeps an overlapping final scroll aligned to the bottom of the page', () => {
  expect(planPage(925, 400)).toEqual([{ top: 0, scroll: 0 }, { top: 400, scroll: 400 }, { top: 800, scroll: 525 }]);
  expect(planPage(800, 400)).toHaveLength(2);
  expect(planPage(400, 400)).toEqual([{ top: 0, scroll: 0 }]);
});

it.each([[400, 0], [200, 400], [3001, 100], [Infinity, 400]])('bounds full page work for %i by %i', (height, viewport) => {
  expect(() => planPage(height, viewport)).toThrow();
});
