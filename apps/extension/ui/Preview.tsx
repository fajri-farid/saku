import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { LivePreview, type LiveControls } from './LivePreview';
import { liveSize } from '../lib/liveInput';
import { RefreshCw } from 'lucide-react';
import { Kubi } from './Kubi';
import { PageLayout, useLayoutQueries } from './PageLayout';

interface Props {
  touchPointer: boolean;
  controls: (value: LiveControls | null) => void;
  onPage: (page: Document | null) => void;
  onFrame: (element: HTMLIFrameElement | null) => void;
  safeSide: number;
  overlay: number;
  floating: boolean;
  minimized: boolean;
  width: number;
  height: number;
  busy: boolean;
  exit: () => void;
  reload: () => void;
}

export function Preview({ touchPointer, width, height, overlay, floating, minimized, busy, exit, reload,
  onFrame, onPage, safeSide, controls }: Props) {
  const [live, setLive] = useState<'off' | 'on' | 'failed'>('off');
  const [layout, setLayout] = useState(false);
  const failed = useCallback(() => setLive('failed'), []);
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable' | 'slow'>('loading');
  const [page, setPage] = useState<Document | null>(null);
  const [url] = useState(() => location.href);
  const visiblePage = layout ? document : page;
  const small = floating && minimized ? height - 40 : height;
  useLayoutQueries(layout || overlay ? visiblePage : null, {
    width, height, small, large: floating ? small + 40 : height,
  });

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

  useEffect(() => {
    onPage(layout ? document : page);
    return () => onPage(null);
  }, [layout, page, onPage]);

  const pointer = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const ring = pointer.current;
    if (!page || !ring) return;
    ring.hidden = true;
    if (!touchPointer) return;
    const cursor = new page.defaultView!.CSSStyleSheet();
    cursor.replaceSync(':root, body, body * { cursor: none !important; }');
    page.adoptedStyleSheets = [...page.adoptedStyleSheets, cursor];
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
    return () => {
      hide();
      events.abort();
      page.adoptedStyleSheets = page.adoptedStyleSheets.filter(sheet => sheet !== cursor);
    };
  }, [page, touchPointer]);

  function loaded(event: SyntheticEvent<HTMLIFrameElement>) {
    // Cross-origin navigation and Chrome's blocked-frame document are both opaque.
    const doc = event.currentTarget.contentDocument;
    if (!doc || doc.URL === 'about:blank') {
      if (state === 'loading' && import.meta.env.MODE !== 'lab' && document.body &&
          location.href === url && document.body instanceof HTMLBodyElement) {
        setLayout(true);
        return;
      }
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
        :root, body, body * { scrollbar-width: none !important; scrollbar-gutter: auto !important; }
        ::-webkit-scrollbar { display: none !important; }
        :root { overscroll-behavior: contain; }
      `);
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
    }
    setPage(doc);
    setState('ready');
  }

  if (layout) {
    return <PageLayout />;
  }
  if (import.meta.env.MODE === 'lab' && live === 'on') {
    return <LivePreview width={width} height={height} failed={failed} controls={controls} />;
  }
  return <>
    {live !== 'failed' && <iframe title="Website preview" width={width} height={height + overlay} ref={onFrame} src={url}
      onLoad={loaded} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads" />}
    <span ref={pointer} className="touch-ring" hidden aria-hidden="true" />
    {state !== 'ready' && <div className="notice" data-state={state}>
      <Kubi pose={state === 'loading' ? 'loading' : state === 'slow' ? 'waiting' : 'blocked'} />
      {state === 'loading' ? <p role="status">Loading preview…</p> :
        <>
          <strong role="status">{state === 'slow' ? 'Still loading' : 'Preview unavailable'}</strong>
          <p>{state === 'slow' ? 'The site is taking longer than expected.' :
            'The site may block embedding or have opened a different origin.'}</p>
          {import.meta.env.MODE === 'lab' && <>
            {live === 'failed' && <p role="alert">Live preview ended. Try again or return to the tab.</p>}
            {liveSize({ width, height }) && <>
              <p>Saku uses Chrome’s debugger on a temporary tab to show this site here. Avoid sensitive input.</p>
              <button type="button" disabled={busy}
                onClick={event => { if (event.isTrusted) setLive('on'); }}>Start live preview</button>
            </>}
          </>}
          <button type="button" onClick={reload}><RefreshCw />Try again</button>
          <button type="button" onClick={exit}>Return to tab</button>
        </>}
    </div>}
  </>;
}
