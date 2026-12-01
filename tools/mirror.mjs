// Espejo byte a byte del template original. Cero dependencias (Node >= 18).
// Uso: node tools/mirror.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, posix } from 'node:path';

const BASE = 'https://html.awaikenthemes.com/dentaire/';
const BASE_PATH = new URL(BASE).pathname; // /dentaire/
const OUT = 'reference/original';

const PAGES = [
  'index.html', 'index-2.html', 'index-3.html', 'index-4.html', 'index-5.html',
  'about.html', 'service.html', 'service-single.html', 'blog.html', 'blog-single.html',
  'team.html', 'team-single.html', 'appointment.html', 'gallery.html', 'technology.html',
  'testimonials.html', 'faqs.html', 'contact.html', '404.html',
  'documentation/index.html',
];

const queue = [...PAGES];
const seen = new Set();
let ok = 0;
let failed = 0;

function resolve(raw, fromPath) {
  const value = raw.trim().replace(/&amp;/g, '&');
  if (!value || /^(https?:)?\/\//i.test(value)) return null;
  if (/^(#|mailto:|tel:|data:|javascript:|about:|blob:)/i.test(value)) return null;
  let pathname;
  try {
    const url = new URL(value, BASE + fromPath);
    if (url.origin !== new URL(BASE).origin) return null;
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return null;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  if (!pathname.startsWith(BASE_PATH)) return null;
  pathname = pathname.slice(BASE_PATH.length);
  if (pathname.includes('..')) return null;
  return pathname;
}

function collectAssets(text, fromPath, found) {
  const attrRe = /(?:src|href)\s*=\s*(["'])(.*?)\1/gi;
  for (const m of text.matchAll(attrRe)) {
    const p = resolve(m[2], fromPath);
    if (p) found.add(p);
  }
  const urlRe = /url\(\s*(["']?)([^"')]+)\1\s*\)/gi;
  for (const m of text.matchAll(urlRe)) {
    const p = resolve(m[2], fromPath);
    if (p) found.add(p);
  }
  // Fuentes referenciadas desde CSS con @font-face (por si no hay url())
  const importRe = /@import\s+(?:url\()?\s*(["'])(.*?)\1/gi;
  for (const m of text.matchAll(importRe)) {
    const p = resolve(m[2], fromPath);
    if (p) found.add(p);
  }
}

while (queue.length) {
  const path = queue.shift();
  if (seen.has(path)) continue;
  seen.add(path);

  let response;
  try {
    response = await fetch(BASE + path);
  } catch (err) {
    console.error(`FETCH FAIL ${path}: ${err.message}`);
    failed++;
    continue;
  }
  if (!response.ok) {
    console.error(`HTTP ${response.status} ${path}`);
    failed++;
    continue;
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const filePath = posix.join(OUT, path);
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, buffer);
  ok++;

  const type = response.headers.get('content-type') || '';
  if (/html|javascript|css|xml/i.test(type) || /\.(html?|css|js|svg|php)$/i.test(path)) {
    const found = new Set();
    collectAssets(buffer.toString('utf8'), path, found);
    for (const next of found) if (!seen.has(next)) queue.push(next);
  }
}

console.log(`OK: ${ok}  FAILED: ${failed}  TOTAL: ${seen.size}`);
