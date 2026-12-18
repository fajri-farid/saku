import { inputCommands, liveSize } from './liveInput';
import type { Size } from './viewport';

export function registerLivePreview() {
  browser.runtime.onConnect.addListener(port => {
    const sender = port.sender;
    const source = sender?.tab;
    const url = sender?.url;
    if (port.name !== 'saku:live' || sender?.id !== browser.runtime.id ||
        sender.frameId !== 0 || !source?.id || !url || !/^https?:\/\//i.test(url)) {
      port.disconnect();
      return;
    }
    const origin = new URL(url).origin;
    const sourceId = source.id;
    const windowId = source.windowId;
    let target: { tabId: number } | undefined;
    let size: Size | null = null;
    let attached = false;
    let closed = false;
    let adopted = false;
    let queue = Promise.resolve();
    let pending = 0;

    function activated(info: { tabId: number }) {
      if (info.tabId === target?.tabId) {
        adopted = true;
        stop();
      }
    }
    function detached(debuggee: { tabId?: number }) {
      if (target && debuggee.tabId === target.tabId) stop();
    }
    function changed(debuggee: { tabId?: number }, method: string, data?: object) {
      if (!target || debuggee.tabId !== target.tabId) return;
      if (method === 'Page.javascriptDialogOpening') stop();
      if (method === 'Page.frameNavigated') {
        const { frame } = data as { frame: { parentId?: string; url: string } };
        if (!frame.parentId && !allowed(frame.url)) stop();
      }
    }
    function allowed(address: string) {
      try {
        const page = new URL(address);
        return page.origin === origin && /^https?:$/.test(page.protocol);
      } catch {
        return false;
      }
    }
    function stop() {
      if (closed) return;
      closed = true;
      port.disconnect();
      // Detach even when a dialog or a stalled navigation blocks a command.
      async function cleanup() {
        try {
          if (!target) return;
          if (attached) await browser.debugger.detach(target).catch(() => {});
          const tab = await browser.tabs.get(target.tabId);
          if (!adopted && !tab.active && tab.windowId === windowId) {
            await browser.tabs.remove(target.tabId);
          }
        } catch {
          // The temporary tab may already have closed.
        } finally {
          browser.tabs.onActivated.removeListener(activated);
          browser.debugger.onDetach.removeListener(detached);
          browser.debugger.onEvent.removeListener(changed);
        }
      }
      if (attached) void cleanup();
      else void queue.finally(cleanup);
    }
    browser.tabs.onActivated.addListener(activated);
    browser.debugger.onDetach.addListener(detached);
    browser.debugger.onEvent.addListener(changed);
    port.onDisconnect.addListener(stop);

    async function send(method: string, params = {}) {
      if (closed || !attached || !target) throw Error();
      return browser.debugger.sendCommand(target, method, params);
    }

    async function checkPage() {
      const tree = await send('Page.getFrameTree') as { frameTree: { frame: { url: string } } };
      const current = tree.frameTree.frame.url;
      if (!allowed(current)) throw Error();
      return current;
    }

    async function handle(message: unknown) {
      if (closed || !message || typeof message !== 'object' || !('type' in message)) return;
      if (message.type === 'resize') {
        size = liveSize(message);
        if (!size) throw Error();
        const first = !target;
        if (first) {
          const [active] = await browser.tabs.query({ windowId, active: true });
          if (closed || active?.id !== sourceId || active.url !== url) throw Error();
          const tab = await browser.tabs.create({ windowId, active: false, url: 'about:blank' });
          if (!tab.id || tab.active) throw Error();
          target = { tabId: tab.id };
          if (closed || (await browser.tabs.get(tab.id)).active) throw Error();
          await browser.debugger.attach(target, '1.3');
          attached = true;
          await send('Page.enable');
        }
        await send('Emulation.setDeviceMetricsOverride', { ...size, mobile: false, deviceScaleFactor: 1 });
        await send('Emulation.setScrollbarsHidden', { hidden: true });
        if (first) {
          const result = await send('Page.navigate', { url }) as { errorText?: string };
          if (result.errorText) throw Error();
        }
        return;
      }
      if (!size || !target) throw Error();
      const before = await checkPage();
      if (message.type === 'frame' || message.type === 'back' || message.type === 'forward') {
        const history = await send('Page.getNavigationHistory') as {
          currentIndex: number; entries: { id: number; url: string }[];
        };
        const neighbor = (delta: number) => {
          const entry = history.entries[history.currentIndex + delta];
          return entry && allowed(entry.url) ? entry.id : undefined;
        };
        const back = neighbor(-1);
        const forward = neighbor(1);
        if (message.type !== 'frame') {
          const entryId = message.type === 'back' ? back : forward;
          if (entryId !== undefined) await send('Page.navigateToHistoryEntry', { entryId });
          return;
        }
        const result = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }) as { data: string };
        const after = await checkPage();
        if (!closed) port.postMessage({ image: before === after ? result.data : null, ...size,
          url: after, back: back !== undefined, forward: forward !== undefined });
      } else if (message.type === 'reload') {
        await send('Page.reload');
      } else {
        for (const { method, params } of inputCommands(message, size)) await send(method, params);
      }
    }

    port.onMessage.addListener((message: unknown) => {
      if (closed || ++pending > 48) return stop();
      queue = queue.then(() => handle(message)).catch(stop).finally(() => { pending--; });
    });
  });
}
