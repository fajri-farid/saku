import { useLayoutEffect, useRef } from 'react';
import { layoutUnits } from '../lib/layoutUnits';
import type { Size } from '../lib/viewport';

// Evaluate accessible layout queries in a blank, device-sized viewport.
// Never load the site's URL in this measuring frame.
function applyQueries(view: Window, size: Size) {
  const undo: (() => void)[] = [];
  function visit(rules: CSSRuleList) {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule && /\d[lds]?v(?:w|h|min|max)\b/i.test(rule.style.cssText)) {
        const style = rule.style;
        for (const key of Array.from(style)) {
          const original = style.getPropertyValue(key);
          const value = layoutUnits(original, size);
          if (value === original) continue;
          const priority = style.getPropertyPriority(key);
          style.setProperty(key, value, priority);
          const applied = style.getPropertyValue(key);
          undo.push(() => {
            if (style.getPropertyValue(key) === applied && style.getPropertyPriority(key) === priority) {
              style.setProperty(key, original, priority);
            }
          });
        }
      }
      if (rule instanceof CSSMediaRule) {
        const query = rule.media.mediaText;
        if (/\b(width|height|orientation|aspect-ratio)\b/i.test(query)) {
          const desired = view.matchMedia(query).matches;
          if (desired !== matchMedia(query).matches) {
            const override = desired ? 'all' : 'not all';
            rule.media.mediaText = override;
            undo.push(() => {
              if (rule.media.mediaText === override) rule.media.mediaText = query;
            });
          }
        }
      }
      if ((rule instanceof CSSGroupingRule || rule instanceof CSSStyleRule) && rule.cssRules) {
        visit(rule.cssRules);
      }
    }
  }
  for (const sheet of document.styleSheets) {
    try {
      visit(sheet.cssRules);
    } catch {
      // Chrome restricts access to cross-origin stylesheets.
    }
  }
  return () => {
    for (const restore of undo) {
      try {
        restore();
      } catch {
        // A live page may have removed the stylesheet during navigation.
      }
    }
  };
}

export function PageLayout({ width, height }: Size) {
  const marker = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const area = marker.current!.parentElement!;
    const dialog = area.closest('dialog')!;
    const main = area.closest('main')!;
    const body = document.body;
    const start = { left: scrollX, top: scrollY };
    const original = { left: body.scrollLeft, top: body.scrollTop };
    const sheet = new CSSStyleSheet();
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    dialog.close();
    dialog.show();
    dialog.dataset.layout = 'page';
    function position() {
      const rect = area.getBoundingClientRect();
      const bounds = main.getBoundingClientRect();
      const scale = rect.width / area.clientWidth;
      const left = Math.max(bounds.left, rect.left);
      const top = Math.max(bounds.top, rect.top);
      const panel = dialog.querySelector('aside')?.getBoundingClientRect();
      const right = Math.min(bounds.right, rect.right, panel?.left ?? Infinity);
      const bottom = Math.min(bounds.bottom, rect.bottom);
      const covered = area.inert || left >= right || top >= bottom || !!dialog.querySelector('.sheet-mask');
      dialog.style.clipPath = covered ? '' :
        `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${left}px ${top}px,${right}px ${top}px,${right}px ${bottom}px,${left}px ${bottom}px,${left}px ${top}px)`;
      sheet.replaceSync(`
        html > body {
          position: fixed !important; inset: ${rect.top}px auto auto ${rect.left}px !important;
          transform-origin: 0 0 !important; transform: scale(${scale}) !important;
          width: ${area.clientWidth}px !important; height: ${area.clientHeight}px !important;
          min-width: 0 !important; min-height: 0 !important; max-width: none !important;
          max-height: none !important; box-sizing: border-box !important;
          margin: 0 !important; overflow: auto !important; overscroll-behavior: contain !important;
          scrollbar-width: none !important; z-index: 0 !important;
        }`);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector(':modal')) return;
      if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close();
    }
    const resize = new ResizeObserver(position);
    resize.observe(main);
    resize.observe(area);
    const changes = new MutationObserver(position);
    changes.observe(main, { subtree: true, attributes: true, attributeFilter: ['style', 'inert'], childList: true });
    changes.observe(dialog.querySelector('.workspace')!, { childList: true });
    main.addEventListener('scroll', position);
    window.addEventListener('keydown', escape);
    position();
    body.scrollTop = start.top;
    return () => {
      resize.disconnect();
      changes.disconnect();
      main.removeEventListener('scroll', position);
      window.removeEventListener('keydown', escape);
      delete dialog.dataset.layout;
      dialog.style.clipPath = '';
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(item => item !== sheet);
      body.scrollTo({ ...original, behavior: 'instant' });
      window.scrollTo({ ...start, behavior: 'instant' });
      if (dialog.open) {
        dialog.close();
        dialog.showModal();
      }
    };
  }, []);

  useLayoutEffect(() => {
    const probe = document.createElement('iframe');
    probe.style.cssText = 'position:absolute;visibility:hidden;border:0;pointer-events:none';
    probe.width = String(width);
    probe.height = String(height);
    probe.title = 'Layout measurement';
    marker.current!.closest('dialog')!.append(probe);
    try {
      if (probe.contentWindow) return applyQueries(probe.contentWindow, { width, height });
    } finally {
      probe.remove();
    }
  }, [width, height]);

  return <span ref={marker} style={{ display: 'contents' }} />;
}
