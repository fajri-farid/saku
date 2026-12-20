import type { ReactNode } from 'react';
import { BookOpen, Menu, PanelsTopLeft, ChevronLeft, ChevronRight, EllipsisVertical, House,
  Circle, Plus, LockKeyhole, RotateCw, Share, SlidersHorizontal, Square, Triangle } from 'lucide-react';
import type { viewport } from '../lib/viewport';
import { SystemStatus } from './SystemStatus';
import { usePreviewAddress } from './usePreviewNavigation';

export interface BrowserProps {
  busy: boolean;
  screen: ReturnType<typeof viewport>;
  frame: HTMLIFrameElement | null;
  liveUrl?: string;
  reload: () => void;
}

function ToolbarIcon({ children, dimmed }: { children: ReactNode; dimmed?: boolean }) {
  return <span className="toolbar-icon" data-dimmed={dimmed} aria-hidden="true">{children}</span>;
}

export function MobileBrowser({ busy, screen, frame, liveUrl, reload }: BrowserProps) {
  const { model, inset, landscape, body, profile, bottom, minimized, floating, buttons, fold } = screen;
  const { tablet } = model;
  const safari = profile === 'safari';
  const compact = tablet || (landscape && !fold);
  const tabHeight = tablet && !minimized && inset.address ? 36 : 0;
  const embeddedUrl = usePreviewAddress(frame);
  const url = liveUrl ?? (frame ? embeddedUrl : location.href);
  const address = url && /^https?:\/\//i.test(url) ? new URL(url) : null;
  const host = address?.host ?? 'Preview';
  const back = <ToolbarIcon dimmed><ChevronLeft /></ToolbarIcon>;
  const forward = <ToolbarIcon dimmed><ChevronRight /></ToolbarIcon>;
  const refresh = <button type="button" title="Refresh website" aria-label="Refresh website"
    disabled={busy || minimized} onClick={reload}><RotateCw /></button>;
  const domain = <span className="domain">
    {safari && !floating && address?.protocol === 'https:' && <LockKeyhole />}
    <span>{host}</span>
  </span>;

  if (screen.foldable?.safariViewport && !fold) return <>
    <div className="duo-column" style={{ width: inset.right || inset.left }}>
      <SystemStatus profile="safari" height={88} column />
      {!minimized && <div className="duo-actions" aria-hidden="true">
        {back}<ToolbarIcon><BookOpen /></ToolbarIcon>
        <span><Plus /><span className="tab-stack" /></span>
      </div>}
    </div>
    <div className="browser-bar bottom duo-address" data-mini={minimized}
      style={{ left: inset.left, right: inset.right, height: inset.address, bottom: inset.gesture }}>
      <div className="url-field">
        {!minimized && <ToolbarIcon><Menu /></ToolbarIcon>}
        {domain}{!minimized && refresh}
      </div>
    </div>
  </>;

  return <>
    {tabHeight > 0 && <div className="tab-strip" style={{ top: inset.status, height: tabHeight }} aria-hidden="true">
      <span><PanelsTopLeft /><span>{host}</span></span>
    </div>}
    <div className={'browser-bar ' + (bottom ? 'bottom' : 'top')}
      hidden={!inset.address} data-mini={minimized} data-floating={floating}
      style={floating ? { bottom: 0 } : {
        height: inset.address - tabHeight, top: bottom ? undefined : inset.status + tabHeight,
        bottom: bottom ? inset.gesture : undefined }}>
      {minimized && !floating ? <span className="compact-address">{host}</span> : floating ? <>
        <span className="safari-icon safari-back" aria-hidden="true"><ChevronLeft /></span>
        <div className="url-field">
          <span className="safari-icon" aria-hidden="true"><Menu /></span>
          {domain}{refresh}
        </div>
        <span className="safari-icon safari-tabs" aria-hidden="true"><span className="tab-stack" /></span>
      </> : safari ? <>
        {back}{forward}
        <ToolbarIcon><BookOpen /></ToolbarIcon>
        <div className="url-field">
          <ToolbarIcon><span className="type-size">A<b>A</b></span></ToolbarIcon>
          {domain}{refresh}
        </div>
        <ToolbarIcon><Share /></ToolbarIcon>
        <ToolbarIcon><span className="tab-stack" /></ToolbarIcon>
      </> : <>
        <ToolbarIcon><House /></ToolbarIcon>
        {compact && <>{back}{forward}</>}
        {profile === 'samsung' && !compact && !fold && back}
        <div className="url-field">
          <ToolbarIcon>{fold && address?.protocol === 'https:' ? <LockKeyhole /> : <SlidersHorizontal />}</ToolbarIcon>
          {domain}
        </div>
        {refresh}
        <ToolbarIcon><span className="tab-count">1</span></ToolbarIcon>
        <ToolbarIcon><EllipsisVertical /></ToolbarIcon>
      </>}
    </div>
    {(!!inset.gesture || buttons) && !floating && <div className="gesture" aria-hidden="true"
      data-side={!inset.gesture} style={inset.gesture ? { height: inset.gesture } : { width: inset.right }}>
      {buttons
        ? <div className="navigation">
          {profile === 'samsung' ? <>
            <ToolbarIcon><span className="recent" /></ToolbarIcon>
            <ToolbarIcon><Square /></ToolbarIcon>
            <ToolbarIcon><ChevronLeft /></ToolbarIcon>
          </> : <>
            <ToolbarIcon><Square /></ToolbarIcon>
            <ToolbarIcon><Circle /></ToolbarIcon>
            <ToolbarIcon><Triangle style={{ transform: 'rotate(-90deg)' }} /></ToolbarIcon>
          </>}
        </div> : body !== 'classic' && <i />}
    </div>}
  </>;
}
