import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Two pages: index.html (the hero headline prototypes) and home.html (the full homepage prototype).
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        home: resolve(import.meta.dirname, 'home.html'),
      },
    },
  },
});
