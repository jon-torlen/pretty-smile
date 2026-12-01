// Extrae el HTML original a partials + módulos (markup byte-exacto).
// Uso: node tools/extract.mjs
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = 'reference/original';
const SRC = 'src';
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const TAG_RE = /<\/?([a-zA-Z][\w:-]*)\b[^>]*>/g;

function readElement(text, start) {
  const first = text.slice(start).match(/<([a-zA-Z][\w:-]*)\b[^>]*>/);
  if (!first) return { text: text.slice(start), end: text.length, tag: null };
  const tag = first[1].toLowerCase();
  if (tag === 'script' || tag === 'style') {
    const close = new RegExp(`</${tag}\\s*>`, 'i');
    const rest = text.slice(start + first[0].length);
    const m = rest.match(close);
    const end = m ? start + first[0].length + m.index + m[0].length : text.length;
    return { text: text.slice(start, end), end, tag };
  }
  TAG_RE.lastIndex = start;
  let depth = 0;
  let end = text.length;
  for (const m of text.matchAll(TAG_RE)) {
    if (m.index < start) continue;
    const name = m[1].toLowerCase();
    if (VOID.has(name) || m[0].endsWith('/>')) continue;
    depth += m[0].startsWith('</') ? -1 : 1;
    if (depth === 0) { end = m.index + m[0].length; break; }
  }
  return { text: text.slice(start, end), end, tag };
}

function splitBody(html) {
  const open = html.match(/<body[^>]*>/i);
  const close = html.search(/<\/body\s*>/i);
  if (!open || close < 0) throw new Error('body no encontrado');
  return {
    head: html.slice(0, open.index + open[0].length),
    body: html.slice(open.index + open[0].length, close),
    tail: html.slice(close),
  };
}

function splitChunks(body) {
  const out = [];
  let i = 0;
  while (i < body.length) {
    let chunk = '';
    while (i < body.length && /\s/.test(body[i])) chunk += body[i++];
    while (body.startsWith('<!--', i)) {
      const end = body.indexOf('-->', i + 4);
      if (end < 0) break;
      chunk += body.slice(i, end + 3);
      i = end + 3;
      while (i < body.length && /\s/.test(body[i])) chunk += body[i++];
    }
    if (i >= body.length) {
      if (chunk) out.push({ text: chunk, tag: null, classes: '' });
      break;
    }
    const el = readElement(body, i);
    chunk += el.text;
    i = el.end;
    // Comentarios de cierre associados al elemento
    let j = i;
    while (j < body.length && /\s/.test(body[j])) j++;
    if (body.startsWith('<!--', j)) {
      const end = body.indexOf('-->', j + 4);
      if (end >= 0) {
        chunk += body.slice(i, end + 3);
        i = end + 3;
      }
    }
    const cm = chunk.match(/class\s*=\s*["']([^"']+)["']/);
    out.push({ text: chunk, tag: el.tag, classes: cm ? cm[1] : '' });
  }
  // El whitespace final del body debe conservarse para reconstruir byte a byte.
  if (i < body.length) {
    const rest = body.slice(i);
    if (out.length) out[out.length - 1].text += rest;
    else out.push({ text: rest, tag: null, classes: '' });
  }
  return out;
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'block';
}

async function main() {
  await mkdir(join(SRC, 'partials'), { recursive: true });
  await mkdir(join(SRC, 'modules'), { recursive: true });
  await mkdir(join(SRC, 'pages'), { recursive: true });
  await mkdir(join(SRC, 'data'), { recursive: true });

  const files = (await readdir(ROOT)).filter((f) => f.endsWith('.html')).sort();
  const heads = new Map();
  const tails = new Map();
  const byText = new Map();
  const usedIds = new Set();
  const pages = [];

  for (const file of files) {
    const html = await readFile(join(ROOT, file), 'utf8');
    const { head, body, tail } = splitBody(html);
    const headKey = Buffer.from(head).toString('base64');
    const tailKey = Buffer.from(tail).toString('base64');
    let headId = heads.get(headKey);
    if (!headId) {
      headId = heads.size === 0 ? 'head' : `head-${heads.size + 1}`;
      heads.set(headKey, headId);
      await writeFile(join(SRC, 'partials', `${headId}.html`), head, 'utf8');
    }
    let tailId = tails.get(tailKey);
    if (!tailId) {
      tailId = tails.size === 0 ? 'tail' : `tail-${tails.size + 1}`;
      tails.set(tailKey, tailId);
      await writeFile(join(SRC, 'partials', `${tailId}.html`), tail, 'utf8');
    }

    const ids = [];
    for (const chunk of splitChunks(body)) {
      const key = Buffer.from(chunk.text).toString('base64');
      let id = byText.get(key);
      if (!id) {
        let base;
        if (chunk.tag === 'script') {
          const src = chunk.text.match(/src=["']([^"']+)["']/);
          base = `script-${slug(src ? src[1].replace(/\.js$/, '') : 'inline')}`;
        } else if (chunk.tag === 'header') base = 'header';
        else if (chunk.tag === 'footer') base = 'footer';
        else if (/(^|\s)preloader(\s|$)/.test(chunk.classes)) base = 'preloader';
        else {
          const comment = chunk.text.match(/<!--\s*([^>]+?)\s+Start\s*-->/i);
          base = comment ? slug(comment[1]) : slug(chunk.classes.split(/\s+/)[0] || chunk.tag || 'block');
        }
        id = base;
        let n = 2;
        while (usedIds.has(id)) id = `${base}-${n++}`;
        usedIds.add(id);
        byText.set(key, id);

        const label = (chunk.text.match(/<!--\s*([^>]+?)\s+Start\s*-->/i) || [])[1] || id;
        await mkdir(join(SRC, 'modules', id), { recursive: true });
        await writeFile(join(SRC, 'modules', id, 'template.html'), chunk.text, 'utf8');
        await writeFile(join(SRC, 'modules', id, 'module.json'), JSON.stringify({
          id,
          label: label.trim(),
          version: '1.0.0',
          group: chunk.tag === 'script' ? 'script' : (['header', 'footer', 'preloader'].includes(base) ? 'layout' : 'section'),
          source: file,
          description: `Sección clonada desde ${file} (markup byte-exacto).`,
        }, null, 2) + '\n', 'utf8');
      }
      ids.push(id);
    }

    await writeFile(join(SRC, 'pages', file.replace(/\.html$/, '.json')), JSON.stringify({
      source: file,
      head: headId,
      tail: tailId,
      modules: ids,
    }, null, 2) + '\n', 'utf8');
    pages.push({ file, head: headId, tail: tailId, modules: ids.length });
  }

  console.log(`Páginas: ${pages.length}  Head únicos: ${heads.size}  Tail únicos: ${tails.size}  Módulos: ${usedIds.size}`);
  console.log(pages.map((p) => `${p.file}: ${p.modules} módulos (${p.head}/${p.tail})`).join('\n'));
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
