import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';

const directions = [
  ['ArrowUp', ArrowUp], ['ArrowLeft', ArrowLeft], ['Enter', null],
  ['ArrowRight', ArrowRight], ['ArrowDown', ArrowDown],
] as const;

export function DeviceInput({ page, watch }: { page: Document; watch: boolean }) {
  const view = page.defaultView;
  if (!view || page === document) return null;

  function send(key: string) {
    if (!view) return;
    const target = page.activeElement ?? page.body;
    const init = { key, code: key, bubbles: true, cancelable: true };
    target.dispatchEvent(new view.KeyboardEvent('keydown', init));
    target.dispatchEvent(new view.KeyboardEvent('keyup', init));
  }

  if (watch) return <>
    <h3>Crown scroll</h3>
    <div className="crown-scroll">
      <button onClick={() => view.scrollBy(0, -48)}><ArrowUp />Up</button>
      <button onClick={() => view.scrollBy(0, 48)}><ArrowDown />Down</button>
    </div>
  </>;

  return <>
    <h3>Test remote keys</h3>
    <p>Focus an element in the preview. These buttons send synthetic key events to your site’s keyboard handlers.</p>
    <div className="remote">
      {directions.map(([key, Icon]) => <button key={key} aria-label={key} title={key}
        onMouseDown={event => event.preventDefault()} onClick={() => send(key)}>
        {Icon ? <Icon /> : 'OK'}
      </button>)}
    </div>
  </>;
}
