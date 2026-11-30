// Copies the shared header, mobile menu, contact form and footer from _partials/ into every page.
// Run from the site folder after editing a partial:   node tools/sync-partials.mjs
//
// Each page marks where a partial goes with a pair of comments, e.g.
//   <!-- partial:header --> … <!-- /partial:header -->
// Options can be written in the opening comment:
//   <!-- partial:contact-form property="Duna" button="btn btn-t" -->
//     property: the Property option preselected in the contact form (default: Any property)
//     button:   the submit button's classes (default: btn)
// The Inquire link target comes from the page's <body data-inquire="…"> (default: contact.html).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const parts = ['header', 'mobile-menu', 'contact-form', 'footer'];
const src = Object.fromEntries(parts.map((p) => [p, readFileSync(join(root, '_partials', p + '.html'), 'utf8').trim()]));
const opts = (s) => Object.fromEntries([...s.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));

for (const file of readdirSync(root).filter((f) => f.endsWith('.html'))) {
  const path = join(root, file);
  let html = readFileSync(path, 'utf8');
  const inquire = (html.match(/<body[^>]*\sdata-inquire="([^"]+)"/) || [])[1] || 'contact.html';
  const done = [];
  for (const p of parts) {
    const re = new RegExp(`(<!-- partial:${p}((?:\\s+\\w+="[^"]*")*)\\s*-->)[\\s\\S]*?(<!-- /partial:${p} -->)`);
    const m = html.match(re);
    if (!m) continue;
    const o = opts(m[2] || '');
    let block = src[p].replaceAll('{{INQUIRE}}', inquire).replaceAll('{{BUTTON}}', o.button || 'btn');
    if (p === 'header') block = block.replace(`<a class="navlink" href="${file}">`, `<a class="navlink" href="${file}" aria-current="page">`);
    if (p === 'contact-form' && o.property) {
      const opt = `<option>${o.property.replace(/&/g, '&amp;')}</option>`;
      if (!block.includes(opt)) throw new Error(`${file}: unknown contact-form property "${o.property}"`);
      block = block.replace(opt, `<option selected>${o.property.replace(/&/g, '&amp;')}</option>`);
    }
    html = html.replace(re, (_, open, _o, close) => `${open}\n${block}\n${close}`);
    done.push(p + (o.property ? `(${o.property})` : ''));
  }
  writeFileSync(path, html);
  console.log(`${file}: ${done.join(', ')} · inquire → ${inquire}`);
}
