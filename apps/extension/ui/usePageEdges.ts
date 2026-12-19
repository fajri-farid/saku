import { useLayoutEffect, useRef } from 'react';

// Composite CSS background colors only. Never draw the site or its images.
function edgeColor(page: Document, layers: Element[], paint: OffscreenCanvasRenderingContext2D) {
  const view = page.defaultView!;
  const scheme = view.getComputedStyle(page.documentElement).colorScheme;
  const dark = scheme === 'dark' || (scheme.includes('dark') && view.matchMedia('(prefers-color-scheme: dark)').matches);
  paint.fillStyle = dark ? '#121212' : '#fff';
  paint.fillRect(0, 0, 1, 1);
  for (const layer of layers) {
    paint.fillStyle = view.getComputedStyle(layer).backgroundColor;
    paint.fillRect(0, 0, 1, 1);
  }
  const [r = 0, g = 0, b = 0] = paint.getImageData(0, 0, 1, 1).data;
  function linear(channel: number) {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }
  const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  return { background: `rgb(${r} ${g} ${b})`, scheme: luminance < 0.179 ? 'dark' : 'light' };
}

export function usePageEdges(page: Document | null) {
  const display = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const screen = display.current;
    const view = page?.defaultView;
    if (!screen || !page?.body || !view) return;
    const paint = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
    if (!paint) return;
    const fallback = page === document;
    const root = fallback ? page.body : page.documentElement;
    const theme = view.matchMedia('(prefers-color-scheme: dark)');
    let pending = 0;
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(update);
    };
    const changes = new MutationObserver(schedule);
    const update = () => {
      pending = 0;
      if (!page.body || !page.defaultView) return;
      const bounds = fallback ? root.getBoundingClientRect() : null;
      const left = bounds?.left ?? 0;
      const width = bounds?.width ?? view.innerWidth;
      const top = bounds?.top ?? 0;
      const bottom = bounds?.bottom ?? view.innerHeight;
      changes.disconnect();
      const watched = new Set<Element>([page.documentElement, page.body]);
      for (const edge of ['top', 'bottom']) {
        const y = edge === 'top' ? top + 1 : bottom - 2;
        const layers: Element[] = [page.documentElement, page.body];
        // Only full-width surfaces should tint a bar. Ignore cards, text and floating buttons.
        for (const element of page.elementsFromPoint(left + width / 2, y).reverse()) {
          if (element === page.body || !page.body.contains(element)) continue;
          const rect = element.getBoundingClientRect();
          if (rect.left > left + 2 || rect.right < left + width - 2) continue;
          layers.push(element);
          watched.add(element);
        }
        const color = edgeColor(page, layers, paint);
        screen.style.setProperty('--' + edge + '-bg', color.background);
        screen.dataset[edge] = color.scheme;
      }
      for (const element of watched) changes.observe(element, { attributes: true, childList: true });
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    resize.observe(page.body);
    const scrollTarget = fallback ? page.body : page;
    scrollTarget.addEventListener('scroll', schedule, { passive: true });
    page.addEventListener('transitionend', schedule);
    theme.addEventListener('change', schedule);
    update();
    return () => {
      changes.disconnect();
      resize.disconnect();
      cancelAnimationFrame(pending);
      scrollTarget.removeEventListener('scroll', schedule);
      page.removeEventListener('transitionend', schedule);
      theme.removeEventListener('change', schedule);
      for (const edge of ['top', 'bottom']) {
        screen.style.removeProperty('--' + edge + '-bg');
        delete screen.dataset[edge];
      }
    };
  }, [page]);
  return display;
}
