/* Кнопка «Опублікувати» у студії. Приймає роботи від studio.html і робить один коміт у GitHub, а Netlify оновлює сайт.
   Потрібні дві змінні в Netlify (Environment variables):
     MIRA_GITHUB_TOKEN  токен GitHub лише для цього репозиторію, права Contents: Read and write
     STUDIO_PASSWORD    пароль Міри, від 10 символів */
import { createHash, timingSafeEqual } from 'node:crypto';

const REPO = process.env.MIRA_REPO || 'DenisMatviichenko/Mira-dovzhenko';
const BRANCH = process.env.MIRA_BRANCH || 'main';
const FILE = 'js/works.js';
const PIC = /^img\/works\/[a-z0-9][a-z0-9-]{0,90}\.(webp|png|jpg)$/;
const MAX_PIC = 4_000_000;

export const config = { path: '/api/studio', rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] } };

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
class Bad extends Error { constructor(status, code) { super(code); this.status = status; } }

async function gh(path, method = 'GET', body) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/${path}`, { method, headers: { authorization: `Bearer ${process.env.MIRA_GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'mira-studio' }, body: body && JSON.stringify(body) });
  if (r.ok) return r.json();
  console.error('GitHub', method, path, r.status, (await r.text()).slice(0, 300));
  if (r.status === 401 || r.status === 403 || r.status === 404) throw new Bad(502, 'github-access');
  if (method === 'PATCH' && (r.status === 409 || r.status === 422)) throw new Bad(409, 'changed');
  throw new Bad(502, 'github');
}

const digest = (s) => createHash('sha256').update(String(s)).digest();
const passes = (p) => typeof p === 'string' && timingSafeEqual(digest(p), digest(process.env.STUDIO_PASSWORD));

async function current() {
  const head = (await gh(`git/ref/heads/${BRANCH}`)).object.sha;
  const f = await gh(`contents/${FILE}?ref=${head}`);
  return { head, sha: f.sha, text: Buffer.from(f.content, 'base64').toString('utf8') };
}
const pics = (text) => new Set([...text.matchAll(/"?(img\/works\/[a-z0-9-]+\.(?:webp|png|jpg))["']/g)].map((m) => m[1]));

const str = (v, max) => { if (typeof v !== 'string' || v.length > max) throw new Bad(400, 'data'); return v; };
const int = (v, max) => { if (!Number.isInteger(v) || v < 0 || v > max) throw new Bad(400, 'data'); return v; };
function clean(list, known) {
  if (!Array.isArray(list) || !list.length || list.length > 200) throw new Bad(400, 'data');
  const ids = new Set();
  return list.map((w) => {
    const id = str(w?.id, 60); if (!/^[a-z0-9][a-z0-9-]*$/.test(id) || ids.has(id)) throw new Bad(400, 'data'); ids.add(id);
    const link = str(w.link ?? '', 600); if (link && !/^https?:\/\/\S+$/.test(link)) throw new Bad(400, 'data');
    if (!Array.isArray(w.images) || !w.images.length || w.images.length > 10) throw new Bad(400, 'data');
    const images = w.images.map((o) => { for (const p of [o?.src, o?.small]) if (typeof p !== 'string' || !PIC.test(p) || !known.has(p)) throw new Bad(400, 'picture'); return { src: o.src, small: o.small, w: int(o.w, 20000), h: int(o.h, 40000), alt: str(o.alt ?? '', 300) }; });
    const title = str(w.title, 80); if (!title.trim()) throw new Bad(400, 'data');
    return { id, title, kind: str(w.kind ?? '', 80), group: str(w.group ?? '', 60), text: str(w.text ?? '', 1000), link, cover: Math.min(int(w.cover ?? 0, 9), images.length - 1), images };
  });
}
/* ім'я, Telegram і ціна на початку файлу лишаються як є, переписується тільки список робіт */
function render(old, works) {
  const at = old.search(/^ {2}works: \[/m); if (at < 0) throw new Bad(500, 'format');
  const j = JSON.stringify;
  const one = (w) => `    {\n      id: ${j(w.id)},\n      title: ${j(w.title)},\n      kind: ${j(w.kind)},\n      group: ${j(w.group)},\n      text: ${j(w.text)},\n      link: ${j(w.link)},\n${w.cover ? `      cover: ${w.cover},\n` : ''}      images: [\n${w.images.map((o) => `        { src: ${j(o.src)}, small: ${j(o.small)}, w: ${o.w}, h: ${o.h}, alt: ${j(o.alt)} },`).join('\n')}\n      ],\n    },`;
  return `${old.slice(0, at)}  works: [\n${works.map(one).join('\n')}\n  ],\n};\n`;
}

async function upload(list) {
  if (!Array.isArray(list) || !list.length || list.length > 20) throw new Bad(400, 'data');
  const out = [];
  for (const f of list) {
    if (!PIC.test(f?.path) || typeof f.data !== 'string') throw new Bad(400, 'data');
    const b = Buffer.from(f.data, 'base64'), hex = b.subarray(0, 12).toString('latin1');
    if (!b.length || b.length > MAX_PIC) throw new Bad(413, 'big');
    if (!(hex.startsWith('RIFF') && hex.slice(8) === 'WEBP') && !hex.startsWith('\x89PNG') && !hex.startsWith('\xff\xd8\xff')) throw new Bad(400, 'picture');
    out.push({ path: f.path, sha: (await gh('git/blobs', 'POST', { content: b.toString('base64'), encoding: 'base64' })).sha });
  }
  return out;
}

async function publish({ works, base, files = [] }) {
  const now = await current(); if (now.sha !== base) throw new Bad(409, 'changed');
  if (!Array.isArray(files) || files.length > 400 || files.some((f) => !PIC.test(f?.path) || !/^[0-9a-f]{40}$/.test(f.sha))) throw new Bad(400, 'data');
  const before = pics(now.text), list = clean(works, new Set([...before, ...files.map((f) => f.path)]));
  const text = render(now.text, list), used = new Set(list.flatMap((w) => w.images.flatMap((o) => [o.src, o.small])));
  if (text === now.text) return { sha: now.sha, text };
  const tree = [{ path: FILE, mode: '100644', type: 'blob', content: text }];
  for (const f of files) if (used.has(f.path)) tree.push({ path: f.path, mode: '100644', type: 'blob', sha: f.sha });
  for (const p of before) if (!used.has(p)) tree.push({ path: p, mode: '100644', type: 'blob', sha: null });
  const parent = await gh(`git/commits/${now.head}`), t = await gh('git/trees', 'POST', { base_tree: parent.tree.sha, tree });
  const c = await gh('git/commits', 'POST', { message: 'Студія: оновлено роботи', tree: t.sha, parents: [now.head] });
  await gh(`git/refs/heads/${BRANCH}`, 'PATCH', { sha: c.sha, force: false });
  const sha = createHash('sha1').update(`blob ${Buffer.byteLength(text)}\0`).update(text).digest('hex');
  return { sha, text };
}

export default async (req) => {
  const ready = !!process.env.MIRA_GITHUB_TOKEN && (process.env.STUDIO_PASSWORD || '').length >= 10;
  if (req.method === 'GET') return json(200, { ready });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (!ready) return json(503, { error: 'setup' });
  try {
    let b; try { b = await req.json(); } catch { throw new Bad(400, 'data'); }
    if (!passes(b?.password)) return json(401, { error: 'password' });
    if (b.action === 'load') { const { sha, text } = await current(); return json(200, { sha, text }); }
    if (b.action === 'upload') return json(200, { files: await upload(b.files) });
    if (b.action === 'publish') return json(200, await publish(b));
    throw new Bad(400, 'data');
  } catch (e) { if (!(e instanceof Bad)) console.error(e); return json(e.status || 500, { error: e instanceof Bad ? e.message : 'server' }); }
};
