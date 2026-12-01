// Enlaza todos los CTA de cita con el formulario de contacto.
// Uso: node tools/link-ctas.mjs
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const TARGET = 'contact.html#contact-form';
const dir = 'src/modules';
let total = 0;

for (const m of await readdir(dir)) {
  const path = join(dir, m, 'template.html');
  let html;
  try { html = await readFile(path, 'utf8'); } catch { continue; }
  const next = html.replace(/<a\b([^>]*?\bhref=")[^"]*("[^>]*>)([\s\S]*?<\/a>)/gi, (full, before, after, inner) => {
    if (!/(make an appointment|book appointment|make an apoointment)/i.test(inner)) return full;
    return `<a${before}${TARGET}${after}${inner}`;
  });
  if (next !== html) {
    await writeFile(path, next, 'utf8');
    const n = (html.match(/<a\b[^>]*href="[^"]*"[^>]*>[\s\S]*?(?:make an appointment|book appointment|make an apoointment)/gi) || []).length;
    total += n;
    console.log(`${m}: ${n} CTA`);
  }
}
console.log(`Total CTA enlazados: ${total}`);
