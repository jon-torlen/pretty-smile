// Activa/desactiva un módulo en todas las páginas.
// Uso: node tools/module-toggle.mjs add <id> | remove <id>
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const [action, id] = process.argv.slice(2);
if (!['add', 'remove'].includes(action) || !id) {
  console.error('Uso: node tools/module-toggle.mjs add|remove <id>');
  process.exit(1);
}

const dir = join('src', 'pages');
let changed = 0;
for (const file of (await readdir(dir)).filter((f) => f.endsWith('.json'))) {
  const path = join(dir, file);
  const page = JSON.parse(await readFile(path, 'utf8'));
  const before = page.modules.length;
  if (action === 'add' && !page.modules.includes(id)) page.modules.push(id);
  if (action === 'remove') page.modules = page.modules.filter((m) => m !== id);
  if (page.modules.length !== before) {
    await writeFile(path, JSON.stringify(page, null, 2) + '\n', 'utf8');
    changed++;
  }
}
console.log(`${action} '${id}' en ${changed} páginas.`);
