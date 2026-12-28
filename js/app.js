/* Сайт-портфоліо Міри Довженко. Без бібліотек і без збірки: відкрив index.html, і працює. */
(() => {
  'use strict';
  const S = window.MIRA, WORKS = S.works, N = WORKS.length;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TG = `https://t.me/${S.telegram}`, NICK = S.nick || S.telegram;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => `${n}\u00a0${S.currency}`;
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const robit = (n) => `${n}\u00a0${plural(n, 'робота', 'роботи', 'робіт')}`;

  /* ---------- пам'ять браузера: вподобання, переглянуті сторіс, замовлення ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('mira:' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('mira:' + k, JSON.stringify(v)); } catch { /* приватний режим */ } },
  };
  const ids = new Set(WORKS.map((w) => w.id));
  const likes = new Set(store.get('likes', []).filter((i) => ids.has(i)));
  const seen = new Set(store.get('seen', []));
  const order = { n: Math.min(12, Math.max(1, store.get('n', 1) | 0 || 1)), kinds: new Set(store.get('kinds', [])) };
  let mode = store.get('mode', 'grid') === 'feed' ? 'feed' : 'grid';

  /* ---------- відтінки: від молока до ягоди, по одному на роботу ---------- */
  const mix = (a, b, t) => a + (b - a) * t;
  function oklch(L, C, H) {
    const h = (H * Math.PI) / 180, a = C * Math.cos(h), b = C * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
      .map((v) => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0'); }).join('');
  }
  const LIGHT = Math.max(1, Math.round(N * 0.69));
  const dark = (i) => i >= LIGHT;
  function shade(i) {
    if (!dark(i)) { const t = LIGHT === 1 ? 0 : i / (LIGHT - 1); return oklch(mix(0.955, 0.715, t ** 0.92), mix(0.024, 0.155, t ** 0.95), mix(-11, 2, t)); }
    const m = N - LIGHT, t = m === 1 ? 0 : (i - LIGHT) / (m - 1); return oklch(mix(0.565, 0.41, t), mix(0.205, 0.158, t), mix(6, 12, t));
  }
  const tone = (i) => `--c:${shade(i)};--i:var(${dark(i) ? '--milk' : '--choco'})`;
  const HOME = '#facbde', PRICE = '#feeaf3', ABOUT = '#f7aec9';

  /* ---------- іконки (Lucide, ISC) ---------- */
  const P = {
    heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
    send: '<path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"/><path d="M20.7 3.3 9.34 14.66"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    feed: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M21 9H3"/><path d="M21 15H3"/>',
    cup: '<path d="m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"/><path d="M5 8h14"/><path d="M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/><path d="m12 8 1-6h2"/>',
    user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
    out: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', minus: '<path d="M5 12h14"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    pause: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
    play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
    zoom: '<path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/>',
  };
  const ico = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

  /* ---------- маленькі деталі ---------- */
  const img = (o, sizes, extra = '') => `<img src="${esc(o.src)}" srcset="${esc(o.small || o.src)} ${o.small ? smallW(o) : o.w}w, ${esc(o.src)} ${o.w}w" sizes="${sizes}" width="${o.w}" height="${o.h}" alt="${esc(o.alt)}" decoding="async" ${extra}>`;
  const smallW = (o) => (o.w > o.h * 1.15 ? 1200 : o.w === 900 && o.h === 900 ? 420 : 600);
  const isWide = (w) => w.images.length === 1 && w.images[0].w > w.images[0].h * 1.15;
  const lead = (w) => { const c = w.cover | 0; return c ? [...w.images.slice(c), ...w.images.slice(0, c)] : w.images; };
  const isMosaic = (w) => w.images.length === 6 && w.images.every((o) => Math.abs(o.w / o.h - 1) < 0.05);
  const heart = (w, cls = '') => `<button class="round heart ${cls}" type="button" data-act="like" data-id="${esc(w.id)}" aria-pressed="${likes.has(w.id)}" aria-label="Подобається: ${esc(w.title)}">${ico('heart')}</button>`;
  const WORD = `<svg class="letters" viewBox="0 0 2091 545" aria-hidden="true"><g class="lt" style="--k:0"><path d="M0 533H173.6V256.2Q173.6 227.4 179.6 206.4Q185.6 185.4 196.2 171.3Q206.8 157.2 221.6 150.5Q236.4 143.8 254 143H254.6Q271.6 143 284.7 147Q297.8 151 306.1 161.3Q314.4 171.6 318.5 189Q322.6 206.4 322.6 233.2V533H496.6V255.4Q496.6 226.6 502.7 205.6Q508.8 184.6 519.4 170.5Q530 156.4 544.9 149.7Q559.8 143 577.4 142.2H578Q595 142.2 607.9 146.2Q620.8 150.2 629.1 160.5Q637.4 170.8 641.5 188.2Q645.6 205.6 645.6 232.4V533H819.6V201.2Q819.6 107 774.8 53.6Q730 .2 648.2 .2H647.6Q595.6 .2 551 25.7Q506.4 51.2 475 93.2Q454.6 49 416.5 25Q378.4 1 324 1H323.4Q273 1 228.8 26.3Q184.6 51.6 153.2 92.4Q152 75.6 147.7 52.2Q143.4 28.8 137.6 13H0Z"/></g><g class="lt" style="--k:2"><path d="M1202.6 533H1376.6V259.8Q1376.6 239 1384.9 221.6Q1393.1 204.2 1408.5 191.9Q1423.8 179.6 1447.1 172.6Q1470.4 165.6 1501.6 165.6Q1513.2 165.6 1525.4 168.1Q1537.7 170.6 1546.6 174.2V13H1531.1Q1475.4 13 1430.9 33.2Q1386.4 53.4 1356.4 89.6Q1355.2 73.8 1350.8 51.2Q1346.4 28.6 1341.3 13H1202.6Z"/></g><g class="lt" style="--k:3"><path d="M1748.2 545Q1806.2 545 1848.5 524.2Q1890.8 503.4 1917.4 473.8Q1919.4 490.8 1922.5 505.6Q1925.6 520.4 1930.6 533H2091.4Q2083.6 499.2 2078.5 468.5Q2073.4 437.8 2073.4 403.2V211Q2073.4 160.2 2057 121.1Q2040.6 82 2010 55.1Q1979.4 28.2 1936.6 14.5Q1893.8 .8 1841 .8H1830.2Q1764.2 .8 1701.2 17.7Q1638.2 34.6 1591.4 63.4L1655.6 181.2Q1698.6 157.6 1740.9 144.7Q1783.2 131.8 1821.4 131.8H1825.8Q1870.4 131.8 1891.3 151.7Q1912.2 171.6 1912.2 201.8V210.6H1875.6Q1720.4 210.6 1643.7 253.1Q1567 295.6 1567 379.6V391.2Q1567 425.4 1580.5 454Q1594 482.6 1618 502.7Q1642 522.8 1675.1 533.9Q1708.2 545 1748.2 545ZM1798 419Q1782.8 419 1770.5 415.4Q1758.2 411.8 1749.3 405.7Q1740.4 399.6 1735.7 390.9Q1731 382.2 1731 372.2V367.8Q1731 336.6 1767.4 319.7Q1803.8 302.8 1875.4 302.8H1913V372.4Q1890.6 395.6 1859.2 407.3Q1827.8 419 1798 419Z"/></g></svg>`;
  const glass = (alt = '') => `<img src="img/matcha.webp" width="880" height="2283" alt="${esc(alt)}">`;
  const pouringGlass = () => `<span class="glass glass-live"><img class="g-empty" src="img/matcha-empty.webp" width="880" height="2283" alt=""><img class="g-pour" src="img/matcha-pour.webp" width="880" height="2283" alt=""><img class="g-berry" src="img/matcha-berry.webp" width="880" height="2283" alt=""><img class="g-full" src="img/matcha.webp" width="880" height="2283" alt="Високий стакан матчі з полуницею замість літери i"></span>`;

  /* ---------- робота як плитка ---------- */
  function art(w) {
    const pics = lead(w), o = pics[0], r = o.w / o.h;
    if (isMosaic(w)) return `<div class="art art-mosaic">${w.images.map((x) => img({ ...x, alt: '' }, '140px', 'loading="lazy"')).join('')}</div>`;
    if (isWide(w)) return `<div class="art art-one art-wide"><img src="${esc(o.small || o.src)}" width="${o.w}" height="${o.h}" alt="" loading="lazy" decoding="async"></div>`;
    const h = r < 0.65 ? 78 : r < 0.9 ? 70 : 48, iw = (h * r * 4) / 3;
    const list = pics.slice(0, 3).map((x) => img({ ...x, alt: '' }, '(max-width:700px) 30vw, 22vw', 'loading="lazy"')).join('');
    return `<div class="art ${w.images.length > 1 ? 'art-strip' : 'art-one'}" style="--h:${h}%;--iw:${iw.toFixed(2)}%">${w.images.length > 1 ? `<div class="run">${list}</div>` : list}</div>`;
  }
  /* широкі роботи займають дві колонки, а сітка завжди закрита без дірок і без зміни порядку */
  function spans() {
    const out = []; let col = 0;
    WORKS.forEach((w, i) => {
      let s = isWide(w) && col <= 1 ? 2 : 1;
      if (i === N - 1) s = 3 - col;
      out.push(s); col = (col + s) % 3;
    });
    return out;
  }
  function gridHTML() {
    const sp = spans();
    return `<ol class="grid">${WORKS.map((w, i) => `<li class="tile span-${sp[i]}" style="${tone(i)}" data-rise>
      <a href="#robota-${esc(w.id)}" aria-label="${i + 1}. ${esc(w.title)}, ${esc(w.kind.toLowerCase())}">${art(w)}
        <span class="cap"><b>${i + 1}. ${esc(w.title)}</b><span>${esc(w.kind)}</span></span></a>${heart(w)}</li>`).join('')}</ol>`;
  }
  function feedHTML() {
    return `<ol class="feed">${WORKS.map((w, i) => `<li class="post" style="${tone(i)}"><article>
      <header><img class="ava" src="img/mira/avatar.webp" width="40" height="40" alt=""><p><b>${esc(NICK)}</b><span>${i + 1} з ${N}, ${esc(w.kind.toLowerCase())}</span></p></header>
      ${strip(w, i, 'in-post')}
      <div class="row">${heart(w, 'plain')}<button class="round plain" type="button" data-act="share" data-id="${esc(w.id)}" aria-label="Поділитися роботою ${esc(w.title)}">${ico('share')}</button><a class="textlink push" href="#robota-${esc(w.id)}">Відкрити</a></div>
      <h3>${esc(w.title)}</h3><p>${esc(w.text)}</p></article></li>`).join('')}</ol>`;
  }

  /* ---------- карусель, як у пості ---------- */
  function strip(w, i, cls = '') {
    const many = w.images.length > 1;
    const kind = isWide(w) ? 'wide' : isMosaic(w) && cls !== 'in-post' ? 'mosaic' : '';
    return `<div class="strip ${cls} ${kind}" data-strip>
      <ul class="track" ${many && kind !== 'mosaic' ? `tabindex="0" role="group" aria-label="Кадри роботи ${esc(w.title)}"` : ''}>${w.images.map((o, k) => `<li style="--r:${(o.w / o.h).toFixed(4)}"><button type="button" class="shot" data-act="zoom" data-id="${esc(w.id)}" data-k="${k}" aria-label="Збільшити: ${esc(o.alt)}">${img(o, cls === 'in-post' ? '(max-width:700px) 94vw, 560px' : '(max-width:700px) 82vw, 46vw', k > 2 || cls ? 'loading="lazy"' : '')}</button></li>`).join('')}</ul>
      ${many && kind !== 'mosaic' ? `<div class="steps"><button class="round" type="button" data-act="prev" aria-label="Попередній кадр" disabled>${ico('left')}</button><span class="dots" aria-hidden="true">${w.images.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</span><button class="round" type="button" data-act="next" aria-label="Наступний кадр">${ico('right')}</button></div>` : ''}</div>`;
  }

  /* ---------- сторінки ---------- */
  const groups = () => { const m = new Map(); WORKS.forEach((w, i) => { if (!m.has(w.group)) m.set(w.group, []); m.get(w.group).push(i); }); return [...m]; };

  const KINDS = [['Інфографіка', 'elixir-beauty'], ['Сторіс', 'mechanix'], ['Пост', 'strichka'], ['Логотип', 'gigi'], ['Мудборд', 'moodboard'], ['Обкладинка', 'vogue'], ['Дизайн застосунку', 'ai-chat']];

  const pages = {
    home: () => `
      <section class="hero">
        <div class="hero-copy">
          <h1>Мірослава Довженко, <span class="nb">дизайнер-маркетолог</span></h1>
          <p data-in style="--d:4">Роблю інфографіку, сторіс, логотипи й мудборди.</p>
          <ul class="counts" data-in style="--d:5"><li><b>${N}</b>${plural(N, 'робота', 'роботи', 'робіт')}</li><li><b>${money(S.price)}</b>за роботу</li><li><b>2</b>сертифікати</li></ul>
          <p class="acts" data-in style="--d:6"><a class="btn go" href="#roboty">Дивитися роботи</a><a class="btn soft" href="${TG}" target="_blank" rel="noopener">Написати</a></p>
        </div>
        <div class="word">
          <img class="lean" src="img/mira/lean.webp" width="929" height="1370" alt="Міра спирається на літеру m у своєму імені" fetchpriority="high">
          ${WORD}${pouringGlass()}
        </div>
      </section>
      <section class="high" aria-labelledby="h-high">
        <h2 id="h-high" data-rise>Актуальне</h2>
        <ul class="circles">${groups().map(([g, list], k) => { const o = lead(WORKS[list[0]])[0]; return `<li data-rise style="--n:${k}"><button type="button" data-act="story" data-g="${esc(g)}" class="${seen.has(g) ? 'seen' : ''}"><span class="ring" style="${tone(list[0])}"><img src="${esc(o.small || o.src)}" width="${o.w}" height="${o.h}" alt="" loading="lazy"></span><span>${esc(g)}</span></button></li>`; }).join('')}</ul>
      </section>
      <section id="s-roboty" class="works" aria-labelledby="h-works">
        <header class="works-head"><h2 id="h-works" data-rise>Роботи по порядку</h2><p data-rise>Від першої до останньої. Рожевий теж іде по порядку: від молока до полуниці.</p>
          <div class="modes" role="group" aria-label="Вигляд робіт"><button type="button" class="round" data-act="mode" data-m="grid" aria-pressed="${mode === 'grid'}" aria-label="Сітка">${ico('grid')}</button><button type="button" class="round" data-act="mode" data-m="feed" aria-pressed="${mode === 'feed'}" aria-label="Стрічка">${ico('feed')}</button></div></header>
        <div id="list">${mode === 'feed' ? feedHTML() : gridHTML()}</div>
      </section>
      <section class="deal" aria-labelledby="h-deal"><h2 id="h-deal" data-rise>Одна робота <mark>${money(S.price)}</mark></h2>
        <div class="deal-row"><p class="lead" data-rise>Одна ціна за інфографіку, сторіс, логотип чи мудборд. Оберіть кількість, а деталі обговоримо в Telegram.</p><a class="btn go" href="#tsina" data-rise>Скласти замовлення</a></div></section>
      ${foot()}`,

    work: ({ i }) => {
      const w = WORKS[i], nx = WORKS[i + 1];
      return `<article class="work ${w.images.length === 1 && !isWide(w) ? 'is-solo' : ''}">
        <nav class="segs" aria-label="Усі роботи по порядку"><ol>${WORKS.map((x, k) => `<li><a href="#robota-${esc(x.id)}" ${k === i ? 'aria-current="page"' : ''} class="${k <= i ? 'on' : ''}" title="${k + 1}. ${esc(x.title)}"><span class="sr">${k + 1}. ${esc(x.title)}</span></a></li>`).join('')}</ol></nav>
        <div class="work-body">
          ${strip(w, i)}
          <div class="info">
            <h1 tabindex="-1" data-in style="--d:2">${esc(w.title)}</h1>
            <p class="lead" data-in style="--d:3">${esc(w.kind)}. Робота ${i + 1} з ${N}</p>
            <p data-in style="--d:4">${esc(w.text)}</p>
            <div class="row" data-in style="--d:5">${heart(w)}<button class="round" type="button" data-act="share" data-id="${esc(w.id)}" aria-label="Поділитися">${ico('share')}</button><button class="round" type="button" data-act="zoom" data-id="${esc(w.id)}" data-k="0" aria-label="На весь екран">${ico('zoom')}</button>${w.link ? `<a class="textlink" href="${esc(w.link)}" target="_blank" rel="noopener">${/figma/.test(w.link) ? 'Відкрити у Figma' : 'Відкрити оригінал'}${ico('out')}</a>` : ''}</div>
            <p data-in style="--d:6"><a class="btn go" href="#tsina" data-act="want" data-id="${esc(w.id)}">Хочу таку роботу, ${money(S.price)}</a></p>
          </div>
        </div></article>
        ${nx ? `<a class="next" href="#robota-${esc(nx.id)}" style="${tone(i + 1)}"><span><span>Далі</span><b>${esc(nx.title)}</b></span><img src="${esc(lead(nx)[0].small || lead(nx)[0].src)}" width="${lead(nx)[0].w}" height="${lead(nx)[0].h}" alt="" loading="lazy"></a>`
          : `<a class="next last" href="#tsina" style="--c:${PRICE};--i:var(--choco)"><span><span>Це всі ${robit(N)}</span><b>Ваша буде наступною</b></span><span class="glass">${glass()}</span></a>`}`;
    },

    about: () => `
      <section class="about">
        <div class="about-pic" data-in style="--d:0"><img src="img/mira/bouquet.webp" width="875" height="1408" alt="Мірослава Довженко з букетом білих квітів"></div>
        <div class="about-top"><h1 tabindex="-1" data-in style="--d:1">Про мене</h1>
          <p class="lead" data-in style="--d:2">Студентка-маркетолог, креативний дизайнер та SMM-фахівець. Поєдную естетику, структуру та глибоке розуміння аудиторії в кожному проєкті.</p>
          <blockquote lang="en" data-in style="--d:3">I love aesthetics, fashion, and brands. But most of all, I love working with you.</blockquote>
          <p data-in style="--d:4"><a class="btn go" href="${TG}" target="_blank" rel="noopener">Написати в Telegram</a></p></div>
      </section>
      <section class="can"><h2 data-rise>Що я вмію</h2><dl>
        <div data-rise><dt>Креативний дизайн та інфографіка</dt><dd>Створення візуально привабливих концептів, складних інфографік, що пояснюють суть за секунди, та атмосферних мудбордів.</dd></div>
        <div data-rise><dt>SMM та управління контентом</dt><dd>Розробка стратегій, запуск кампаній, робота з цільовою аудиторією та трендами.</dd></div>
        <div data-rise><dt>Менеджмент та методологія</dt><dd>Досвід роботи менеджером і методистом, побудова структурованих освітніх та робочих процесів.</dd></div></dl></section>
      <section class="path"><div><h2 data-rise>Досвід і навчання</h2>
          <h3 data-rise>SMM-фахівець та контент-дизайнер</h3><p data-rise>Створення візуального стилю для брендів, запуск рекламних кампаній та робота з унікальним контентом.</p>
          <h3 data-rise>Менеджер та методист</h3><p data-rise>Розробка освітніх матеріалів, побудова якісних методологічних процесів та супровід проєктів.</p>
          <h3 data-rise>ІТ СТЕП Університет</h3><p data-rise>Спеціальність «Маркетинг» (дизайнер-маркетолог). Вивчаю цифрові стратегії, поведінку споживачів та сучасні ринкові тренди.</p></div>
        <img data-rise src="img/mira/front.webp" width="832" height="1060" alt="Міра дивиться в камеру" loading="lazy"></section>
      <section class="certs"><h2 data-rise>Сертифікати</h2><ul>
        <li data-rise><button type="button" class="shot" data-act="cert" data-k="0" aria-label="Збільшити сертифікат INSIDE LVMH"><img src="img/mira/cert-lvmh.webp" width="1500" height="1038" alt="Сертифікат INSIDE LVMH на ім’я Miroslava Dovzhenko" loading="lazy"></button><h3>INSIDE LVMH</h3><p>Creation &amp; Branding, Retail &amp; Client Experience. Грудень 2026.</p></li>
        <li data-rise><button type="button" class="shot" data-act="cert" data-k="1" aria-label="Збільшити сертифікат Mate academy"><img src="img/mira/cert-mate.webp" width="1100" height="1088" alt="Сертифікат Mate academy, модуль Design Basics" loading="lazy"></button><h3>Mate academy</h3><p>Модуль Design Basics. Листопад 2025.</p></li></ul></section>
      ${foot()}`,

    price: () => `
      <section class="price">
        <div class="price-form">
          <h1 tabindex="-1" data-in style="--d:0">Одна робота<br><mark>${money(S.price)}</mark></h1>
          <fieldset data-in style="--d:1"><legend>Скільки робіт налити?</legend>
            <div class="qty"><button class="round big" type="button" data-act="qty" data-v="-1" aria-label="Менше">${ico('minus')}</button><output id="qty" aria-live="polite">${order.n}</output><button class="round big" type="button" data-act="qty" data-v="1" aria-label="Більше">${ico('plus')}</button></div></fieldset>
          <fieldset data-in style="--d:2"><legend>Що саме?</legend><div class="chips">${KINDS.map(([k, id]) => { const w = WORKS.find((x) => x.id === id) || WORKS[0], o = lead(w)[0]; return `<button type="button" data-act="kind" data-v="${k}" aria-pressed="${order.kinds.has(k)}"><img src="${esc(o.small || o.src)}" width="${o.w}" height="${o.h}" alt="">${k}</button>`; }).join('')}</div></fieldset>
          <div data-in style="--d:3" id="liked"></div>
        </div>
        <div class="price-side" data-in style="--d:2"><div class="shelf" id="shelf" aria-hidden="true"></div>
          <div class="sum"><p id="sum" aria-live="polite"></p><p class="acts"><a class="btn go" id="send" target="_blank" rel="noopener">Замовити в Telegram</a><button class="textlink" type="button" data-act="copy">${ico('copy')}Скопіювати текст</button></p></div></div>
      </section>${foot()}`,
  };

  const foot = () => `<footer class="foot"><div class="foot-top"><h2 lang="en">Choose me, and I won’t let you down.</h2><p class="acts"><a class="btn go" href="${TG}" target="_blank" rel="noopener">Написати в Telegram</a></p></div>
      <div class="word" aria-hidden="true">${WORD}<span class="glass">${glass()}</span></div>
      <p class="fine"><span>${esc(S.name)}</span><a href="${TG}" target="_blank" rel="noopener">@${esc(S.telegram)}</a></p></footer>`;

  /* ---------- маршрути ---------- */
  function parse() {
    const h = location.hash.slice(1);
    if (h.startsWith('robota-')) { const i = WORKS.findIndex((w) => w.id === h.slice(7)); if (i >= 0) return { page: 'work', i, key: 'work' + i }; }
    if (h === 'pro-mene') return { page: 'about', key: 'about' };
    if (h === 'tsina') return { page: 'price', key: 'price' };
    return { page: 'home', key: 'home', at: h === 'roboty' ? 's-roboty' : '' };
  }
  const groundOf = (r) => (r.page === 'work' ? shade(r.i) : r.page === 'about' ? ABOUT : r.page === 'price' ? PRICE : HOME);
  const titleOf = (r) => ({ home: 'Mira Dovzhenko, дизайнер-маркетолог', about: 'Про мене, Mira Dovzhenko', price: `Одна робота ${money(S.price)}, Mira Dovzhenko` }[r.page] || `${WORKS[r.i].title}, Mira Dovzhenko`);
  let now = null, homeY = 0;
  const main = $('#main'), root = document.documentElement;

  function mount(r, first) {
    main.innerHTML = pages[r.page](r); root.dataset.page = r.page; document.title = titleOf(r);
    root.style.setProperty('--ground', groundOf(r)); root.style.setProperty('--ink', r.page === 'work' && dark(r.i) ? 'var(--milk)' : 'var(--choco)');
    $('meta[name="theme-color"]').content = groundOf(r);
    $$('[data-nav]').forEach((a) => { const on = a.dataset.nav === (r.page === 'work' ? 'works' : r.page === 'home' && r.at ? 'works' : r.page); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    if (r.page === 'price') paintPrice();
    $$('[data-strip]', main).forEach(watchStrip); watchRise();
    if (r.page === 'home') stirWhenReady();
    if (r.page === 'home') { if (r.at) scrollTo(0, topOf(r.at)); else scrollTo(0, !first && now?.page === 'work' ? homeY : 0); if (now?.page === 'work') { const t = $$('.tile, .post')[now.i]; if (t) { const b = t.getBoundingClientRect(); if (b.bottom < 80 || b.top > innerHeight - 80) t.scrollIntoView({ block: 'center' }); } } }
    else scrollTo(0, 0);
    if (!first) ($('h1[tabindex]', main) || main).focus({ preventScroll: true });
    now = r;
  }
  const topOf = (id) => { const e = document.getElementById(id); return e ? e.getBoundingClientRect().top + scrollY - ($('.bar').offsetHeight - 1) * (innerWidth > 860) : 0; };

  /* ---------- перехід: нова сторінка наливається шаром ---------- */
  const pour = $('#pour'), paths = $$('path', pour);
  let busy = false, wanted = null;
  const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  function wave(y, a, ph, W) { const p = []; for (let k = 0; k <= 14; k++) { const x = (k / 14) * W; p.push([x, y + a * (0.62 * Math.sin((k / 14) * 7.2 + ph) + 0.38 * Math.sin((k / 14) * 13.4 - ph * 1.35))]); } return p; }
  const curve = (p) => p.slice(1).map((q, k) => { const a = p[k]; return `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${((a[0] + q[0]) / 2).toFixed(1)} ${((a[1] + q[1]) / 2).toFixed(1)}`; }).join('') + `L${p[p.length - 1][0].toFixed(1)} ${p[p.length - 1][1].toFixed(1)}`;
  function band(el, lead, tail, a, ph, W) {
    const t = wave(lead, a, ph, W), b = wave(tail, a, ph + 1.7, W).reverse();
    el.setAttribute('d', `M${t[0][0]} ${t[0][1].toFixed(1)}${curve(t)}L${b[0][0]} ${b[0][1].toFixed(1)}${curve(b)}Z`);
  }
  function pourTo(r, up) {
    busy = true; const W = innerWidth, H = innerHeight, A = Math.min(70, H * 0.075), from = H + A * 2, to = -A * 2;
    pour.setAttribute('viewBox', `0 0 ${W} ${H}`); paths[2].style.fill = groundOf(r); pour.classList.add('on');
    const T1 = 560, T2 = 620, gap = 85; let start = 0, swapped = 0;
    const flip = (y) => (up ? y : H - y);
    (function frame(ts) {
      start ||= ts; const t = ts - start; let live = false;
      paths.forEach((el, k) => {
        const lag = k * gap, c = eio(Math.min(1, Math.max(0, (t - lag) / T1)));
        const u = swapped ? eio(Math.min(1, Math.max(0, (ts - swapped - (2 - k) * gap) / T2))) : 0;
        const amp = A * Math.sin(Math.PI * Math.min(1, swapped ? u : c)) + 2;
        band(el, flip(mix(from, to, c)), flip(mix(from, to, u)), amp, ts / 210 + k * 0.9, W);
        if (!swapped || u < 1) live = true;
      });
      if (!swapped && t > T1 + 2 * gap) { mount(wanted || r); wanted = null; swapped = ts; root.classList.add('arrive'); setTimeout(() => root.classList.remove('arrive'), 1500); }
      if (live) requestAnimationFrame(frame);
      else { pour.classList.remove('on'); busy = false; if (wanted) { const n = wanted; wanted = null; route(n); } }
    })(performance.now());
  }
  function route(r) {
    if (busy) { wanted = r; return; }
    if (now && now.key === r.key) { if (r.page === 'home') { scrollTo({ top: r.at ? topOf(r.at) : 0, behavior: calm.matches ? 'auto' : 'smooth' }); now = r; } return; }
    if (now?.page === 'home') homeY = scrollY;
    const back = now && ((r.page === 'home' && now.page !== 'home') || (r.page === 'work' && now.page === 'work' && r.i < now.i));
    if (calm.matches || document.hidden) { main.classList.add('fade'); setTimeout(() => { mount(r); main.classList.remove('fade'); }, 160); } else pourTo(r, !back);
  }
  const onScroll = () => root.classList.toggle('scrolled', scrollY > 12);
  addEventListener('scroll', onScroll, { passive: true });
  history.scrollRestoration = 'manual';
  addEventListener('hashchange', () => { closeViewer(); route(parse()); });

  /* ---------- поява при скролі ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }) : null;
  const watchRise = () => $$('[data-rise]:not(.in)', main).forEach((e) => (io ? io.observe(e) : e.classList.add('in')));

  /* ---------- матчу на головній можна розмішати ---------- */
  function stirWhenReady() {
    const box = $('.glass-live', main); if (!box || calm.matches) return;
    setTimeout(async () => {
      if (!box.isConnected) return; const js = (src) => new Promise((ok, no) => { const t = document.createElement('script'); t.src = src; t.onload = ok; t.onerror = no; document.head.append(t); });
      try { if (!window.stirMatcha) await js('js/stir.js'); if (location.protocol === 'file:' && !window.MATCHA_LOCAL) await js('js/stir-local.js'); const d = window.MATCHA_LOCAL || ['img/matcha-drink.webp', 'img/matcha-shine.webp']; await window.stirMatcha(box, d[0], d[1]); } catch { /* лишиться звичайна картинка */ }
    }, 2700);
  }

  /* ---------- карусель ---------- */
  function watchStrip(s) {
    const tr = $('.track', s), dots = $$('.dots i', s); if (!dots.length) return;
    const upd = () => {
      const li = [...tr.children], mid = tr.scrollLeft + tr.clientWidth / 2, end = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4;
      let k = 0, best = 1e9; li.forEach((e, n) => { const d = Math.abs(e.offsetLeft + e.offsetWidth / 2 - mid); if (d < best) { best = d; k = n; } });
      if (tr.scrollLeft < 4) k = 0; if (end && tr.scrollLeft > 4) k = li.length - 1;
      dots.forEach((d, n) => d.classList.toggle('on', n === k)); s.dataset.k = k;
      $('[data-act=prev]', s).disabled = tr.scrollLeft < 4; $('[data-act=next]', s).disabled = end; s.classList.toggle('fits', tr.scrollWidth <= tr.clientWidth + 4);
    };
    tr.addEventListener('scroll', upd, { passive: true }); new ResizeObserver(upd).observe(tr); upd();
  }
  function step(btn, d) {
    const s = btn.closest('[data-strip]'), tr = $('.track', s), li = [...tr.children], k = Math.min(li.length - 1, Math.max(0, (+s.dataset.k || 0) + d)), e = li[k];
    tr.scrollTo({ left: e.offsetLeft - (tr.clientWidth - e.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' });
  }

  /* ---------- перегляд на весь екран і сторіс ---------- */
  const dlg = $('#viewer'); let vw = null;
  function openViewer(items, k, auto, group) { vw = { items, k, auto: auto && !calm.matches, group }; dlg.showModal(); document.body.classList.add('locked'); drawViewer(); }
  function closeViewer() { if (dlg.open) dlg.close(); }
  dlg.addEventListener('close', () => { document.body.classList.remove('locked'); $('.v-stage', dlg).innerHTML = ''; vw = null; });
  function drawViewer() {
    const { items, k, auto } = vw, o = items[k]; dlg.style.setProperty('--c', o.c); dlg.style.setProperty('--i', o.i);
    dlg.classList.toggle('auto', auto); dlg.classList.remove('hold');
    $('.v-bars', dlg).innerHTML = items.length > 1 ? items.map((_, n) => `<i class="${n < k ? 'done' : n === k ? 'cur' : ''}"><b></b></i>`).join('') : '';
    $('.v-who', dlg).innerHTML = `<img class="ava" src="img/mira/avatar.webp" width="40" height="40" alt=""><span><b>${esc(NICK)}</b><span>${esc(o.label)}</span></span>`;
    $('.v-stage', dlg).innerHTML = `<img src="${esc(o.src)}" width="${o.w}" height="${o.h}" alt="${esc(o.alt)}">`;
    $('.v-foot', dlg).innerHTML = o.work ? `${heart(o.work, 'plain')}<a class="btn go" href="#robota-${esc(o.work.id)}">Відкрити роботу</a>` : '';
    $('.v-prev', dlg).hidden = k === 0; $('.v-next', dlg).hidden = k === items.length - 1 && !auto; $('.v-pause', dlg).hidden = !auto;
    if (items[k + 1]) new Image().src = items[k + 1].src;
  }
  function move(d) { if (!vw) return; const k = vw.k + d; if (k < 0) return; if (k >= vw.items.length) { if (vw.auto) closeViewer(); return; } vw.k = k; drawViewer(); }
  dlg.addEventListener('animationend', (e) => { if (e.animationName === 'bar') move(1); });
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); });
  const stage = $('.v-stage', dlg); let downT = 0;
  stage.addEventListener('pointerdown', () => { downT = performance.now(); dlg.classList.add('hold'); });
  addEventListener('pointerup', () => dlg.classList.remove('hold')); addEventListener('pointercancel', () => dlg.classList.remove('hold'));
  stage.addEventListener('click', (e) => { if (performance.now() - downT > 350 || !vw || vw.items.length < 2) return; move(e.clientX < innerWidth / 3 ? -1 : 1); });
  const frames = (i, label) => WORKS[i].images.map((o) => ({ ...o, work: WORKS[i], label: label || WORKS[i].title, c: shade(i), i: dark(i) ? 'var(--milk)' : 'var(--choco)' }));

  /* ---------- дії ---------- */
  const toastEl = $('#toast'); let tt;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2200); };
  function paintLikes() { $$('[data-count]').forEach((e) => { e.textContent = likes.size || ''; }); $$('[data-act=like]').forEach((b) => b.setAttribute('aria-pressed', likes.has(b.dataset.id))); }
  function setLike(id, on) { on ? likes.add(id) : likes.delete(id); store.set('likes', [...likes]); paintLikes(); if (now?.page === 'price') paintPrice(); }
  function burst(x, y) { if (calm.matches) return; const h = document.createElement('span'); h.className = 'burst'; h.innerHTML = ico('heart'); h.style.left = x + 'px'; h.style.top = y + 'px'; (dlg.open ? dlg : document.body).append(h); h.addEventListener('animationend', () => h.remove()); }
  const message = () => { const L = WORKS.filter((w) => likes.has(w.id)).map((w) => w.title), K = [...order.kinds].map((k) => k.toLowerCase()); return `Привіт, Міро! Хочу замовити ${order.n === 1 ? '1 роботу' : robit(order.n).replace('\u00a0', ' ')}${K.length ? ` (${K.join(', ')})` : ''}. Разом ${order.n * S.price} ${S.currency}.${L.length ? ` Мені сподобались: ${L.join(', ')}.` : ''}`; };
  function paintPrice() {
    $('#qty').textContent = order.n; $('#sum').innerHTML = `${robit(order.n)}, разом <b>${money(order.n * S.price)}</b>`;
    $('[data-act=qty][data-v="-1"]').disabled = order.n <= 1; $('[data-act=qty][data-v="1"]').disabled = order.n >= 12;
    $('#send').href = `${TG}?text=${encodeURIComponent(message())}`;
    const sh = $('#shelf'); while (sh.children.length > order.n) sh.lastChild.remove(); while (sh.children.length < order.n) sh.insertAdjacentHTML('beforeend', `<span>${glass()}</span>`); sh.style.setProperty('--n', order.n);
    const L = WORKS.map((w, i) => [w, i]).filter(([w]) => likes.has(w.id));
    $('#liked').innerHTML = `<h2>Вам сподобалось</h2>${L.length ? `<ul class="liked">${L.map(([w, i]) => `<li style="${tone(i)}"><a href="#robota-${esc(w.id)}" aria-label="${esc(w.title)}"><img src="${esc(lead(w)[0].small || lead(w)[0].src)}" width="${lead(w)[0].w}" height="${lead(w)[0].h}" alt=""></a><button type="button" class="round" data-act="like" data-id="${esc(w.id)}" aria-pressed="true" aria-label="Прибрати ${esc(w.title)}">${ico('x')}</button></li>`).join('')}</ul><p>Ці роботи потраплять у повідомлення, щоб я зрозуміла ваш смак.</p>` : '<p>Натисніть сердечко на роботі, яка подобається. Вона потрапить у повідомлення, і я зрозумію ваш смак.</p>'}`;
  }
  async function copyText(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { const a = document.createElement('textarea'); a.value = t; a.className = 'sr'; document.body.append(a); a.select(); const done = document.execCommand('copy'); a.remove(); toast(done ? ok : 'Не вдалося скопіювати'); } }

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, id = b.dataset.id, w = WORKS.find((x) => x.id === id);
    if (a === 'like') { const on = !likes.has(id); setLike(id, on); if (on) { const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); if (likes.size === 1) toast('Додано. Вподобані чекають у «Ціні»'); } }
    else if (a === 'want') setLike(id, true);
    else if (a === 'prev') step(b, -1); else if (a === 'next') step(b, 1);
    else if (a === 'mode') { mode = b.dataset.m; store.set('mode', mode); $$('[data-act=mode]').forEach((x) => x.setAttribute('aria-pressed', x === b)); const l = $('#list'); l.innerHTML = mode === 'feed' ? feedHTML() : gridHTML(); $$('[data-strip]', l).forEach(watchStrip); watchRise(); }
    else if (a === 'story') { const g = b.dataset.g; seen.add(g); store.set('seen', [...seen]); b.classList.add('seen'); openViewer(WORKS.flatMap((x, i) => (x.group === g ? frames(i, `${g}: ${x.title}`) : [])), 0, true, g); }
    else if (a === 'zoom') { const i = WORKS.indexOf(w), k = b.matches('.shot') ? +b.dataset.k : +(b.closest('.work')?.querySelector('[data-strip]')?.dataset.k || 0); openViewer(frames(i).map((f) => ({ ...f, work: null })), k, false); }
    else if (a === 'cert') openViewer([{ src: 'img/mira/cert-lvmh.webp', w: 1500, h: 1038, alt: 'Сертифікат INSIDE LVMH', label: 'INSIDE LVMH', c: ABOUT, i: 'var(--choco)' }, { src: 'img/mira/cert-mate.webp', w: 1100, h: 1088, alt: 'Сертифікат Mate academy', label: 'Mate academy', c: ABOUT, i: 'var(--choco)' }], +b.dataset.k, false);
    else if (a === 'close') closeViewer(); else if (a === 'v-prev') move(-1); else if (a === 'v-next') move(1);
    else if (a === 'v-pause') { const p = dlg.classList.toggle('paused'); b.innerHTML = ico(p ? 'play' : 'pause'); b.setAttribute('aria-label', p ? 'Продовжити' : 'Пауза'); }
    else if (a === 'qty') { order.n = Math.min(12, Math.max(1, order.n + +b.dataset.v)); store.set('n', order.n); paintPrice(); }
    else if (a === 'kind') { const v = b.dataset.v, on = !order.kinds.has(v); on ? order.kinds.add(v) : order.kinds.delete(v); store.set('kinds', [...order.kinds]); b.setAttribute('aria-pressed', on); paintPrice(); }
    else if (a === 'copy') copyText(message(), 'Текст скопійовано');
    else if (a === 'share') { const u = location.href.split('#')[0] + '#robota-' + id; if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: `${w.title}, Mira Dovzhenko`, url: u }); } catch { /* людина передумала */ } } else copyText(u, 'Посилання скопійовано'); }
  });
  /* у стрічці: один дотик відкриває кадр, подвійний ставить сердечко, як в Instagram */
  let tap = 0, tapEl = null;
  document.addEventListener('click', (e) => {
    const s = e.target.closest('.in-post .shot'); if (!s || !e.isTrusted || !e.detail) return;
    e.stopPropagation(); clearTimeout(tap);
    if (tapEl === s) { tapEl = null; setLike(s.dataset.id, true); burst(e.clientX, e.clientY); return; }
    tapEl = s; tap = setTimeout(() => { tapEl = null; s.click(); }, 270);
  }, true);
  document.addEventListener('visibilitychange', () => dlg.classList.toggle('hold', document.hidden));

  $$('[data-tg]').forEach((a) => { a.href = TG; }); $$('[data-handle]').forEach((e) => { e.textContent = NICK; }); $$('[data-ico]').forEach((e) => { e.innerHTML = ico(e.dataset.ico) + e.innerHTML; });
  mount(parse(), true); paintLikes(); requestAnimationFrame(() => root.classList.add('ready'));
})();
