import type { Size } from './viewport';

export interface Bounds extends Size {
  left: number;
  top: number;
}

export function cropBounds(rect: Bounds, viewport: Size, bitmap: Size) {
  const sx = bitmap.width / viewport.width;
  const sy = bitmap.height / viewport.height;
  const x = Math.round(rect.left * sx);
  const y = Math.round(rect.top * sy);
  const width = Math.round((rect.left + rect.width) * sx) - x;
  const height = Math.round((rect.top + rect.height) * sy) - y;
  if (![x, y, width, height].every(Number.isFinite) || x < 0 || y < 0 ||
      width < 1 || height < 1 || x + width > bitmap.width || y + height > bitmap.height) {
    throw new Error('Fit the device to the window before capturing.');
  }
  return { x, y, width, height };
}

export function visibleBounds(target: HTMLElement) {
  const rect = target.getBoundingClientRect();
  const area = target.closest('main')?.getBoundingClientRect();
  if (!target.isConnected || !area || rect.left < area.left || rect.right > area.right ||
      rect.top < area.top || rect.bottom > area.bottom || rect.width < 1 || rect.height < 1) {
    throw new Error('Choose Fit to show the whole device, then try again.');
  }
  return rect;
}

export function elapsed(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}

// Use the bottom-aligned last tile to avoid scrolling beyond the document.
export function planPage(height: number, viewport: number) {
  if (!Number.isSafeInteger(height) || !Number.isSafeInteger(viewport) || viewport < 1 ||
      height < viewport || height > viewport * 30) {
    throw new Error('Full page supports up to 30 screens. Try Website only.');
  }
  return Array.from({ length: Math.ceil(height / viewport) }, (_, index) => {
    const top = index * viewport;
    return { top, scroll: Math.min(top, height - viewport) };
  });
}
