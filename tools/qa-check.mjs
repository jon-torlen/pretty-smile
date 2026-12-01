// QA de la Parte 2: compara dist/ con la base aceptada reference/part2/ byte a byte,
// verifica que los assets originales siguen intactos y comprueba los cambios pedidos.
// Uso: node tools/qa-check.mjs
import { readFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';

const BASE = 'reference/part2';
const ORIGINAL = 'reference/original';
const DIST = 'dist';

let errors = 0;
let checks = 0;
function check(ok, message) {
  checks++;
  if (!ok) { errors++; console.error(`FAIL ${message}`); }
}
const hash = (buffer) => createHash('sha256').update(buffer).digest('hex');

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(path));
    else out.push(path);
  }
  return out;
}

async function main() {
  // 1. dist idéntico a la base aceptada de la Parte 2
  for (const file of await walk(DIST)) {
    const rel = relative(DIST, file).replace(/\\/g, '/');
    const base = await readFile(join(BASE, rel)).catch(() => null);
    check(base && hash(await readFile(file)) === hash(base), `base Parte 2: ${rel}`);
  }
  for (const file of await walk(BASE)) {
    const rel = relative(BASE, file).replace(/\\/g, '/');
    check(await stat(join(DIST, rel)).then((s) => s.isFile()).catch(() => false), `sin archivos sobrantes: ${rel}`);
  }

  // 2. Assets originales intactos (los nuevos no existían en el original)
  for (const file of await walk(join(ORIGINAL))) {
    const rel = relative(ORIGINAL, file).replace(/\\/g, '/');
    if (rel.startsWith('documentation/') || rel.endsWith('.html') || rel.endsWith('.php')) continue;
    const built = await readFile(join(DIST, rel)).catch(() => null);
    const allowedRebuilt = rel === 'images/logo.svg' || rel === 'images/footer-logo.svg';
    if (built) check(hash(built) === hash(await readFile(file)) || allowedRebuilt, `asset original intacto: ${rel}`);
  }

  const pages = (await readdir(DIST)).filter((f) => f.endsWith('.html')).sort();
  for (const page of pages) {
    const html = await readFile(join(DIST, page), 'utf8');

    // 3. Sin toggle de tema; con volver arriba
    check(!html.includes('theme-toggle') && !html.includes('part2.css') && !html.includes('part2.js'), `sin botón claro/oscuro en ${page}`);
    check(html.includes('class="back-to-top"') && html.includes('back-to-top.js'), `volver arriba en ${page}`);
    check(html.includes('href="index-5.html">Home</a>') && !/>Pages</.test(html), `Home al inicio y sin Pages en ${page}`);
    if (html.includes('visit-clinic parallaxie')) check(html.includes('visit-clinic-fix.css') && html.includes('visit-clinic-parallax.js'), `fondo y parallax visit-clinic en ${page}`);
    check(html.includes('whatsapp-float') && html.includes('whatsapp-float.css'), `boton flotante WhatsApp en ${page}`);

    // 4. Todos los CTA de cita -> formulario de contacto
    const ctas = [...html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>\s*(?:schedule a visit|reserve a slot|book appointment|make an appointment)[^<]*<\/a>/gi)].map((m) => m[1]);
    check(ctas.length === 0 || ctas.every((href) => href === 'contact.html#contact-form'), `CTA -> contacto en ${page} (${ctas.length})`);
    check(!/href="appointment\.html"/.test(html), `sin enlace a appointment.html en ${page}`);

    // 5. Mapa en San Francisco
    check(!html.includes('New%20York') && !html.includes('Robert Road'), `sin Nueva York en ${page}`);
    if (html.includes('google.com/maps')) check(html.includes('San%20Francisco%2C%20CA'), `mapa SF en ${page}`);
    if (html.includes('King Street') || html.includes('San Francisco')) check(html.includes('248 King Street, San Francisco, CA 94107, USA'), `dirección SF en ${page}`);

    // 6. Referencias locales resueltas
    const refs = [...html.matchAll(/(?:src|href)\s*=\s*["']([^"'#]+)["']/gi)].map((m) => m[1]);
    for (const ref of refs) {
      if (/^(https?:)?\/\//i.test(ref) || /^(mailto:|tel:|data:|javascript:)/i.test(ref)) continue;
      const clean = decodeURIComponent(ref.split('?')[0]);
      const target = join(DIST, clean === './' || clean === '' ? 'index.html' : clean);
      check(await stat(target).then((s) => s.isFile()).catch(() => false), `${page} -> ${ref}`);
    }
  }

  // 7. Copia reescrita: no quedan frases originales características
  const index = await readFile(join(DIST, 'index-5.html'), 'utf8');
  const contact = await readFile(join(DIST, 'contact.html'), 'utf8');
  check(!index.includes('Creating Beautiful Smiles Every Day') && index.includes('Crafting Confident Grins Every Day'), 'hero reescrito');
  check(!index.includes('Hight Quality') && index.includes('Top-Standard'), 'errata corregida / copia reescrita');
  check(!index.includes('The goal of our clinic'), 'párrafos reescritos');
  check(contact.includes('id="service"') && contact.includes('name="service"') && contact.includes('contact-form.js'), 'formulario con servicio y handler');

  console.log(`\nQA: ${checks - errors}/${checks} checks OK${errors ? `  (${errors} FALLOS)` : '  — PARTE 2 VERIFICADA'}`);
  if (errors) process.exitCode = 1;
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
