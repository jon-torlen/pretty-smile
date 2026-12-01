// Añade un módulo a todas las páginas (si no está ya). Uso: node tools/add-module.mjs <id>
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const id = process.argv[2];
if (!id) { console.error('Uso: node tools/add-module.mjs <id>'); process.exit(1); }

const dir = join('src', 'pages');
let changed = 0;
for (const file of (await readdir(dir)).filter((f) => f.endsWith('.json'))) {
  const path = join(dir, file);
  const page = JSON.parse(await readFile(path, 'utf8'));
  if (!page.modules.includes(id)) {
    page.modules.push(id);
    await writeFile(path, JSON.stringify(page, null, 2) + '\n', 'utf8');
    changed++;
  }
}
console.log(`Módulo '${id}' activo en ${changed} páginas.`);
