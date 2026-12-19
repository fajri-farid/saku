import { useEffect, useState } from 'react';

export function usePreviewAddress(frame: HTMLIFrameElement | null) {
  const [address, setAddress] = useState<{ frame: HTMLIFrameElement; url: string | undefined }>();
  useEffect(() => {
    if (!frame) return;
    let navigation: EventTarget | undefined;
    function sync() {
      if (!frame) return;
      const page = frame.contentDocument;
      const next = (page?.defaultView as (Window & { navigation?: EventTarget }) | null)?.navigation;
      if (navigation !== next) {
        navigation?.removeEventListener('currententrychange', sync);
        navigation = next;
        navigation?.addEventListener('currententrychange', sync);
      }
      setAddress({ frame, url: page?.URL });
    }
    frame.addEventListener('load', sync);
    sync();
    return () => {
      frame.removeEventListener('load', sync);
      navigation?.removeEventListener('currententrychange', sync);
    };
  }, [frame]);

  return address?.frame === frame ? address?.url : undefined;
}
