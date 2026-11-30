// Copies the shared header, mobile menu and footer from _partials/ into every page.
// Run from the site folder after editing a partial:   node tools/sync-partials.mjs
//
// Each page marks where a partial goes with a pair of comments, e.g.
//   <!-- partial:header --> … <!-- /partial:header -->
// The Inquire link target comes from the page's <body data-inquire="…"> (default: contact.html).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const parts = ['header', 'mobile-menu', 'footer'];
const src = Object.fromEntries(parts.map((p) => [p, readFileSync(join(root, '_partials', p + '.html'), 'utf8').trim()]));

for (const file of readdirSync(root).filter((f) => f.endsWith('.html'))) {
  const path = join(root, file);
  let html = readFileSync(path, 'utf8');
  const inquire = (html.match(/<body[^>]*\sdata-inquire="([^"]+)"/) || [])[1] || 'contact.html';
  let changed = 0;
  for (const p of parts) {
    const re = new RegExp(`(<!-- partial:${p} -->)[\\s\\S]*?(<!-- /partial:${p} -->)`);
    if (!re.test(html)) continue;
    let block = src[p].replaceAll('{{INQUIRE}}', inquire);
    // mark the current page in the main menu
    block = block.replace(`<a class="navlink" href="${file}">`, `<a class="navlink" href="${file}" aria-current="page">`);
    html = html.replace(re, `$1\n${block}\n$2`);
    changed++;
  }
  writeFileSync(path, html);
  console.log(`${file}: ${changed} partial(s), inquire → ${inquire}`);
}
