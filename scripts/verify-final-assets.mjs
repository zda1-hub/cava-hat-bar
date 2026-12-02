import {readFile, stat} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
const root = resolve(import.meta.dirname, '..');
const publicRoot = resolve(root, 'public');
const manifest = JSON.parse(await readFile(resolve(root, 'app/cava-assets.json'), 'utf8'));
let checked = 0;
for (const [source, replacement] of Object.entries(manifest.replacements)) {
  if (!source || typeof replacement !== 'string' || !replacement.startsWith('/cava-final/')) throw new Error(`Use /cava-final/ paths for replacement: ${source}`);
  const path = resolve(publicRoot, '.' + replacement);
  if (!path.startsWith(publicRoot + sep)) throw new Error('Asset must remain inside public/');
  if (!(await stat(path)).isFile() || !(await stat(path)).size) throw new Error(`Missing/empty asset: ${replacement}`);
  if (manifest.alignedArtwork.includes(source)) {
    const data = await readFile(path);
    if (data.subarray(1,4).toString() !== 'PNG' || data.readUInt32BE(16) !== 1000 || data.readUInt32BE(20) !== 1000 || ![4,6].includes(data[25])) throw new Error(`Aligned artwork must be a 1000×1000 PNG with alpha: ${replacement}`);
  }
  checked++;
}
for (const source of manifest.alignedArtwork) if (!manifest.replacements[source]) throw new Error(`Aligned artwork has no replacement: ${source}`);
console.log(`Verified ${checked} final asset replacements${checked ? '' : '; final Cava assets are still pending'}.`);
