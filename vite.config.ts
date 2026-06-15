import { defineConfig } from 'vite';

// base: './' → relative asset paths (required for itch.io iframe, harmless on Cloudflare).
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    sourcemap: false,
    assetsInlineLimit: 0,
  },
  server: {
    host: true,
    port: 5173,
  },
});
