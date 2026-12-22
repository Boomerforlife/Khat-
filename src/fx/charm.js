/* The nimbu-mirchi hanging in the hero: a thread from the top of the page and
   the lemons and chillies on the end of it.
   It is a double pendulum, loosely: the thread swings about its pin (θ), and the
   bunch swings about the end of the thread (β), lagging behind. A slow breeze
   keeps it alive. It is picked up, not pushed about: press on it and drag, and it
   follows the cursor on its thread; let go and it swings from there. A tap gives
   it a small swing, and scrolling the page sways it a little. */
import gsap from 'gsap';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function createCharm(root, { reduce = false, lenis = null } = {}) {
  const swing = root.querySelector('.charm__swing'); // turns about the pin (the drop moves root itself)
  const body = root.querySelector('.charm__body');
  let th = 0, w = 0;   // the thread: angle (deg) and angular velocity (deg/s)
  let be = 0, wb = 0;  // the bunch, its own angle
  let raf = 0, last = 0, t = 0, visible = true;
  let held = false, target = 0, grabOff = 0, downX = 0, downY = 0, moved = false;
  const paint = () => {
    swing.style.transform = `rotate(${th.toFixed(2)}deg)`;
    body.style.transform = `rotate(${(be - th).toFixed(2)}deg)`;
  };
  if (reduce) return { drop: () => {}, nudge: () => {} };

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!visible) { last = 0; return; }
    const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016); last = now; t += dt;
    if (held) {
      // in hand: the thread follows the cursor, and remembers how fast it was moving
      const prev = th;
      th += (target - th) * Math.min(1, dt * 16);
      w = (th - prev) / dt;
    } else {
      const breeze = Math.sin(t * 0.63) * 5 + Math.sin(t * 1.71 + 1.3) * 2.2;  // deg/s²
      const a = -14 * th - 0.55 * w + breeze;
      w += a * dt; th += w * dt;
    }
    const ab = -46 * (be - th) - 4.2 * wb;
    wb += ab * dt; be += wb * dt;
    th = clamp(th, -40, 40); be = clamp(be, th - 18, th + 18);
    paint();
  }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(root.parentElement);

  const nudge = (v) => { w += v; wb += v * 0.4; };

  // picking it up: the angle of the cursor about the pin (rotate() turns clockwise,
  // so a cursor to the right of the pin means a negative angle)
  const pin = () => { const r = root.getBoundingClientRect(); return [r.left + r.width / 2, r.top]; };
  const angleAt = (x, y) => { const [px, py] = pin(); return -Math.atan2(x - px, Math.max(1, y - py)) * 180 / Math.PI; };
  body.addEventListener('pointerdown', (e) => {
    held = true; moved = false; downX = e.clientX; downY = e.clientY;
    grabOff = th - angleAt(e.clientX, e.clientY); target = th;
    body.setPointerCapture(e.pointerId);
    body.classList.add('is-held');
    e.preventDefault();
  });
  body.addEventListener('pointermove', (e) => {
    if (!held) return;
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 4) moved = true;
    target = clamp(angleAt(e.clientX, e.clientY) + grabOff, -40, 40);
  });
  const letGo = () => {
    if (!held) return;
    held = false; body.classList.remove('is-held');
    w = clamp(w, -160, 160);
    if (!moved) nudge((Math.random() < 0.5 ? -1 : 1) * 45); // a tap: a small swing
  };
  body.addEventListener('pointerup', letGo);
  body.addEventListener('pointercancel', letGo);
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
