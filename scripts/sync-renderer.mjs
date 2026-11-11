import { cp, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const assets = [
  ['node_modules/marked/lib/marked.umd.js', 'js/vendor/marked.min.js'],
  ['node_modules/dompurify/dist/purify.min.js', 'js/vendor/purify.min.js'],
  ['node_modules/@highlightjs/cdn-assets/highlight.min.js', 'js/vendor/highlight.min.js'],
  ['node_modules/katex/dist/katex.min.js', 'js/vendor/katex.min.js'],
  ['node_modules/katex/dist/contrib/auto-render.min.js', 'js/vendor/katex-auto-render.min.js'],
  ['node_modules/katex/dist/katex.min.css', 'css/katex.min.css']
];

for (const [source, destination] of assets) {
  const target = resolve(root, destination);
  await mkdir(dirname(target), { recursive: true });
  await cp(resolve(root, source), target);
}
await cp(resolve(root, 'node_modules/katex/dist/fonts'), resolve(root, 'css/fonts'), { recursive: true });
console.log(`Synced ${assets.length} renderer assets and KaTeX fonts.`);
