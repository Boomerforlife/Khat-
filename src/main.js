import './style.css';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';
import { createHero } from './hero3d.js';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduce = reduceMQ.matches;
// A change to Reduce Motion mid-visit rebuilds the page in the matching mode.
reduceMQ.addEventListener('change', () => window.location.reload());

const BASE = import.meta.env.BASE_URL;
const asset = (f) => `${BASE}assets/${f}`;

/* ---------------------------------------------------------
   Text splitting (keeps words together so lines wrap well)
   --------------------------------------------------------- */
function splitChars(el) {
  const targets = el.querySelectorAll('.line').length ? el.querySelectorAll('.line') : [el];
  const chars = [];
  targets.forEach((t) => {
    const words = t.textContent.trim().split(/\s+/);
    t.textContent = '';
    t.setAttribute('aria-label', words.join(' '));
    words.forEach((w, i) => {
      const ws = document.createElement('span'); ws.className = 'w'; ws.setAttribute('aria-hidden', 'true');
      [...w].forEach((c) => { const cs = document.createElement('span'); cs.className = 'ch'; cs.textContent = c; ws.appendChild(cs); chars.push(cs); });
      t.appendChild(ws);
      if (i < words.length - 1) t.appendChild(document.createTextNode(' '));
    });
  });
  return chars;
}
function splitWords(el, cls = 'wd') {
  const out = [];
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement('span'); s.className = cls; s.style.display = 'inline-block'; s.textContent = part;
          frag.appendChild(s); out.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  return out;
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
function scrollToTarget(target) {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView();
}

/* ---------------------------------------------------------
   Preload (fonts + the images the 3D scene paints with)
   --------------------------------------------------------- */
const heroImages = {
  stillLife: 'print-letter-still-life.jpg', buta: 'print-one-buta.jpg', jharokha: 'elite-jharokha-letter.jpg',
  chitthi: 'chitthi-mili-postbox.jpg', bagru: 'textile-bagru.jpg', lotus: 'lotus-medallion.jpg',
  haveli: 'haveli-door.jpg', postmark: 'postmark-calcutta.jpg',
};
function preload(onProgress) {
  const fontJobs = [
    '500 40px "Cormorant Garamond"', 'italic 500 40px "Cormorant Garamond"', 'italic 400 40px "Cormorant Garamond"',
    '40px "Tiro Devanagari Hindi"', '300 16px "Spectral"', '500 16px "IBM Plex Mono"',
  ].map((f) => document.fonts.load(f, f.includes('Tiro') ? 'कख़त' : 'Aa').catch(() => null));
  const imgs = {};
  const imgJobs = Object.entries(heroImages).map(([k, f]) => new Promise((res) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { imgs[k] = im; res(); };
    im.onerror = () => res();
    im.src = asset(f);
  }));
  const jobs = [...fontJobs, ...imgJobs];
  let done = 0;
  jobs.forEach((j) => j.then(() => onProgress(++done / jobs.length)));
  return Promise.all(jobs).then(() => imgs);
}

/* ---------------------------------------------------------
   Loader
   --------------------------------------------------------- */
const loader = $('#loader');
const ring = $('.loader__ring circle');
const countEl = $('#loaderCount');
const shown = { v: 0 };
const RING = 603;

function setCount(p) {
  gsap.to(shown, {
    v: p, duration: 0.6, ease: 'power2.out', overwrite: true,
    onUpdate() {
      countEl.textContent = String(Math.round(shown.v * 100)).padStart(3, '0');
      ring.style.strokeDashoffset = RING * (1 - shown.v);
    },
  });
}

document.body.classList.add('is-loading');
const loaderIn = reduce ? null : gsap.timeline()
  .from('.loader__seal .seal', { scale: 0, rotate: -120, duration: 1.1, ease: 'expo.out' })
  .from('.loader__meta span, .loader__line', { y: 14, opacity: 0, stagger: 0.08, duration: 0.6, ease: 'power3.out' }, '-=0.6');

const minTime = new Promise((r) => setTimeout(r, reduce ? 0 : 1600));

Promise.all([preload(setCount), minTime]).then(([imgs]) => {
  const hero = createHero($('#heroCanvas'), imgs, { reduce });
  setupMenu();
  if (reduce) {
    setupHeaderTheme();
    hero.render();
    window.addEventListener('resize', () => hero.render());
    loader.remove();
    document.body.classList.remove('is-loading');
    setupRegistry();
    return;
  }
  setupHero(hero);
  setupNote();
  setupGallery();
  setupShop();
  setupHow();
  setupFaq();
  setupRegistry();
  setupFooter();
  setupHeaderTheme(); // after every pin exists, so its start/end account for pin spacing
  exitLoader(hero);
});

function exitLoader(hero) {
  setCount(1);
  hero.start();
  const tl = gsap.timeline({ delay: 0.55 });
  tl.to('.loader__seal .seal', { scale: 1.14, duration: 0.18, ease: 'power2.in' })
    .to('.loader__seal .seal', { scale: 1, duration: 0.5, ease: 'expo.out' })
    .to('.loader__meta, .loader__line, .loader__ring', { opacity: 0, duration: 0.3 }, '<')
    // the flap lifts like an envelope opening
    .to('.loader__flap', { rotateX: 180, duration: 0.9, ease: 'power3.inOut' }, '-=0.1')
    .to('.loader__seal', { y: '-30vh', scale: 0.3, opacity: 0, duration: 0.7, ease: 'power3.in' }, '<+0.1')
    .to(loader, { yPercent: 100, duration: 1.0, ease: 'expo.inOut' }, '-=0.25')
    .add(() => {
      loader.remove();
      document.body.classList.remove('is-loading');
      lenis && lenis.start();
      ScrollTrigger.refresh();
    })
    .add(heroIntro(hero), '-=0.75');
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

  // Mark the section the reader is in, so the menu shows where they are in the story.
  const links = $$('.menu__list a');
  function markCurrent() {
    let current = links[0];
    links.forEach((a) => {
      const sec = $(a.getAttribute('href'));
      if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.4) current = a;
    });
    links.forEach((a) => a.setAttribute('aria-current', String(a === current)));
  }

  function toggle(force, viaKeyboard = false) {
    open = typeof force === 'boolean' ? force : !open;
    btn.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    bar.classList.toggle('is-open', open);
    label.textContent = open ? 'Close' : 'Menu';
    if (open) markCurrent();
    if (open) {
      lenis && lenis.stop(); tl.timeScale(1).play();
      // keyboard users land on the current section; a mouse click leaves focus on the button
      if (viaKeyboard) setTimeout(() => ($('.menu__list a[aria-current="true"]') || links[0]).focus({ preventScroll: true }), 400);
    }
    else { lenis && lenis.start(); tl.timeScale(1.6).reverse(); }
  }
  btn.addEventListener('click', (e) => toggle(undefined, e.detail === 0)); // detail 0 = Enter/Space, not a pointer
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { toggle(false); btn.focus(); } });

  $$('[data-nav]').forEach((a) => a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    if (open) { toggle(false); setTimeout(() => scrollToTarget(href), 500); }
    else scrollToTarget(href);
  }));
}

// The header takes the colour of whatever section sits directly beneath it. Probing the
// page under the bar (rather than precomputing trigger positions) stays exact through
// pinned sections and horizontal scroll.
function setupHeaderTheme() {
  const bar = $('#top-bar');
  const btn = $('#menuBtn');

  // Past the hero, the mark steps away and only the Menu button stays.
  ScrollTrigger.create({
    trigger: '#note', start: 'top 70%',
    onEnter: () => bar.classList.add('is-past'),
    onLeaveBack: () => bar.classList.remove('is-past'),
  });

  // The button takes its ground from whatever sits directly beneath it.
  let queued = false;
  const update = () => {
    queued = false;
    const r = btn.getBoundingClientRect();
    const prev = btn.style.visibility;
    btn.style.visibility = 'hidden'; // let the probe see through the button itself
    const hit = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      .map((el) => el.closest('[data-theme]')).find(Boolean);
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
   1. HERO
   --------------------------------------------------------- */
let heroChars = [];
function heroIntro(hero) {
  heroChars = splitChars($('.hero__title'));
  const tl = gsap.timeline();
  tl.to(hero.state, { intro: 1, duration: 2.4, ease: 'expo.out' }, 0)
    .from(heroChars, { yPercent: 110, rotateX: -80, opacity: 0, duration: 1.1, stagger: 0.022, ease: 'expo.out', transformOrigin: '50% 100%' }, 0.15)
    .from('.hero__eyebrow, .hero__lede, .hero__ctas > *', { y: 22, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.6)
    .from('.hero__corner--tl', { xPercent: -30, yPercent: -30, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.2)
    .from('.hero__corner--br', { xPercent: 30, yPercent: 30, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.2)
    .from('.hero__cue, .hero__stamp, .top', { opacity: 0, duration: 0.8 }, 1);
  return tl;
}

function setupHero(hero) {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero', start: 'top top', end: '+=200%', pin: true, scrub: 1,
      onUpdate: (self) => { hero.state.progress = self.progress; },
      onToggle: (self) => (self.isActive ? hero.start() : hero.stop()),
      onLeaveBack: () => hero.start(),
    },
  });
  tl.to('.hero__copy', { y: -80, opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.02)
    .to('.hero__cue, .hero__stamp', { opacity: 0, duration: 0.1 }, 0)
    .to('.hero__corner--tl', { xPercent: -60, yPercent: -40, duration: 0.6 }, 0)
    .to('.hero__corner--br', { xPercent: 60, yPercent: 40, duration: 0.6 }, 0)
    .to('#heroCanvas', { opacity: 0, duration: 0.07 }, 0.93)
    .to({}, { duration: 0.0 }, 1);
}

/* ---------------------------------------------------------
   2. FOUNDER'S NOTE — the letter unfolds, the ink dries in
   --------------------------------------------------------- */
function setupNote() {
  const words = $$('[data-ink]').flatMap((el) => splitWords(el));
  const top = $('.letter__panel--top'), bot = $('.letter__panel--bot');
  gsap.set(top, { rotateX: -178, z: 2 });
  gsap.set(bot, { rotateX: 176, z: 1 });
  gsap.set('#letter', { rotateX: 24, rotateZ: -5, y: 40 });
  gsap.set('.letter__seal', { z: 40 });
  // the definition sets itself as the section arrives, before the pin takes over
  gsap.from('.note__def > *', {
    y: 50, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: '.note', start: 'top 75%' },
  });

  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 981px)', mob: '(max-width: 980px)' }, (ctx) => {
    const desk = ctx.conditions.desk;
    const tl = gsap.timeline({
      scrollTrigger: desk
        ? { trigger: '.note__pin', start: 'top top', end: '+=160%', pin: true, scrub: 1 }
        : { trigger: '#letter', start: 'top 85%', end: 'bottom 30%', scrub: 1 },
    });
    tl.to('#letter', { rotateX: 0, rotateZ: 0, y: 0, duration: 0.35, ease: 'none' }, 0)
      .to('.letter__seal', { scale: 1.3, duration: 0.06 }, 0.1)
      .to('.letter__seal', { scale: 0, rotate: 140, y: -120, opacity: 0, duration: 0.14 }, 0.16)
      .to(bot, { rotateX: 0, duration: 0.25, ease: 'power2.inOut' }, 0.22)
      .to(top, { rotateX: 0, duration: 0.25, ease: 'power2.inOut' }, 0.4)
      .to(words, { opacity: 1, stagger: 0.012, duration: 0.05, ease: 'none' }, 0.62);
    return () => tl.scrollTrigger && tl.scrollTrigger.kill();
  });

  gsap.from('.pillar', {
    y: 60, opacity: 0, rotateX: -25, transformOrigin: '50% 0', stagger: 0.12, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: '.pillars', start: 'top 82%' },
  });
}

/* ---------------------------------------------------------
   3. GALLERY — a curved wall of framed prints, sideways
   --------------------------------------------------------- */
function setupGallery() {
  const track = $('#galleryTrack');
  const items = $$('.frame, .invites', track);
  const imgs = items.map((it) => $('img', it));
  const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);

  const curve = () => {
    const vw = window.innerWidth;
    items.forEach((it, i) => {
      const r = it.getBoundingClientRect();
      const off = (r.left + r.width / 2 - vw / 2) / vw; // -1 … 1
      const isInv = it.classList.contains('invites');
      gsap.set(it, { rotateY: isInv ? off * -18 : off * -34, z: -Math.abs(off) * 220, y: isInv ? 0 : Math.sin(i * 1.3) * 18 });
      if (imgs[i]) gsap.set(imgs[i], { xPercent: off * -9 });
    });
  };

  const tween = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: '.gallery__pin', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1,
      invalidateOnRefresh: true, onUpdate: (self) => { curve(); gsap.set('#galleryBar', { scaleX: self.progress }); },
      onRefresh: curve,
    },
  });

  // the haveli doors pull back as the invitation comes to centre
  gsap.fromTo('.invites__door img', { scale: 1.6 }, {
    scale: 1.02, ease: 'none',
    scrollTrigger: { trigger: '.invites', containerAnimation: tween, start: 'left right', end: 'center center', scrub: true },
  });
  gsap.from('.gallery__head > *', {
    y: 50, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out',
    scrollTrigger: { trigger: '.gallery', start: 'top 70%' },
  });
}

/* ---------------------------------------------------------
   4. SHOP + CLUB
   --------------------------------------------------------- */
function tilt(el, max = 10) {
  const rx = gsap.quickTo(el, 'rotateX', { duration: 0.6, ease: 'power3.out' });
  const ry = gsap.quickTo(el, 'rotateY', { duration: 0.6, ease: 'power3.out' });
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    ry(((e.clientX - r.left) / r.width - 0.5) * max * 2);
    rx(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
  });
  el.addEventListener('pointerleave', () => { rx(0); ry(0); });
}

function setupShop() {
  $$('[data-split-words]').forEach((h) => {
    const w = splitWords(h, 'sw');
    gsap.from(w, { yPercent: 100, opacity: 0, rotateX: -60, stagger: 0.05, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  gsap.from('.shop .sec-head .eyebrow', { opacity: 0, x: -20, duration: 0.8, scrollTrigger: { trigger: '.shop', start: 'top 80%' } });

  $$('.good').forEach((g, i) => {
    gsap.from(g, {
      clipPath: 'inset(100% 0 0 0)', y: 80, rotateY: i % 2 ? 12 : -12, duration: 1.3, ease: 'expo.out', delay: (i % 4) * 0.1,
      scrollTrigger: { trigger: '.goods', start: 'top 85%' },
    });
    if (window.matchMedia('(hover:hover)').matches) tilt(g, 7);
  });

  gsap.from('.club__intro > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.club', start: 'top 80%' } });
  gsap.from('.club__list li', { opacity: 0, x: -20, stagger: 0.1, duration: 0.8, scrollTrigger: { trigger: '.club__list', start: 'top 88%' } });

  // stamps flip in like cards turned over on the desk
  gsap.from('.stamp', {
    rotateY: -100, opacity: 0, z: -200, transformOrigin: '0% 50%', stagger: 0.16, duration: 1.4, ease: 'expo.out',
    scrollTrigger: { trigger: '.plans', start: 'top 80%' },
  });
  if (window.matchMedia('(hover:hover)').matches) $$('.stamp').forEach((s) => tilt(s, 6));
}

/* ---------------------------------------------------------
   5. HOW IT WORKS — a letter travels the post
   --------------------------------------------------------- */
function setupHow() {
  const trace = $('#howPathTrace');
  const len = trace.getTotalLength();
  gsap.set(trace, { strokeDasharray: len, strokeDashoffset: len });
  const st = { trigger: '.how__stage', start: 'top 75%', end: 'bottom 55%', scrub: 1 };
  const mm = gsap.matchMedia();
  mm.add('(min-width: 721px)', () => {
    gsap.to(trace, { strokeDashoffset: 0, ease: 'none', scrollTrigger: st });
    gsap.to('#howEnv', {
      ease: 'none', scrollTrigger: st,
      motionPath: { path: '#howPath', align: '#howPath', alignOrigin: [0.5, 0.5], autoRotate: true },
    });
  });
  gsap.to('.how__lotus', { rotate: 180, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.step').forEach((s) => {
    gsap.from(s.children, {
      y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out',
      scrollTrigger: { trigger: s, start: 'top 80%' },
    });
    gsap.from($('.step__n', s), { scale: 0, rotate: -90, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 80%' } });
  });
  gsap.from('.how .sec-head > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.how', start: 'top 75%' } });
}

/* ---------------------------------------------------------
   6. FAQ — the postmark lands; answers open like folded slips
   --------------------------------------------------------- */
function setupFaq() {
  gsap.fromTo('#postmark', { scale: 2.6, rotate: -40, opacity: 0 }, {
    scale: 1, rotate: -8, opacity: 1, duration: 0.55, ease: 'power4.in',
    scrollTrigger: { trigger: '.faq', start: 'top 60%' },
    onComplete: () => gsap.fromTo('.faq__side', { x: -4 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.3)' }),
  });
  gsap.from('.faq__side > :not(#postmark)', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.faq', start: 'top 75%' } });
  gsap.from('.q', { y: 30, opacity: 0, stagger: 0.07, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.faq__list', start: 'top 80%' } });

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
   7. REGISTRY — your address is folded, sealed and kept
   --------------------------------------------------------- */
function setupRegistry() {
  const form = $('#regForm'), input = $('#regEmail'), err = $('#regErr');
  if (!reduce) {
    gsap.from('.registry__seal', { scale: 0, rotate: -180, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.registry', start: 'top 65%' } });
    gsap.from('.registry__front > :not(.registry__seal)', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.registry', start: 'top 60%' } });
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      err.textContent = 'That address won’t reach us — check it once more.';
      if (!reduce) gsap.fromTo('.field', { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.3)' });
      input.focus();
      return;
    }
    err.textContent = '';
    // Stored on this device until a mailing-list backend is connected.
    try {
      const list = JSON.parse(localStorage.getItem('khat-registry') || '[]');
      if (!list.includes(v)) list.push(v);
      localStorage.setItem('khat-registry', JSON.stringify(list));
    } catch (_) { /* storage unavailable */ }
    $('#regAddr').textContent = 'Kept on the Registry · ' + v;
    const done = $('#regDone');
    if (reduce) {
      $('.registry__front').style.visibility = 'hidden';
      done.style.visibility = 'visible';
      gsap.set('.env3d__flap', { rotateX: 0 }); gsap.set('.env3d__seal', { scale: 1 }); gsap.set('.env3d__paper', { y: 8 });
      return;
    }
    gsap.timeline()
      .to('.registry__front', { rotateX: 70, y: -60, opacity: 0, duration: 0.6, ease: 'power3.in' })
      .set('.registry__front', { visibility: 'hidden' })
      .set(done, { visibility: 'visible' })
      .from('.env3d', { y: 120, rotateX: 50, opacity: 0, duration: 0.8, ease: 'expo.out' })
      .from('.env3d__paper', { y: -150, duration: 0.7, ease: 'power3.out' }, '<0.2')
      .to('.env3d__paper', { y: 8, duration: 0.6, ease: 'power3.in' })
      .to('.env3d__flap', { rotateX: 0, duration: 0.7, ease: 'power3.inOut' }, '-=0.1')
      .to('.env3d__seal', { scale: 1.3, duration: 0.25, ease: 'power2.in' })
      .to('.env3d__seal', { scale: 1, duration: 0.6, ease: 'expo.out' })
      .from('.registry__done h3, .registry__done .mono', { y: 24, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'expo.out' }, '-=0.5');
  });
}

/* ---------------------------------------------------------
   8. FOOTER — the closing line is set, letter by letter
   --------------------------------------------------------- */
function setupFooter() {
  const chars = splitChars($('.foot__big'));
  gsap.from(chars, {
    yPercent: 120, rotateX: -90, opacity: 0, stagger: 0.03, ease: 'expo.out', transformOrigin: '50% 100%',
    scrollTrigger: { trigger: '.foot__statement', start: 'top 80%', end: 'center 60%', scrub: 1 },
  });
  gsap.from('.foot__statement .eyebrow, .foot__yours', { y: 30, opacity: 0, stagger: 0.15, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.foot__statement', start: 'top 70%' } });
  gsap.from('.foot__grid > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.foot__grid', start: 'top 90%' } });
}

window.addEventListener('load', () => ScrollTrigger.refresh());
