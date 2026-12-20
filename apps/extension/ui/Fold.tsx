import { useState } from 'react';
import { Columns2, PanelLeft, PanelRight, Smartphone, Maximize2, Rows2, PanelTop, PanelBottom } from 'lucide-react';
import type { Screen } from '../lib/mobile';
import type { PaneMode } from '../lib/library';

export type FoldMode = PaneMode | 'cover';

export function FoldControls({ screen, pane, change, allowSecond }: {
  screen: Screen;
  pane: PaneMode;
  change: (mode: FoldMode) => void;
  allowSecond: boolean;
}) {
  const { fold, foldable } = screen;
  const horizontal = fold?.horizontal ?? screen.landscape;
  const modes = [
    ['cover', foldable?.surface ? 'Single screen' : 'Cover', Smartphone, 'Use the folded device'],
    ['span', 'Span', Maximize2, 'Stretch one page across the open device'],
    ['first', horizontal ? 'Top' : 'Left', horizontal ? PanelTop : PanelLeft, 'Use only the first pane'],
    ['second', horizontal ? 'Bottom' : 'Right', horizontal ? PanelBottom : PanelRight, 'Use only the second pane'],
    ['both', 'Two windows', horizontal ? Rows2 : Columns2,
      allowSecond ? 'Load a second copy of this site' : 'Two windows require an embedded preview'],
  ] as const;
  return <div className="pane-modes" role="group" aria-label="Foldable display">
    {modes.map(([mode, label, Icon, hint]) => <button key={mode} aria-label={label} title={hint}
      disabled={(mode === 'both' && !allowSecond) || (!!fold && !screen.canSplit && mode !== 'cover' && mode !== 'span')}
      aria-pressed={mode === (fold ? pane : 'cover')} onClick={() => change(mode)}>
      <Icon aria-hidden="true" /><span>{label}</span>
    </button>)}
  </div>;
}

export function SecondWindow({ rect }: { rect: NonNullable<Screen['secondWindow']> }) {
  const [blocked, setBlocked] = useState(false);
  const [url] = useState(() => location.href);
  return <div className="second-window" style={rect}>
    {blocked ? <p role="status">The site blocked the second window.</p> :
      <iframe title="Second website preview" src={url} width={rect.width} height={rect.height}
        onLoad={event => {
          const page = event.currentTarget.contentDocument;
          if (!page?.defaultView || page.URL === 'about:blank') {
            setBlocked(true);
            return;
          }
          const style = new page.defaultView.CSSStyleSheet();
          style.replaceSync(':root { scrollbar-width: none !important; overscroll-behavior: contain; }');
          page.adoptedStyleSheets = [...page.adoptedStyleSheets, style];
        }}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads" />}
  </div>;
}

export function Hinge({ fold, guides, frame }: {
  fold: NonNullable<Screen['fold']>; guides: boolean; frame: boolean;
}) {
  const { horizontal, gap, start, surface } = fold;
  const position = horizontal ? { top: start, height: gap } : { left: start, width: gap };
  return <div className="fold-layer" aria-hidden="true" data-horizontal={horizontal}>
    {(guides || frame || surface) && <i className="hinge" style={position}
      data-guide={guides} data-surface={surface} />}
  </div>;
}
