import { useEffect, useState } from 'react';
import { keyboardLayout, type KeyboardMode, type Layout } from '../lib/mobile';

function activeField(page: Document) {
  const view = page.defaultView;
  let field = page.activeElement;
  while (field?.shadowRoot?.activeElement) field = field.shadowRoot.activeElement;
  if (!view || !(field instanceof view.HTMLElement) || !page.body?.contains(page.activeElement)) return null;
  return field;
}

function activeLayout(page: Document) {
  const field = activeField(page);
  const view = page.defaultView;
  if (!field || !view) return null;
  if (field instanceof view.HTMLInputElement || field instanceof view.HTMLTextAreaElement) {
    if (field.readOnly || field.matches(':disabled')) return null;
    return keyboardLayout(field.type, field.inputMode);
  }
  return field.isContentEditable ? keyboardLayout('textarea', field.inputMode) : null;
}

export function useMobileKeyboard(page: Document | null, enabled: boolean, busy: boolean) {
  const [mode, setMode] = useState<KeyboardMode>('focus');
  const [layout, setLayout] = useState<Layout | null>(null);
  useEffect(() => {
    if (!page || !enabled || busy || mode === 'off') return;
    const events = new AbortController();
    const options = { capture: true, signal: events.signal };
    // Wait until focus has settled when tabbing between two fields.
    const sync = () => queueMicrotask(() => {
      if (!events.signal.aborted) setLayout(activeLayout(page));
    });
    sync();
    page.addEventListener('focusin', sync, options);
    page.addEventListener('focusout', sync, options);
    page.addEventListener('click', sync, options);
    return () => events.abort();
  }, [page, enabled, mode, busy]);

  function dismiss() {
    setLayout(null);
    if (mode === 'always') setMode('off');
  }

  return {
    mode, setMode, dismiss,
    layout: enabled && page && mode !== 'off' ? layout ?? (mode === 'always' ? 'text' : null) : null,
  };
}

export function useRevealField(page: Document | null, visible: number, enabled: boolean) {
  useEffect(() => {
    if (!page || !enabled) return;
    let frame = 0;
    const reveal = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = activeField(page);
        if (!field || !activeLayout(page)) return;
        const root = page === document ? page.body : page.scrollingElement;
        if (!root?.clientWidth) return;
        const rect = page === document ? root.getBoundingClientRect() : null;
        const scale = rect ? rect.width / root.clientWidth : 1;
        const box = field.getBoundingClientRect();
        const bottom = (box.bottom - (rect?.top ?? 0)) / scale;
        if (bottom > visible) {
          root.scrollBy({ top: Math.min(bottom - visible + 12, bottom - box.height / scale), behavior: 'instant' });
        }
      });
    };
    reveal();
    page.addEventListener('focusin', reveal, true);
    return () => {
      cancelAnimationFrame(frame);
      page.removeEventListener('focusin', reveal, true);
    };
  }, [page, visible, enabled]);
}
