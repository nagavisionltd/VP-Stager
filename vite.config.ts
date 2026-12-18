import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [
    react(),
    {
      name: 'remove-crossorigin',
      transformIndexHtml(html) {
        return html.replace(/<script type="module" crossorigin src="/g, '<script type="module" src="');
      },
    },
  ],
  resolve: {
    alias: {
      '@': root,
    }
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(root, 'index.html'),
      },
    },
  },
});
