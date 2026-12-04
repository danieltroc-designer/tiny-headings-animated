import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Three pages: index.html (the hero headline prototypes), home.html (the full homepage prototype)
// and contact-sales.html (the Contact Sales prototype).
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        home: resolve(import.meta.dirname, 'home.html'),
        contact: resolve(import.meta.dirname, 'contact-sales.html'),
      },
    },
  },
});
