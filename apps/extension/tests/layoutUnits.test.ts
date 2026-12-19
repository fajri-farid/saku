import { expect, it } from 'vitest';
import { layoutUnits } from '../lib/layoutUnits';

const size = { width: 400, height: 720 };

it('keeps the Safari extremes stable while the dynamic toolbar changes height', () => {
  const profile = { width: 402, small: 714, large: 754 };
  for (const height of [714, 754]) {
    expect(layoutUnits('100vh 100lvh 100svh 100dvh 100vw', { ...profile, height }))
      .toBe(`754px 754px 714px ${height}px 402px`);
  }
});

it('sizes fluid headings and screen lengths against the selected layout', () => {
  expect(layoutUnits('clamp(2rem, 9.2vw, 7rem)', size)).toBe('clamp(2rem, 36.8px, 7rem)');
  expect(layoutUnits('calc(100dvh - 2vmin)', size)).toBe('calc(720px - 8px)');
  expect(layoutUnits('-10svw 5vmax', size)).toBe('-40px 36px');
});

it('leaves strings, URLs and custom property names intact', () => {
  for (const value of ['url(/100vw)', '"10vw"', 'var(--100vw)', 'var(--a-25vh)']) {
    expect(layoutUnits(value, size)).toBe(value);
  }
});
