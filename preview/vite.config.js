import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';
const m = (p) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig({
  root: m('./'),
  plugins: [
    {
      name: 'demo-mocks',
      enforce: 'pre',
      resolveId(src) {
        if (/lib\/data\.js$/.test(src)) return m('./mock/data.js');
        if (/lib\/firebase\.js$/.test(src)) return m('./mock/firebase.js');
        if (/lib\/ocr\.js$/.test(src)) return m('./mock/ocr.js');
        if (src === 'firebase/auth') return m('./mock/auth.js');
        return null;
      },
    },
    react(),
    viteSingleFile(),
  ],
  build: { outDir: m('./dist'), assetsInlineLimit: 100000000, emptyOutDir: true },
});
