import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowBigUp,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clipboard,
  ClipboardList,
  CornerDownLeft,
  Delete,
  Globe,
  LayoutGrid,
  Mic,
  Redo2,
  Search,
  Settings,
  Smile,
  Undo2,
} from 'lucide-react';
import { isNumberPad, keyboardRows, keyboardStyle, type KeyCap, type KeyboardStyle, type Layout, type Screen } from '../lib/mobile';

function ActionGlyph({ layout }: { layout: Layout }) {
  if (layout === 'search') return <Search />;
  if (layout === 'url') return <ArrowRight />;
  if (isNumberPad(layout)) return <Check />;
  return <CornerDownLeft />;
}

function KeyContent({ item, layout }: { item: KeyCap; layout: Layout }) {
  switch (item.role) {
    case 'delete': return <Delete />;
    case 'shift': return <ArrowBigUp />;
    case 'globe': return <Globe />;
    case 'emoji': return <Smile />;
    case 'action': return item.label ?? <ActionGlyph layout={layout} />;
    case 'space': return item.label ? <span className="key-space-label">{item.label}</span> : null;
    case 'spacer': return null;
    default: return item.sub
      ? <><span className="key-main">{item.label}</span><small className="key-sub">{item.sub}</small></>
      : item.label;
  }
}

function TopBar({ style, showDismiss, dismiss, busy }: {
  style: KeyboardStyle; showDismiss: boolean; dismiss: () => void; busy: boolean;
}) {
  return <div className="keyboard-tools">
    <div className="keyboard-strip" aria-hidden="true">
      {(style === 'ios' || style === 'classic') && <>
        <span className="strip-icon strip-dim"><ChevronUp /></span>
        <span className="strip-icon strip-dim"><ChevronDown /></span>
      </>}
      {style === 'ipados' && <>
        <span className="strip-icon"><Undo2 /></span>
        <span className="strip-icon"><Redo2 /></span>
        <span className="strip-icon"><Clipboard /></span>
      </>}
      {style === 'pixel' && <>
        <span className="strip-icon strip-pill"><LayoutGrid /></span>
        <span className="strip-icon"><Smile /></span>
        <span className="strip-icon"><ClipboardList /></span>
        <span className="strip-icon"><Settings /></span>
        <span className="strip-icon"><Mic /></span>
      </>}
      {(style === 'samsung' || style === 'galaxy-tab') && <>
        {style === 'galaxy-tab' && <><span className="strip-icon"><Undo2 /></span><span className="strip-icon"><Redo2 /></span></>}
        <span className="strip-icon"><Smile /></span>
        <span className="strip-icon"><ClipboardList /></span>
        <span className="strip-icon"><Settings /></span>
        <span className="strip-icon"><Mic /></span>
      </>}
      {style === 'android' && <>
        <span className="strip-icon"><LayoutGrid /></span>
        <span className="strip-icon"><Smile /></span>
        <span className="strip-icon"><Settings /></span>
        <span className="strip-icon"><Mic /></span>
      </>}
    </div>
    {style === 'ipados' && !showDismiss && <span className="strip-icon" aria-hidden="true"><Mic /></span>}
    {showDismiss && <button type="button" className="keyboard-dismiss" aria-label="Hide keyboard"
      title="Hide keyboard" disabled={busy} onClick={dismiss}>
      {style === 'classic' ? 'Done' : style === 'ios' ? <Check /> : <ChevronDown />}
    </button>}
  </div>;
}

export function MobileKeyboard({ screen, height, layout, dismiss, busy }: {
  screen: Screen; height: number; layout: Layout; dismiss: () => void; busy: boolean;
}) {
  const style = keyboardStyle(screen);
  const rows = keyboardRows(style, layout);
  const numpad = isNumberPad(layout);
  const galaxy = style === 'samsung' || style === 'galaxy-tab';
  const inlineDismiss = style === 'ipados' && !numpad;
  const iosChin = style === 'ios' && !screen.landscape;
  const accentAction = layout === 'search' || layout === 'url' || style === 'pixel' || style === 'android' || numpad;
  const padL = screen.landscape ? Math.max(screen.safeSide, screen.foldable?.safariViewport ? 0 : screen.inset.left, 14) : undefined;
  const padR = screen.landscape ? Math.max(screen.safeSide, screen.inset.right, 14) : undefined;
  const inlineStyle = {
    height,
    ...(padL !== undefined ? { '--kb-pad-l': padL + 'px', '--kb-pad-r': padR + 'px' } : null),
    paddingBottom: screen.androidPhone ? screen.inset.gesture + 6 : undefined,
  } as CSSProperties;

  const rootRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef(0);
  const [tipOpen, setTipOpen] = useState(false);
  const [portalHost, setPortalHost] = useState<Element | ShadowRoot | null>(null);

  useEffect(() => {
    const dialog = rootRef.current?.closest('dialog');
    const root = rootRef.current?.getRootNode();
    if (dialog?.dataset.layout === 'page' && root instanceof ShadowRoot) {
      setPortalHost(root);
    } else if (dialog) {
      setPortalHost(dialog);
    }
  }, [layout, screen.displayWidth, screen.displayHeight]);

  const placeTip = useCallback(() => {
    const root = rootRef.current;
    const tip = tipRef.current;
    if (!root || !tip) return;
    const rect = root.getBoundingClientRect();
    const x = Math.round(Math.min(Math.max(rect.left + rect.width / 2, 130), window.innerWidth - 130)) + 'px';
    const y = Math.round(Math.max(48, rect.top - 10)) + 'px';
    if (tip.style.getPropertyValue('--tip-x') !== x) tip.style.setProperty('--tip-x', x);
    if (tip.style.getPropertyValue('--tip-y') !== y) tip.style.setProperty('--tip-y', y);
  }, []);

  const showTip = useCallback(() => {
    if (busy) return;
    window.clearTimeout(closeTimer.current);
    placeTip();
    setTipOpen(true);
  }, [busy, placeTip]);

  const hideTipNow = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setTipOpen(false);
  }, []);

  const scheduleHideTip = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setTipOpen(false), 110);
  }, []);

  useEffect(() => {
    const active = tipOpen && !busy;
    if (!active) return;
    placeTip();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setTipOpen(false);
    };
    const canvas = rootRef.current?.closest('main');
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', placeTip);
    canvas?.addEventListener('scroll', placeTip, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', placeTip);
      canvas?.removeEventListener('scroll', placeTip);
    };
  }, [tipOpen, busy, placeTip, height, screen.displayWidth, screen.displayHeight]);

  useEffect(() => () => {
    window.clearTimeout(closeTimer.current);
  }, []);

  const tipVisible = tipOpen && !busy;
  const tipNode = <div ref={tipRef} className="keyboard-tip" role="tooltip"
    data-open={tipVisible || undefined} hidden={!tipVisible}
    onPointerEnter={showTip} onPointerLeave={scheduleHideTip}>
    Preview only. Use your own keyboard.
  </div>;

  return <div ref={rootRef} className="mobile-keyboard" data-style={style} data-layout={layout}
    data-numpad={numpad || undefined} data-tablet={screen.model.tablet || undefined}
    data-galaxy={galaxy || undefined}
    style={inlineStyle}
    onMouseDown={event => event.preventDefault()}>
    {portalHost ? createPortal(tipNode, portalHost) : tipNode}
    <TopBar style={style} showDismiss={!inlineDismiss} dismiss={dismiss} busy={busy} />
    <div className="key-rows"
      onPointerEnter={event => {
        if (event.target instanceof Element && event.target.closest('.key-dismiss')) return;
        showTip();
      }}
      onPointerLeave={scheduleHideTip}
      onPointerDown={event => {
        if (event.target instanceof Element && event.target.closest('.key-dismiss')) return;
        showTip();
      }}>
      {rows.map((row, index) => <div key={index} className="key-row"
        data-row={galaxy && !numpad && index === 0 ? 'numbers' : undefined}>
        {row.map(item => {
          if (item.role === 'dismiss') {
            return <button key={item.id} type="button" className="key-cap key-dismiss"
              data-key="dismiss" data-role="mod" aria-label="Hide keyboard" title="Hide keyboard"
              disabled={busy} onPointerEnter={hideTipNow} onClick={dismiss}>
              <ChevronDown />
            </button>;
          }
          const isAccent = item.role === 'action' && accentAction;
          return <span key={item.id} className="key-cap" aria-hidden="true"
            data-key={item.id} data-role={item.role ?? 'char'} data-accent={isAccent || undefined}>
            <KeyContent item={item} layout={layout} />
          </span>;
        })}
      </div>)}
    </div>
    {iosChin && <div className="keyboard-foot" aria-hidden="true"
      onPointerEnter={showTip} onPointerLeave={scheduleHideTip}>
      <Globe />
      <Mic />
    </div>}
    {screen.body !== 'classic' && !screen.buttons && <i className="keyboard-home" aria-hidden="true" />}
  </div>;
}
