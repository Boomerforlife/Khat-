/* The footer as a printed poster (after the Strobe Diva footer): a seal, the
   edition and a registration barcode across the top; a post-box red sun; the
   wordmark filling an ink band edge to edge in distressed red; and, standing
   in front of it all, the brush-drawn क. Behind the क a wheel of echoes fans
   out and follows the pointer, every echo on a softer spring than the last,
   so a quick sweep smears into a trail. Click the sun to print it again. */
import gsap from 'gsap';
import { kaMarkup } from './ka.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];

function barcode(svg, digits) {
  let m = '101';
  for (const c of digits) m += EAN_L[+c];
  m += '101';
  const bars = [];
  for (let i = 0; i < m.length;) {
    if (m[i] === '1') { let j = i; while (m[j] === '1') j++; bars.push([i, j - i]); i = j; } else i++;
  }
  svg.setAttribute('viewBox', `0 0 ${m.length} 30`);
  svg.innerHTML = bars.map(([x, w]) => `<rect x="${x}" y="0" width="${w}" height="30"/>`).join('');
  return [...svg.querySelectorAll('rect')];
}

export function setupStrobeFooter(root, { reduce = false, ScrollTrigger } = {}) {
  const stage = root.querySelector('#sdfStage');
  const kaBox = root.querySelector('#sdfKa');
  const sun = root.querySelector('#sdfSun');
  const word = root.querySelector('#sdfWord');
  const text = root.querySelector('#sdfText');
  const band = root.querySelector('.sdf__band');
  const bars = barcode(root.querySelector('#barcode'), '2026061201');

  /* ---- the क and its echoes ---- */
  const N = 6;
  const echoes = [];
  const make = (cls) => {
    const d = document.createElement('div');
    d.className = `echo ${cls}`;
    d.innerHTML = kaMarkup({ ring: false, cls: 'rim' }) + kaMarkup({ ring: false, cls: 'inkd' });
    // a paper rim, like a cut-out pasted on the print
    d.querySelectorAll('.rim__s').forEach((p) => p.setAttribute('stroke-width', '13'));
    return d;
  };
  for (let i = N; i >= 1; i--) { const d = make('echo--' + i); d.style.setProperty('--o', String(0.9 - Math.ceil(i / 2) * 0.22)); kaBox.appendChild(d); echoes[i] = { el: d, x: 0, v: 0 }; }
  const front = make('echo--front');
  kaBox.appendChild(front);

  /* ---- layout: sun behind the क, wordmark fitted to the band ---- */
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const narrow = w < 720;
    const K = Math.min(h * 0.78, w * (narrow ? 0.8 : 0.34));
    kaBox.style.setProperty('--ka', `${K}px`);
    const disc = K * 1.0;
    const kaCenterY = h - K * 0.5 - h * 0.06;
    sun.style.setProperty('--disc', `${disc}px`);
    sun.style.setProperty('--disc-top', `${kaCenterY - disc * 0.62}px`);
    // the wordmark: measured once at 100px, then stretched to fill the band
    text.removeAttribute('transform');
    const bb = text.getBBox();
    const bw = band.clientWidth, bh = band.clientHeight;
    const padX = 16;
    const sx = (bw - padX * 2) / bb.width;
    const sy = clamp((bh * 0.84) / bb.height, sx * 0.8, sx * 1.9);
    const top = (bh - bb.height * sy) / 2 + bh * 0.04;
    text.setAttribute('transform', `translate(${padX - bb.x * sx} ${top - bb.y * sy}) scale(${sx} ${sy})`);
    word.setAttribute('viewBox', `0 0 ${bw} ${bh}`);
  }

  /* ---- springs: the wheel turns after the pointer ---- */
  const STEP = 24;
  let swing = 0, spread = 1, opened = reduce ? 1 : 0, raf = 0, last = 0;
  const target = (i) => {
    const dir = i % 2 ? -1 : 1;
    const k = Math.ceil(i / 2);
    return clamp(dir * k * STEP * spread * opened + swing, -165, 165);
  };
  const paint = () => {
    for (let i = 1; i <= N; i++) {
      const e = echoes[i];
      e.el.style.transform = `rotate(${e.x.toFixed(2)}deg) scale(${(1 + Math.ceil(i / 2) * 0.05 * opened).toFixed(3)})`;
    }
  };
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016); last = now;
    let moving = false;
    for (let i = 1; i <= N; i++) {
      const e = echoes[i];
      const k = 200 / (1 + i * 0.5), zeta = 0.62, c = 2 * zeta * Math.sqrt(k);
      const tg = target(i);
      const a = k * (tg - e.x) - c * e.v;
      e.v += a * dt; e.x += e.v * dt;
      if (Math.abs(e.x - tg) > 0.02 || Math.abs(e.v) > 0.1) moving = true;
    }
    paint();
    if (moving) raf = requestAnimationFrame(tick); else last = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  if (!reduce) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      swing = clamp((nx - 0.5) * 2, -1, 1) * 22;
      spread = clamp(1 + (0.5 - ny) * 0.6, 0.7, 1.3);
      kick();
    });
    stage.addEventListener('pointerleave', () => { swing = 0; spread = 1; kick(); });
  }

  /* ---- entrance: printed when first seen ---- */
  const ents = [...root.querySelectorAll('[data-ent]')];
  const openState = { v: opened };
  function entrance() {
    const tl = gsap.timeline();
    tl.fromTo(ents, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out' }, 0)
      .fromTo(bars, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.5, stagger: 0.012, ease: 'power3.out' }, 0.1)
      .fromTo(sun, { scale: 0.7, y: 30, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 1.1, ease: 'expo.out' }, 0.08)
      .fromTo(text, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.25)
      .fromTo(word, { yPercent: 60 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0.25)
      .fromTo(front, { clipPath: 'inset(0 0 100% 0)', opacity: 1 }, { clipPath: 'inset(0 0 0% 0)', opacity: 1, duration: 0.8, ease: 'power2.inOut' }, 0.4)
      .fromTo(echoes.filter(Boolean).map((e) => e.el), { opacity: 0 }, { opacity: (i, el) => parseFloat(el.style.getPropertyValue('--o')) || 1, duration: 0.2 }, 1.1)
      .fromTo(openState, { v: 0 }, { v: 1, duration: 1.4, ease: 'elastic.out(1, 0.55)', onUpdate: () => { opened = openState.v; kick(); } }, 1.1);
    return tl;
  }

  layout();
  window.addEventListener('resize', () => { layout(); });
  if (reduce) { paint(); return { layout }; }
  gsap.set([...ents, sun, text, front], { opacity: 0 });
  gsap.set(echoes.filter(Boolean).map((e) => e.el), { opacity: 0 });
  ScrollTrigger.create({ trigger: root, start: 'top 70%', once: true, onEnter: () => entrance() });
  sun.addEventListener('click', () => { opened = 0; paint(); entrance(); });
  return { layout };
}
