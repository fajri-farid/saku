import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { defineUnlistedScript } from 'wxt/utils/define-unlisted-script';
import sans from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?inline';
import mono from '@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2?inline';
import styles from '../ui/workspace.css?inline';
import simulation from '../ui/simulation.css?inline';
import { Workspace } from '../ui/Workspace';
import { readLibrary } from '../lib/library';
import { restore } from '../lib/viewport';

declare global {
  interface Window {
    closeSaku?: () => void;
  }
}

// Chrome runs this bundle in the extension's isolated world, only on user action.
export default defineUnlistedScript(() => {
  if (window.closeSaku) {
    window.closeSaku();
    return;
  }

  const host = document.createElement('div');
  host.style.setProperty('all', 'initial', 'important');
  const shadow = host.attachShadow({ mode: 'closed' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(styles + '\n' + simulation);
  shadow.adoptedStyleSheets = [sheet];
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Saku simulator');
  dialog.lang = 'en';
  dialog.dir = 'ltr';
  shadow.append(dialog);
  document.documentElement.append(host);

  const fonts = [new FontFace('Saku Sans', 'url(' + sans + ')', { weight: '100 900' }),
    new FontFace('Saku Mono', 'url(' + mono + ')', { weight: '100 900' })];
  fonts.forEach(font => document.fonts.add(font));

  // Keep the original page and scroll position intact behind the modal.
  const lock = new CSSStyleSheet();
  lock.replaceSync(':root { overflow: hidden !important; scrollbar-width: none !important; scrollbar-gutter: auto !important; }');
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, lock];
  const root = createRoot(dialog);
  const observer = new MutationObserver(() => {
    if (!host.isConnected) exit();
  });
  observer.observe(document.documentElement, { childList: true });
  function exit() {
    if (window.closeSaku !== exit) return;
    delete window.closeSaku;
    observer.disconnect();
    window.removeEventListener('pagehide', exit);
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(item => item !== lock);
    dialog.close();
    root.unmount();
    host.remove();
    fonts.forEach(font => document.fonts.delete(font));
  }

  window.closeSaku = exit;
  window.addEventListener('pagehide', exit);
  dialog.addEventListener('close', () => { if (!dialog.open) exit(); });
  dialog.showModal();
  void browser.storage.local.get(null).then(data => {
    if (window.closeSaku === exit) {
      const library = readLibrary(data);
      root.render(createElement(Workspace, { initial: restore(data.display), library, exit }));
    }
  }, () => {
    if (window.closeSaku === exit) {
      root.render(createElement(Workspace, { initial: restore(null), library: readLibrary({}), exit, storageFailed: true }));
    }
  });
});
