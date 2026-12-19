import { planPage } from '../lib/capture';
import { deviceMask } from './mask';
import { screenshot } from './media';

export async function fullPage(target: HTMLElement, signal: AbortSignal, progress: (text: string) => void) {
  // Let the workspace remove the simulated keyboard's extra scroll range
  // before measuring the document and planning the screenshot tiles.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  signal.throwIfAborted();
  const frame = target.querySelector('iframe');
  const page = frame?.contentDocument;
  const view = page?.defaultView;
  const root = page?.scrollingElement;
  if (!frame || !page || !root || !view || page.URL === 'about:blank') {
    throw new Error('Wait for the website to load, then try again.');
  }

  const scrollHeight = root.scrollHeight;
  const viewport = view.innerHeight;
  // The extra scroll range keeps the last row clear of the simulated toolbar.
  const height = Math.max(viewport, scrollHeight - Number(target.dataset.overlay ?? 0));
  const tiles = planPage(height, viewport);
  const original = view.scrollY;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Image export is unavailable.');

  try {
    for (const [index, tile] of tiles.entries()) {
      signal.throwIfAborted();
      progress((index + 1) + '/' + tiles.length);
      view.scrollTo({ top: tile.scroll, behavior: 'instant' });
      const image = await screenshot(target, signal);
      if (frame.contentDocument !== page || view.innerHeight !== viewport || root.scrollHeight !== scrollHeight ||
          Math.abs(view.scrollY - tile.scroll) > 1 || (index && canvas.width !== image.width)) {
        throw new Error('The page changed during capture. Try Website only.');
      }
      const scale = image.height / viewport;
      if (!index) {
        const pixels = Math.round(height * scale);
        if (pixels > 16384 || pixels * image.width > 32000000) {
          throw new Error('Image too large. Zoom out and try again.');
        }
        canvas.width = image.width;
        canvas.height = pixels;
      }
      const start = Math.round(tile.top * scale);
      const rows = Math.min(image.height, canvas.height - start);
      context.drawImage(image, 0, image.height - rows, image.width, rows, 0, start, image.width, rows);
    }
    return canvas;
  } finally {
    if (frame.contentDocument === page) view.scrollTo({ top: original, behavior: 'instant' });
  }
}

export function withBackdrop(image: HTMLCanvasElement, target: HTMLElement, color: string) {
  const canvas = document.createElement('canvas');
  const pad = Math.round(Math.min(image.width, image.height) * 0.1);
  canvas.width = image.width + 2 * pad;
  canvas.height = image.height + 2 * pad;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Image export is unavailable.');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(pad, pad);
  if (target.parentElement?.querySelector('.hardware')) {
    ctx.clip(deviceMask(target, image.width, image.height));
  }
  ctx.drawImage(image, 0, 0);
  return canvas;
}
