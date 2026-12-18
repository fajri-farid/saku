import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Copy, EllipsisVertical, House, LockKeyhole,
  RotateCw, Share, SlidersHorizontal, Square, X } from 'lucide-react';
import type { viewport } from '../lib/viewport';
import { usePreviewNavigation } from './usePreviewNavigation';
import type { LiveControls } from './LivePreview';

type Sheet = 'Page details' | 'Page link' | 'Preview tab' | 'Browser controls';
export interface BrowserProps {
  live?: LiveControls | null;
  screen: ReturnType<typeof viewport>;
  frame: HTMLIFrameElement | null;
  reload: () => void;
  restart: () => void;
  exit: () => void;
  settings: () => void;
}

function Action({ label, onClick, disabled, children }: {
  label: string; onClick: () => void; disabled?: boolean; children: ReactNode;
}) {
  return <button title={label} aria-label={label} disabled={disabled} onClick={onClick}>{children}</button>;
}

export function MobileBrowser({ screen, frame, live, reload, restart, exit, settings }: BrowserProps) {
  const { model, inset, landscape, body, name } = screen;
  const { apple, tablet } = model;
  const compact = tablet || landscape;
  const bottom = apple && !compact;
  const embedded = usePreviewNavigation(frame);
  const nav = live ?? embedded;
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [hint, setHint] = useState(false);
  const [message, setMessage] = useState('');
  const bar = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const url = live?.url ?? (frame ? (embedded.available ? frame.contentDocument?.URL : undefined) : location.href);
  const address = url && /^https?:\/\//i.test(url) ? new URL(url) : null;
  if (address) {
    address.username = '';
    address.password = '';
  }
  const open = (page: Sheet) => {
    const root = bar.current?.getRootNode() as ShadowRoot;
    opener.current = root.activeElement as HTMLElement | null;
    setHint(false);
    setMessage('');
    setSheet(page);
  };

  useEffect(() => {
    if (!sheet) return;
    const dialog = bar.current?.closest('dialog');
    const display = bar.current?.parentElement;
    const web = display?.querySelector<HTMLElement>('.web-area');
    const close = (event: Event) => {
      event.preventDefault();
      setSheet(null);
    };
    dialog?.addEventListener('cancel', close);
    if (web) web.inert = true;
    return () => {
      if (web) web.inert = false;
      dialog?.removeEventListener('cancel', close);
      opener.current?.focus({ preventScroll: true });
    };
  }, [sheet]);

  useEffect(() => {
    if (!hint) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setHint(false);
      }
    };
    window.addEventListener('keydown', dismiss, true);
    return () => window.removeEventListener('keydown', dismiss, true);
  }, [hint]);

  async function copyLink() {
    const input = field.current;
    if (!input) return;
    input.select();
    try {
      await navigator.clipboard.writeText(input.value);
      setMessage('Link copied');
    } catch {
      setMessage('Select the link and copy it with your keyboard.');
    }
  }
  const back = <Action label="Go back" disabled={!nav.back} onClick={() => nav.travel('back')}><ChevronLeft /></Action>;
  const forward = <Action label="Go forward" disabled={!nav.forward} onClick={() => nav.travel('forward')}><ChevronRight /></Action>;
  const share = <Action label="Page link" disabled={!address} onClick={() => open('Page link')}><Share /></Action>;
  const tabs = <Action label="Preview tab" onClick={() => open('Preview tab')}>
    {apple ? <span className="tab-stack" /> : <span className="tab-count">1</span>}
  </Action>;
  const refresh = <Action label="Refresh website" onClick={reload}><RotateCw /></Action>;
  const domain = <button className="domain" aria-describedby="address-help"
    onMouseEnter={() => setHint(true)} onMouseLeave={() => setHint(false)}
    onFocus={e => setHint(e.currentTarget.matches(':focus-visible'))} onBlur={() => setHint(false)}
    aria-label="View page address" disabled={!address}
    onClick={() => open('Page link')}>
    {apple && address?.protocol === 'https:' && <LockKeyhole />}
    <span>{address?.host ?? 'Preview'}</span>
  </button>;

  return <>
    <div ref={bar} className={'browser-bar ' + (bottom ? 'bottom' : 'top')}
      inert={!!sheet} style={{ height: inset.address, top: bottom ? undefined : inset.status,
        bottom: bottom ? inset.gesture : undefined }}>
      <span role="tooltip" id="address-help" hidden={!hint}>Select to view or copy the link. Change the URL in Chrome’s address bar.</span>
      {apple ? <>
        {compact && <>{back}{forward}
          <Action label="Page details" onClick={() => open('Page details')}><BookOpen /></Action>
        </>}
        <div className="url-field">
          <Action label="Page settings" onClick={settings}><span className="type-size">A<b>A</b></span></Action>
          {domain}{refresh}
        </div>
        {compact ? <>{share}{tabs}</> : <div className="safari-tools">
          {back}{forward}{share}
          <Action label="Page details" onClick={() => open('Page details')}><BookOpen /></Action>
          {tabs}
        </div>}
      </> : <>
        <Action label="Return to start page" onClick={restart}><House /></Action>
        {compact && <>{back}{forward}</>}
        <div className="url-field">
          <Action label="Page details" onClick={() => open('Page details')}><SlidersHorizontal /></Action>
          {domain}
        </div>
        {refresh}{tabs}
        <Action label="More browser controls" onClick={() => open('Browser controls')}><EllipsisVertical /></Action>
      </>}
    </div>
    {!!inset.gesture && <div className="gesture" inert={!!sheet} style={{ height: inset.gesture }}>
      {name.startsWith('Galaxy') && !compact
        ? <div className="navigation">
          <Action label="Current tab" onClick={() => open('Preview tab')}><span className="recent" /></Action>
          <Action label="Start page" onClick={restart}><Square /></Action>
          {back}
        </div> : body !== 'classic' && <i />}
    </div>}
    {sheet && <div className="sheet-mask" onClick={e => { if (e.target === e.currentTarget) setSheet(null); }}>
      <div className="browser-sheet" role="group" aria-label={sheet}>
        <div className="sheet-title"><strong>{sheet}</strong>
          <button autoFocus aria-label="Close browser panel" onClick={() => setSheet(null)}><X /></button>
        </div>
        {sheet === 'Page details' && <>
          <strong>{name}</strong>
          <p>Screen · {screen.displayWidth} × {screen.displayHeight} px</p>
          <p>Web viewport · {screen.width} × {screen.height} CSS px</p>
          <p>Simulated browser bars in desktop Chrome</p>
        </>}
        {sheet === 'Page link' && !address && <p>Page address unavailable.</p>}
        {sheet === 'Page link' && address && <>
          <input aria-label="Page URL" readOnly ref={field} value={address.href} onFocus={e => e.target.select()} />
          <button onClick={copyLink}><Copy />Copy link</button>
          <span role="status">{message}</span>
        </>}
        {sheet === 'Preview tab' && <>
          <p>{address?.host ?? 'Preview unavailable'}</p>
          <button onClick={() => setSheet(null)}>Resume preview</button>
          <button onClick={exit}>Return to original tab</button>
        </>}
        {sheet === 'Browser controls' && <div className="browser-actions">
          {back}{forward}{share}
          <Action label="Display settings" onClick={() => { setSheet(null); settings(); }}><SlidersHorizontal /></Action>
        </div>}
      </div>
    </div>}
  </>;
}
