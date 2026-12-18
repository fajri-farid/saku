import { validDimension, type Size } from './viewport';

export function liveSize(value: unknown): Size | null {
  if (!value || typeof value !== 'object' || !('width' in value) || !('height' in value)) return null;
  const { width, height } = value;
  if (!validDimension(width) || !validDimension(height) || width > 4096 || height > 4096 ||
      width * height > 4_194_304) return null;
  return { width, height };
}

const keys = { Enter: 13, Backspace: 8, Delete: 46, ArrowLeft: 37, ArrowRight: 39,
  ArrowUp: 38, ArrowDown: 40, Home: 36, End: 35 };

export function inputCommands(value: unknown, size: Size) {
  if (!value || typeof value !== 'object' || !('type' in value)) return [];
  if (value.type === 'key' && 'key' in value && typeof value.key === 'string') {
    const key = value.key;
    if (Object.hasOwn(keys, key)) {
      return ['keyDown', 'keyUp'].map(type => ({
        method: 'Input.dispatchKeyEvent',
        params: { type, key, code: key, windowsVirtualKeyCode: keys[key as keyof typeof keys],
          ...(type === 'keyDown' && key === 'Enter' ? { text: '\r' } : {}) },
      }));
    }
    if (/^[^\p{C}]$/u.test(key)) return [{ method: 'Input.insertText', params: { text: key } }];
    return [];
  }
  if (!('x' in value) || !('y' in value)) return [];
  const { x, y } = value;
  if (typeof x !== 'number' || typeof y !== 'number' ||
      !(x >= 0 && x < size.width && y >= 0 && y < size.height)) return [];
  const method = 'Input.dispatchMouseEvent';
  if (value.type === 'click') return ['mousePressed', 'mouseReleased'].map(type =>
    ({ method, params: { type, x, y, button: 'left', clickCount: 1 } }));
  if (value.type === 'wheel' && 'deltaY' in value && typeof value.deltaY === 'number' &&
      Math.abs(value.deltaY) <= 4096) {
    return [{ method, params: { type: 'mouseWheel', x, y, deltaX: 0, deltaY: value.deltaY } }];
  }
  return [];
}
