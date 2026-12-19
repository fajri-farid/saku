import { Kubi } from './Kubi';
import { ArrowDown, Camera, Check, Circle, Copy, Download, Focus, Mic, MicOff, Square, Timer, Video, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { elapsed } from '../lib/capture';
import { encode, record, screenshot } from './media';
import { fullPage, withBackdrop } from './photo';

const areas = {
  device: 'Device',
  website: 'Website only',
  page: 'Full page',
  backdrop: 'Backdrop',
} as const;
type Area = keyof typeof areas;
type Mode = 'photo' | 'video';
type Result = HTMLCanvasElement | Blob;

function Export({ result, close }: { result: Result; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [format, setFormat] = useState('png');
  const [dimensions, setDimensions] = useState('');
  const [message, setMessage] = useState('');
  const photo = result instanceof HTMLCanvasElement;
  useEffect(() => {
    dialog.current?.showModal();
    if (result instanceof HTMLCanvasElement) {
      image.current?.replaceChildren(result);
      return;
    }
    const player = video.current;
    if (!player) return;
    const url = URL.createObjectURL(result);
    const updateSize = () => setDimensions(player.videoWidth + ' × ' + player.videoHeight + ' px');
    player.addEventListener('loadedmetadata', updateSize);
    player.addEventListener('resize', updateSize);
    player.src = url;
    return () => {
      player.removeEventListener('loadedmetadata', updateSize);
      player.removeEventListener('resize', updateSize);
      URL.revokeObjectURL(url);
    };
  }, [result]);

  async function download() {
    try {
      const blob = result instanceof Blob ? result : await encode(result, 'image/' + format);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'saku-' + Date.now() + '.' + (photo ? format : 'webm');
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      setMessage('Download failed. Try again.');
    }
  }
  async function copy() {
    if (!(result instanceof HTMLCanvasElement)) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': encode(result, 'image/png') })]);
      setMessage('Image copied.');
    } catch {
      setMessage('Clipboard unavailable. Download the image instead.');
    }
  }

  return <dialog ref={dialog} className="export" aria-label="Export preview" onClose={close}>
    <div className="media-preview" ref={image}>
      {!photo && <video controls ref={video} playsInline
        onError={() => setMessage('Playback unavailable. Download the file to view it locally.')} />}
    </div>
    <div className="export-actions">
      <div className="sheet-title"><h2><Kubi pose="success" />Export {photo ? 'image' : 'video'}</h2>
        <button aria-label="Close export" onClick={() => dialog.current?.close()}><X /></button>
      </div>
      {!photo && <p>{dimensions}</p>}
      {photo && <>
        <p>{result.width} × {result.height} px</p>
        <div className="filters">{['png', 'webp', 'jpeg'].map(value =>
          <button key={value} onClick={() => setFormat(value)} aria-pressed={value === format}>{value.toUpperCase()}</button>)}
        </div>
      </>}
      <button className="apply" onClick={download}><Download />Download {photo ? format.toUpperCase() : 'WebM'}</button>
      {photo && <button onClick={copy}><Copy />Copy image</button>}
      <p role="status">{message}</p>
    </div>
  </dialog>;
}

export function Capture({ mode, select, target, busy, lock }: {
  mode: Mode | null; select: (mode: Mode | null) => void; target: HTMLElement | null;
  busy: boolean; lock: (value: boolean) => void;
}) {
  const [photoArea, setPhotoArea] = useState<Area>('device');
  const [videoArea, setVideoArea] = useState<Area>('device');
  const [color, setColor] = useState('#e7f4e6');
  const [pointer, setPointer] = useState(false);
  const [microphone, setMicrophone] = useState(false);
  const [transparent, setTransparent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [progress, setProgress] = useState('');
  const photo = mode === 'photo';
  const canScroll = !!target?.querySelector('iframe')?.contentDocument;
  const area = photo ? (photoArea === 'page' && !canScroll ? 'website' : photoArea) : videoArea;
  const device = area === 'device' || area === 'backdrop';
  const canMask = area === 'device' && !!target?.querySelector('.hardware');
  const wide = target?.querySelector('.shell')?.getAttribute('data-wide') === 'true';
  const [quality, setQuality] = useState(5000000);
  const [seconds, setSeconds] = useState(0);
  const [recording, setRecording] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const opener = useRef<HTMLButtonElement | null>(null);
  const job = useRef<AbortController | null>(null);
  const finish = useRef<(() => void) | null>(null);
  const stopButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mode && !busy && !result) opener.current?.focus({ preventScroll: true });
  }, [mode, busy, result]);

  useEffect(() => () => {
    finish.current?.();
    job.current?.abort();
  }, []);

  useEffect(() => {
    if (!recording) return;
    const start = performance.now();
    stopButton.current?.focus();
    const timer = setInterval(() => {
      const value = Math.floor((performance.now() - start) / 1000);
      setSeconds(value);
    }, 250);
    return () => clearInterval(timer);
  }, [recording]);

  async function start() {
    const element = target?.querySelector<HTMLElement>(device ? '.device-bounds' : '.web-area');
    if (!target || !mode || !element || job.current) return;
    if (target.querySelector('.notice')) {
      setError('Wait for a supported website to load before capturing.');
      return;
    }
    const controller = new AbortController();
    job.current = controller;
    setError('');
    target.toggleAttribute('data-website', !device);
    lock(true);
    setProgress('…');
    select(null);
    try {
      let media: Result;
      if (photo) {
        media = area === 'page' ? await fullPage(element, controller.signal, setProgress)
          : await screenshot(element, controller.signal);
        if (area === 'backdrop') media = withBackdrop(media, element, color);
      } else {
        media = await record(element, quality, controller.signal,
          { countdown, microphone, transparent: canMask && transparent },
          left => setProgress(left ? left + 's' : 'Starting…'), stop => {
            target.toggleAttribute('data-pointer', pointer);
            finish.current = stop;
            setSeconds(0);
            setRecording(true);
          });
      }
      if (!controller.signal.aborted) setResult(media);
    } catch (reason) {
      if (controller.signal.aborted) return;
      select(mode);
      setError(reason instanceof DOMException ? 'Sharing was cancelled or blocked by Chrome.'
        : reason instanceof Error ? reason.message : 'Capture failed. Try again.');
    } finally {
      job.current = null;
      finish.current = null;
      target.removeAttribute('data-website');
      target.removeAttribute('data-pointer');
      lock(false);
      setRecording(false);
      setMicrophone(false);
      setProgress('');
    }
  }
  function toggle(next: Mode) {
    setError('');
    setMicrophone(false);
    select(mode === next ? null : next);
  }

  return <>
    <hr />
    <button disabled={busy} aria-expanded={mode === 'photo'} title="Screenshot" aria-label="Screenshot"
      onClick={event => { opener.current = event.currentTarget; toggle('photo'); }}><Camera /></button>
    {recording ? <>
      <button className="stop" ref={stopButton} aria-label="Stop recording" title="Stop recording"
        onClick={() => finish.current?.()}><Square fill="currentColor" /></button>
      {microphone && <Mic className="live-mic" role="img" aria-label="Microphone active" />}
      <output aria-label="Recording time">{elapsed(seconds)}</output>
    </> : <button disabled={busy} aria-expanded={mode === 'video'} title="Record video" aria-label="Record video"
      onClick={event => { opener.current = event.currentTarget; toggle('video'); }}><Video /></button>}
    {busy && !recording && <div className="capture-progress">
      <output aria-label="Capture progress">{progress}</output>
      <button aria-label="Cancel capture" title="Cancel capture" onClick={() => job.current?.abort()}><X /></button>
    </div>}
    {mode && <aside className="capture-panel" aria-label="Capture settings">
      <div className="sheet-title"><h2>{mode === 'photo' ? 'Screenshot' : 'Record video'}</h2>
        <button aria-label="Close capture settings" onClick={() => toggle(mode)}><X /></button>
      </div>
      <div className="capture-options">
        <div className="capture-grid" role="group" aria-label="Capture area" data-wide={wide}>
          {(Object.keys(areas) as Area[]).filter(key => photo ? key !== 'page' || canScroll :
            key === 'device' || key === 'website').map(key =>
            <button autoFocus={key === area} key={key} aria-pressed={key === area} onClick={() => {
              setError('');
              (photo ? setPhotoArea : setVideoArea)(key);
            }}>
              <span className={'sample sample-' + key} aria-hidden="true"
                style={key === 'backdrop' ? { backgroundColor: color } : undefined}>
                <i>{key === 'page' && <ArrowDown />}</i>
              </span>
              {areas[key]}{area === key && <Check className="check" />}
            </button>)}
        </div>
        {photo && area === 'backdrop' &&
          <label>Background color<input type="color" value={color} onChange={e => setColor(e.target.value)} /></label>}
        {photo && <p>{area === 'website' ? 'Capture the visible website without browser controls.'
          : area === 'page' ? 'Scroll through up to 30 screens. Fixed elements may repeat.'
          : area === 'backdrop' ? 'Add space and a background around the preview.'
          : 'Capture the preview with its current frame and browser settings.'}</p>}
        {!photo && <>
          <label><span><Video />Video quality</span><select value={quality} onChange={e => setQuality(Number(e.target.value))}>
            <option value={2500000}>Standard</option><option value={5000000}>High</option>
            <option value={8000000}>Maximum</option>
          </select></label>
          <label><span><Circle />Show touch pointer</span><input type="checkbox" role="switch" checked={pointer} onChange={e => setPointer(e.target.checked)} /></label>
          <label><span>{microphone ? <Mic /> : <MicOff />}Microphone</span><input type="checkbox" role="switch" checked={microphone}
            aria-describedby={microphone ? 'mic-notice' : undefined}
            onChange={e => setMicrophone(e.target.checked)} /></label>
          {microphone && <p role="status" id="mic-notice">Allow access only if you trust <strong>{location.host}</strong>. Chrome may also let this site use your microphone. Choose “Allow this time” if available.</p>}
          <details>
            <summary>More settings</summary>
            <label><span><Timer />Countdown</span><select value={countdown} onChange={e => setCountdown(Number(e.target.value))}>
              <option value={0}>Off</option>
              {[3, 5, 10].map(value => <option key={value} value={value}>{value} seconds</option>)}
            </select></label>
            {canMask && <label><span><Focus />Transparent background</span><input type="checkbox" role="switch" checked={transparent}
              onChange={e => setTransparent(e.target.checked)} /></label>}
          </details>
          <p>Share this tab for WebM{microphone ? ' with your microphone' : ' without audio'}. Stops at 5 minutes, 200 MB or on tab switch. Exiting discards the clip.</p>
        </>}
      </div>
      <button className="apply" onClick={e => { if (e.isTrusted) void start(); }}>
        {photo ? 'Take screenshot' : microphone ? 'Record with microphone' : 'Start recording'}
      </button>
      {error && <p role="alert">{error}</p>}
    </aside>}
    {result && <Export result={result} close={() => setResult(null)} />}
  </>;
}
