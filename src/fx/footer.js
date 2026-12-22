/* The footer as a collage of the desk: pieces of the studio's own work, cut out
   like stickers (a slab of the चिट्ठी मिली poster, the lotus medallion, a haveli
   door and a jharokha cut to their arches, the pancha, kamal and saheli cards,
   the Bagru print, a jali stamp) with Devanagari word stickers, framing the page
   in a U: down the left, along the bottom, up the right. The middle stays open
   for the closing line, the links, and ख़त set large.
   The pieces are slapped on in a sweep round the U when the footer arrives,
   drift with the pointer at their own depth, and ख़त shuffles them again. */
import gsap from 'gsap';

const IMG = {
  'chitthi-mili-postbox.jpg': [736, 1600],
  'lotus-medallion.jpg': [700, 466],
  'mehndi-paisley.jpg': [736, 1600],
  'haveli-door.jpg': [1200, 800],
  'pancha-kamal-saheli.jpg': [1200, 696],
  'print-one-buta.jpg': [1000, 666],
  'print-letter-still-life.jpg': [1000, 666],
  'elite-jharokha-letter.jpg': [1000, 666],
  'textile-bagru.jpg': [1600, 1066],
  'corner-paisley.jpg': [1100, 733],
  'jali-band.jpg': [1600, 1066],
};

/* x, y: top-left in % of the footer; w: % of its width; h (optional): % of its height.
   crop: [x, y, w, h] of the source image, as fractions. side: where it comes in from.
   d: depth, how far it drifts with the pointer. m: the phone layout (none: hidden there). */
const PIECES = [
  // the left column, top to bottom
  { img: 'chitthi-mili-postbox.jpg', x: -1, y: -2, w: 15, h: 34, size: 'auto 228%', pos: '50% 50%', clip: 'polygon(0 0,100% 0,72% 100%,0 100%)', side: 'left', d: 0.35, r: 0, out: true,
    m: { x: -2, y: -1, w: 36, h: 17 } },
  { img: 'lotus-medallion.jpg', crop: [0.235, 0.1, 0.53, 0.8], shape: 'circle', x: -5, y: 19, w: 22, side: 'left', d: 0.55, r: -8, out: true,
    m: { x: -13, y: 9, w: 27 } },
  { img: 'mehndi-paisley.jpg', crop: [0, 0.16, 1, 0.66], x: 0.5, y: 41, w: 13.5, side: 'left', d: 0.9, r: -4, out: true },
  { word: 'प्रिय', tone: 'red', x: 9.5, y: 35, r: -12, side: 'left', d: 1.3 },
  { img: 'haveli-door.jpg', crop: [0.29, 0.03, 0.42, 0.95], shape: 'arch', x: 12, y: 60, w: 10.5, side: 'bottom', d: 0.8, r: 2, out: true },
  { img: 'pancha-kamal-saheli.jpg', crop: [0, 0, 0.31, 0.86], x: -1.5, y: 76, w: 9.5, side: 'left', d: 0.7, r: 7, out: true,
    m: { x: -6, y: 77, w: 24 } },
  // along the bottom
  { word: 'हाथ से', tone: 'gold', x: 18.5, y: 85, r: -9, side: 'bottom', d: 1.4 },
  { img: 'print-one-buta.jpg', crop: [0.25, 0.02, 0.5, 0.75], shape: 'circle', x: 24.5, y: 79, w: 11, side: 'bottom', d: 0.6, r: 0, out: true,
    m: { x: 15, y: 82, w: 30 } },
  { img: 'pancha-kamal-saheli.jpg', crop: [0.335, 0.02, 0.29, 0.86], x: 35, y: 78, w: 8, side: 'bottom', d: 0.85, r: -6, out: true,
    m: { x: 42, y: 80, w: 19 } },
  { img: 'print-letter-still-life.jpg', x: 41.5, y: 81, w: 16, ar: 1.5, side: 'bottom', d: 0.5, r: 3, out: true },
  { word: 'चिट्ठी', tone: 'red', x: 38, y: 89, r: -5, side: 'bottom', d: 1.5,
    m: { x: 4, y: 92 } },
  { img: 'elite-jharokha-letter.jpg', crop: [0.27, 0.02, 0.46, 0.96], shape: 'arch', x: 57.5, y: 74, w: 9, side: 'bottom', d: 0.9, r: -2, out: true,
    m: { x: 60, y: 77, w: 22 } },
  { word: 'डाक', tone: 'tag', x: 62, y: 87, r: 9, side: 'bottom', d: 1.3,
    m: { x: 50, y: 91 } },
  // up the right
  { img: 'textile-bagru.jpg', x: 64, y: 38, w: 36, h: 62, clip: 'polygon(100% 0,100% 100%,0 100%)', side: 'right', d: 0.3, r: 0, out: true, back: true,
    m: { x: 50, y: 62, w: 50, h: 38 } },
  { word: 'स्नेह', tone: 'tag', x: 74, y: 61, r: -14, side: 'right', d: 1.2 },
  { stamp: 'jali-band.jpg', crop: '16% 50%', word: 'ख़त', val: '25', x: 88.5, y: 63, w: 8.5, side: 'right', d: 1, r: -9,
    m: { x: 78, y: 70, w: 20 } },
  { img: 'pancha-kamal-saheli.jpg', crop: [0.665, 0, 0.335, 0.9], x: 83, y: 26, w: 12, side: 'right', d: 0.8, r: 8, out: true,
    m: { x: 80, y: 10, w: 22 } },
  { img: 'corner-paisley.jpg', x: 76, y: -1, w: 24, ar: 1.5, flip: true, blend: true, side: 'top', d: 0.2, r: 0, back: true,
    m: { x: 46, y: -1, w: 56 } },
];

const bgFor = (p) => {
  const url = `url('${p.base}assets/${p.img}')`;
  if (!p.crop) return `background-image:${url};background-size:${p.size || 'cover'};background-position:${p.pos || '50% 50%'}`;
  const [x, y, w, h] = p.crop;
  const px = w < 1 ? (x / (1 - w)) * 100 : 0, py = h < 1 ? (y / (1 - h)) * 100 : 0;
  return `background-image:${url};background-size:${100 / w}% ${100 / h}%;background-position:${px.toFixed(2)}% ${py.toFixed(2)}%`;
};
const aspectOf = (p) => {
  if (p.ar) return p.ar;
  const [iw, ih] = IMG[p.img] || [1, 1];
  if (p.shape === 'circle') return 1;
  if (!p.crop) return iw / ih;
  return (p.crop[2] * iw) / (p.crop[3] * ih);
};

function build(root, base) {
  const box = root.querySelector('#kfCollage');
  box.innerHTML = '';
  // the big grounds (the Bagru slab, the paisley corner) go down first, under everything else
  return [...PIECES].sort((a, b) => (b.back ? 1 : 0) - (a.back ? 1 : 0)).map((src, i) => {
    const p = { ...src, base };
    const el = document.createElement('div');
    el.className = `kp${p.out ? ' kp--out' : ''}${p.word && !p.stamp ? ' kp--word' : ''}${p.blend ? ' kp--blend' : ''}`;
    let inner;
    if (p.stamp) {
      inner = `<div class="pstamp kp__stamp" style="--c:#5E1F2D"><div class="pstamp__in">
        <img src="${base}assets/${p.stamp}" alt="" loading="lazy" style="object-position:${p.crop}">
        <div class="pstamp__row"><span>${p.word}</span><b>${p.val}</b></div></div></div>`;
    } else if (p.word) {
      inner = `<span class="kw kw--${p.tone}" lang="hi">${p.word}</span>`;
    } else {
      const shape = p.shape ? ` kp__in--${p.shape}` : '';
      const clip = p.clip ? `clip-path:${p.clip};` : '';
      const sizing = p.h ? 'height:100%;' : `aspect-ratio:${aspectOf(p).toFixed(3)};`;
      inner = `<div class="kp__in${shape}${p.flip ? ' kp__in--flip' : ''}" style="${sizing}${clip}${bgFor(p)}"></div>`;
    }
    el.innerHTML = `<div class="kp__body">${inner}</div>`;
    box.appendChild(el);
    return { el, body: el.firstElementChild, p, i };
  });
}

export function setupCollageFooter(root, { reduce = false, ScrollTrigger, base = '/' } = {}) {
  const pieces = build(root, base);
  let narrow = null;

  function place() {
    const n = window.innerWidth < 720;
    if (n === narrow) return;
    narrow = n;
    pieces.forEach(({ el, p }) => {
      const L = n ? p.m : p;
      el.hidden = !L;
      if (!L) return;
      const w = L.w ?? p.w, h = L.h ?? (n ? undefined : p.h);
      el.style.left = `${L.x}%`;
      el.style.top = `${L.y}%`;
      el.style.width = w != null ? `${w}%` : '';
      el.style.height = h != null ? `${h}%` : '';
      el.classList.toggle('kp--tall', h != null);
    });
  }
  place();
  window.addEventListener('resize', place);

  // the order they are stuck on: down the left, along the bottom, up the right
  const path = ({ p }) => (p.side === 'left' ? p.y / 100 : p.side === 'bottom' ? 1 + p.x / 100 : p.side === 'right' ? 2 + (100 - p.y) / 100 : 3);
  const order = [...pieces].sort((a, b) => path(a) - path(b));
  const from = (p) => (p.side === 'left' ? { xPercent: -130 } : p.side === 'right' ? { xPercent: 130 } : p.side === 'top' ? { yPercent: -130 } : { yPercent: 140 });
  const ents = [...root.querySelectorAll('[data-ent]')];
  const khat = [...root.querySelectorAll('.kf__khat span')];

  pieces.forEach(({ body, p }) => gsap.set(body, { rotation: p.r }));
  if (reduce) return { place };

  function slapOn(shuffle = false) {
    const tl = gsap.timeline();
    order.forEach(({ body, p }, k) => {
      const spin = (k % 2 ? 1 : -1) * (14 + (k * 7) % 16);
      const r = shuffle ? p.r + gsap.utils.random(-6, 6) : p.r;
      tl.fromTo(body, { ...from(p), rotation: p.r + spin, scale: p.word ? 1.6 : 1, opacity: 0 },
        { xPercent: 0, yPercent: 0, rotation: r, scale: 1, opacity: 1, duration: p.word ? 0.55 : 0.85, ease: p.word ? 'back.out(2.2)' : 'back.out(1.3)' }, 0.05 + k * 0.045);
    });
    return tl;
  }

  gsap.set(order.map((o) => o.body), { opacity: 0 });
  gsap.set(ents, { opacity: 0, y: 18 });
  gsap.set(khat, { yPercent: 40, opacity: 0 });
  ScrollTrigger.create({
    trigger: root, start: 'top 75%', once: true,
    onEnter: () => {
      slapOn();
      gsap.to(ents, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'expo.out', delay: 0.2 });
      gsap.to(khat, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: 'expo.out', delay: 0.45 });
    },
  });

  // each piece drifts with the pointer, the nearer ones further
  const movers = pieces.map(({ el, p }) => ({ p, x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }) }));
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = root.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2, ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    movers.forEach((m) => { m.x(-nx * 16 * m.p.d); m.y(-ny * 11 * m.p.d); });
  });
  root.addEventListener('pointerleave', () => movers.forEach((m) => { m.x(0); m.y(0); }));

  // ख़त: shuffle the desk
  root.querySelector('#kfKhat').addEventListener('click', () => {
    gsap.fromTo(khat, { yPercent: 0 }, { yPercent: -12, duration: 0.18, yoyo: true, repeat: 1, stagger: 0.06, ease: 'power2.out' });
    slapOn(true);
  });
  return { place };
}
