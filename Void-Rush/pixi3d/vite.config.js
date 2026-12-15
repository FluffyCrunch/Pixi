import { readFileSync } from 'node:fs';

// Adds a tiny script that starts the one-file download (pack.bin) as soon as the page's HTML arrives, in parallel with the game's
// scripts, and skips the network entirely when the browser already holds that exact file.
const packPreload = () => ({
  name: 'pack-preload',
  transformIndexHtml(html) {
    const meta = readFileSync('src/game/pack-meta.js', 'utf8');
    const hash = /"hash":"([0-9a-f]+)"/.exec(meta)[1];
    return {
      html,
      tags: [{ tag: 'script', attrs: { src: './early.js', 'data-pack': `./pack.bin?v=${hash}`, 'data-name': `void-rush-${hash}` }, injectTo: 'head-prepend' }],
    };
  },
});

export default {
  plugins: [packPreload()],
  server: {
    host: 'localhost',
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/pixi3d')) return 'pixi3d';
          if (id.includes('node_modules/@pixi/core') || id.includes('node_modules/@pixi/constants') || id.includes('node_modules/@pixi/math') || id.includes('node_modules/@pixi/utils') || id.includes('node_modules/@pixi/settings') || id.includes('node_modules/@pixi/runner') || id.includes('node_modules/@pixi/ticker')) return 'pixi-core';
          if (id.includes('node_modules/pixi.js') || id.includes('node_modules/@pixi')) return 'pixi-extras';
        },
      },
    },
  },
};
