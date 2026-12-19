import { useEffect } from 'react';

// Mouse-only panning. Leave native touch, controls and site drag handlers alone.
export function useDragScroll(page: Document | null, enabled: boolean, scale: number) {
  useEffect(() => {
    const view = page?.defaultView;
    const root = page === document ? page.body : page?.scrollingElement;
    if (!enabled || !view || !page || !root) return;
    const events = new AbortController();
    const options = { capture: true, signal: events.signal };
    const ratio = page === document ? scale : 1;
    let start: { x: number; y: number; path: Element[] } | undefined;
    let axis: 'x' | 'y' | undefined;
    let moved = false;
    function reset() {
      start = undefined;
      axis = undefined;
    }
    page.addEventListener('mousedown', event => {
      reset();
      moved = false;
      if (event.button || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey ||
          event.defaultPrevented || !page.body?.contains(event.target as Node)) return;
      const path = event.composedPath().filter((item): item is Element => item instanceof view.Element);
      if (path.some(el => el.matches('a,button,label,input,textarea,select,summary,video,audio,canvas,[role=slider],[role=button],[draggable=true]') ||
          view.getComputedStyle(el).touchAction === 'none' ||
          (el instanceof view.HTMLElement && el.isContentEditable))) return;
      start = { x: event.clientX, y: event.clientY, path };
    }, { signal: events.signal });
    page.addEventListener('selectstart', event => { if (start) event.preventDefault(); }, options);
    page.addEventListener('dragstart', event => { if (start) event.preventDefault(); }, options);
    page.addEventListener('mousemove', event => {
      if (!start || event.buttons !== 1) return reset();
      const dx = (start.x - event.clientX) / ratio;
      const dy = (start.y - event.clientY) / ratio;
      if (!axis && Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
      axis ??= Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      for (const el of start.path) {
        const horizontal = axis === 'x';
        const limit = horizontal ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
        if (limit <= 0) continue;
        const style = view.getComputedStyle(el);
        const overflow = horizontal ? style.overflowX : style.overflowY;
        if (el !== root && overflow !== 'auto' && overflow !== 'scroll') continue;
        const before = horizontal ? el.scrollLeft : el.scrollTop;
        el.scrollBy({ left: horizontal ? dx : 0, top: horizontal ? 0 : dy, behavior: 'instant' });
        if (before !== (horizontal ? el.scrollLeft : el.scrollTop)) {
          moved = true;
          break;
        }
        if (el === root) break;
      }
      start.x = event.clientX;
      start.y = event.clientY;
    }, options);
    page.addEventListener('click', event => {
      if (!moved || !event.detail || !event.isTrusted) return;
      moved = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, options);
    page.addEventListener('mouseup', reset, options);
    // A field can lose focus on the same mousedown that starts the drag.
    // Only leaving the window should cancel that gesture.
    view.addEventListener('blur', reset, { signal: events.signal });
    return () => events.abort();
  }, [page, enabled, scale]);
}
