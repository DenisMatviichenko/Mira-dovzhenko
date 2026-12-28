/* Студія. Працює в самому браузері: стискає картинки, оновлює список робіт і зберігає сайт. */
(() => {
  'use strict';
  let S = window.MIRA; const $ = (s, r = document) => r.querySelector(s);
  let works = JSON.parse(JSON.stringify(S.works)), dirty = false, editing = null, shots = [];
  const files = new Map();                    // нові картинки: шлях -> Blob
  const url = new Map();                      // тимчасові адреси для прев'ю
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = { up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>', down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>', edit: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>', del: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' };
  const ico = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const src = (p) => { if (!files.has(p)) return p; if (!url.has(p)) url.set(p, URL.createObjectURL(files.get(p))); return url.get(p); };
  let tt; const toast = (m) => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3200); };

  /* ті самі відтінки, що й на сайті */
  const mix = (a, b, t) => a + (b - a) * t;
  const okl = (L, C, H) => `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`;
  function tone(i, n) { const k = Math.max(1, Math.round(n * 0.69)); if (i < k) { const t = k === 1 ? 0 : i / (k - 1); return `--c:${okl(mix(0.955, 0.715, t ** 0.92), mix(0.024, 0.155, t ** 0.95), mix(-11, 2, t))};--i:var(--choco)`; } const m = n - k, t = m === 1 ? 0 : (i - k) / (m - 1); return `--c:${okl(mix(0.565, 0.41, t), mix(0.205, 0.158, t), mix(6, 12, t))};--i:var(--milk)`; }

  /* ---------- список ---------- */
  function draw() {
    $('#list').innerHTML = works.map((w, i) => { const o = w.images[w.cover | 0] || w.images[0]; return `<li draggable="true" data-i="${i}" style="${tone(i, works.length)}"><span class="pic"><img src="${esc(src(o.small || o.src))}" width="${o.w}" height="${o.h}" alt=""></span><p><b>${i + 1}. ${esc(w.title)}</b><span>${esc(w.kind || w.group)}</span></p><span class="tools"><button class="round" type="button" data-a="up" ${i ? '' : 'disabled'} aria-label="Вище: ${esc(w.title)}">${ico('up')}</button><button class="round" type="button" data-a="down" ${i < works.length - 1 ? '' : 'disabled'} aria-label="Нижче: ${esc(w.title)}">${ico('down')}</button><button class="round" type="button" data-a="edit" aria-label="Змінити: ${esc(w.title)}">${ico('edit')}</button><button class="round" type="button" data-a="del" aria-label="Прибрати: ${esc(w.title)}">${ico('del')}</button></span></li>`; }).join('');
    $('#groups').innerHTML = [...new Set(works.map((w) => w.group))].map((g) => `<option value="${esc(g)}">`).join('');
    $('#save').disabled = !dirty; if (dirty) $('#state').textContent = 'Є зміни. Натисніть «' + $('#save').textContent + '», щоб вони потрапили на сайт.';
  }
  const shift = (a, b) => { if (b < 0 || b >= works.length || a === b) return; works.splice(b, 0, works.splice(a, 1)[0]); dirty = true; draw(); };
  $('#list').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const i = +b.closest('li').dataset.i, a = b.dataset.a;
    if (a === 'up' || a === 'down') { const j = i + (a === 'up' ? -1 : 1); shift(i, j); const n = $(`#list li[data-i="${j}"] [data-a=${a}]`); (n && !n.disabled ? n : $(`#list li[data-i="${j}"] [data-a=edit]`))?.focus(); }
    else if (a === 'del') { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Прибрати?'; setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.innerHTML = ico('del'); } }, 3000); return; } if (works.length === 1) return toast('Має лишитися хоча б одна робота'); if (editing === works[i]) reset(); works.splice(i, 1); dirty = true; draw(); }
    else if (a === 'edit') { editing = works[i]; shots = editing.images.map((o) => ({ ...o })); for (const k of ['title', 'kind', 'group', 'text', 'link']) $('#' + k).value = editing[k] || ''; $('#form-title').textContent = `Змінюємо: ${editing.title}`; $('#submit').textContent = 'Оновити роботу'; $('#cancel').hidden = false; previews(); $('#form').scrollIntoView({ block: 'start' }); $('#title').focus({ preventScroll: true }); }
  });
  let from = null; const L = $('#list');
  L.addEventListener('dragstart', (e) => { const li = e.target.closest('li'); if (!li) return; from = +li.dataset.i; li.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', from); });
  L.addEventListener('dragover', (e) => { if (from === null) return; e.preventDefault(); [...L.children].forEach((x) => x.classList.toggle('over', x === e.target.closest('li'))); });
  L.addEventListener('drop', (e) => { const li = e.target.closest('li'); if (from === null || !li) return; e.preventDefault(); shift(from, +li.dataset.i); from = null; });
  L.addEventListener('dragend', () => { from = null; [...L.children].forEach((x) => x.classList.remove('drag', 'over')); });

  /* ---------- картинки ---------- */
  const clear = (c) => { const t = document.createElement('canvas'); t.width = t.height = 64; const x = t.getContext('2d'); x.drawImage(c, 0, 0, 64, 64); return x.getImageData(0, 0, 64, 64).data.some((v, i) => i % 4 === 3 && v < 250); };
  /* Safari не вміє робити WebP: тоді JPG, а для прозорих картинок PNG */
  const toBlob = (c, q) => new Promise((ok) => c.toBlob((b) => (b && b.type === 'image/webp' ? ok(b) : clear(c) ? c.toBlob(ok, 'image/png') : c.toBlob(ok, 'image/jpeg', q)), 'image/webp', q));
  async function shrink(bmp, max, q) { const w = Math.min(max, bmp.width), h = Math.round((bmp.height * w) / bmp.width), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, w, h); return { blob: await toBlob(c, q), w, h }; }
  async function take(list) {
    $('#e-files').textContent = '';
    for (const f of [...list].filter((f) => f.type.startsWith('image/'))) {
      if (shots.length >= 10) { $('#e-files').textContent = 'Максимум 10 кадрів в одній роботі.'; break; }
      try { const b = await createImageBitmap(f), land = b.width > b.height * 1.15; shots.push({ full: await shrink(b, land ? 2000 : 1200, 0.86), thumb: await shrink(b, land ? 1200 : 600, 0.84) }); b.close(); previews(); } catch { $('#e-files').textContent = `Не вдалося відкрити «${f.name}». Спробуйте JPG або PNG.`; }
    }
  }
  function previews() { $('#previews').innerHTML = shots.map((s, k) => `<li><img src="${esc(s.thumb ? (s.tmp ||= URL.createObjectURL(s.thumb.blob)) : src(s.small || s.src))}" alt="Кадр ${k + 1}"><button class="round" type="button" data-k="${k}" aria-label="Прибрати кадр ${k + 1}">${ico('x')}</button></li>`).join(''); }
  $('#previews').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { shots.splice(+b.dataset.k, 1); previews(); } });
  $('#files').addEventListener('change', async (e) => { await take(e.target.files); e.target.value = ''; });
  const drop = $('#drop'); ['dragover', 'dragenter'].forEach((n) => drop.addEventListener(n, (e) => { e.preventDefault(); drop.classList.add('over'); })); ['dragleave', 'drop'].forEach((n) => drop.addEventListener(n, () => drop.classList.remove('over'))); drop.addEventListener('drop', (e) => { e.preventDefault(); take(e.dataTransfer.files); });

  /* ---------- форма ---------- */
  const TR = { а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', ы: 'y', э: 'e', ё: 'e', ъ: '' };
  const slug = (t) => { const b = t.toLowerCase().split('').map((c) => TR[c] ?? c).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'robota'; let s = b, n = 2; while (works.some((w) => w.id === s)) s = `${b}-${n++}`; return s; };
  function reset() { editing = null; shots = []; $('#form').reset(); previews(); $('#form-title').textContent = 'Нова робота'; $('#submit').textContent = 'Додати до списку'; $('#cancel').hidden = true; ['files', 'title', 'link'].forEach((k) => { $('#e-' + k).textContent = ''; }); }
  $('#cancel').addEventListener('click', reset);
  ['title', 'link'].forEach((k) => $('#' + k).addEventListener('input', () => { $('#e-' + k).textContent = ''; }));
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault(); const v = (k) => $('#' + k).value.trim(), title = v('title'), link = v('link');
    $('#e-files').textContent = shots.length ? '' : 'Додайте хоча б одну картинку.'; $('#e-title').textContent = title ? '' : 'Впишіть назву роботи.'; $('#e-link').textContent = !link || /^https?:\/\/\S+\.\S+/.test(link) ? '' : 'Посилання має починатися з https://';
    const bad = !shots.length ? '#files' : !title ? '#title' : $('#e-link').textContent ? '#link' : ''; if (bad) { $(bad).focus(); return; }
    const id = editing ? editing.id : slug(title), stamp = Date.now().toString(36);
    const images = shots.map((s, k) => { if (!s.full) return { ...s }; const e = (b) => ({ 'image/webp': 'webp', 'image/jpeg': 'jpg' }[b.type] || 'png'), ext = e(s.full.blob), xs = e(s.thumb.blob), p = `img/works/${id}-${stamp}-${k + 1}`; files.set(`${p}.${ext}`, s.full.blob); files.set(`${p}-s.${xs}`, s.thumb.blob); return { src: `${p}.${ext}`, small: `${p}-s.${xs}`, w: s.full.w, h: s.full.h, alt: shots.length > 1 ? `${title}, кадр ${k + 1}` : title }; });
    const w = { ...(editing || {}), id, title, kind: v('kind') || 'Робота', group: v('group') || 'Роботи', text: v('text'), link, images }; if ((w.cover | 0) >= images.length) delete w.cover;
    if (editing) works[works.indexOf(editing)] = w; else works.push(w);
    dirty = true; toast(editing ? 'Оновлено. Не забудьте зберегти' : 'Додано в кінець списку. Не забудьте зберегти'); reset(); draw();
  });

  /* ---------- збереження ---------- */
  function worksFile() {
    const j = (s) => JSON.stringify(s ?? '');
    const one = (w) => `    {\n      id: ${j(w.id)},\n      title: ${j(w.title)},\n      kind: ${j(w.kind)},\n      group: ${j(w.group)},\n      text: ${j(w.text)},\n      link: ${j(w.link)},\n${w.cover ? `      cover: ${w.cover | 0},\n` : ''}      images: [\n${w.images.map((o) => `        { src: ${j(o.src)}, small: ${j(o.small)}, w: ${o.w}, h: ${o.h}, alt: ${j(o.alt)} },`).join('\n')}\n      ],\n    },`;
    return `// Усі дані сайту в одному місці.\n// Порядок робіт на сайті = порядок у списку works. Відтінок рожевого рахується сам: від молока до ягоди.\n// Нові роботи зручніше додавати через studio.html, він сам перепише цей файл.\nwindow.MIRA = {\n  name: ${j(S.name)},\n  nick: ${j(S.nick)},\n  telegram: ${j(S.telegram)},\n  price: ${+S.price},        // ціна за одну роботу\n  currency: ${j(S.currency)},\n  works: [\n${works.map(one).join('\n')}\n  ],\n};\n`;
  }
  const BASE = ['index.html', 'studio.html', 'css/style.css', 'css/studio.css', 'js/app.js', 'js/studio.js', 'js/stir.js', 'js/stir-local.js', 'fonts/fixel.woff2', 'fonts/OFL.txt', 'img/favicon.png', 'img/icon-180.png', 'img/og.jpg', 'img/matcha.webp', 'img/matcha-pour.webp', 'img/matcha-berry.webp', 'img/matcha-empty.webp', 'img/matcha-drink.webp', 'img/matcha-shine.webp', 'img/mira/avatar.webp', 'img/mira/lean.webp', 'img/mira/bouquet.webp', 'img/mira/front.webp', 'img/mira/cert-lvmh.webp', 'img/mira/cert-mate.webp'];
  async function toFolder() {
    const dir = await window.showDirectoryPicker({ id: 'mira-site', mode: 'readwrite' });
    try { await (await dir.getDirectoryHandle('js')).getFileHandle('works.js'); } catch { throw new Error('not-site'); }
    const put = async (path, data) => { const parts = path.split('/'), name = parts.pop(); let d = dir; for (const p of parts) d = await d.getDirectoryHandle(p, { create: true }); const f = await (await d.getFileHandle(name, { create: true })).createWritable(); await f.write(data); await f.close(); };
    const used = new Set(works.flatMap((w) => w.images.flatMap((o) => [o.src, o.small]))); for (const [p, b] of files) if (used.has(p)) await put(p, b);
    await put('js/works.js', worksFile());
  }
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return (u) => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = t[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
  function zip(list) {
    const te = new TextEncoder(), out = [], dir = []; let at = 0;
    for (const [name, data] of list) {
      const n = te.encode(name), crc = CRC(data), h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x5c21, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, n.length, true);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x5c21, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, n.length, true); c.setUint32(42, at, true);
      out.push(h.buffer, n, data); dir.push(c.buffer, n); at += 30 + n.length + data.length;
    }
    const size = dir.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, list.length, true); e.setUint16(10, list.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
    return new Blob([...out, ...dir, e.buffer], { type: 'application/zip' });
  }
  async function toZip() {
    const all = new Map(), used = works.flatMap((w) => w.images.flatMap((o) => [o.src, o.small || o.src])), whole = location.protocol.startsWith('http');
    if (whole) for (const p of new Set([...BASE, ...used])) { if (files.has(p)) continue; const r = await fetch(p, { cache: 'no-store' }); if (!r.ok) throw new Error(p); all.set(p, new Uint8Array(await r.arrayBuffer())); }
    for (const p of used) if (files.has(p)) all.set(p, new Uint8Array(await files.get(p).arrayBuffer()));
    all.set('js/works.js', new TextEncoder().encode(worksFile()));
    const a = document.createElement('a'); a.href = URL.createObjectURL(zip([...all])); a.download = whole ? 'mira-site.zip' : 'mira-onovlennya.zip'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return whole;
  }

  /* ---------- публікація через /api/studio ---------- */
  let pass = '', base = '', online = false, sent = new Map(), watch = 0;
  const SAY = { password: 'Пароль не підійшов.', changed: 'Сайт тим часом змінили в іншому місці. Оновіть сторінку студії й додайте роботу ще раз.', big: 'Одна з картинок завелика. Збережіть її як JPG і додайте знову.', 'github-access': 'Немає доступу до GitHub: імовірно, закінчився токен. Напишіть розробнику.', setup: 'Публікацію ще не налаштовано. Напишіть розробнику.', busy: 'Забагато спроб. Зачекайте хвилину й повторіть.' };
  async function api(body) {
    for (let n = 0; ; n++) {
      const r = await fetch('/api/studio', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: pass, ...body }) });
      if (r.status === 429) { if (body.action === 'load' || n > 2) throw new Error('busy'); await new Promise((ok) => setTimeout(ok, 21000)); continue; }
      const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'server'); return d;
    }
  }
  const b64 = (blob) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.slice(f.result.indexOf(',') + 1)); f.onerror = no; f.readAsDataURL(blob); });
  async function toSite(say) {
    const used = [...new Set(works.flatMap((w) => w.images.flatMap((o) => [o.src, o.small])))].filter((p) => files.has(p)), todo = used.filter((p) => !sent.has(p)), packs = []; let size = Infinity;
    for (const p of todo) { const n = files.get(p).size; if (size + n > 3e6 || packs.at(-1).length === 10) { packs.push([]); size = 0; } packs.at(-1).push(p); size += n; }
    for (const [k, pack] of packs.entries()) { say(`Завантажую картинки: ${k + 1} з ${packs.length}…`); const d = await api({ action: 'upload', files: await Promise.all(pack.map(async (p) => ({ path: p, data: await b64(files.get(p)) }))) }); d.files.forEach((f) => sent.set(f.path, f.sha)); }
    say('Публікую…'); const d = await api({ action: 'publish', base, works, files: used.map((p) => ({ path: p, sha: sent.get(p) })) }); base = d.sha; return d.text;
  }
  async function wait(text, me) {
    for (let k = 0; k < 60; k++) { await new Promise((ok) => setTimeout(ok, 5000)); if (me !== watch || dirty) return; try { if (await (await fetch('js/works.js', { cache: 'no-store' })).text() === text) { $('#state').innerHTML = 'Готово, сайт оновлено. <a href="./#roboty" target="_blank">Подивитися</a>'; return; } } catch { /* спробуємо ще */ } }
    if (me === watch && !dirty) $('#state').textContent = 'Зміни збережено, але сайт оновлюється довше, ніж зазвичай. Перевірте його за кілька хвилин.';
  }
  const lock = (on) => document.body.classList.toggle('locked', on);
  $('#gate').addEventListener('submit', async (e) => {
    e.preventDefault(); const er = $('#e-pass'), b = $('#enter'); pass = $('#pass').value; er.textContent = ''; if (!pass) { er.textContent = 'Впишіть пароль.'; return; } b.disabled = true;
    try { const d = await api({ action: 'load' }), w = {}; new Function('window', d.text)(w); S = w.MIRA; works = JSON.parse(JSON.stringify(S.works)); base = d.sha; $('#pass').value = ''; $('#gate').hidden = true; lock(false); draw(); $('#form-title').scrollIntoView({ block: 'center' }); }
    catch (x) { er.textContent = SAY[x.message] || 'Не вдалося увійти. Перевірте інтернет і спробуйте ще раз.'; $('#pass').focus(); } finally { b.disabled = false; }
  });
  (async () => {
    if (!location.protocol.startsWith('http')) return; lock(true);
    try { const r = await fetch('/api/studio', { cache: 'no-store' }); online = r.ok && (await r.json()).ready === true; } catch { online = false; }
    if (online) { $('#save').textContent = 'Опублікувати'; $('#gate').hidden = false; $('#pass').focus(); } else lock(false);
  })();

  $('#save').addEventListener('click', async () => {
    const b = $('#save'), st = $('#state'), was = document.querySelector('main'); b.disabled = true; st.textContent = 'Зберігаю…'; watch++;
    if (online) {
      was.inert = true;
      try { const text = await toSite((m) => { st.textContent = m; }); dirty = false; toast('Опубліковано'); st.textContent = 'Опубліковано. Чекаю, поки оновиться сайт…'; wait(text, watch); }
      catch (e) { b.disabled = false; st.textContent = SAY[e.message] || 'Не вдалося опублікувати. Зміни ще тут, спробуйте ще раз.'; }
      was.inert = false; return;
    }
    try {
      if (location.protocol === 'file:' && window.showDirectoryPicker) { await toFolder(); st.textContent = 'Збережено в папку сайту. Щоб зміни побачили всі, запуште папку на GitHub.'; }
      else { const whole = await toZip(); st.textContent = whole ? 'Готово: у файлі mira-site.zip весь сайт з новими роботами. Перетягніть цей файл у Netlify, на сторінку Deploys.' : 'Готово: розпакуйте mira-onovlennya.zip поверх папки сайту.'; }
      dirty = false; toast('Збережено');
    } catch (e) { b.disabled = false; st.textContent = e.name === 'AbortError' ? 'Збереження скасовано. Зміни ще тут.' : e.message === 'not-site' ? 'Це не папка сайту. Оберіть ту, де лежить index.html.' : 'Не вдалося зберегти. Перевірте інтернет і спробуйте ще раз.'; }
  });
  addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
  draw();
})();
