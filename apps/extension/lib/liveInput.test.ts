import { describe, expect, it } from 'vitest';
import { inputCommands, liveSize } from './liveInput';

const size = { width: 402, height: 714 };

describe('live preview boundary', () => {
  it('only forwards bounded integer dimensions', () => {
    expect(liveSize({ ...size, url: 'about:blank' })).toEqual(size);
    for (const width of [NaN, -1, 0, 1.1, '400', 4097]) {
      expect(liveSize({ ...size, width })).toBeNull();
    }
    expect(liveSize({ width: 3000, height: 3000 })).toBeNull();
  });

  it('builds a complete click and ignores caller-supplied methods', () => {
    const result = inputCommands({ type: 'click', method: 'other', x: 401.9, y: 713 }, size);
    expect(result.map(item => item.method)).toEqual(['Input.dispatchMouseEvent', 'Input.dispatchMouseEvent']);
    expect(result.map(item => item.params)).toMatchObject([{ type: 'mousePressed' }, { type: 'mouseReleased' }]);
  });

  it('rejects invalid coordinates, oversized scrolls and unsupported keys', () => {
    for (const value of [null, {}, { type: 'unknown' }, { type: 'click', x: -1, y: 1 },
      { type: 'click', x: 402, y: 0 }, { type: 'click', x: 0, y: 714 },
      { type: 'wheel', x: NaN, y: 10, deltaY: 1 }, { type: 'wheel', x: 5, y: 5, deltaY: Infinity },
      { type: 'key', key: 'Escape' }, { type: 'key', key: 'paste' }, { type: 'key', key: '__proto__' }]) {
      expect(inputCommands(value, size)).toEqual([]);
    }
  });

  it('supports wheel, printable characters and editing keys', () => {
    expect(inputCommands({ type: 'wheel', x: 5, y: 6, deltaY: -120 }, size)[0]?.params)
      .toMatchObject({ type: 'mouseWheel', deltaY: -120 });
    expect(inputCommands({ type: 'key', key: 'a' }, size)[0]?.params).toEqual({ text: 'a' });
    expect(inputCommands({ type: 'key', key: 'Backspace' }, size)).toHaveLength(2);
  });
});
