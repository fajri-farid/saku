import { useLayoutEffect, useState } from 'react';
import type { Screen } from '../lib/mobile';

export function ViewportMetrics({ page, screen, visible }: {
  page: Document | null; screen: Screen; visible: number;
}) {
  const [size, measure] = useState('Unavailable');
  useLayoutEffect(() => {
    const view = page?.defaultView;
    if (!page || !view) {
      measure('Unavailable');
      return;
    }
    const fallback = page === document;
    const read = () => measure(fallback ? page.body.clientWidth + ' × ' + page.body.clientHeight :
      view.innerWidth + ' × ' + view.innerHeight);
    read();
    const resize = new ResizeObserver(read);
    resize.observe(fallback ? page.body : page.documentElement);
    view.addEventListener('resize', read);
    return () => {
      resize.disconnect();
      view.removeEventListener('resize', read);
    };
  }, [page, screen.width, screen.renderHeight]);
  return <dl className="screen-metrics" aria-label="Dimensions in CSS pixels">
    <div><dt>Screen</dt><dd>{screen.displayWidth} × {screen.displayHeight}</dd></div>
    <div><dt>{page === document ? 'Page container' : 'Page'}</dt><dd>{size}</dd></div>
    <div><dt>Visible area</dt><dd>{screen.width} × {visible}</dd></div>
  </dl>;
}
