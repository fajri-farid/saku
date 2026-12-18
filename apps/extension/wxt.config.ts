import { defineConfig } from 'wxt';

import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({ plugins: [tailwindcss()] }),
  manifest: ({ mode }) => ({
    name: mode === 'lab' ? 'Saku - Debugger Lab' : 'Saku - Mobile Website Simulator',
    permissions: ['activeTab', 'scripting', 'storage', ...(mode === 'lab' ? ['debugger'] : [])],
    action: { default_title: 'Toggle Saku' },
  }),
});
