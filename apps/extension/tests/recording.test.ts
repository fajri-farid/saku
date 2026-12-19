import { afterEach, expect, it, vi } from 'vitest';
import { record } from '../ui/media';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function prepare() {
  vi.useFakeTimers();
  const controller = new AbortController();
  const started = vi.fn();
  const track = {
    readyState: 'live', stop: vi.fn(), getSettings: () => ({ displaySurface: 'browser' }),
    cropTo: async () => {}, applyConstraints: async () => {},
  };
  const stream = { getTracks: () => [track], getVideoTracks: () => [track] };
  const page = new EventTarget();
  class Recorder {
    static instance: Recorder;
    static isTypeSupported() { return true; }
    state = 'inactive';
    onstart!: () => void;
    onstop!: () => void;
    ondataavailable!: (event: { data: Blob }) => void;
    start() {
      Recorder.instance = this;
      this.state = 'recording';
    }
    stop() {
      this.state = 'inactive';
      this.ondataavailable({ data: new Blob(['clip']) });
      this.onstop();
    }
  }
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('document', page);
  vi.stubGlobal('navigator', { mediaDevices: { getDisplayMedia: async () => stream } });
  vi.stubGlobal('MediaRecorder', Recorder);
  vi.stubGlobal('CropTarget', { fromElement: async () => ({}) });
  const bounds = { getBoundingClientRect: () => ({ width: 400, height: 800 }) };
  const target = { ...bounds, isConnected: true, closest: () => bounds } as unknown as HTMLElement;
  const result = record(target, 1_000_000, controller.signal,
    { countdown: 0, transparent: false, microphone: false }, vi.fn(), started);
  await vi.advanceTimersByTimeAsync(0);
  return { recorder: Recorder.instance, started, result, controller, page, track };
}

it('waits for the encoder before exposing Stop and keeps the original time limit', async () => {
  const { recorder, started, result, track } = await prepare();
  await vi.advanceTimersByTimeAsync(4000);
  expect(started).not.toHaveBeenCalled();
  recorder.onstart();
  expect(started).toHaveBeenCalledOnce();
  await vi.advanceTimersByTimeAsync(296000);
  expect((await result).size).toBe(4);
  expect(track.stop).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
});

it.each(['cancel', 'switch tabs'])('ignores a late start after %s', async action => {
  const { recorder, controller, page, started, result, track } = await prepare();
  if (action === 'cancel') controller.abort();
  else page.dispatchEvent(new Event('visibilitychange'));
  recorder.onstart();
  if (action === 'cancel') await expect(result).rejects.toBe(controller.signal.reason);
  else await result;
  expect(started).not.toHaveBeenCalled();
  expect(track.stop).toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('releases the stream when the encoder never starts', async () => {
  const { result, track } = await prepare();
  const failure = expect(result).rejects.toThrow('too long to start');
  await vi.advanceTimersByTimeAsync(15000);
  await failure;
  expect(track.stop).toHaveBeenCalledOnce();
});
