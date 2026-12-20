import type { ReactNode } from 'react';
import { MobileBrowser, type BrowserProps } from './MobileBrowser';
import { SystemStatus } from './SystemStatus';
import { usePageEdges } from './usePageEdges';
import { useToolbarInset } from './useToolbarInset';
import type { Layout, mobileBounds } from '../lib/mobile';
import { formatCorners } from '../lib/viewport';
import { Hinge, SecondWindow } from './Fold';
import { MobileKeyboard } from './MobileKeyboard';
import { Chassis } from './Chassis';

export function Device({ screen, showFrame, scale, children, page, bounds, guides, foldGuide = false, layout, dismiss, ...browser }: BrowserProps & {
  showFrame: boolean; scale: number; children: ReactNode; page: Document | null;
  bounds: ReturnType<typeof mobileBounds>; guides: boolean; foldGuide?: boolean; layout: Layout | null; dismiss: () => void;
}) {
  const { model, system, landscape, body, inset, displayWidth, displayHeight, outerWidth, outerHeight, foldable, chassis } = screen;
  const display = usePageEdges(system && screen.appearance === 'auto' ? page : null);
  useToolbarInset(page, screen.overlay, display, browser.busy ? screen.overlay : screen.renderHeight - bounds.visible);
  const classic = body === 'classic';
  const root = page === document ? document.body : page?.scrollingElement;
  const clockAction = root && model.apple && !model.tablet && !browser.busy
    ? () => root.scrollTo({ top: 0, behavior: 'instant' }) : undefined;
  const category = screen.layout?.category;
  const { rotatedHardware } = screen;
  const radius = showFrame ? formatCorners(screen.innerRadius) : '0px';
  const outerRadius = showFrame ? formatCorners(screen.outerRadius) : '0px';
  const lens = showFrame && screen.cutout !== 'none' ? screen.cutout : null;

  return <div className="footprint" style={{ width: outerWidth * scale, height: outerHeight * scale }}>
    <div className="shell" data-theme={screen.appearance} data-profile={screen.profile}
      data-kind={category} data-axis={screen.fold?.horizontal ? 'y' : 'x'}
      data-model={foldable ? screen.layout?.id : undefined}
      data-fold={screen.layout?.inner ? (screen.fold ? 'open' : 'closed') : undefined}
      data-surface={foldable?.surface || undefined}
      data-laptop-fold={foldable?.laptopFold || undefined}
      data-body={body} data-wide={rotatedHardware} data-apple={model.apple}
      data-pixel={screen.name.startsWith('Pixel')} data-samsung={screen.name.startsWith('Galaxy')}
      style={{ width: outerWidth, height: outerHeight, transform: 'scale(' + scale + ')' }}>
      <div className="device-bounds" aria-hidden="true" style={{ inset: showFrame ? -5 : 0 }} />
      {showFrame && <div className="hardware" aria-hidden="true"
        data-chassis={chassis ? 'true' : undefined}
        data-realistic={chassis ? String(chassis.realistic) : undefined}
        data-mask-path={chassis?.maskPath}
        data-mask-width={chassis ? outerWidth : undefined}
        data-mask-height={chassis ? outerHeight : undefined}
        style={chassis ? { width: outerWidth, height: outerHeight } : {
          width: rotatedHardware ? outerHeight : outerWidth, height: rotatedHardware ? outerWidth : outerHeight,
          borderRadius: outerRadius,
        }}>
        {chassis ? <Chassis spec={chassis} /> : foldable ? <>
          {screen.fold
            ? <><i className="hinge-cap start" /><i className="hinge-cap end" /></>
            : <i className="fold-spine" />}
          {foldable.laptopFold ? <>
            <i className="power" />
            <i className="webcam" />
          </> : <>
            <i className="power" /><i className="volume" />
            {!foldable.surface && <><i className="antenna" /><i className="antenna lower" /></>}
            {foldable.apple && <i className="volume-up" />}
            {foldable.mobileSystem && !foldable.surface && !screen.fold && <i className="fold-receiver" />}
            {foldable.surface && screen.fold && <i className="surface-joint" />}
            {foldable.surface && <><i className="surface-earpiece" /><i className="surface-lens" /></>}
          </>}
        </> : screen.layout ? <i className="detail" /> : <>
          <i className="power" /><i className="volume" />
          {!classic && !model.tablet && <><i className="antenna" /><i className="antenna lower" /></>}
          {model.apple && !model.tablet && <><i className="volume-up" /><i className="switch" /></>}
          {model.cameraControl && <i className="camera-key" />}
          {classic && <><i className="home" /><i className="earpiece" /></>}
          {model.tablet && !model.tabletNotch && <i className="tablet-lens" data-side={!screen.name.startsWith('iPad mini')} />}
        </>}
      </div>}
      <div ref={display} className="display" data-keyboard={!!layout} style={{ left: screen.x, top: screen.y, width: displayWidth,
        height: displayHeight, borderRadius: radius }}>
        {lens &&
          <i aria-hidden="true" className={'lens ' + lens}
            style={['camera', 'ultra', 'udc', 'corner-right'].includes(lens) ? { width: model.lensSize, height: model.lensSize } : undefined}
            data-small={model.smallNotch} />}
        {showFrame && chassis?.laptop?.notch &&
          <i aria-hidden="true" className="mac-notch"
            style={{ width: chassis.laptop.notchWidth, height: screen.windowed ? Math.min(24, chassis.laptop.notchHeight) : chassis.laptop.notchHeight }} />}
        {system && showFrame && model.tabletNotch && <i aria-hidden="true" className="tablet-notch" />}
        {!!inset.status && <SystemStatus profile={screen.profile} height={inset.status} scrollTop={clockAction} />}
        {screen.windowed && <div className="desktop-bars"
          data-mac={screen.layout?.brand === 'Apple'}
          aria-hidden="true">
          <div style={{ height: inset.address }}><i /><span>{location.hostname}</span></div>
          <footer style={{ height: inset.gesture }}><i /></footer>
        </div>}
        {screen.splitView && <div aria-hidden="true" className="other-pane" style={{ width: inset.right }} />}
        {screen.activePane && <div aria-hidden="true" className="pane-background" data-windowed={screen.fold?.safariWindows} />}
        <div className="web-area" data-overlay={screen.overlay} style={{ marginLeft: screen.activePane?.left ?? inset.left,
          marginTop: screen.activePane?.top ?? (screen.bottom ? 0 : inset.address), width: screen.width, height: screen.renderHeight }}>
          {children}
        </div>
        {screen.secondWindow && <SecondWindow rect={screen.secondWindow} />}
        {screen.fold && <Hinge frame={showFrame} fold={screen.fold} guides={foldGuide && !browser.busy} />}
        {foldGuide && !browser.busy && category === 'TV' && <i aria-hidden="true" className="overscan" />}
        {system && <MobileBrowser screen={screen} {...browser} />}
        {layout && <MobileKeyboard screen={screen} layout={layout} height={bounds.keyboardHeight}
          dismiss={dismiss} busy={browser.busy} />}
        {guides && system && !browser.busy && <div className="safe-guides" aria-hidden="true">
          <div style={{ top: bounds.top, bottom: bounds.bottom,
            left: inset.left + screen.safeSide, right: inset.right + screen.safeSide + (model.tabletNotch && !landscape ? 14 : 0) }} />
        </div>}
      </div>
    </div>
  </div>;
}
