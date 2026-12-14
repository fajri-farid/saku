import { useEffect, useState } from 'react';

interface FrameNavigation extends EventTarget {
  canGoBack: boolean;
  canGoForward: boolean;
  back(): { finished: Promise<unknown> };
  forward(): { finished: Promise<unknown> };
}

function navigationFor(frame: HTMLIFrameElement | null) {
  const doc = frame?.contentDocument;
  if (!doc || doc.URL === 'about:blank') return;
  return (doc.defaultView as (Window & { navigation?: FrameNavigation }) | null)?.navigation;
}

// Use the child navigation stack only. Calling history.back() on the host
// could leave the original page when the preview has no earlier entry.
export function usePreviewNavigation(frame: HTMLIFrameElement | null) {
  const [state, setState] = useState({ back: false, forward: false, available: false });
  useEffect(() => {
    if (!frame) return;
    let current: FrameNavigation | undefined;
    function sync() {
      const next = navigationFor(frame);
      if (current !== next) {
        current?.removeEventListener('currententrychange', sync);
        current = next;
        current?.addEventListener('currententrychange', sync);
      }
      setState({
        back: !!current?.canGoBack,
        forward: !!current?.canGoForward,
        available: !!frame?.contentDocument && frame.contentDocument.URL !== 'about:blank',
      });
    }
    frame.addEventListener('load', sync);
    sync();
    return () => {
      frame.removeEventListener('load', sync);
      current?.removeEventListener('currententrychange', sync);
    };
  }, [frame]);

  function travel(direction: 'back' | 'forward') {
    const nav = navigationFor(frame);
    if (!nav || !(direction === 'back' ? nav.canGoBack : nav.canGoForward)) return;
    // A new navigation can cancel an in-flight traversal.
    void nav[direction]().finished.catch(() => undefined);
  }

  return { ...state, travel };
}
