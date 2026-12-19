import { useLayoutEffect, useRef, type RefObject } from 'react';

// Leave scrollable space after the document so the last control can clear
// the floating toolbar. Keep the page's own spacing and undo on exit.
export function useToolbarInset(page: Document | null, inset: number, display: RefObject<HTMLElement | null>) {
  const enabled = inset > 0;
  const spacingRule = useRef<((value: number) => void) | null>(null);
  const previous = useRef(new WeakMap<HTMLElement, number>());
  useLayoutEffect(() => {
    const view = page?.defaultView;
    if (!page?.body || !view || !enabled) return;
    const fallback = page === document;
    const root = fallback ? page.body : page.documentElement;
    const spacing = fallback ? 'padding-bottom' : 'margin-bottom';
    const original = view.getComputedStyle(root).getPropertyValue(spacing);
    const sheet = new view.CSSStyleSheet();
    // Replace the rule in place. Temporarily removing it mid-scroll would
    // clamp scrollTop and immediately reverse the toolbar transition.
    spacingRule.current = value => sheet.replaceSync(`${fallback ? 'html > body' : ':root'} {
      scroll-padding-bottom: ${value}px !important;
      ${spacing}: calc(${original} + ${value}px) !important;
    }`);
    page.adoptedStyleSheets = [...page.adoptedStyleSheets, sheet];

    return () => {
      spacingRule.current = null;
      previous.current = new WeakMap();
      page.adoptedStyleSheets = page.adoptedStyleSheets.filter(item => item !== sheet);
    };
  }, [page, enabled]);

  useLayoutEffect(() => {
    const view = page?.defaultView;
    if (!page?.body || !view || !inset) return;
    spacingRule.current?.(inset);
    const fallback = page === document;
    const root = fallback ? page.body : page.documentElement;
    // Inspect only the strip covered by the controls, including descendants
    // of a floating action. Avoid unrelated fixed headers and full-page dialogs.
    const shifted = new Map<HTMLElement, { original: string; priority: string; applied: string; motion?: Animation }>();
    const animate = view.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    const positions = previous.current;
    const bar = display.current?.querySelector<HTMLElement>('.browser-bar[data-floating=true]');
    bar?.style.setProperty('--overlay-height', inset + 'px');
    let footer: HTMLElement | undefined;
    const adjust = () => {
      const rect = fallback ? root.getBoundingClientRect() : null;
      const width = rect?.width ?? view.innerWidth;
      const scale = width / root.clientWidth;
      const bottom = rect?.bottom ?? view.innerHeight;
      const targets = new Set<Element>();
      for (let y = 8; y < inset; y += 24) {
        for (let x = 12; x < root.clientWidth; x += 32) {
          const elements = page.elementsFromPoint((rect?.left ?? 0) + x * scale, bottom - y * scale);
          for (const element of elements) targets.add(element);
        }
      }
      for (const element of targets) {
        if (!(element instanceof view.HTMLElement) || shifted.has(element) || !page.body.contains(element)) continue;
        const style = view.getComputedStyle(element);
        if (style.position !== 'fixed' || element.offsetHeight > root.clientHeight / 2) continue;
        const bounds = element.getBoundingClientRect();
        const offset = (bottom - bounds.bottom) / scale;
        if (!Number.isFinite(parseFloat(style.bottom)) || offset < -1 || offset > inset || Math.abs(parseFloat(style.bottom) - offset) > 2) continue;
        if (bar && !footer && Math.abs(offset) < 1 && bounds.width >= width - 1) footer = element;
        const applied = (Math.max(0, offset) + inset) + 'px';
        const original = element.style.bottom;
        const priority = element.style.getPropertyPriority('bottom');
        const from = positions.get(element);
        element.style.setProperty('bottom', applied, 'important');
        // Continue from the visible position if scrolling reverses mid-transition.
        // Leave the site's own transforms and animations alone.
        let motion: Animation | undefined;
        if (animate && from !== undefined && style.translate === 'none' && !element.getAnimations().length) {
          const delta = (from - element.getBoundingClientRect().bottom) / scale;
          if (Math.abs(delta) > 1 && Math.abs(delta) <= inset) {
            motion = element.animate([{ translate: `0 ${delta}px` }, { translate: '0 0' }],
              { duration: 300, easing: 'cubic-bezier(.22,.76,.24,1)' });
          }
        }
        shifted.set(element, { original, priority, applied, motion });
      }
    };
    adjust();
    // Extend a flush checkout bar's solid background, keeping its controls
    // above the glass. A floating button must never tint the whole strip.
    const tint = () => {
      if (bar && footer) bar.style.setProperty('--footer-bg', view.getComputedStyle(footer).backgroundColor);
    };
    const changes = new MutationObserver(tint);
    if (footer) {
      tint();
      changes.observe(footer, { attributes: true, attributeFilter: ['style', 'class'] });
      changes.observe(page.documentElement, { attributes: true });
      page.addEventListener('transitionend', tint);
    }
    const next = new WeakMap<HTMLElement, number>();
    previous.current = next;
    return () => {
      changes.disconnect();
      page.removeEventListener('transitionend', tint);
      bar?.style.removeProperty('--footer-bg');
      bar?.style.removeProperty('--overlay-height');
      for (const [element, saved] of shifted) {
        next.set(element, element.getBoundingClientRect().bottom);
        saved.motion?.cancel();
        if (element.style.bottom === saved.applied && element.style.getPropertyPriority('bottom') === 'important') {
          element.style.setProperty('bottom', saved.original, saved.priority);
        }
      }
    };
  }, [page, inset, display]);
}
