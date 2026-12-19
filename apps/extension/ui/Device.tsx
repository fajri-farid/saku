import type { ReactNode } from 'react';
import { MobileBrowser, type BrowserProps } from './MobileBrowser';
import { SystemStatus } from './SystemStatus';
import { usePageEdges } from './usePageEdges';
import { useToolbarInset } from './useToolbarInset';

export function Device({ screen, showFrame, scale, children, page, ...browser }: BrowserProps & {
  showFrame: boolean; scale: number; children: ReactNode; page: Document | null;
}) {
  const { model, system, landscape, body, inset, displayWidth, displayHeight, outerWidth, outerHeight } = screen;
  const display = usePageEdges(system && screen.appearance === 'auto' ? page : null);
  useToolbarInset(page, screen.overlay, display);
  const classic = body === 'classic';
  const radius = showFrame && system ? model.radius : 0;
  const outerRadius = !system ? Math.min(screen.x, screen.y) :
    classic ? 53 : radius + Math.min(screen.x, screen.y) * (model.tablet ? 0.45 : 0.95);
  return <div className="footprint" style={{ width: outerWidth * scale, height: outerHeight * scale }}>
    <div className="shell" data-theme={screen.appearance} data-profile={screen.profile}
      data-body={body} data-wide={landscape} data-apple={model.apple}
      data-pixel={screen.name.startsWith('Pixel')} data-samsung={screen.name.startsWith('Galaxy')}
      style={{ width: outerWidth, height: outerHeight, transform: 'scale(' + scale + ')' }}>
      <div className="device-bounds" aria-hidden="true" style={{ inset: showFrame ? -5 : 0 }} />
      {showFrame && <div className="hardware" aria-hidden="true" style={{
        width: landscape ? outerHeight : outerWidth, height: landscape ? outerWidth : outerHeight,
        borderRadius: outerRadius,
      }}>
        <i className="power" /><i className="volume" />
        {model.apple && !model.tablet && <><i className="volume-up" /><i className="switch" /></>}
        {model.cameraControl && <i className="camera-key" />}
        {classic && <><i className="home" /><i className="earpiece" /></>}
        {model.tablet && !model.tabletNotch && <i className="tablet-lens" data-side={!screen.name.startsWith('iPad mini')} />}
      </div>}
      <div ref={display} className="display" style={{ left: screen.x, top: screen.y, width: displayWidth,
        height: displayHeight, borderRadius: radius }}>
        {system && showFrame && model.cutout !== 'none' &&
          <i aria-hidden="true" className={'lens ' + model.cutout}
            style={['camera', 'ultra'].includes(model.cutout) ? { width: model.lensSize, height: model.lensSize } : undefined}
            data-small={model.smallNotch} />}
        {system && showFrame && model.tabletNotch && <i aria-hidden="true" className="tablet-notch" />}
        {!!inset.status && <SystemStatus apple={model.apple} height={inset.status} />}
        <div className="web-area" data-overlay={screen.overlay} style={{ marginLeft: inset.left,
          marginTop: screen.bottom ? 0 : inset.address, width: screen.width, height: screen.renderHeight }}>
          {children}
        </div>
        {system && <MobileBrowser screen={screen} {...browser} />}
      </div>
    </div>
  </div>;
}
