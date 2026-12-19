import { options, defaults, type Simulation } from '../lib/simulation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppWindow, Frame, Info, Maximize, Minus, MonitorSmartphone, Plus, RefreshCw, RotateCw, SlidersHorizontal, X } from 'lucide-react';
import { fit, validDimension, viewport, type Preferences, type Size } from '../lib/viewport';
import { useBrowserScroll } from './useBrowserScroll';
import { About } from './About';
import mark from '../assets/kubi/mark.svg?inline';
import { Library } from './Library';
import { Capture } from './Capture';
import { Device } from './Device';
import { Preview } from './Preview';
import type { LiveControls } from './LivePreview';

function Dimensions({ width, height, apply }: Size & { apply: (size: Size) => void }) {
  const [w, setWidth] = useState(String(width));
  const [h, setHeight] = useState(String(height));
  const [error, setError] = useState(false);
  const changed = w !== String(width) || h !== String(height);
  function submit() {
    if (!/^\d+$/.test(w) || !/^\d+$/.test(h) || !validDimension(Number(w)) || !validDimension(Number(h))) {
      setError(true);
      return;
    }
    setError(false);
    if (changed) apply({ width: Number(w), height: Number(h) });
  }
  return <form className="dimensions" aria-label="Custom size" onSubmit={event => {
    event.preventDefault();
    submit();
  }}>
    <input autoFocus aria-label="Viewport width" aria-invalid={error && changed} aria-describedby={error && changed ? "size-error" : undefined} inputMode="numeric" value={w} onChange={e => setWidth(e.target.value)} />
    <span>×</span>
    <input aria-label="Viewport height" aria-invalid={error && changed} aria-describedby={error && changed ? "size-error" : undefined} inputMode="numeric" value={h} onChange={e => setHeight(e.target.value)} />
    {changed && <button className="apply" type="submit">Apply</button>}
    {error && changed && <span id="size-error" className="validation" role="alert">Use whole numbers from 1 to 16,384.</span>}
  </form>;
}

export function Workspace({ initial, exit, storageFailed = false }: {
  initial: Preferences;
  exit: () => void;
  storageFailed?: boolean;
}) {
  const [prefs, setPrefs] = useState(initial);
  const [saveError, setSaveError] = useState(storageFailed);
  const [panel, setPanel] = useState<'devices' | 'size' | 'photo' | 'video' | 'about' | null>(null);
  const [busy, setBusy] = useState(false);
  const [area, setArea] = useState({ width: innerWidth, height: innerHeight });
  const [revision, setRevision] = useState(0);
  const [live, setLive] = useState<LiveControls | null>(null);
  const canvas = useRef<HTMLElement>(null);
  const [iframe, setIframe] = useState<HTMLIFrameElement | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const about = useRef<HTMLButtonElement>(null);
  const sizing = useRef<HTMLButtonElement>(null);
  const [page, setPage] = useState<Document | null>(null);
  const dynamic = prefs.system && !prefs.custom && prefs.toolbar === 'dynamic';
  const { collapsed, collapse, indicator } = useBrowserScroll(page, dynamic, busy);
  const screen = viewport(prefs, collapsed);

  const loaded = useCallback((next: Document | null) => {
    setPage(next);
    collapse(false);
  }, [collapse]);
  function option(key: keyof Simulation, label: string) {
    return <label className="simulation-option">{label}
      <select value={prefs[key]}
        onChange={event => {
          const value = event.target.value;
          if (Object.hasOwn(options[key], value)) update({ [key]: value });
        }}>
        {Object.entries(options[key]).map(([id, title]) =>
          <option key={id} value={id}>{title}</option>)}
      </select>
    </label>;
  }
  const scale = prefs.zoom ?? fit(area, screen);

  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => {
      if (entry) setArea({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    resize.observe(canvas.current!);
    return () => resize.disconnect();
  }, []);

  function update(patch: Partial<Preferences>) {
    if ('device' in patch || 'custom' in patch ||
        'system' in patch || 'toolbar' in patch || 'rotated' in patch) collapse(false);
    const next = { ...prefs, ...patch };
    setPrefs(next);
    void browser.storage.local.set({ display: next }).then(() => setSaveError(false), () => setSaveError(true));
  }
  const opener = panel === 'about' ? about : panel === 'devices' ? toggle : panel === 'size' ? sizing : null;
  function closePanel() {
    setPanel(null);
    opener?.current?.focus();
  }
  useEffect(() => {
    if (!panel) return;
    const dialog = canvas.current?.closest('dialog');
    function cancel(e: Event) {
      e.preventDefault();
      setPanel(null);
      opener?.current?.focus();
    }
    dialog?.addEventListener('cancel', cancel);
    return () => dialog?.removeEventListener('cancel', cancel);
  }, [panel, opener]);
  function zoom(delta: number) {
    update({ zoom: Math.min(3, Math.max(0.1, Math.round((scale + delta) * 10) / 10)) });
  }
  function reload() {
    if (busy) return;
    if (live) return live.reload();
    if (iframe?.contentDocument && iframe.contentDocument.URL !== 'about:blank') {
      iframe.contentWindow?.location.reload();
    } else {
      setRevision(value => value + 1);
    }
  }

  return <div className="workspace" data-busy={busy}>
    <nav aria-label="Simulator controls">
      <button aria-label="Exit simulator" title="Exit simulator (Esc)" onClick={exit}><X /></button>
      <hr />
      <div className="device-tools" inert={busy}>
      <button ref={toggle} aria-expanded={panel === 'devices'} aria-label="Device library" title="Device library"
        onClick={() => setPanel(panel === 'devices' ? null : 'devices')}><MonitorSmartphone /></button>
      <button ref={sizing} aria-expanded={panel === 'size'} aria-label="Viewport settings"
        title={screen.name + ' · ' + screen.width + ' × ' + screen.height + ' CSS px'}
        onClick={() => setPanel(panel === 'size' ? null : 'size')}><SlidersHorizontal /></button>
      <button aria-label="Rotate device" title="Rotate device" onClick={() => update({ rotated: !prefs.rotated })}><RotateCw /></button>
      <button aria-label="Reload preview" title="Reload preview" disabled={busy} onClick={reload}><RefreshCw /></button>
      <hr />
      <button aria-label="Show frame" aria-pressed={prefs.frame} title="Show frame"
        onClick={() => update({ frame: !prefs.frame })}><Frame /></button>
      <button aria-label="Show system bars" aria-pressed={screen.system} disabled={!!prefs.custom}
        title={prefs.custom ? 'System bars require a device preset' : 'Show system bars'}
        onClick={() => update({ system: !prefs.system })}><AppWindow /></button>
      <hr />
      <button title="Zoom in" aria-label="Zoom in" disabled={scale >= 3} onClick={() => zoom(0.1)}><Plus /></button>
      <output aria-label="Zoom">{Math.round(scale * 100)}%</output>
      <button title="Zoom out" aria-label="Zoom out" disabled={scale <= 0.1} onClick={() => zoom(-0.1)}><Minus /></button>
      <button aria-pressed={prefs.zoom === null} title="Fit to window" aria-label="Fit to window"
        onClick={() => update({ zoom: null })}><Maximize /></button>
      </div>
      <Capture mode={panel === 'photo' || panel === 'video' ? panel : null} select={setPanel}
        target={canvas.current} busy={busy} lock={setBusy} />
      <button className="about-toggle" ref={about} disabled={busy} title="About Saku"
        aria-label="About Saku" aria-expanded={panel === 'about'}
        onClick={() => setPanel(panel === 'about' ? null : 'about')}>
        <img width="24" height="24" src={mark} alt="" onError={e => { e.currentTarget.hidden = true; }} />
        <Info />
      </button>
    </nav>
    {panel === 'about' && <About close={closePanel} />}
    {panel === 'devices' && <Library selected={prefs.custom ? null : prefs.device} close={closePanel} choose={device => {
      update({ device, custom: null });
      closePanel();
    }} />}
    {panel === 'size' && <aside aria-label="Viewport settings" className="settings">
      <div className="flex items-center justify-between">
        <h2>{screen.name}</h2>
        <button aria-label="Close settings" onClick={closePanel}><X /></button>
      </div>
      <p>Screen · {screen.displayWidth} × {screen.displayHeight} px</p>
      <h3>{screen.overlay ? 'Area above controls' : 'Web viewport'} (CSS px)</h3>
      <Dimensions key={screen.width + ':' + screen.height + ':' + screen.name} {...screen}
        apply={custom => update({ custom, rotated: false })} />
      <p>{screen.overlay ? `Page size · ${screen.width} × ${screen.renderHeight} CSS px, including the area under the controls.`
        : screen.system ? 'Simulated browser bars use part of the screen. Turn them off for the full size.'
        : 'The website uses the full screen.'}</p>
      {!prefs.custom && <button onClick={() => update({ system: !prefs.system })}>
        <AppWindow />{prefs.system ? 'Use full screen size' : 'Simulate browser bars'}
      </button>}
      {!prefs.custom && <p>Editing the viewport switches to a custom size.</p>}
      {screen.system && <>
        <h3>Browser bars</h3>
        {option('toolbar', 'Toolbar')}
        {option('appearance', 'Bar theme')}
        {(prefs.toolbar !== defaults.toolbar || prefs.appearance !== defaults.appearance) &&
          <button onClick={() => update(defaults)}>Reset browser bars</button>}
      </>}
    </aside>}
    <main ref={canvas} aria-label="Preview canvas" onPointerDown={() => { if (panel) closePanel(); }}>
      <Device page={page} busy={busy} screen={screen} scale={scale} showFrame={prefs.frame}
        frame={iframe} liveUrl={live?.url} reload={reload}>
        <Preview key={revision} width={screen.width} height={screen.height} overlay={screen.overlay}
          floating={screen.floating} minimized={screen.minimized} busy={busy} exit={exit} reload={reload}
          safeSide={screen.system && screen.landscape && screen.model.apple &&
            !screen.model.tablet && screen.body !== 'classic' ? 62 : 0}
          onPage={loaded} controls={setLive} onFrame={setIframe} />
        <span ref={indicator} className="scroll-indicator" hidden={!screen.system} aria-hidden="true" />
      </Device>
    </main>
    {saveError && <span role="alert" className="save-error">Couldn’t save settings.</span>}
  </div>;
}
