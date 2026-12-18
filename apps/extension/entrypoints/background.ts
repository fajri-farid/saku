import { registerLivePreview } from '../lib/liveSession';

export default defineBackground(() => {
  if (import.meta.env.MODE === 'lab') registerLivePreview();
  browser.runtime.onMessage.addListener((message, sender, respond) => {
    const tab = sender.tab;
    const url = sender.url;
    if (message !== 'saku:visible-preview' || sender.id !== browser.runtime.id ||
        sender.frameId !== 0 || !tab?.id || !url?.match(/^https?:\/\//)) return;

    const visible = async () => {
      const [active] = await browser.tabs.query({ windowId: tab.windowId, active: true });
      return !!active && active.id === tab.id && active.url === url;
    };
    void (async () => {
      if (!await visible()) return null;
      const image = await browser.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
      return await visible() ? image : null;
    })().then(respond, () => respond(null));
    return true;
  });

  browser.action.onClicked.addListener(async (tab) => {
    const tabId = tab.id;
    if (tabId === undefined) return;
    try {
      if (!tab.url || !/^https?:\/\//i.test(tab.url)) throw new Error('Unsupported page');
      await browser.scripting.executeScript({
        target: { tabId },
        files: ['/simulator.js'],
      });
      await browser.action.setBadgeText({ tabId, text: '' });
      await browser.action.setTitle({ tabId, title: browser.runtime.getManifest().name });
    } catch {
      // Chrome may have closed the tab or restricted access to this page.
      await Promise.allSettled([
        browser.action.setBadgeText({ tabId, text: '!' }),
        browser.action.setTitle({ tabId, title: 'Open a regular website or localhost to use Saku.' }),
      ]);
    }
  });
});
