// Adds a version stamp (?v=…) to every local CSS and JS link on every page, so
// browsers fetch the new files after each update instead of using a cached copy.
// Run from the site folder before committing:   node tools/stamp-assets.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hash = (p) => createHash('sha1').update(readFileSync(join(root, p))).digest('hex').slice(0, 8);
for (const file of readdirSync(root).filter((f) => f.endsWith('.html'))) {
  const path = join(root, file);
  const html = readFileSync(path, 'utf8').replace(/(href|src)="((?:css|js)\/[^"?]+\.(?:css|js))(?:\?v=[^"]*)?"/g,
    (_, attr, p) => `${attr}="${p}?v=${hash(p)}"`);
  writeFileSync(path, html);
}
console.log('stamped');
