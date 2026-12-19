import { maskedVideo } from './mask';
import { cropBounds, visibleBounds } from '../lib/capture';

let lastShot = 0;

export async function screenshot(target: HTMLElement, signal: AbortSignal) {
  // Chrome allows two visible tab snapshots per second.
  const wait = lastShot + 550 - Date.now();
  if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  signal.throwIfAborted();
  if (document.hidden) throw new Error('Keep this tab active and try again.');
  const rect = visibleBounds(target);
  lastShot = Date.now();
  const viewport = { width: innerWidth, height: innerHeight };
  const data: unknown = await browser.runtime.sendMessage('saku:visible-preview');
  signal.throwIfAborted();
  if (typeof data !== 'string' || !data.startsWith('data:image/png;base64,')) {
    throw new Error('Keep this tab active and try again.');
  }
  const bytes = Uint8Array.from(atob(data.slice(data.indexOf(',') + 1)), c => c.charCodeAt(0));
  const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
  try {
    const current = visibleBounds(target);
    if (document.hidden || innerWidth !== viewport.width || innerHeight !== viewport.height ||
        current.x !== rect.x || current.y !== rect.y || current.width !== rect.width || current.height !== rect.height) {
      throw new Error('The preview moved. Try again.');
    }
    const { x, y, width, height } = cropBounds(rect, viewport, bitmap);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image export is unavailable.');
    ctx.drawImage(bitmap, x, y, width, height, 0, 0, width, height);
    return canvas;
  } finally {
    bitmap.close();
  }
}

export function encode(canvas: HTMLCanvasElement, format: string) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob && blob.type === format ? resolve(blob) :
      reject(new Error('Choose another image format.')), format, 0.94);
  });
}

type RegionTrack = MediaStreamTrack & { cropTo?: (target: unknown) => Promise<void> };
type RegionWindow = Window & { CropTarget?: { fromElement(element: Element): Promise<unknown> } };

export async function record(target: HTMLElement, quality: number, signal: AbortSignal,
  settings: { countdown: number; transparent: boolean; microphone: boolean }, tick: (seconds: number) => void,
  started: (stop: () => void) => void) {
  const crop = (window as RegionWindow).CropTarget;
  if (!crop || !navigator.mediaDevices?.getDisplayMedia || !window.MediaRecorder ||
      !MediaRecorder.isTypeSupported('video/webm')) {
    throw new Error('Recording needs desktop Chrome on HTTPS or localhost.');
  }
  visibleBounds(target);
  const options = {
    audio: false, video: { cursor: 'never', frameRate: { ideal: 30, max: 30 } },
    preferCurrentTab: true, selfBrowserSurface: 'include', surfaceSwitching: 'exclude',
    monitorTypeSurfaces: 'exclude',
  };
  const stream = await navigator.mediaDevices.getDisplayMedia(options);
  let mic: MediaStream | undefined;
  let masked: ReturnType<typeof maskedVideo> | undefined;
  const session = new AbortController();
  let deadline: number | undefined;
  let startup: number | undefined;
  const release = () => {
    mic?.getTracks().forEach(item => item.stop());
    masked?.close();
    masked = undefined;
    stream.getTracks().forEach(track => track.stop());
  };
  signal.addEventListener('abort', release, { once: true });
  try {
    signal.throwIfAborted();
    const track = stream.getVideoTracks()[0] as RegionTrack | undefined;
    if (!track?.cropTo || track.getSettings().displaySurface !== 'browser') {
      throw new Error('Select this simulator tab in the Chrome sharing window.');
    }
    // Start encoding only after Chrome has restricted the stream to this region.
    await track.cropTo(await crop.fromElement(target)).catch(() => {
      throw new Error('Share the current simulator tab to record the preview.');
    });
    // Encourage frames even when the user is recording a static page.
    await track.applyConstraints({ frameRate: { min: 5, ideal: 30, max: 30 } }).catch(() => undefined);
    signal.throwIfAborted();
    if (settings.microphone) {
      track.addEventListener('ended', () => mic?.getTracks().forEach(item => item.stop()), { once: true });
      if (document.hidden || track.readyState !== 'live') throw new Error('Return to the simulator and try again.');
      try {
        mic = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      } catch {
        throw new Error('Microphone unavailable. Check site permissions or turn off the microphone.');
      }
      signal.throwIfAborted();
      if (document.hidden || stream.active === false) throw new Error('Sharing stopped before recording started.');
      if (!mic.getAudioTracks().length) throw new Error('No microphone was found.');
    }
    for (let left = settings.countdown; left > 0; left--) {
      tick(left);
      await new Promise(resolve => setTimeout(resolve, 1000));
      signal.throwIfAborted();
      if (document.hidden || track.readyState !== 'live') throw new Error('Sharing stopped during countdown.');
    }
    visibleBounds(target);
    if (document.hidden || track.readyState !== 'live') throw new Error('Sharing stopped before recording started.');
    if (settings.transparent) masked = maskedVideo(target, track);
    const mimeType = masked ? 'video/webm;codecs=vp8' : 'video/webm';
    const output = masked?.output ?? stream;
    const audio = mic?.getAudioTracks()[0];
    if (audio) {
      if (audio.readyState !== 'live') throw new Error('Microphone disconnected. Try again.');
      output.addTrack(audio);
    }
    const recorder = new MediaRecorder(output, { mimeType, videoBitsPerSecond: quality });
    tick(0);
    return await new Promise<Blob>((resolve, reject) => {
      const chunks: Blob[] = [];
      let total = 0;
      const stop = () => {
        if (recorder.state === 'recording') recorder.stop();
      };
      track.onended = stop;
      if (audio) audio.onended = stop;
      document.addEventListener('visibilitychange', stop, { signal: session.signal });
      signal.addEventListener('abort', () => {
        reject(signal.reason);
        stop();
      }, { once: true, signal: session.signal });
      // Chrome may still be initializing the encoder when start() returns.
      // A queued start event can also arrive after sharing has stopped.
      recorder.onstart = () => {
        clearTimeout(startup);
        if (recorder.state === 'recording' && !signal.aborted && !document.hidden) started(stop);
      };
      recorder.ondataavailable = event => {
        chunks.push(event.data);
        total += event.data.size;
        if (total >= 200 * 1024 * 1024) stop();
      };
      recorder.onerror = () => reject(new Error('Chrome could not record this preview.'));
      recorder.onstop = () => total > 1 ? resolve(new Blob(chunks, { type: 'video/webm' }))
        : reject(new Error('No video was captured. Try recording for longer.'));
      recorder.start(1000);
      startup = window.setTimeout(() => {
        if (recorder.state !== 'recording') return;
        reject(new Error('Recording took too long to start. Try again.'));
        stop();
      }, 15_000);
      deadline = window.setTimeout(stop, 300_000);
      void masked?.frames().then(stop, () => {
        stop();
        reject(new Error('Cannot render this clip. Try without transparency.'));
      });
    });
  } finally {
    clearTimeout(startup);
    clearTimeout(deadline);
    session.abort();
    signal.removeEventListener('abort', release);
    release();
  }
}
