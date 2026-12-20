function parseCorners(value: string, scale: number, rotated: boolean): number | [number, number, number, number] {
  const parts = value.trim().split(/\s+/).map(part => (parseFloat(part) || 0) * scale);
  if (parts.length <= 1) return parts[0] ?? 0;
  const tl = parts[0] ?? 0;
  const tr = parts[1] ?? tl;
  const br = parts[2] ?? tl;
  const bl = parts[3] ?? tr;
  return rotated ? [tr, br, bl, tl] : [tl, tr, br, bl];
}

// The device can be rotated independently of the capture region.
export function deviceMask(target: HTMLElement, width: number, height: number) {
  const body = target.parentElement?.querySelector<HTMLElement>('.hardware');
  if (!body) throw new Error('Show the device frame to remove the background.');
  const bounds = target.getBoundingClientRect();
  const sx = width / bounds.width;
  const sy = height / bounds.height;
  const shape = new Path2D();
  const rect = body.getBoundingClientRect();
  const customPath = body.dataset.maskPath;
  if (customPath) {
    const mw = Number(body.dataset.maskWidth) || body.offsetWidth;
    const mh = Number(body.dataset.maskHeight) || body.offsetHeight;
    shape.addPath(
      new Path2D(customPath),
      new DOMMatrix([
        (rect.width * sx) / mw, 0,
        0, (rect.height * sy) / mh,
        (rect.x - bounds.x) * sx,
        (rect.y - bounds.y) * sy,
      ]),
    );
    return shape;
  }
  const rotated = target.parentElement?.getAttribute('data-wide') === 'true';
  const radius = parseCorners(body.style.borderRadius, width / target.offsetWidth, rotated);
  shape.roundRect((rect.x - bounds.x) * sx, (rect.y - bounds.y) * sy,
    rect.width * sx, rect.height * sy, radius);
  for (const button of body.querySelectorAll<HTMLElement>('.volume, .power, .volume-up, .switch, .camera-key, .detail, .hinge-cap, .fold-spine')) {
    const edge = button.getBoundingClientRect();
    shape.rect((edge.x - bounds.x) * sx, (edge.y - bounds.y) * sy, edge.width * sx, edge.height * sy);
  }
  return shape;
}

type Processor = new (options: { track: MediaStreamTrack }) => { readable: ReadableStream<VideoFrame> };

export function maskedVideo(target: HTMLElement, track: MediaStreamTrack) {
  const Processor = (window as Window & { MediaStreamTrackProcessor?: Processor }).MediaStreamTrackProcessor;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !Processor || !canvas.captureStream || !MediaRecorder.isTypeSupported('video/webm;codecs=vp8')) {
    throw new Error('Transparent recording is unavailable. Turn off transparency and try again.');
  }
  const bounds = target.getBoundingClientRect();
  canvas.width = 2 * Math.round(bounds.width * devicePixelRatio / 2);
  canvas.height = 2 * Math.round(bounds.height * devicePixelRatio / 2);
  const mask = deviceMask(target, canvas.width, canvas.height);
  const output = canvas.captureStream(30);
  const reader = new Processor({ track }).readable.getReader();
  const frames = async () => {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      try {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.clip(mask);
        ctx.drawImage(value, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      } finally {
        value.close();
      }
    }
  };
  return {
    output, frames,
    close() {
      void reader.cancel().catch(() => undefined);
      output.getTracks().forEach(item => item.stop());
    },
  };
}
