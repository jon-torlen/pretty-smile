// Builder cero dependencias: une partials + módulos según src/pages/*.json.
// Los módulos pueden declarar slots (inyecciones en otros módulos) y assets (css/js).
// Uso: node build/build.mjs  (o npm.cmd run build)
import { readFile, writeFile, mkdir, rm, cp, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';

const SRC = 'src';
const DIST = 'dist';

async function readText(path) {
  return readFile(path, 'utf8');
}

function renderMenu(items, depth = 0) {
  const pad = '    '.repeat(depth);
  return items.map((item) => {
    const cls = item.highlighted ? 'nav-item highlighted-menu' : (item.submenu ? 'nav-item submenu' : 'nav-item');
    let out = `${pad}<li class="${cls}"><a class="nav-link" href="${item.href}">${item.label}</a>`;
    if (item.submenu?.length) {
      out += `\n${pad}    <ul class="sub-menu">\n${renderMenu(item.submenu, depth + 2)}\n${pad}    </ul>\n${pad}</li>`;
    } else {
      out += '</li>';
    }
    return out;
  }).join('\n');
}

function resolveValue(path, root) {
  if (path.startsWith('slot:')) return root.slots[path.slice(5)] ?? '';
  return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), root);
}

async function main() {
  const site = JSON.parse(await readText(join(SRC, 'data', 'site.json')));
  const baseValues = { site, menu: renderMenu(site.menu) };

  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  await cp('assets', DIST, { recursive: true });
  await mkdir(join(DIST, 'data'), { recursive: true });
  await cp(join(SRC, 'data', 'translations.json'), join(DIST, 'data', 'translations.json'));

  const pageFiles = (await readdir(join(SRC, 'pages'))).filter((f) => f.endsWith('.json')).sort();
  for (const file of pageFiles) {
    const page = JSON.parse(await readText(join(SRC, 'pages', file)));

    const slots = {};
    const css = [];
    const js = [];
    for (const id of page.modules) {
      const metaPath = join(SRC, 'modules', id, 'module.json');
      const meta = await readText(metaPath).then(JSON.parse).catch(() => null);
      if (!meta) continue;
      Object.assign(slots, meta.slots || {});
      for (const href of meta.assets?.css || []) if (!css.includes(href)) css.push(href);
      for (const src of meta.assets?.js || []) if (!js.includes(src)) js.push(src);
    }
    const values = { ...baseValues, slots };

    const replacePlaceholders = (text) => text.replace(/\{\{\s*([\w.:-]+)\s*\}\}/g, (match, key) => {
      const value = resolveValue(key, values);
      return value == null ? match : String(value);
    });

    let head = replacePlaceholders(await readText(join(SRC, 'partials', `${page.head}.html`)));
    if (css.length) {
      const links = css.map((href) => `    <link href="${href}" rel="stylesheet">`).join('\n');
      head = head.replace('</head>', `${links}\n</head>`);
    }

    const parts = [head];
    for (const id of page.modules) {
      parts.push(replacePlaceholders(await readText(join(SRC, 'modules', id, 'template.html'))));
    }

    let tail = await readText(join(SRC, 'partials', `${page.tail}.html`));
    if (js.length) {
      const scripts = js.map((src) => `    <script src="${src}"></script>`).join('\n');
      tail = tail.replace('</body>', `\n${scripts}\n</body>`);
    }
    parts.push(tail);

    const output = join(DIST, page.source);
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, parts.join(''), 'utf8');
  }

  console.log(`Build OK: ${pageFiles.length} páginas + assets -> ${DIST}/`);
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
