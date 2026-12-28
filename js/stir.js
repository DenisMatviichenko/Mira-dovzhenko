/* Матчу можна розмішати: проведіть курсором або пальцем по склянці.
   Рухається тільки напій, відблиски скла лишаються на місці. Без WebGL2 або зі спокійним режимом лишається звичайна картинка. */
window.stirMatcha = async (box, A, K) => {
  'use strict';
  const load = async (src) => { const u = src.startsWith('data:') ? src : URL.createObjectURL(await (await fetch(src)).blob()); return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); };
  /* Safari на iPhone може віддати у WebGL ще не розпаковану картинку (чорну), тому спершу малюємо її на звичайному полотні */
  const flat = async (img) => { try { await img.decode(); } catch { /* уже готова */ } const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); return c; };
  const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const [a, k] = await Promise.all([load(A).then(flat), load(K).then(flat)]);
  if (!box.isConnected) return;
  const VS = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform sampler2D A,K,D; uniform float t;
  vec3 lin(vec3 c){ return pow(max(c, vec3(.0005)), vec3(2.2)); }
  float mask(vec2 u){ float s=(u.y-.40)/.53, l=mix(.137,.192,s), r=mix(.845,.790,s), x=(u.x-l)/(r-l);
    return smoothstep(.0,.20,x)*smoothstep(.0,.20,1.-x)*smoothstep(.418,.52,u.y)*smoothstep(.932,.85,u.y); }
  void main(){
    float m = mask(v); if(m<.004) discard;
    vec2 e = (texture(D,v).rg-.5)*.5;
    vec2 w = vec2(sin(v.y*17.+t*.62)+.6*sin(v.y*29.-t*.88+v.x*8.), .8*sin(v.x*11.+t*.5)+.6*sin(v.x*19.-t*.74+v.y*12.))*vec2(.011,.0058);
    vec2 q = v + m*(w - e); q.y = clamp(q.y,.432,.925);
    float s = (q.y-.40)/.53; q.x = clamp(q.x, mix(.137,.192,s)+.022, mix(.845,.790,s)-.022);
    vec3 c = pow(lin(texture(A,q).rgb) + lin(texture(K,v).rgb), vec3(1./2.2)); float al = smoothstep(.0,.10,m); o = vec4(c*al, al);
  }`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = (unit, name, img) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); if (img) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } gl.uniform1i(gl.getUniformLocation(pr, name), unit); };
  tex(0, 'A', a); tex(1, 'K', k); tex(2, 'D');
  /* сітка зміщень: густа рідина, що повільно вертається на місце */
  const W = 22, H = 48, n = W * H, dx = new Float32Array(n), dy = new Float32Array(n), vx = new Float32Array(n), vy = new Float32Array(n), px = new Uint8Array(n * 4).fill(128);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const push = (x, y, fx, fy, r = 0.17) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ax = (i + 0.5) / W - x, ay = ((j + 0.5) / H - y) * 2.59, f = Math.exp(-(ax * ax + ay * ay) / (r * r)); vx[j * W + i] += fx * f; vy[j * W + i] += fy * f; } };
  const swirl = (x, y, s) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ax = (i + 0.5) / W - x, ay = ((j + 0.5) / H - y) * 2.59, f = Math.exp(-(ax * ax + ay * ay) / 0.055) * s; vx[j * W + i] += -ay * f; vy[j * W + i] += (ax * f) / 2.59; } };
  function flow(dt) {
    for (const [d, v, lim] of [[dx, vx, 0.15], [dy, vy, 0.085]]) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const c = j * W + i, l = v[j * W + Math.max(0, i - 1)], r = v[j * W + Math.min(W - 1, i + 1)], u = v[Math.max(0, j - 1) * W + i], b = v[Math.min(H - 1, j + 1) * W + i];
      v[c] += ((l + r + u + b) / 4 - v[c]) * Math.min(1, dt * 7); v[c] = (v[c] - d[c] * dt * 0.9) * Math.exp(-dt * 1.7); d[c] = lim * Math.tanh(((d[c] + v[c] * dt) * Math.exp(-dt * 0.42)) / lim);
    }
    for (let c = 0; c < n; c++) { px[c * 4] = Math.round((dx[c] * 2 + 0.5) * 255); px[c * 4 + 1] = Math.round((dy[c] * 2 + 0.5) * 255); }
    gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
  }
  const at = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; }; let lp = null;
  box.addEventListener('pointermove', (e) => { const [x, y] = at(e), t = e.timeStamp; if (lp && t - lp[2] < 120 && t > lp[2]) { const s = 1000 / (t - lp[2]); push(x, y, Math.max(-2, Math.min(2, (x - lp[0]) * s)) * 0.17, Math.max(-1, Math.min(1, (y - lp[1]) * s)) * 0.17); } lp = [x, y, t]; });
  box.addEventListener('pointerleave', () => { lp = null; });
  box.addEventListener('pointerdown', (e) => { const [x, y] = at(e); swirl(x, Math.max(0.46, Math.min(0.88, y)), 2.6); });
  let on = true, last = 0, raf = 0; const T = gl.getUniformLocation(pr, 't');
  const size = () => { const b = box.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(1, Math.round(b.width * q)); cv.height = Math.max(1, Math.round(b.height * q)); };
  /* самоперевірка: якщо телефон малює напій чорним, прибираємо полотно, і лишається звичайна картинка */
  let dead = false, frame = 0; const dot = new Uint8Array(4);
  const alive = () => !gl.isContextLost() && [[0.5, 0.5], [0.5, 0.6], [0.35, 0.7], [0.6, 0.8]].every(([x, y]) => { gl.readPixels(Math.round(x * cv.width), Math.round((1 - y) * cv.height), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); return dot[3] > 200 && Math.max(dot[0], dot[1], dot[2]) > 70; });
  const stop = () => { dead = true; cancelAnimationFrame(raf); cv.remove(); box.classList.remove('stirs'); };
  cv.addEventListener('webglcontextlost', stop);
  function draw(ts) {
    raf = 0; if (dead) return; if (!box.isConnected) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return; } if (!on || document.hidden) return;
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016); last = ts; flow(dt); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(T, ts / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); if (frame++ % 90 === 0 && !alive()) return stop(); raf = requestAnimationFrame(draw);
  }
  const go = () => { if (!raf && !dead) { last = 0; raf = requestAnimationFrame(draw); } };
  new IntersectionObserver((s) => { on = s[0].isIntersecting; if (on) go(); }).observe(box); new ResizeObserver(size).observe(box); document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  size(); draw(performance.now()); if (dead) return;
  cv.className = 'g-stir'; cv.setAttribute('aria-hidden', 'true'); box.append(cv); box.classList.add('stirs'); go();
};
