import { useEffect, useRef, useState } from 'react';
import type { Size } from '../lib/viewport';
import { inputCommands } from '../lib/liveInput';

export interface LiveControls {
  reload: () => void;
  url: string;
  back: boolean;
  forward: boolean;
  travel: (type: 'back' | 'forward') => void;
}

export function LivePreview({ width, height, failed, controls }: Size & {
  failed: () => void;
  controls: (value: LiveControls | null) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const connection = useRef<ReturnType<typeof browser.runtime.connect> | null>(null);

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext('2d')!;
    const port = browser.runtime.connect({ name: 'saku:live' });
    connection.current = port;
    let stopped = false;
    let timer = 0;
    let timeout = 0;
    let current: LiveControls | undefined;
    function stop() {
      if (stopped) return;
      stopped = true;
      connection.current = null;
      window.clearTimeout(timer);
      window.clearTimeout(timeout);
      port.disconnect();
      controls(null);
    }
    function fail() {
      if (stopped) return;
      stop();
      failed();
    }
    function request() {
      if (stopped) return;
      if (document.hidden) {
        timer = window.setTimeout(request, 300);
        return;
      }
      timeout = window.setTimeout(fail, 15000);
      port.postMessage({ type: 'frame' });
    }
    function reload() {
      if (!stopped) port.postMessage({ type: 'reload' });
    }
    function next() {
      window.clearTimeout(timeout);
      if (!stopped) timer = window.setTimeout(request, 70);
    }
    port.onDisconnect.addListener(fail);
    port.onMessage.addListener(({ image, width, height, url, back, forward }) => {
      if (stopped) return;
      if (!image || width !== element.width || height !== element.height) return next();
      const picture = new Image();
      picture.onerror = fail;
      picture.onload = () => {
        if (stopped) return;
        if (width === element.width && height === element.height) {
          context.drawImage(picture, 0, 0, width, height);
          setReady(true);
          if (!current || current.url !== url || current.back !== back || current.forward !== forward) {
            current = { url, reload, back, forward, travel: type => {
              if (!stopped) port.postMessage({ type });
            } };
            controls(current);
          }
        }
        next();
      };
      picture.src = 'data:image/jpeg;base64,' + image;
    });

    function pointer(event: MouseEvent) {
      if (stopped || !event.isTrusted || event.ctrlKey || event.button !== 0) return;
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) * element.width / rect.width;
      const y = (event.clientY - rect.top) * element.height / rect.height;
      if (event instanceof WheelEvent) {
        event.preventDefault();
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.height : 1;
        port.postMessage({ type: 'wheel', x, y, deltaY: Math.max(-4096, Math.min(4096, event.deltaY * unit)) });
      } else {
        element.focus({ preventScroll: true });
        port.postMessage({ type: 'click', x, y });
      }
    }
    element.addEventListener('wheel', pointer, { passive: false });
    element.addEventListener('click', pointer);
    timer = window.setTimeout(request, 0);
    return () => {
      element.removeEventListener('wheel', pointer);
      element.removeEventListener('click', pointer);
      port.onDisconnect.removeListener(fail);
      stop();
    };
  }, [controls, failed]);

  useEffect(() => {
    connection.current?.postMessage({ type: 'resize', width, height });
  }, [width, height]);

  return <>
    <canvas ref={canvas} width={width} height={height} tabIndex={0} aria-label="Live website preview"
      style={{ display: 'block', width: '100%', height: '100%' }}
      onKeyDown={event => {
        if (!ready || !event.isTrusted || event.ctrlKey || event.altKey || event.metaKey) return;
        const message = { type: 'key', key: event.key };
        if (!inputCommands(message, { width, height }).length) return;
        event.preventDefault();
        event.stopPropagation();
        connection.current?.postMessage(message);
      }} />
    {!ready && <div className="notice" role="status">Opening live preview…</div>}
  </>;
}
