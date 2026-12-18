import { defineConfig } from 'vite';

// Relative base so the build works on GitHub Pages or any static host.
export default defineConfig({
  base: './',
  server: { port: 5173, host: '127.0.0.1' },
});
