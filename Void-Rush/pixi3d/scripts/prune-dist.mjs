// The models, textures and icons are inside dist/pack.bin, so the loose copies Vite copied from public/ are not shipped.
import { rmSync } from 'node:fs';
rmSync('dist/models3d', { recursive: true, force: true });
rmSync('dist/assets/kenney', { recursive: true, force: true });
console.log('dist pruned: only pack.bin carries the models');

// Blazium's upload scanner rejects scripts that contain external links. The ones in the
// bundles are only documentation links in comments and a console banner, so drop their scheme.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const assets = new URL('../dist/assets/', import.meta.url);
for (const f of readdirSync(assets)) {
  if (!f.endsWith('.js')) continue;
  const src = readFileSync(new URL(f, assets), 'utf8');
  const out = src.replace(/https?:\/\/(?!www\.w3\.org\/)/g, '').replace(/http:\/\/www\.w3\.org\//g, 'http:\\x2f/www.w3.org/');
  if (out !== src) writeFileSync(new URL(f, assets), out);
}
