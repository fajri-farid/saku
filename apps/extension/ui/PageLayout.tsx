import { useLayoutEffect, useRef } from 'react';
import { layoutUnits, type LayoutSize } from '../lib/layoutUnits';

// Evaluate accessible layout queries in a blank, device-sized viewport.
// Never load the site's URL in this measuring frame.
function applyQueries(page: Document, view: Window, size: LayoutSize) {
  const realm = page.defaultView!;
  const undo: (() => void)[] = [];
  function visit(rules: CSSRuleList) {
    for (const rule of rules) {
      if (rule instanceof realm.CSSStyleRule && /\d[lds]?v(?:w|h|min|max)\b/i.test(rule.style.cssText)) {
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
      if (rule instanceof realm.CSSMediaRule) {
        const query = rule.media.mediaText;
        if (/\b(width|height|orientation|aspect-ratio)\b/i.test(query)) {
          const desired = view.matchMedia(query).matches;
          if (desired !== realm.matchMedia(query).matches) {
            const override = desired ? 'all' : 'not all';
            rule.media.mediaText = override;
            undo.push(() => {
              if (rule.media.mediaText === override) rule.media.mediaText = query;
            });
          }
        }
      }
      if ((rule instanceof realm.CSSGroupingRule || rule instanceof realm.CSSStyleRule) && rule.cssRules) {
        visit(rule.cssRules);
      }
    }
  }
  for (const sheet of page.styleSheets) {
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

export function PageLayout() {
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
    // A manual popover keeps the controls above the dialog's cutout. The
    // underlying body remains interactive between the floating controls.
    let floating: HTMLElement | null = null;
    let guide: HTMLElement | null = null;
    function position() {
      const rect = area.getBoundingClientRect();
      const bounds = main.getBoundingClientRect();
      const scale = rect.width / area.clientWidth;
      const left = Math.max(bounds.left, rect.left);
      const top = Math.max(bounds.top, rect.top);
      const panel = dialog.querySelector('aside')?.getBoundingClientRect();
      const right = Math.min(bounds.right, rect.right, panel?.left ?? Infinity);
      const keyboard = area.parentElement!.querySelector<HTMLElement>('.mobile-keyboard');
      const keyboardTop = main.hasAttribute('data-website') ? undefined : keyboard?.getBoundingClientRect().top;
      const bottom = Math.min(bounds.bottom, rect.bottom, keyboardTop ?? Infinity);
      const covered = area.inert || left >= right || top >= bottom;
      // The original site is visible through a hole in the dialog. Float the
      // pointer-transparent guide above it, clipped to the preview canvas.
      const display = area.parentElement!;
      const nextGuide = display.querySelector<HTMLElement>('.safe-guides');
      if (guide !== nextGuide) {
        guide?.removeAttribute('popover');
        guide = nextGuide;
        if (guide) {
          guide.popover = 'manual';
          guide.showPopover();
        }
      }
      if (guide) {
        const frame = display.getBoundingClientRect();
        const crop = [bounds.top - frame.top, frame.right - Math.min(bounds.right, panel?.left ?? Infinity),
          frame.bottom - bounds.bottom, bounds.left - frame.left].map(n => Math.max(0, n / scale) + 'px');
        Object.assign(guide.style, {
          left: frame.left + 'px', top: frame.top + 'px', width: display.clientWidth + 'px',
          height: display.clientHeight + 'px', borderRadius: display.style.borderRadius,
          transform: 'scale(' + scale + ')', clipPath: covered ? 'inset(100%)' : 'inset(' + crop.join(' ') + ')',
        });
      }
      const bar = area.parentElement!.querySelector<HTMLElement>('.browser-bar[data-floating=true]');
      if (bar !== floating) {
        if (floating) floating.style.clipPath = '';
        floating?.removeAttribute('popover');
        floating = bar;
        if (bar) {
          bar.popover = 'manual';
          bar.showPopover();
        }
      }
      if (bar) {
        const y = rect.bottom - bar.offsetHeight * scale;
        bar.style.setProperty('--bar-scale', String(scale));
        bar.style.setProperty('--bar-width', area.clientWidth + 'px');
        bar.style.setProperty('--bar-x', rect.left + 'px');
        bar.style.setProperty('--bar-y', y + 'px');
        bar.style.clipPath = covered ? 'inset(100%)' :
          `inset(${Math.max(0,top-y)/scale}px ${Math.max(0,rect.right-right)/scale}px ${Math.max(0,rect.bottom-bottom)/scale}px ${Math.max(0,left-rect.left)/scale}px)`;
      }
      const radius = bar && !keyboard && !main.hasAttribute('data-website') && rect.bottom <= bounds.bottom &&
        left === rect.left && right === rect.right
        ? parseFloat(area.parentElement!.style.borderRadius) * scale : 0;
      const hole = `M${left} ${top} H${right} V${bottom-radius} A${radius} ${radius} 0 0 1 ${right-radius} ${bottom}
        H${left+radius} A${radius} ${radius} 0 0 1 ${left} ${bottom-radius} Z`;
      dialog.style.clipPath = covered ? '' :
        `path(evenodd, "M0 0 H${innerWidth} V${innerHeight} H0 Z ${hole.replace(/\s+/g, ' ')}")`;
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
    const changes = new MutationObserver(records => {
      if (records.some(record => (record.target !== floating && record.target !== guide) || record.attributeName !== 'style')) position();
    });
    changes.observe(main, { subtree: true, attributes: true, attributeFilter: ['style', 'inert', 'data-floating', 'data-website'], childList: true });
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
      floating?.removeAttribute('popover');
      guide?.removeAttribute('popover');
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

  return <span ref={marker} style={{ display: 'contents' }} />;
}

export function useLayoutQueries(page: Document | null, { width, height, small, large }: LayoutSize) {
  useLayoutEffect(() => {
    if (!page?.defaultView) return;
    const probe = document.createElement('iframe');
    probe.style.cssText = 'position:absolute;visibility:hidden;border:0;pointer-events:none';
    probe.width = String(width);
    probe.height = String(height);
    probe.title = 'Layout measurement';
    const host = document.createElement('div');
    host.attachShadow({ mode: 'closed' }).append(probe);
    document.documentElement.append(host);
    try {
      if (probe.contentWindow) return applyQueries(page, probe.contentWindow, { width, height, small, large });
    } finally {
      host.remove();
    }
  }, [page, width, height, small, large]);
}
