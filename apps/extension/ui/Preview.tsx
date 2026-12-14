import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { RefreshCw } from 'lucide-react';
import { Kubi } from './Kubi';

interface Props {
  onFrame: (element: HTMLIFrameElement | null) => void;
  safeSide: number;
  width: number;
  height: number;
  exit: () => void;
  reload: () => void;
}

export function Preview({ width, height, exit, reload, onFrame, safeSide }: Props) {
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable' | 'slow'>('loading');
  const [page, setPage] = useState<Document | null>(null);
  const [url] = useState(() => location.href);

  useEffect(() => {
    if (state !== 'loading') return;
    const timeout = window.setTimeout(() => setState('slow'), 15000);
    return () => clearTimeout(timeout);
  }, [state]);

  useEffect(() => {
    const view = page?.defaultView;
    if (!page || !view || !safeSide) return;
    // Keep the layout viewport at the full screen width. Reserve the sensor
    // margins inside the document, leaving the page background edge to edge.
    const safe = new view.CSSStyleSheet();
    safe.replaceSync(`:root { box-sizing: border-box !important; padding-inline: ${safeSide}px !important; }`);
    page.adoptedStyleSheets = [...page.adoptedStyleSheets, safe];
    return () => {
      page.adoptedStyleSheets = page.adoptedStyleSheets.filter(sheet => sheet !== safe);
    };
  }, [page, safeSide]);

  const pointer = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const ring = pointer.current;
    if (!page || !ring) return;
    const events = new AbortController();
    const options = { capture: true, signal: events.signal };
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !ring) return;
      ring.hidden = false;
      ring.style.transform = 'translate(' + event.clientX + 'px,' + event.clientY + 'px)';
      ring.toggleAttribute('data-down', !!event.buttons);
    }
    const hide = () => { ring.hidden = true; };
    page.addEventListener('pointermove', move, options);
    page.addEventListener('pointerdown', move, options);
    page.addEventListener('pointerup', move, options);
    page.addEventListener('pointerout', e => { if (!e.relatedTarget) hide(); }, options);
    page.addEventListener('pointercancel', hide, options);
    page.defaultView?.addEventListener('blur', hide, options);
    return () => { hide(); events.abort(); };
  }, [page]);

  function loaded(event: SyntheticEvent<HTMLIFrameElement>) {
    // Cross-origin navigation and Chrome's blocked-frame document are both opaque.
    const doc = event.currentTarget.contentDocument;
    if (!doc || doc.URL === 'about:blank') {
      setPage(null);
      setState('unavailable');
      return;
    }
    // Construct in the child realm so the stylesheet survives strict style-src
    // policies and is discarded with this document on the next navigation.
    const view = doc.defaultView;
    if (view) {
      const sheet = new view.CSSStyleSheet();
      sheet.replaceSync(`
        :root, body, body * { cursor: none !important; scrollbar-width: none !important; scrollbar-gutter: auto !important; }
        ::-webkit-scrollbar { display: none !important; }
        :root { overscroll-behavior: contain; }
      `);
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    }
    setPage(doc);
    setState('ready');
  }

  return <>
    <iframe title="Website preview" width={width} height={height} ref={onFrame} src={url}
      onLoad={loaded} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads" />
    <span ref={pointer} className="touch-ring" hidden aria-hidden="true" />
    {state !== 'ready' && <div className="notice" data-state={state}>
      <Kubi pose={state === 'loading' ? 'loading' : state === 'slow' ? 'waiting' : 'blocked'} />
      {state === 'loading' ? <p role="status">Loading preview…</p> :
        <>
          <strong role="alert">{state === 'slow' ? 'Still loading' : 'Preview unavailable'}</strong>
          <p>{state === 'slow' ? 'The site is taking longer than expected.' :
            'The site may block embedding or have opened a different origin.'}</p>
          <button onClick={reload}><RefreshCw />Try again</button>
          <button onClick={exit}>Return to tab</button>
        </>}
    </div>}
  </>;
}
