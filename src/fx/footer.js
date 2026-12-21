/* The footer as a printed poster (after the Strobe Diva footer): the closing
   line across the top; a post-box red sun with the brush-drawn क set in its
   centre, both sitting behind the ink band like a sun going down; and the
   wordmark filling that band edge to edge in distressed red. The क leans
   gently after the pointer. Click the sun to print it again. */
import gsap from 'gsap';
import { kaMarkup } from './ka.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function setupStrobeFooter(root, { reduce = false, ScrollTrigger } = {}) {
  const stage = root.querySelector('#sdfStage');
  const kaBox = root.querySelector('#sdfKa');
  const sun = root.querySelector('#sdfSun');
  const word = root.querySelector('#sdfWord');
  const text = root.querySelector('#sdfText');
  const band = root.querySelector('.sdf__band');

  kaBox.innerHTML = kaMarkup({ ring: false, cls: 'inkd' });
  const ka = kaBox.firstElementChild;

  /* ---- layout: the sun and its क centred in the open middle, dipping behind the band ---- */
  let stacked = null;
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const narrow = w < 720;
    // on a phone the wordmark stacks, KHAT over SOCIETY, so it can be set large
    if (stacked !== narrow) {
      stacked = narrow;
      text.setAttribute('text-anchor', narrow ? 'middle' : 'start');
      text.innerHTML = narrow ? '<tspan x="0" dy="0">KHAT</tspan><tspan x="0" dy="0.92em">SOCIETY</tspan>' : 'KHAT SOCIETY';
    }
    const bandTop = h - band.clientHeight;
    const disc = Math.min(bandTop * 1.02, w * (narrow ? 0.64 : 0.3));
    const cy = bandTop - disc * 0.2; // the lower part of the sun sets behind the band
    sun.style.setProperty('--disc', `${disc}px`);
    sun.style.setProperty('--disc-top', `${cy - disc / 2}px`);
    // the क's drawing is centred on (100, 100) of its 200 box
    const K = disc * 0.9;
    kaBox.style.setProperty('--ka', `${K}px`);
    kaBox.style.setProperty('--ka-top', `${cy - K / 2}px`);
    // the wordmark: measured once at 100px, then stretched to fill the band
    text.removeAttribute('transform');
    const bb = text.getBBox();
    const bw = band.clientWidth, bh = band.clientHeight;
    const padX = Math.max(16, bw * 0.02);
    const sx = (bw - padX * 2) / bb.width;
    const sy = clamp((bh * (narrow ? 0.78 : 0.8)) / bb.height, sx * 0.8, sx * 1.6);
    const top = (bh - bb.height * sy) / 2;
    text.setAttribute('transform', `translate(${padX - bb.x * sx} ${top - bb.y * sy}) scale(${sx} ${sy})`);
    word.setAttribute('viewBox', `0 0 ${bw} ${bh}`);
  }

  /* ---- the क leans after the pointer, on a soft spring ---- */
  let lean = 0, x = 0, v = 0, raf = 0, last = 0;
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016); last = now;
    const k = 60, c = 2 * 0.55 * Math.sqrt(k);
    v += (k * (lean - x) - c * v) * dt; x += v * dt;
    ka.style.transform = `rotate(${x.toFixed(2)}deg)`;
    if (Math.abs(x - lean) > 0.02 || Math.abs(v) > 0.05) raf = requestAnimationFrame(tick); else last = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  if (!reduce) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      lean = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1) * 7;
      kick();
    });
    stage.addEventListener('pointerleave', () => { lean = 0; kick(); });
  }

  /* ---- entrance: the sun and the क rise from behind the band ---- */
  const ents = [...root.querySelectorAll('[data-ent]')];
  function entrance() {
    const tl = gsap.timeline();
    tl.fromTo(ents, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out' }, 0)
      .fromTo(sun, { y: () => sun.offsetHeight * 0.9, opacity: 1 }, { y: 0, opacity: 1, duration: 1.3, ease: 'expo.out' }, 0.1)
      .fromTo(kaBox, { y: () => kaBox.offsetHeight * 1.1, opacity: 1 }, { y: 0, opacity: 1, duration: 1.4, ease: 'expo.out' }, 0.25)
      .fromTo(text, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.2)
      .fromTo(word, { yPercent: 60 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0.2);
    return tl;
  }

  layout();
  window.addEventListener('resize', layout);
  if (reduce) return { layout };
  gsap.set([...ents, sun, kaBox, text], { opacity: 0 });
  ScrollTrigger.create({ trigger: root, start: 'top 70%', once: true, onEnter: () => entrance() });
  sun.addEventListener('click', () => entrance());
  return { layout };
}
