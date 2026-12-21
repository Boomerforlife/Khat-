/* The hero wordmark as a heat map (after Bencho's Heat Word).
   The words sit cool and quiet on the maroon ground; wherever the pointer moves,
   heat builds and the letters glow through the brand's fire ramp
   (wax → post-box red → brass → marigold → cotton rag), then cool again.
   When nobody is touching it, a slow "ghost hand" keeps a little warmth moving.

   Each line is packed into its own colour channel of one mask texture (drawn
   with 'lighter'), so three lines cost one texture and the reveal can lift each
   line out of its own clip, the bold typography reveal. */

const VERT = 'attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = vec2(aPos.x * .5 + .5, .5 - aPos.y * .5); gl_Position = vec4(aPos, 0., 1.); }';
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSharp, uSoft, uHeat;
uniform vec3 uReveal, uTop, uBot;
uniform vec3 uBg, uCool;
uniform vec2 uRes;
uniform float uTime;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 ramp(float t){
  vec3 c0 = uCool, c1 = vec3(.557,.169,.239), c2 = vec3(.702,.196,.169), c3 = vec3(.784,.588,.243), c4 = vec3(.886,.745,.478), c5 = vec3(.957,.925,.867);
  if (t < .22) return mix(c0, c1, t / .22);
  if (t < .45) return mix(c1, c2, (t - .22) / .23);
  if (t < .68) return mix(c2, c3, (t - .45) / .23);
  if (t < .86) return mix(c3, c4, (t - .68) / .18);
  return mix(c4, c5, (t - .86) / .14);
}
// one line of type, lifted out of its own clip as r goes 0 → 1
vec2 line(float r, float top, float bot, int ch){
  float h = bot - top;
  float sy = vUv.y + (1. - r) * h * 1.08;
  if (sy > bot || vUv.y < top - h * .2) return vec2(0.);
  vec2 s = vec2(vUv.x, sy);
  vec4 a = texture2D(uSharp, s), b = texture2D(uSoft, s);
  return ch == 0 ? vec2(a.r, b.r) : ch == 1 ? vec2(a.g, b.g) : vec2(a.b, b.b);
}
void main(){
  vec2 m = max(max(line(uReveal.x, uTop.x, uBot.x, 0), line(uReveal.y, uTop.y, uBot.y, 1)), line(uReveal.z, uTop.z, uBot.z, 2));
  float sharp = m.x, soft = m.y;
  float heat = texture2D(uHeat, vUv).r;
  float t = clamp(heat * (.45 + soft * .85), 0., 1.);
  vec3 col = ramp(t);
  float glow = soft * smoothstep(.06, .7, heat) * .9;
  float a = max(sharp, glow);
  vec3 outc = mix(uBg, col, a);
  outc += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * (5. / 255.);
  gl_FragColor = vec4(outc, 1.);
}`;

const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

export function createHeatword(canvas, { lines = ['The', 'Khat', 'Society'], align = ['left', 'center', 'right'], valign = 'center', onLayout = null, bg = '#5E1F2D', cool = '#9C6B6B', font = '"Cormorant Garamond"', weight = 600, reduce = false, insets = () => ({ top: 96, right: 40, bottom: 96, left: 40 }) } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return null;

  /* ---- programme ---- */
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ['uSharp', 'uSoft', 'uHeat', 'uReveal', 'uTop', 'uBot', 'uBg', 'uCool', 'uRes', 'uTime'].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
  gl.uniform3fv(U.uBg, hex(bg)); gl.uniform3fv(U.uCool, hex(cool));

  const mkTex = (unit) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const tex = { sharp: mkTex(0), soft: mkTex(1), heat: mkTex(2) };
  gl.uniform1i(U.uSharp, 0); gl.uniform1i(U.uSoft, 1); gl.uniform1i(U.uHeat, 2);
  const upload = (unit, t, src) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };

  /* ---- type layout + masks ---- */
  const sharpC = document.createElement('canvas'), softC = document.createElement('canvas');
  const heatC = document.createElement('canvas'); const hx = heatC.getContext('2d');
  const reveal = [reduce ? 1 : 0, reduce ? 1 : 0, reduce ? 1 : 0];
  let W = 0, H = 0, dpr = 1, box = null, tops = [0, 0, 0], bots = [0, 0, 0];
  const HS = 0.25; // heat field resolution

  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const ins = insets(W, H);
    const bw = W - ins.left - ins.right, bh = H - ins.top - ins.bottom;
    const c = sharpC.getContext('2d');
    // measure at 100px, then scale to fill the box by width and by height
    c.font = `${weight} 100px ${font}`;
    const ms = lines.map((l) => c.measureText(l));
    const asc = Math.max(...ms.map((m) => m.actualBoundingBoxAscent)), desc = Math.max(...ms.map((m) => m.actualBoundingBoxDescent));
    const gap = 0.02; // lines nearly touching, as set type stacks
    const lh = (asc + desc * 0.35) * (1 + gap);
    const sW = bw / Math.max(...ms.map((m) => m.actualBoundingBoxLeft + m.actualBoundingBoxRight));
    const sH = bh / (lh * lines.length - lh * gap + desc * 0.65);
    const s = Math.min(sW, sH) * 100;
    const k = s / 100;
    const blockH = (lh * lines.length - lh * gap + desc * 0.65) * k;
    const y0 = ins.top + (valign === 'top' ? 0 : (bh - blockH) / 2);
    box = { s, lines: [] };
    [sharpC, softC].forEach((cv) => { cv.width = canvas.width; cv.height = canvas.height; });
    const blur = Math.max(6, s * 0.075) * dpr;
    [[sharpC, 0], [softC, blur]].forEach(([cv, b]) => {
      const x = cv.getContext('2d');
      x.clearRect(0, 0, cv.width, cv.height);
      x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height);
      x.globalCompositeOperation = 'lighter';
      x.filter = b ? `blur(${b}px)` : 'none';
      x.font = `${weight} ${s * dpr}px ${font}`;
      x.textBaseline = 'alphabetic';
      lines.forEach((l, i) => {
        const m = ms[i];
        const lw = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * k;
        const base = y0 + asc * k + i * lh * k;
        const left = align[i] === 'left' ? ins.left : align[i] === 'right' ? W - ins.right - lw : ins.left + (bw - lw) / 2;
        x.fillStyle = ['#ff0000', '#00ff00', '#0000ff'][i];
        x.fillText(l, (left + m.actualBoundingBoxLeft * k) * dpr, base * dpr);
        tops[i] = (base - asc * k) / H; bots[i] = (base + desc * k) / H;
        box.lines[i] = { x: left, y: base - asc * k, w: lw, h: (asc + desc) * k, base };
      });
      x.filter = 'none'; x.globalCompositeOperation = 'source-over';
    });
    upload(0, tex.sharp, sharpC); upload(1, tex.soft, softC);
    heatC.width = Math.max(2, Math.round(W * HS)); heatC.height = Math.max(2, Math.round(H * HS));
    hx.fillStyle = '#000'; hx.fillRect(0, 0, heatC.width, heatC.height);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    onLayout && onLayout(box, W, H);
  }

  /* ---- heat ---- */
  const radius = () => Math.min(W, H) * 0.13 * HS;
  function stamp(x, y, power) {
    const r = radius();
    const g = hx.createRadialGradient(x * HS, y * HS, 0, x * HS, y * HS, r);
    g.addColorStop(0, `rgba(255,255,255,${power})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    hx.fillStyle = g; hx.beginPath(); hx.arc(x * HS, y * HS, r, 0, Math.PI * 2); hx.fill();
  }
  function trail(a, b, power) {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const step = Math.max(4, radius() / HS / 4);
    const n = Math.min(40, Math.ceil(d / step));
    for (let i = 1; i <= n; i++) stamp(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, power);
  }

  const pointer = { x: -1e4, y: -1e4, last: null, moved: -1e9 };
  function onMove(e) {
    const r = canvas.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (p.y < 0 || p.y > r.height) { pointer.last = null; return; }
    pointer.x = p.x; pointer.y = p.y; pointer.moved = performance.now();
  }
  window.addEventListener('pointermove', onMove, { passive: true });

  // the ghost hand: a slow figure-eight across the words while no one is touching them
  const ghost = { on: true, x: 0, y: 0, last: null };
  const sweeps = []; // scripted passes (the intro burst)

  let raf = 0, running = false, t0 = performance.now(), visible = true;
  function frame(now) {
    raf = running ? requestAnimationFrame(frame) : 0;
    if (!visible || !box) return;
    const t = (now - t0) / 1000;
    // cool everything a little
    hx.globalCompositeOperation = 'source-over';
    hx.fillStyle = 'rgba(0,0,0,0.028)'; hx.fillRect(0, 0, heatC.width, heatC.height);
    hx.globalCompositeOperation = 'lighter';
    // the real hand
    const live = now - pointer.moved < 1800;
    if (live) {
      const p = { x: pointer.x, y: pointer.y };
      if (pointer.last) trail(pointer.last, p, 0.16); else stamp(p.x, p.y, 0.16);
      pointer.last = p;
    } else pointer.last = null;
    // the ghost, only when the hand is away
    if (!live && ghost.on && sweeps.length === 0) {
      const L = box.lines, top = L[0].y, bot = L[2].y + L[2].h;
      const p = { x: W * (0.5 + 0.42 * Math.sin(t * 0.37)), y: top + (bot - top) * (0.5 + 0.45 * Math.sin(t * 0.61 + 1.3)) };
      if (ghost.last) trail(ghost.last, p, 0.11); ghost.last = p;
    } else ghost.last = null;
    // scripted sweeps
    for (let i = sweeps.length - 1; i >= 0; i--) {
      const s = sweeps[i]; const k = Math.min(1, (now - s.start) / s.dur);
      if (k < 0) continue;
      const e = 1 - Math.pow(1 - k, 2);
      const p = { x: s.x0 + (s.x1 - s.x0) * e, y: s.y + Math.sin(e * Math.PI * 2) * s.wob };
      if (s.last) trail(s.last, p, s.power); s.last = p;
      if (k >= 1) sweeps.splice(i, 1);
    }
    upload(2, tex.heat, heatC);
    gl.uniform3f(U.uReveal, reveal[0], reveal[1], reveal[2]);
    gl.uniform3f(U.uTop, tops[0], tops[1], tops[2]);
    gl.uniform3f(U.uBot, bots[0], bots[1], bots[2]);
    gl.uniform1f(U.uTime, t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(canvas);
  let rt = 0;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { layout(); if (!running) drawStatic(); }, 120); };
  window.addEventListener('resize', onResize);

  function drawStatic() {
    // a still frame: a little warmth resting on the words
    if (!box) return;
    hx.globalCompositeOperation = 'source-over'; hx.fillStyle = '#000'; hx.fillRect(0, 0, heatC.width, heatC.height);
    hx.globalCompositeOperation = 'lighter';
    const L = box.lines;
    trail({ x: L[1].x, y: L[1].y + L[1].h * 0.55 }, { x: L[1].x + L[1].w, y: L[1].y + L[1].h * 0.45 }, 0.25);
    upload(2, tex.heat, heatC);
    gl.uniform3f(U.uReveal, reveal[0], reveal[1], reveal[2]);
    gl.uniform3f(U.uTop, tops[0], tops[1], tops[2]); gl.uniform3f(U.uBot, bots[0], bots[1], bots[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  layout();
  return {
    reveal,
    get box() { return box; },
    layout,
    start() { if (reduce) { drawStatic(); return; } if (!running) { running = true; t0 = performance.now(); raf = requestAnimationFrame(frame); } },
    stop() { running = false; cancelAnimationFrame(raf); raf = 0; },
    drawStatic,
    /** A fast pass of heat along each line: the words catch, one after another. */
    burst(delay = 0) {
      if (!box) return;
      const now = performance.now() + delay;
      box.lines.forEach((l, i) => sweeps.push({
        start: now + i * 260, dur: 1100, x0: l.x - 40, x1: l.x + l.w + 40, y: l.y + l.h * 0.55, wob: l.h * 0.12, power: 0.22, last: null,
      }));
    },
  };
}
