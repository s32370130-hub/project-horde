import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths, so the game also works from a GitHub Pages subfolder.
  base: './',
  build: { chunkSizeWarningLimit: 2000 },
});
