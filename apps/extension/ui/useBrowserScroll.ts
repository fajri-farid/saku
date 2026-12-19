import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { toolbarScroll } from '../lib/simulation';

// In layout fallback the original body scrolls inside the device. An embedded
// page instead sends its root scroll events to the child document.
export function useBrowserScroll(page: Document | null, dynamic: boolean, busy: boolean) {
  const [collapsed, collapse] = useState(false);
  const indicator = useRef<HTMLSpanElement>(null);
  const root = page === document ? document.body : page?.scrollingElement;
  const move = useEffectEvent((decide: ReturnType<typeof toolbarScroll>, top: number, limit: number) => {
    if (dynamic && (collapsed || limit >= 96)) {
      const next = decide(top, limit, collapsed);
      if (next !== collapsed) collapse(next);
    }
  });
  useEffect(() => {
    if (!page || !root || busy) return;
    const marker = indicator.current;
    const target = page === document ? root : page;
    const decide = toolbarScroll(root.scrollTop);
    let timer = 0;
    const position = () => {
      const height = root.clientHeight;
      const limit = root.scrollHeight - height;
      const top = root.scrollTop;
      if (marker && height && root.scrollHeight) {
        marker.toggleAttribute('data-end', top >= limit - 2);
        const length = Math.max(22, height * height / root.scrollHeight);
        marker.style.height = length + 'px';
        marker.style.transform = 'translateY(' + ((height - length) * top / (limit || 1)) + 'px)';
      }
      return { top, limit };
    };
    const scroll = () => {
      const { top, limit } = position();
      if (marker && limit > 0) {
        marker.toggleAttribute('data-active', true);
        clearTimeout(timer);
        timer = window.setTimeout(() => marker.removeAttribute('data-active'), 650);
      }
      move(decide, top, limit);
    };
    const resize = new ResizeObserver(position);
    resize.observe(root);
    if (page.body) resize.observe(page.body);
    position();
    target.addEventListener('scroll', scroll, { passive: true });
    return () => {
      target.removeEventListener('scroll', scroll);
      resize.disconnect();
      clearTimeout(timer);
      marker?.removeAttribute('data-active');
    };
  }, [page, root, dynamic, busy]);
  return { collapsed, collapse, root, indicator };
}
