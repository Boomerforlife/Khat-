/* The nimbu-mirchi hanging in the hero: a thread from the top of the page and
   the lemons and chillies on the end of it.
   It is a double pendulum, loosely: the thread swings about its pin (θ), and the
   bunch swings about the end of the thread (β), lagging behind. A slow breeze
   keeps it alive; the pointer brushing past, the page being scrolled, and a tap
   or click all set it swinging. */
import gsap from 'gsap';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function createCharm(root, { reduce = false, lenis = null } = {}) {
  const swing = root.querySelector('.charm__swing'); // turns about the pin (the drop moves root itself)
  const body = root.querySelector('.charm__body');
  let th = 0, w = 0;   // the thread: angle (deg) and angular velocity (deg/s)
  let be = 0, wb = 0;  // the bunch, its own angle
  let raf = 0, last = 0, t = 0, visible = true;
  const paint = () => {
    swing.style.transform = `rotate(${th.toFixed(2)}deg)`;
    body.style.transform = `rotate(${(be - th).toFixed(2)}deg)`;
  };
  if (reduce) return { drop: () => {}, nudge: () => {} };

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!visible) { last = 0; return; }
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016); last = now; t += dt;
    const breeze = Math.sin(t * 0.63) * 5 + Math.sin(t * 1.71 + 1.3) * 2.2;  // deg/s²
    const a = -14 * th - 0.55 * w + breeze;
    w += a * dt; th += w * dt;
    const ab = -46 * (be - th) - 4.2 * wb;
    wb += ab * dt; be += wb * dt;
    th = clamp(th, -22, 22); be = clamp(be, th - 16, th + 16);
    paint();
  }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(root.parentElement);

  const nudge = (v) => { w += v; wb += v * 0.4; };

  // brushing past it: the pointer's sideways speed, near the bunch, pushes it
  let px = null, pt = 0;
  const brush = (x, y) => {
    const now = performance.now();
    const r = body.getBoundingClientRect();
    if (px !== null && y > r.top - 40 && y < r.bottom + 40 && x > r.left - 90 && x < r.right + 90) {
      const vx = (x - px) / Math.max(8, now - pt); // px per ms
      nudge(clamp(vx * 18, -55, 55));
    }
    px = x; pt = now;
  };
  window.addEventListener('pointermove', (e) => brush(e.clientX, e.clientY), { passive: true });
  window.addEventListener('touchmove', (e) => { const p = e.touches[0]; if (p) brush(p.clientX, p.clientY); }, { passive: true });
  body.addEventListener('click', () => nudge((Math.random() < 0.5 ? -1 : 1) * 60));
  // the page moving under it
  if (lenis) lenis.on('scroll', (l) => { if (visible) nudge(clamp(l.velocity * 0.35, -10, 10)); });

  return {
    /** Lowered in from above on its thread, landing with a swing. */
    drop(tl, at = 0) {
      gsap.set(root, { yPercent: -100 });
      tl.to(root, { yPercent: 0, duration: 1.3, ease: 'bounce.out', onComplete: () => nudge(40) }, at);
      tl.add(() => { if (!raf) raf = requestAnimationFrame(frame); }, at);
    },
    start() { if (!raf) raf = requestAnimationFrame(frame); },
    nudge,
  };
}
