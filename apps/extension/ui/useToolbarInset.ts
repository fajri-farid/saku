import { useLayoutEffect, useRef, type RefObject } from 'react';

function hasSolidBackground(color: string) {
  return Boolean(color) && color !== 'transparent' && !/^rgba?\([^)]*[,/]\s*0(?:\.0+)?\s*\)$/.test(color);
}

function hasTrackedAncestor(element: HTMLElement, tracked: { has(item: HTMLElement): boolean }, boundary: HTMLElement) {
  for (let node = element.parentElement; node && node !== boundary; node = node.parentElement) {
    if (tracked.has(node)) return true;
  }
  return false;
}

function isFixedOverlayChild(element: HTMLElement, view: Window & typeof globalThis, body: HTMLElement, root: HTMLElement) {
  const host = element.offsetParent;
  if (!(host instanceof view.HTMLElement) || host === body || host === view.document.documentElement) return false;
  return view.getComputedStyle(host).position === 'fixed' && host.offsetHeight >= root.clientHeight - 4;
}

// Leave scrollable space after the document so the last control can clear
// the floating toolbar. Keep the page's own spacing and undo on exit.
export function useToolbarInset(page: Document | null, inset: number, display: RefObject<HTMLElement | null>, covered: number) {
  const enabled = covered > 0;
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

  // Allow scrolling the last field above the keyboard without moving fixed
  // site elements out of its way. Those overlaps should remain visible.
  useLayoutEffect(() => {
    spacingRule.current?.(covered);
  }, [page, covered]);

  useLayoutEffect(() => {
    const view = page?.defaultView;
    if (!page?.body || !view || !inset) return;
    const body = page.body;
    const fallback = page === document;
    const root = fallback ? body : page.documentElement;
    // Inspect the lower strip covered by the floating toolbar and nearby FABs.
    // Walk up from hit nodes so pointer-events:none fixed wrappers are included.
    const shifted = new Map<HTMLElement, { original: string; priority: string; applied: string; motion?: Animation }>();
    const animate = view.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    const positions = previous.current;
    const bar = display.current?.querySelector<HTMLElement>('.browser-bar[data-floating=true]');
    bar?.style.setProperty('--overlay-height', inset + 'px');
    let footer: HTMLElement | undefined;
    const tint = () => {
      if (bar && footer) bar.style.setProperty('--footer-bg', view.getComputedStyle(footer).backgroundColor);
    };
    const footerChanges = new MutationObserver(tint);
    const watchFooter = (element: HTMLElement) => {
      footer = element;
      tint();
      footerChanges.observe(footer, { attributes: true, attributeFilter: ['style', 'class'] });
      footerChanges.observe(page.documentElement, { attributes: true });
      page.addEventListener('transitionend', tint);
    };

    const adjust = () => {
      if (!page.body || !page.defaultView) return;
      for (const element of shifted.keys()) {
        if (!element.isConnected) shifted.delete(element);
      }
      const rect = fallback ? root.getBoundingClientRect() : null;
      const width = rect?.width ?? view.innerWidth;
      const scale = root.clientWidth > 0 ? width / root.clientWidth : 1;
      if (scale <= 0) return;
      const topEdge = rect?.top ?? 0;
      const bottom = rect?.bottom ?? view.innerHeight;
      const scanHeight = Math.min(Math.round(root.clientHeight * 0.45), Math.max(inset + 72, 160));
      const targets = new Set<Element>();
      const xs: number[] = [];
      for (let x = 16; x < root.clientWidth - 12; x += 36) xs.push(x);
      if (root.clientWidth > 20) xs.push(root.clientWidth - 16);
      for (let y = 6; y <= scanHeight; y += 20) {
        const py = bottom - y * scale;
        if (fallback && (py < 0 || py > view.innerHeight)) continue;
        for (const x of xs) {
          const px = (rect?.left ?? 0) + x * scale;
          if (fallback && (px < 0 || px > view.innerWidth)) continue;
          const elements = page.elementsFromPoint(px, py);
          for (const hit of elements) {
            for (let node: Element | null = hit; node && node !== body && !targets.has(node); node = node.parentElement) {
              if (!body.contains(node)) break;
              targets.add(node);
            }
          }
        }
      }

      const candidates = new Set<HTMLElement>();
      for (const element of targets) {
        if (!(element instanceof view.HTMLElement) || shifted.has(element) || !body.contains(element)) continue;
        const style = view.getComputedStyle(element);
        const fixed = style.position === 'fixed';
        const sticky = style.position === 'sticky';
        const overlayChild = style.position === 'absolute' && isFixedOverlayChild(element, view, body, root);
        if (!fixed && !sticky && !overlayChild) continue;
        if (element.offsetHeight > root.clientHeight / 2) continue;
        const rawBottom = parseFloat(style.bottom);
        if (!Number.isFinite(rawBottom)) continue;
        const bounds = element.getBoundingClientRect();
        if ((!fixed && bounds.height <= 0) || bounds.top > bottom + 4) continue;
        if ((bounds.top - topEdge) / scale < root.clientHeight * 0.45) continue;
        const offset = (bottom - bounds.bottom) / scale;
        const maxOffset = fixed || overlayChild ? scanHeight : inset + 4;
        if (offset < -4 || offset > maxOffset) continue;
        candidates.add(element);
      }

      for (const element of candidates) {
        if (hasTrackedAncestor(element, shifted, body) || hasTrackedAncestor(element, candidates, body)) continue;
        const style = view.getComputedStyle(element);
        const sticky = style.position === 'sticky';
        const rawBottom = parseFloat(style.bottom);
        const before = element.getBoundingClientRect();
        const offset = (bottom - before.bottom) / scale;
        const applied = (rawBottom + inset) + 'px';
        const original = element.style.bottom;
        const priority = element.style.getPropertyPriority('bottom');
        const from = positions.get(element);
        const freezeTransition = !sticky && style.transitionProperty !== 'none' && !/^(0s,?\s*)+$/.test(style.transitionDuration);
        const prevTransition = freezeTransition ? element.style.transition : '';
        const prevTransitionPriority = freezeTransition ? element.style.getPropertyPriority('transition') : '';
        if (freezeTransition) element.style.setProperty('transition', 'none', 'important');
        element.style.setProperty('bottom', applied, 'important');
        if (!sticky) {
          // Confirm the element is bottom-anchored rather than top-pinned or stretched.
          const after = element.getBoundingClientRect();
          if (freezeTransition) element.style.setProperty('transition', prevTransition, prevTransitionPriority);
          const moved = (before.bottom - after.bottom) / scale;
          if (Math.abs(moved - inset) > 4 || Math.abs(after.height - before.height) > 2) {
            element.style.setProperty('bottom', original, priority);
            continue;
          }
        }
        if (bar && !footer && Math.abs(offset) < 2 && before.width >= width - 2 && hasSolidBackground(style.backgroundColor)) {
          watchFooter(element);
        }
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

    let frame = 0;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; adjust(); });
    };
    const domChanges = new MutationObserver(schedule);
    domChanges.observe(body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    const canvas = display.current?.closest('main');
    canvas?.addEventListener('scroll', schedule, { passive: true });
    adjust();

    const next = new WeakMap<HTMLElement, number>();
    previous.current = next;
    return () => {
      cancelAnimationFrame(frame);
      domChanges.disconnect();
      resize.disconnect();
      canvas?.removeEventListener('scroll', schedule);
      footerChanges.disconnect();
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
