import './style.css';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';
import { kaMarkup, primeStrokes } from './fx/ka.js';
import { createRise } from './fx/rise.js';
import { createHeatword } from './fx/heatword.js';
import { createCharm } from './fx/charm.js';
import { fillPostmarks, buildStamps } from './fx/paper.js';
import { setupCollageFooter } from './fx/footer.js';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, Flip);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduce = reduceMQ.matches;
reduceMQ.addEventListener('change', () => window.location.reload());
const BASE = import.meta.env.BASE_URL;
const asset = (f) => `${BASE}assets/${f}`;
const C = { paper: '#E6D0AF', marigold: '#E2BE7A', brass: '#C8963E', red: '#B3322B', wax: '#7A2632', maroon: '#5E1F2D' };

/* ---------------------------------------------------------
   Text splitting
   --------------------------------------------------------- */
function splitWords(el, cls = 'kw') {
  const out = [];
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement('span'); s.className = cls; s.textContent = part;
          frag.appendChild(s); out.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  return out;
}
// Devanagari by akshara: a consonant with its conjuncts, nukta, vowel sign and marks stay whole.
const AKSHARA = /[\u0915-\u0939\u0958-\u095F]\u093C?(?:\u094D[\u0915-\u0939\u0958-\u095F]\u093C?)*[\u093E-\u094C\u0962\u0963]*[\u0900-\u0903]?|\s+|./gu;
function splitAksharas(el) {
  const parts = el.textContent.match(AKSHARA) || [];
  el.textContent = '';
  return parts.map((p) => {
    if (/^\s+$/.test(p)) { el.appendChild(document.createTextNode(p)); return null; }
    const s = document.createElement('span'); s.className = 'ak'; s.setAttribute('aria-hidden', 'true'); s.textContent = p;
    el.appendChild(s); return s;
  }).filter(Boolean);
}

/* ---------------------------------------------------------
   Smooth scroll
   --------------------------------------------------------- */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
function scrollToTarget(target, immediate = false) {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, immediate ? { immediate: true } : { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView();
}

fillPostmarks();

/* ---------------------------------------------------------
   Preload: the faces the canvases draw with, and the first images
   --------------------------------------------------------- */
function preload(onProgress) {
  const jobs = [
    document.fonts.load('600 100px "Cormorant Garamond"', 'The Khat Society'),
    document.fonts.load('700 100px "Cormorant Garamond"', 'THE KHAT SOCIETY'),
    document.fonts.load('700 40px "Sahitya"', 'चिट्ठी मिली'),
    document.fonts.load('400 40px "Sahitya"', 'ख़त'),
    document.fonts.load('300 16px "Spectral"', 'Aa'),
    document.fonts.load('400 16px "JetBrains Mono"', 'Aa'),
    ...['mehndi-paisley.jpg', 'jali-band.jpg'].map((f) => new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = asset(f); })),
  ].map((j) => Promise.resolve(j).catch(() => null));
  let done = 0;
  jobs.forEach((j) => j.then(() => onProgress(++done / jobs.length)));
  return Promise.all(jobs);
}

/* ---------------------------------------------------------
   Loader: the क, stroke by stroke → a wax seal → the hill rises
   --------------------------------------------------------- */
const loader = $('#loader');
const mark = $('#loaderMark');
mark.insertAdjacentHTML('beforeend', kaMarkup({ ring: true }));
const strokes = primeStrokes($('#loaderMark .ka'));
const countEl = $('#loaderCount');

// an irregular wax blob, a little bigger than the ring
(function waxBlob() {
  const pts = [], n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 100 + Math.sin(i * 2.7) * 3 + Math.cos(i * 1.3) * 2.5 + (i % 7 === 0 ? 6 : 0);
    pts.push([100 + Math.cos(a) * r, 100 + Math.sin(a) * r]);
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  $('#waxBlob').setAttribute('d', d + 'Z');
  gsap.set('#waxBlob', { scale: 0, svgOrigin: '100 100' });
})();

document.body.classList.add('is-loading');
const fastIntro = !!location.hash; // arriving for a section: a quicker hello
const quickIntro = !reduce && document.documentElement.classList.contains('quick-intro'); // back from the plans page
// restored from the back/forward cache: nothing to replay
window.addEventListener('pageshow', (e) => { if (e.persisted) try { sessionStorage.removeItem('khat-from-plans'); } catch (err) { /* private mode */ } });
let loaded = 0, drawn = 0;
const showCount = () => { countEl.textContent = String(Math.round(Math.min(loaded, drawn) * 100)).padStart(3, '0'); };

const writeTl = gsap.timeline({ paused: true, onUpdate() { drawn = this.progress(); showCount(); } });
strokes.forEach((s, i) => {
  writeTl.to(s.el, { strokeDashoffset: 0, duration: s.t * 0.85, ease: i === strokes.length - 1 ? 'power2.inOut' : 'power1.inOut' }, i ? '+=0.06' : 0.15);
});
// the loader runs quicker than its timings read, so the whole thing takes about 4 s:
// the writing of the क at WRITE_PACE, the seal, coin turn and rising hill at LOADER_PACE
const WRITE_PACE = 1.9, LOADER_PACE = 1.9;
writeTl.timeScale(fastIntro ? 4 : WRITE_PACE);
const written = reduce || quickIntro ? Promise.resolve() : new Promise((res) => writeTl.eventCallback('onComplete', res).play());

Promise.all([preload((p) => { loaded = p; showCount(); }), written]).then(() => {
  setupMenu();
  const heat = setupHero();
  if (reduce) {
    loader.remove();
    document.body.classList.remove('is-loading');
    setupStatic();
    heat && heat.drawStatic();
    return;
  }
  setupChitthi();
  setupHow();
  setupGallery();
  setupKirti();
  setupShop();
  setupRegistry();
  setupFaq();
  setupCollageFooter($('#footer'), { reduce, ScrollTrigger, base: BASE });
  setupHeaderTheme();
  ScrollTrigger.refresh();
  if (quickIntro) openDoors(heat); else exitLoader(heat);
});

/* Back from the plans page: the page waits behind a sealed letter, which opens down the middle
   (the seal splitting with it) onto wherever the visitor was headed. About a second. */
function openDoors(heat) {
  const L = $('#doors .door--l'), R = $('#doors .door--r');
  document.body.classList.remove('is-loading');
  lenis && lenis.start();
  ScrollTrigger.refresh();
  // Lenis still holds the page height from before the sections were built: measure again, then jump
  if (location.hash && $(location.hash)) { lenis && lenis.resize(); scrollToTarget(location.hash, true); }
  heat && heat.start();
  gsap.timeline({ onComplete: () => loader.remove() })
    .fromTo('#doors .door__seal', { scale: 1.14 }, { scale: 1, duration: 0.26, ease: 'power3.in' }, 0)
    .to('#doors .doors__seam', { opacity: 1, duration: 0.12 }, 0.24)
    .to(L, { xPercent: -52, rotation: -2.5, transformOrigin: '0% 100%', duration: 0.78, ease: 'expo.inOut' }, 0.3)
    .to(R, { xPercent: 52, rotation: 2.5, transformOrigin: '100% 100%', duration: 0.78, ease: 'expo.inOut' }, 0.3)
    .to('#doors .doors__seam', { opacity: 0, scaleY: 0, duration: 0.3 }, 0.34)
    .add(heroIntro(heat), 0.5);
}

function exitLoader(heat) {
  const canvas = $('#riseCanvas');
  const rise = createRise(canvas, { colors: [C.paper, C.marigold, C.brass, C.red, C.wax, C.maroon], softness: 0.42, waveHeight: 0.55, waveWidth: 0.28 });
  const p = { v: 0 };
  const ring = $('#loaderMark .ka__ring');
  const tl = gsap.timeline();
  gsap.set(mark, { transformPerspective: 900 });
  tl.timeScale(fastIntro ? 2.6 : LOADER_PACE);
  // the ink turns to wax: the blob floods in, the strokes rise as a marigold impression
  tl.to('.loader__meta', { opacity: 0, duration: 0.3 }, 0)
    .to('#waxBlob', { scale: 1.06, duration: 0.55, ease: 'power3.out' }, 0.05)
    .to(mark, { color: C.marigold, duration: 0.45, ease: 'power1.out' }, 0.12)
    .to(ring, { stroke: C.brass, duration: 0.45 }, 0.12)
    .to('.loader__wax-rim', { opacity: 1, duration: 0.3 }, 0.3)
    // pressed: a squash, then settle
    .to(mark, { scale: 0.93, duration: 0.14, ease: 'power2.in' }, 0.62)
    .to(mark, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)' }, 0.76)
    .to('#waxBlob', { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' }, 0.76)
    // then it turns over, like a coin, and lands as the actual mark
    .to(mark, { rotationY: 90, duration: 0.24, ease: 'power2.in' }, 1.12)
    .set(['#loaderMark .loader__wax', '#loaderMark .ka'], { opacity: 0 }, 1.36)
    .set('#loaderLogo', { opacity: 1 }, 1.36)
    .fromTo(mark, { rotationY: -90 }, { rotationY: 0, duration: 0.6, ease: 'back.out(1.6)', immediateRender: false }, 1.36)
    // the hill of colour rises and takes the page
    .set(canvas, { opacity: 1 }, 1.75)
    .to(p, { v: 1, duration: 1.9, ease: 'power1.inOut', onUpdate: () => rise && rise.draw(p.v) }, 1.75)
    .to(mark, { y: '-8vh', scale: 0.8, opacity: 0, duration: 0.8, ease: 'power2.in' }, 2.45)
    .add(() => {
      if (!rise) loader.style.background = C.maroon;
      heat && heat.start();
    }, 3.05)
    .add(() => {
      rise && rise.dispose();
      loader.remove();
      document.body.classList.remove('is-loading');
      lenis && lenis.start();
      ScrollTrigger.refresh();
      if (location.hash && $(location.hash)) { lenis && lenis.resize(); scrollToTarget(location.hash, true); }
    }, 3.65)
    .add(heroIntro(heat), 2.8);
}

/* ---------------------------------------------------------
   Menu (the nav appears only when asked for)
   --------------------------------------------------------- */
function setupMenu() {
  const btn = $('#menuBtn'), menu = $('#menu'), bar = $('#top-bar');
  const label = $('.top__menu-label');
  let open = false;
  menu.inert = true;
  const tl = gsap.timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .fromTo(menu, { clipPath: 'circle(0% at calc(100% - 70px) 40px)' }, { clipPath: 'circle(150% at calc(100% - 70px) 40px)', duration: reduce ? 0.01 : 0.9, ease: 'expo.inOut' })
    .fromTo('.menu__t', { yPercent: 110 }, { yPercent: 0, duration: reduce ? 0.01 : 0.7, stagger: 0.05, ease: 'expo.out', immediateRender: false }, '-=0.45')
    .from('.menu__list .mono, .menu__aside > *', { opacity: 0, y: 12, duration: 0.4, stagger: 0.03 }, '<+0.1')
    .from('.menu__band', { scaleX: 0, transformOrigin: '0 50%', duration: 0.8, ease: 'expo.out' }, '<');

  const links = $$('.menu__list a');
  function markCurrent() {
    let current = links[0];
    links.forEach((a) => { const sec = $(a.getAttribute('href')); if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.4) current = a; });
    links.forEach((a) => a.setAttribute('aria-current', String(a === current)));
  }
  function toggle(force, viaKeyboard = false) {
    open = typeof force === 'boolean' ? force : !open;
    btn.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    bar.classList.toggle('is-open', open);
    label.textContent = open ? 'Close' : 'Menu';
    if (open) {
      markCurrent();
      lenis && lenis.stop(); tl.timeScale(1).play();
      if (viaKeyboard) setTimeout(() => ($('.menu__list a[aria-current="true"]') || links[0]).focus({ preventScroll: true }), 400);
    } else { lenis && lenis.start(); tl.timeScale(1.6).reverse(); }
  }
  btn.addEventListener('click', (e) => toggle(undefined, e.detail === 0));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { toggle(false); btn.focus(); } });

  $$('[data-nav]').forEach((a) => a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    if (open) { toggle(false); setTimeout(() => scrollToTarget(href), 500); } else scrollToTarget(href);
  }));
}

// The Menu button takes its ground from whatever section sits directly beneath it.
function setupHeaderTheme() {
  const bar = $('#top-bar'), btn = $('#menuBtn');
  let queued = false;
  const update = () => {
    queued = false;
    const r = btn.getBoundingClientRect();
    const prev = btn.style.visibility;
    btn.style.visibility = 'hidden';
    const hit = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).map((el) => el.closest('[data-theme]')).find(Boolean);
    btn.style.visibility = prev;
    if (hit) bar.classList.toggle('on-maroon', hit.dataset.theme === 'maroon');
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  ScrollTrigger.addEventListener('refresh', queue);
  update();
}

/* ---------------------------------------------------------
   Hero: The / Khat / Society, then a flight through the words
   --------------------------------------------------------- */
let charm = { drop: () => {}, start: () => {} };
function setupHero() {
  const canvas = $('#heroCanvas');
  const heat = createHeatword(canvas, {
    reduce,
    align: ['left', 'left', 'left'],
    valign: 'top',
    // on a phone the charm hangs from just under the words
    onLayout: (box) => { const l = box.lines[2]; $('.hero__charm').style.setProperty('--wb', `${Math.round(l.y + l.h)}px`); },
    insets: (W, H) => {
      if (W < 720) return { top: 84, bottom: H * 0.44, left: 20, right: 20 };
      return { top: Math.max(28, H * 0.045), bottom: Math.max(86, H * 0.13), left: Math.max(28, W * 0.04), right: Math.max(W * 0.36, 380) };
    },
  });
  charm = createCharm($('#charm'), { reduce, lenis });
  if (!heat) $('.hero__fly').insertAdjacentHTML('beforeend', '<p class="hero__fallback">The Khat Society</p>');
  if (window.matchMedia('(hover: none)').matches) $('.hero__hint').textContent = 'Touch the words to warm the wax';
  if (!reduce) {
    gsap.set('.hero__tag, .hero__hint, .hero__cue, .charm__note', { opacity: 0, y: 10 });
    // 3D page flythrough: the camera flies into "Khat" and out into the red of the letter
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=140%', pin: '.hero__stage', scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
    });
    const origin = () => {
      const b = heat && heat.box && heat.box.lines[1];
      return b ? `${b.x + b.w * 0.42}px ${b.y + b.h * 0.55}px` : '50% 50%';
    };
    tl.fromTo('.hero__fly', { scale: 1, transformOrigin: origin, rotateX: 0, transformPerspective: 1200 },
      { scale: 11, rotateX: 8, ease: 'power2.in', duration: 1 }, 0)
      .to('.hero__fly', { opacity: 0, duration: 0.35, ease: 'none' }, 0.6)
      .to('.hero__tag, .hero__hint, .hero__cue', { opacity: 0, duration: 0.15 }, 0)
      .to('.hero__charm', { yPercent: -70, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0) // pulled up out of the way
      .fromTo('.hero__under', { scale: 1.3 }, { scale: 1, duration: 1, ease: 'power2.out' }, 0)
      .fromTo('.hero__under span', { opacity: 0, scale: 0.6 }, { opacity: 0.12, scale: 1, duration: 0.6 }, 0.4);
  }
  return heat;
}

function heroIntro(heat) {
  const tl = gsap.timeline();
  if (heat) {
    const r = heat.reveal;
    [0, 1, 2].forEach((i) => tl.to(r, { [i]: 1, duration: 1.15, ease: 'expo.out' }, i * 0.16));
    tl.add(() => heat.burst(0), 0.35);
  }
  charm.drop(tl, 0.4);
  tl.to('.charm__note', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 1.3)
    .to('.hero__tag, .hero__hint, .hero__cue', { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 0.7);
  return tl;
}

/* ---------------------------------------------------------
   01. The letter: चिट्ठी मिली? written in slowly, then the
   whole poster is posted, genie-like, into the slot
   --------------------------------------------------------- */
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
function genie(p, slotY) {
  const N = 26, L = [], R = [];
  const yb = 1 + (slotY - 1) * Math.min(1, p * 2.2);
  const yt = yb * Math.pow(p, 1.55);
  const neck = 0.085;
  for (let i = 0; i <= N; i++) {
    const v = i / N;
    const y = yt + (yb - yt) * v;
    let k = clamp01(p * 2 - (1 - v) * 0.95);
    k = k * k * (3 - 2 * k);
    const hw = 0.5 + (neck - 0.5) * k;
    L.push(`${((0.5 - hw) * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`);
    R.unshift(`${((0.5 + hw) * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`);
  }
  return `polygon(${[...L, ...R].join(',')})`;
}

function setupChitthi() {
  const title = $('.chitthi__title');
  const aks = splitAksharas(title);
  // the text mask: every akshara shows its own slice of one continuous jali
  const fitMask = () => {
    title.style.setProperty('--mw', `${title.scrollWidth}px`);
    aks.forEach((s) => { const off = s.offsetLeft; s.style.backgroundPosition = `${-off}px 0, calc(${-off}px + var(--jx, 0px)) 50%`; });
  };
  fitMask();
  window.addEventListener('resize', fitMask);
  const words = $$('.chitthi__line').flatMap((l) => splitWords(l, 'cw'));
  words.forEach((w) => (w.style.display = 'inline-block'));

  const panel = $('.chitthi__panel');
  const slot = $('.chitthi__slot');
  const slotY = () => { const r = slot.getBoundingClientRect(), s = $('.chitthi').getBoundingClientRect(); return (r.top - s.top + 8) / s.height; };
  const g = { p: 0, jx: 0 };
  const apply = () => {
    panel.style.clipPath = g.p > 0.0005 ? genie(g.p, slotY()) : 'none';
    title.style.setProperty('--jx', `${g.jx}px`);
  };

  gsap.set(aks, { opacity: 0, yPercent: 35, filter: 'blur(14px)' });
  gsap.set(words, { opacity: 0, y: 26, filter: 'blur(8px)' });
  gsap.set('.chitthi__gloss, .chitthi__eyebrow', { opacity: 0, y: 14 });
  gsap.set('.chitthi__postmark', { opacity: 0, scale: 2.2, rotate: -30 });
  gsap.set('.chitthi__stamp', { opacity: 0, y: -40, rotate: -30 });
  gsap.set('.chitthi__tag', { opacity: 0, x: -40 });
  gsap.set('.chitthi__estd', { opacity: 0 });
  gsap.set(slot, { opacity: 0, y: 20 });

  const tl = gsap.timeline({
    defaults: { ease: 'power2.out' },
    scrollTrigger: { trigger: '.chitthi', start: 'top top', end: '+=300%', pin: true, scrub: 1, anticipatePin: 1 },
  });
  tl.to('.chitthi__eyebrow', { opacity: 1, y: 0, duration: 0.6 }, 0)
    .to(aks, { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 1.5, stagger: 0.55 }, 0.3)
    .to('.chitthi__gloss', { opacity: 1, y: 0, duration: 0.8 }, 2.9)
    .to(words, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, stagger: 0.28 }, 3.5)
    .to('.chitthi__postmark', { opacity: 0.55, scale: 1, rotate: 12, duration: 0.5, ease: 'power4.in' }, 4.2)
    .to('.chitthi__stamp', { opacity: 1, y: 0, rotate: -6, duration: 0.7, ease: 'back.out(2)' }, 4.6)
    .to('.chitthi__tag', { opacity: 1, x: 0, duration: 0.8 }, 4.8)
    .to('.chitthi__estd', { opacity: 0.75, duration: 0.6 }, 5)
    .to(g, { jx: -420, duration: 10, ease: 'none', onUpdate: apply }, 0)
    .fromTo('.rail--jali', { backgroundPositionX: '0px' }, { backgroundPositionX: '-900px', duration: 10, ease: 'none' }, 0)
    .fromTo('.rail__track', { xPercent: 0 }, { xPercent: -50, duration: 10, ease: 'none' }, 0)
    // genie: the poster is posted
    .to(slot, { opacity: 1, y: 0, duration: 0.5 }, 6.6)
    .to(g, { p: 1, duration: 3.2, ease: 'power1.in', onUpdate: apply }, 6.8)
    .to('.chitthi__stage', { scaleY: 0.86, yPercent: 8, duration: 3.2, ease: 'power1.in' }, 6.8)
    .to(slot, { scale: 1.06, duration: 0.15, yoyo: true, repeat: 1 }, 9.95)
    .set({}, {}, 10.6);
}

/* ---------------------------------------------------------
   02. How it works
   --------------------------------------------------------- */
/* The post's path is laid out from where the numbers and their text actually sit,
   so the envelope never crosses a text box: on a wide screen it runs level above
   each step's text and only drops to the next number in the gap after it; on a
   phone, where the steps stack, it runs down through the numbers, clear of the
   text beside them. Coordinates are the stage's own pixels. */
function howPathData() {
  const stage = $('.how__stage');
  const W = stage.offsetWidth, H = stage.offsetHeight;
  const at = (el) => { let x = 0, y = 0; for (let e = el; e && e !== stage; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
  const pts = $$('.step').map((st) => {
    const n = $('.step__n', st), [nx, ny] = at(n);
    const [tx] = at($('h3', st));
    return { x: nx + n.offsetWidth / 2, y: ny + n.offsetHeight / 2, textRight: tx + $('h3', st).offsetWidth };
  });
  const f = (v) => v.toFixed(1);
  if (W <= 720) {
    // down the numbers, with a gentle sway that stays inside the number column
    const x = pts[0].x;
    let d = `M${f(x)},0 L${f(x)},${f(pts[0].y)}`;
    pts.forEach((B, i) => {
      const A = pts[i - 1]; if (!A) return;
      const dy = B.y - A.y;
      d += ` C${f(x + 12)},${f(A.y + dy * 0.35)} ${f(x - 12)},${f(A.y + dy * 0.65)} ${f(x)},${f(B.y)}`;
    });
    return { d: `${d} L${f(x)},${f(H)}`, W, H };
  }
  // level runs and S-curves: a rise goes straight to the next number; a drop first
  // runs level past the end of the text under the number it leaves
  const sCurve = (x0, y0, x1, y1) => ` C${f(x0 + (x1 - x0) * 0.5)},${f(y0)} ${f(x0 + (x1 - x0) * 0.5)},${f(y1)} ${f(x1)},${f(y1)}`;
  let d = `M${f(pts[0].x)},${f(pts[0].y)}`;
  for (let i = 1; i < pts.length; i++) {
    const A = pts[i - 1], B = pts[i];
    if (B.y <= A.y) d += sCurve(A.x, A.y, B.x, B.y);
    else {
      const x1 = Math.min(A.textRight + 40, B.x - 36);
      d += ` L${f(x1)},${f(A.y)}` + sCurve(x1, A.y, B.x, B.y);
    }
  }
  const last = pts[pts.length - 1];
  d += sCurve(last.x, last.y, W - 10, 40);
  return { d, W, H };
}
function setupHow() {
  const svg = $('.how__path'), paths = $$('.how__path path');
  const trace = $('#howPathTrace');
  let len = 0;
  const layout = () => {
    const { d, W, H } = howPathData();
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    paths.forEach((p) => p.setAttribute('d', d));
    len = trace.getTotalLength();
    gsap.set(trace, { strokeDasharray: len });
  };
  layout();
  ScrollTrigger.addEventListener('refreshInit', layout);
  const st = { trigger: '.how__stage', start: 'top 75%', end: 'bottom 55%', scrub: 1, invalidateOnRefresh: true };
  gsap.fromTo(trace, { strokeDashoffset: () => len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: st });
  gsap.to('#howEnv', { ease: 'none', scrollTrigger: st, motionPath: { path: '#howPath', align: '#howPath', alignOrigin: [0.5, 0.5], autoRotate: true } });
  gsap.to('.how__lotus', { rotate: 180, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.step').forEach((s) => {
    gsap.from(s.children, { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 80%' } });
    gsap.from($('.step__n', s), { scale: 0, rotate: -90, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 80%' } });
  });
  gsap.from('.how .sec-head > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.how', start: 'top 75%' } });
}

/* ---------------------------------------------------------
   03. The gallery: the whole frame; a piece opens to full size
   --------------------------------------------------------- */
function setupGallery() {
  const cards = $$('.gcard');
  const scrim = $('#gscrim'), close = $('#gclose');
  let open = null, busy = false;

  function show(card) {
    if (busy || open) return;
    busy = true; open = card;
    const state = Flip.getState(card);
    card.classList.add('is-open');
    card.setAttribute('aria-expanded', 'true');
    scrim.classList.add('is-on'); close.classList.add('is-on');
    lenis && lenis.stop();
    Flip.from(state, { duration: 0.7, ease: 'expo.inOut', zIndex: 320, onComplete: () => { busy = false; close.focus({ preventScroll: true }); } });
    gsap.fromTo($$('.gcard__more > *', card), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out', delay: 0.35 });
  }
  function hide() {
    if (busy || !open) return;
    busy = true;
    const card = open;
    const state = Flip.getState(card);
    card.classList.remove('is-open');
    card.setAttribute('aria-expanded', 'false');
    scrim.classList.remove('is-on'); close.classList.remove('is-on');
    Flip.from(state, { duration: 0.6, ease: 'expo.inOut', zIndex: 320, onComplete: () => { busy = false; open = null; lenis && lenis.start(); card.focus({ preventScroll: true }); } });
  }
  cards.forEach((c) => {
    c.addEventListener('click', (e) => { if (e.target.closest('a')) { hide(); return; } if (open !== c) show(c); });
    c.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && open !== c) { e.preventDefault(); show(c); } });
  });
  scrim.addEventListener('click', hide);
  close.addEventListener('click', hide);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) hide(); });

  gsap.from('.gallery__head > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.gallery', start: 'top 70%' } });
  // cleared afterwards: a leftover transform would trap the opened (fixed) card inside its cell
  gsap.from('.gcell', { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.ggrid', start: 'top 82%' } });
}

/* ---------------------------------------------------------
   04. From Kirti: the stamps are stuck down; her words ink in
   --------------------------------------------------------- */
function setupKirti() {
  const stage = $('.kirti__stage');
  const stamps = buildStamps($('#kirtiStamps'), $('.kirti__note').getBoundingClientRect(), asset);
  const words = $$('[data-words]').flatMap((el) => splitWords(el, 'kw'));
  const marks = $$('.kirti mark');
  gsap.set(words, { opacity: 0.14 });
  gsap.set(stamps, { opacity: 0, scale: 1.5 });
  gsap.set('.kirti__sign', { opacity: 0, y: 16 });

  const tl = gsap.timeline({ scrollTrigger: { trigger: '.kirti', start: 'top top', end: '+=110%', pin: stage, scrub: 1, anticipatePin: 1 } });
  tl.to(stamps, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2.2)', stagger: { each: 2.2 / stamps.length } }, 0)
    .to(words, { opacity: 1, duration: 0.3, stagger: 0.16, ease: 'none' }, 1.0);
  // each highlight sweeps once the words under it are inked
  marks.forEach((m) => {
    const first = words.indexOf($('.kw', m));
    tl.to(m, { backgroundSize: '100% 42%', duration: 0.8, ease: 'power2.out' }, 1.0 + first * 0.16 + 0.2);
  });
  tl.to('.kirti__sign', { opacity: 1, y: 0, duration: 0.6 }, '>-0.2').set({}, {}, '+=0.6');
}

/* ---------------------------------------------------------
   05. Shop: panels widen as you pass over them; the Club
   --------------------------------------------------------- */
function wirePanels() {
  const panels = $$('.panel');
  const openPanel = (p) => panels.forEach((x) => x.classList.toggle('is-open', x === p));
  panels.forEach((p) => {
    p.addEventListener('mouseenter', () => openPanel(p));
    p.addEventListener('focusin', () => openPanel(p));
    p.addEventListener('click', () => openPanel(p));
  });
  return panels;
}
function setupShop() {
  const panels = wirePanels();
  gsap.from('.shop .sec-head > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.shop', start: 'top 75%' } });
  gsap.from(panels, { y: 80, opacity: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.panels', start: 'top 82%' } });
  gsap.from('.club > *', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.club', start: 'top 80%' } });
}

/* ---------------------------------------------------------
   06. FAQ: a drum of the work turns as you read
   --------------------------------------------------------- */
function buildCylinder() {
  const ring = $('#cylRing');
  const files = ['print-letter-still-life.jpg', 'print-one-buta.jpg', 'elite-jharokha-letter.jpg', 'textile-bagru.jpg', 'lotus-medallion.jpg',
    'haveli-door.jpg', 'chitthi-mili-postbox.jpg', 'mehndi-paisley.jpg', 'pancha-kamal-saheli.jpg', 'band-mehndi.jpg'];
  const n = files.length, R = 230;
  ring.innerHTML = files.map((f, i) => `<figure style="transform:rotateY(${(360 / n) * i}deg) translateZ(${R}px)"><img src="${asset(f)}" alt="" loading="lazy"></figure>`).join('');
  return ring;
}
function setupFaq() {
  const ring = buildCylinder();
  gsap.set(ring, { rotateX: -8 });
  gsap.fromTo(ring, { rotateY: 0 }, { rotateY: -360, ease: 'none', scrollTrigger: { trigger: '.faq', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  gsap.from('.faq__side > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.faq', start: 'top 75%' } });
  gsap.from('.q', { y: 30, opacity: 0, stagger: 0.07, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.faq__list', start: 'top 80%' } });
  setupDetails();
}
function setupDetails() {
  $$('.q').forEach((d) => {
    const sum = $('summary', d), body = $('.q__a', d);
    sum.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open) {
        gsap.to(body, { height: 0, opacity: 0, duration: 0.45, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      } else {
        d.open = true;
        gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.55, ease: 'power3.out', onComplete: () => ScrollTrigger.refresh() });
      }
    });
  });
}

/* ---------------------------------------------------------
   07. Join the Registry
   --------------------------------------------------------- */
function setupRegistry() {
  const st = { trigger: '.registry', start: 'top 65%' };
  gsap.from('.rt > *', { yPercent: 150, duration: 1.2, stagger: 0.12, ease: 'expo.out', scrollTrigger: st });
  gsap.from('.registry__mark', { y: 20, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: st });
  gsap.from('.registry__mark .seal', { rotate: -140, scale: 0.2, duration: 1.3, ease: 'expo.out', scrollTrigger: st });
  gsap.from('.registry__form > *', { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.registry', start: 'top 60%' } });
  wireRegistryForm();
}

function wireRegistryForm() {
  const form = $('#regForm'), input = $('#regEmail'), err = $('#regErr'), btn = $('#joinBtn');
  // the wax floods in from wherever the pointer came in
  btn.addEventListener('pointerenter', (e) => {
    const r = btn.getBoundingClientRect();
    btn.style.setProperty('--x', `${((e.clientX - r.left) / r.width) * 100}%`);
    btn.style.setProperty('--y', `${((e.clientY - r.top) / r.height) * 100}%`);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      err.textContent = v ? 'That address does not look complete.' : 'An address, so we know where to write.';
      if (!reduce) gsap.fromTo(form, { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.3)' });
      input.focus();
      return;
    }
    err.textContent = '';
    btn.disabled = true;
    // Prototype: kept in this browser only until the studio picks a mailing list.
    try {
      const list = JSON.parse(localStorage.getItem('khat-registry') || '[]');
      if (!list.includes(v)) list.push(v);
      localStorage.setItem('khat-registry', JSON.stringify(list));
    } catch { /* storage may be off; the message still stands */ }
    $('#regAddr').textContent = `Noted for ${v}`;
    sealed();
  });
}

function sealed() {
  const wrap = $('#regFormWrap'), done = $('#regDone');
  const show = () => { wrap.hidden = true; done.hidden = false; };
  if (reduce) { show(); return; }
  const body = $('.sent__body'), folds = $('.sent__fold');
  gsap.timeline()
    .to(wrap, { opacity: 0, y: -16, duration: 0.4, ease: 'power2.in' })
    .add(() => {
      show();
      [body, folds].forEach((el) => { const l = el.getTotalLength(); gsap.set(el, { strokeDasharray: l, strokeDashoffset: l }); });
      gsap.set('.sent__flap', { attr: { points: '10,10 110,-52 210,10' }, opacity: 0 });
      gsap.set('.sent__seal', { scale: 2.2, opacity: 0, svgOrigin: '110 78' });
      gsap.set('.registry__done > p', { opacity: 0, y: 14 });
    })
    .to(body, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' })
    .to(folds, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, '-=0.2')
    .to('.sent__flap', { opacity: 1, duration: 0.1 }, '-=0.1')
    .to('.sent__flap', { attr: { points: '10,10 110,78 210,10' }, duration: 0.6, ease: 'power3.inOut' })
    .to('.sent__seal', { scale: 1, opacity: 1, duration: 0.35, ease: 'power4.in' })
    .to('.sent', { y: 3, duration: 0.08, yoyo: true, repeat: 1 })
    .to('.registry__done > p', { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: 'power3.out' }, '-=0.05');
}

/* ---------------------------------------------------------
   Reduced motion: no pins, no scroll effects, everything in place
   --------------------------------------------------------- */
function setupStatic() {
  const scrim = $('#gscrim'), close = $('#gclose');
  let open = null;
  const hide = () => { if (!open) return; open.classList.remove('is-open'); scrim.classList.remove('is-on'); close.classList.remove('is-on'); open.focus(); open = null; };
  $$('.gcard').forEach((c) => c.addEventListener('click', (e) => {
    if (e.target.closest('a')) { hide(); return; }
    if (open) return;
    open = c; c.classList.add('is-open'); scrim.classList.add('is-on'); close.classList.add('is-on'); close.focus();
  }));
  scrim.addEventListener('click', hide); close.addEventListener('click', hide);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  buildStamps($('#kirtiStamps'), $('.kirti__note').getBoundingClientRect(), asset);
  wirePanels();
  buildCylinder();
  setupDetails();
  wireRegistryForm();
  setupCollageFooter($('#footer'), { reduce, ScrollTrigger, base: BASE });
  setupHeaderTheme();
}
