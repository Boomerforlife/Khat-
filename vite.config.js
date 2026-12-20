import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Relative base so the build works on GitHub Pages or any static host.
export default defineConfig({
  base: './',
  server: { port: 5173, host: '127.0.0.1' },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        plans: resolve(__dirname, 'plans.html'),
      },
    },
  },
});
