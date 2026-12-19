// The device can be rotated independently of the capture region.
export function deviceMask(target: HTMLElement, width: number, height: number) {
  const body = target.parentElement?.querySelector<HTMLElement>('.hardware');
  if (!body) throw new Error('Show the device frame to remove the background.');
  const bounds = target.getBoundingClientRect();
  const sx = width / bounds.width;
  const sy = height / bounds.height;
  const shape = new Path2D();
  const rect = body.getBoundingClientRect();
  const radius = parseFloat(body.style.borderRadius) * width / target.offsetWidth;
  shape.roundRect((rect.x - bounds.x) * sx, (rect.y - bounds.y) * sy,
    rect.width * sx, rect.height * sy, radius);
  for (const button of body.querySelectorAll<HTMLElement>('.volume, .power, .volume-up, .switch, .camera-key')) {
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
