import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 5360 },
  preview: { port: 5361 },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    cssCodeSplit: false,
  },
});
