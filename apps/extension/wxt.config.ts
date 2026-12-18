import { defineConfig } from 'wxt';

import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({ plugins: [tailwindcss()] }),
  manifest: {
    name: 'Saku - Mobile Website Simulator',
    permissions: ['activeTab', 'scripting', 'storage'],
    action: { default_title: 'Toggle Saku' },
  },
});
