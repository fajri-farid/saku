import { options, defaults, type Simulation } from '../lib/simulation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { layouts, readLibrary, type LibraryData, type PaneMode, type Profile } from '../lib/library';
import { supportsSystemBars } from '../lib/hardware';
import { AppWindow, FoldHorizontal, UnfoldHorizontal, Frame, Info, Maximize, Minus, MonitorSmartphone, Plus, RefreshCw, RotateCw, SlidersHorizontal, X } from 'lucide-react';
import { fit, validDimension, viewport, type Navigation, type Preferences, type Size } from '../lib/viewport';
import { useBrowserScroll } from './useBrowserScroll';
import { mobileBounds, type KeyboardMode } from '../lib/mobile';
import { useMobileKeyboard, useRevealField } from './useMobileKeyboard';
import { useDragScroll } from './useDragScroll';
import { ViewportMetrics } from './ViewportMetrics';
import { About } from './About';
import mark from '../assets/kubi/mark.svg?inline';
import { Library } from './Library';
import { Capture } from './Capture';
import { FoldControls, type FoldMode } from './Fold';
import { DeviceInput } from './DeviceInput';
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
    <input aria-label="Viewport width" aria-invalid={error && changed} aria-describedby={error && changed ? "size-error" : undefined} inputMode="numeric" value={w} onChange={e => setWidth(e.target.value)} />
    <span>×</span>
    <input aria-label="Viewport height" aria-invalid={error && changed} aria-describedby={error && changed ? "size-error" : undefined} inputMode="numeric" value={h} onChange={e => setHeight(e.target.value)} />
    {changed && <button className="apply" type="submit">Apply</button>}
    {error && changed && <span id="size-error" className="validation" role="alert">Use whole numbers from 1 to 16,384.</span>}
  </form>;
}

export function Workspace({ initial, library: initialLibrary, exit, storageFailed = false }: {
  initial: Preferences;
  library: LibraryData;
  exit: () => void;
  storageFailed?: boolean;
}) {
  const [prefs, setPrefs] = useState(initial);
  const [library, setLibrary] = useState(initialLibrary);
  const [unfolded, setUnfolded] = useState(false);
  const [pane, setPane] = useState<PaneMode>('span');
  const [large, setLarge] = useState(false);
  const [desktopBars, setDesktopBars] = useState(false);
  const [displayScale, setDisplayScale] = useState(1);
  const [split, setSplit] = useState(1);
  const [overlay, setOverlay] = useState(false);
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
  const [navigation, setNavigation] = useState<Navigation>('auto');
  const layout = prefs.custom ? undefined : layouts.find(item => item.id === prefs.device);
  const allowSecond = !!page && page !== document && !!iframe;
  const [guides, setGuides] = useState(false);
  const [drag, setDrag] = useState(false);
  const splitPane = !!layout?.inner && unfolded && pane !== 'span';
  const dynamic = split === 1 && !splitPane && !prefs.custom && supportsSystemBars(layout) && prefs.system && prefs.toolbar === 'dynamic';
  const { collapsed, collapse, indicator } = useBrowserScroll(page, dynamic, busy);
  const activeMode = pane === 'both' && !allowSecond ? 'first' : pane;
  const screen = viewport(prefs, collapsed, navigation, {
    open: unfolded, large: large && (!prefs.system || splitPane),
    pane: activeMode, desktopBars, scale: displayScale, split,
  });
  const foldPhone = screen.foldable?.mobileSystem;
  const showDock = foldPhone && !panel;
  const reserveDock = showDock || (foldPhone && (panel === 'photo' || panel === 'video'));
  const secondary = screen.secondWindow;
  const dimensions = screen.width + ' × ' + screen.renderHeight;
  const sizeLabel = !secondary ? dimensions + ' CSS px'
    : secondary.width === screen.width && secondary.height === screen.renderHeight
      ? dimensions + ' CSS px each' : dimensions + ' / ' + secondary.width + ' × ' + secondary.height + ' CSS px';
  const foldControls = layout?.inner && <FoldControls screen={screen} pane={activeMode}
    change={selectFold} allowSecond={allowSecond} />;
  const keyboard = useMobileKeyboard(page, screen.system, busy);
  const bounds = mobileBounds(screen, keyboard.layout);
  useRevealField(page, bounds.visible, !!keyboard.layout && !busy);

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
  useDragScroll(page, drag, scale);

  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => {
      if (entry) setArea({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    resize.observe(canvas.current!);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    let revision = 0;
    function reloadLibrary(changes: Record<string, unknown>) {
      if (Object.keys(changes).every(key => key === 'display')) return;
      const current = ++revision;
      void browser.storage.local.get(null).then(data => {
        if (current !== revision) return;
        setLibrary(readLibrary(data));
      }, () => setSaveError(true));
    }
    browser.storage.local.onChanged.addListener(reloadLibrary);
    return () => {
      revision++;
      browser.storage.local.onChanged.removeListener(reloadLibrary);
    };
  }, []);

  function persist(operation: Promise<unknown>) {
    void operation.then(() => setSaveError(false), () => setSaveError(true));
  }

  function update(patch: Partial<Preferences>, extra: Record<string, unknown> = {}) {
    if ('device' in patch || 'custom' in patch ||
        'system' in patch || 'toolbar' in patch || 'rotated' in patch) collapse(false);
    const next = { ...prefs, ...patch };
    setPrefs(next);
    persist(browser.storage.local.set({ display: next, ...extra }));
  }

  function selectFold(mode: FoldMode) {
    if (mode === (unfolded ? activeMode : 'cover')) return;
    setPane(mode === 'cover' ? 'span' : mode);
    setUnfolded(mode !== 'cover');
    collapse(false);
  }

  function toggleFold() {
    selectFold(unfolded ? 'cover' : 'span');
  }

  function choose(item: Profile) {
    setPane('span');
    setUnfolded(false);
    setLarge(false);
    setOverlay(false);
    setDesktopBars(false);
    setDisplayScale(1);
    setSplit(1);
    update({ device: item.id, custom: null, rotated: false, zoom: null },
      { ['seen:' + item.id]: Date.now() });
    closePanel();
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
      {layout?.inner && <button title={unfolded ? 'Fold' : 'Unfold'} aria-label={unfolded ? 'Fold' : 'Unfold'}
        onClick={toggleFold}>{unfolded ? <FoldHorizontal /> : <UnfoldHorizontal />}</button>}
      <button aria-label="Rotate device" title="Rotate device" onClick={() => update({ rotated: !prefs.rotated })}><RotateCw /></button>
      <button aria-label="Reload preview" title="Reload preview" disabled={busy} onClick={reload}><RefreshCw /></button>
      <hr />
      <button aria-label="Show frame" aria-pressed={prefs.frame} title="Show frame"
        onClick={() => update({ frame: !prefs.frame })}><Frame /></button>
      <button aria-label="Show system bars" aria-pressed={screen.system} disabled={!screen.supportsSystem || screen.splitView || !!screen.activePane}
        title={!screen.supportsSystem ? 'System bars require a mobile preset' : screen.splitView || screen.activePane ? 'System bars are hidden in split view' : 'Show system bars'}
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
    {panel === 'devices' && <Library selected={prefs.custom ? null : prefs.device} close={closePanel}
      library={library} width={screen.width} height={screen.height} choose={choose}
      star={(id, value) => persist(browser.storage.local.set({ ['star:' + id]: value }))} />}
    {panel === 'size' && <aside aria-label="Viewport settings" className="settings">
      <div className="flex items-center justify-between">
        <h2>{screen.name}</h2>
        <button aria-label="Close settings" onClick={closePanel}><X /></button>
      </div>
      <h3>Dimensions (CSS px)</h3>
      <ViewportMetrics page={page} screen={screen} visible={bounds.visible} />
      {screen.supportsRealistic && <>
        <label className="simulation-option">Realistic frame
          <input type="checkbox" role="switch" checked={prefs.realistic} disabled={!prefs.frame}
            onChange={event => update({ realistic: event.target.checked })} />
        </label>
        {!prefs.frame && <p>Turn on Show frame to preview realistic hardware or bezel only.</p>}
      </>}
      {screen.tablet && <label className="simulation-option">Tablet pane
        <select value={split} onChange={event => setSplit(Number(event.target.value))}>
          <option value={1}>Full screen</option><option value={1 / 3}>One third</option>
          <option value={0.5}>Half</option><option value={2 / 3}>Two thirds</option>
        </select>
      </label>}
      {screen.splitView && <p>Only the left pane is interactive. System bars are hidden in split view.</p>}
      {screen.desktop && <>
        <label className="simulation-option">Display scale
          <select value={displayScale} onChange={event => setDisplayScale(Number(event.target.value))}>
            {[100, 125, 150, 175, 200].map(percent => <option key={percent} value={percent / 100}>{percent}%</option>)}
          </select>
        </label>
        <label className="simulation-option">Desktop bars
          <input type="checkbox" checked={desktopBars} onChange={event => setDesktopBars(event.target.checked)}
            disabled={!desktopBars && (screen.displayWidth < 320 || screen.displayHeight < 240)} />
        </label>
        <p>Display scale changes the CSS size. Zoom only changes the preview. Desktop bars reserve estimated space at 320 × 240 or larger.</p>
      </>}
      {layout && !screen.desktop && !screen.splitView && <>
        <p>{layout.id === 'foldable-iphone-duo' ? 'Safari viewport sizes from WebKit. Chrome renders the page.' :
          foldPhone ? 'Browser bars reserve estimated space. Chrome renders the page.' :
          'Full CSS viewport in desktop Chrome. Frames are visual guides.'}</p>
        {page && (layout.category === 'TV' || layout.category === 'Watch') &&
          <DeviceInput page={page} watch={layout.category === 'Watch'} />}
        {layout.inner && <>
          <h3>Display mode</h3>
          {foldControls}
          {screen.foldable?.safariViewport && screen.fold?.horizontal && <p>Top and bottom are layout estimates. Rotate for Safari’s side-by-side window sizes.</p>}
          <p>{screen.secondWindow
            ? 'Changing modes closes the second window. Both windows share site storage.'
            : allowSecond ? 'Choose Two windows to load a second copy of this site.' : 'Only embedded previews support two windows.'}</p>
          {screen.secondWindow && <p>Second window · {screen.secondWindow.width} × {screen.secondWindow.height} CSS px</p>}
          {layout.id === 'foldable-iphone-duo' && !screen.system && (!screen.fold || screen.fold.safariWindows || !screen.activePane) && <label className="simulation-option">Safari viewport
            <select value={large ? 'large' : 'small'} onChange={event => setLarge(event.target.value === 'large')}>
              <option value="small">Small</option><option value="large">Large</option>
            </select>
          </label>}
        </>}
        {(screen.fold || layout.category === 'TV') && <label className="simulation-option">
          {screen.fold ? 'Show fold guide' : 'Show 5% overscan guide'}
          <input type="checkbox" checked={overlay} onChange={event => setOverlay(event.target.checked)} />
        </label>}
      </>}
      {screen.system && <>
        <h3>Mobile preview</h3>
        <label className="simulation-option">Keyboard
          <select value={keyboard.mode} onChange={event => keyboard.setMode(event.target.value as KeyboardMode)}>
            <option value="focus">On focus</option>
            <option value="always">Always show</option>
            <option value="off">Off</option>
          </select>
        </label>
        {screen.androidPhone && <label className="simulation-option">Navigation
          <select value={navigation} onChange={event => setNavigation(event.target.value as Navigation)}>
            <option value="auto">Device default</option>
            <option value="gestures">Gestures</option>
            <option value="buttons">Three buttons</option>
          </select>
        </label>}
        <label className="simulation-option">Show safe areas
          <input type="checkbox" checked={guides} onChange={event => setGuides(event.target.checked)} />
        </label>
        <p>Visible area excludes bars and the simulated keyboard. The shaded edges show estimated insets.</p>
      </>}
      <label className="simulation-option">Drag to scroll
        <input type="checkbox" checked={drag} onChange={event => setDrag(event.target.checked)} />
      </label>
      {drag && <p>Hold Shift while dragging to select text.</p>}
      <h3>Custom size (CSS px)</h3>
      <Dimensions key={screen.width + ':' + screen.height + ':' + screen.name} {...screen}
        apply={custom => update({ custom, rotated: false })} />
      {screen.supportsSystem && !screen.splitView && !screen.activePane && <p>Editing these dimensions switches to a custom size and hides system bars.</p>}
      {screen.supportsSystem && !screen.splitView && !screen.activePane && <button onClick={() => update({ system: !prefs.system })}>
        <AppWindow />{prefs.system ? 'Use full screen size' : 'Simulate browser bars'}
      </button>}
      {screen.system && <>
        <h3>Browser bars</h3>
        {option('toolbar', 'Toolbar')}
        {option('appearance', 'Bar theme')}
        {(prefs.toolbar !== defaults.toolbar || prefs.appearance !== defaults.appearance) &&
          <button onClick={() => update(defaults)}>Reset browser bars</button>}
      </>}
    </aside>}
    <main data-fold-controls={reserveDock} ref={canvas} aria-label="Preview canvas" onPointerDown={event => {
      if (panel && event.target instanceof Element && !event.target.closest('button, .mobile-keyboard')) closePanel();
    }}>
      <Device page={page} busy={busy} screen={screen} scale={scale} showFrame={prefs.frame}
        bounds={bounds} guides={guides && screen.system} foldGuide={overlay} layout={keyboard.layout} dismiss={keyboard.dismiss}
        frame={iframe} liveUrl={live?.url} reload={reload}>
        <Preview touchPointer={!layout || layout.category === 'Phone' || layout.category === 'Tablet' || layout.category === 'Foldable'} key={revision} width={screen.width} height={screen.height} overlay={screen.overlay}
          floating={screen.floating} minimized={screen.minimized} busy={busy} exit={exit} reload={reload}
          safeSide={screen.safeSide}
          onPage={loaded} controls={setLive} onFrame={setIframe} />
        <span ref={indicator} className="scroll-indicator" hidden={!screen.system} aria-hidden="true" />
      </Device>
    </main>
    {showDock && <div className="fold-dock" inert={busy}>
      <div className="fold-summary">
        <strong>{screen.name}</strong>
        <span>{sizeLabel}</span>
      </div>
      {foldControls}
    </div>}
    {saveError && <span role="alert" className="save-error">Couldn’t save settings.</span>}
  </div>;
}
