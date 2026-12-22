/* The footer: the collage framing the page in a U, with ख़त set large in the open
   middle and the closing line and links above it. The collage rises into place
   when the footer arrives and drifts a little with the pointer. */
import gsap from 'gsap';

export function setupCollageFooter(root, { reduce = false, ScrollTrigger } = {}) {
  const art = root.querySelector('#kfArt');
  const ents = [...root.querySelectorAll('[data-ent]')];
  const khat = [...root.querySelectorAll('.kf__khat span')];
  const wide = () => window.innerWidth >= 720;
  if (reduce) return {};

  gsap.set(art, { opacity: 0, yPercent: 6, transformOrigin: '50% 100%' }); // grows upward: the bottom row stays on the edge
  gsap.set(ents, { opacity: 0, y: 18 });
  gsap.set(khat, { yPercent: 40, opacity: 0 });
  ScrollTrigger.create({
    trigger: root, start: 'top 75%', once: true,
    onEnter: () => {
      gsap.to(art, { opacity: 1, yPercent: 0, scale: wide() ? 1.04 : 1, duration: 1.4, ease: 'expo.out' });
      gsap.to(ents, { opacity: 1, y: 0, duration: 0.8, stagger: 0.07, ease: 'expo.out', delay: 0.25 });
      gsap.to(khat, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: 'expo.out', delay: 0.5 });
    },
  });

  // the collage drifts against the pointer (it is scaled up a touch so its edges never show)
  const mx = gsap.quickTo(art, 'x', { duration: 1, ease: 'power3' });
  const my = gsap.quickTo(art, 'y', { duration: 1, ease: 'power3' });
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !wide()) return;
    const r = root.getBoundingClientRect();
    mx(-((e.clientX - r.left) / r.width - 0.5) * 2 * 18);
    my(((e.clientY - r.top) / r.height) * 10); // only ever downward, so no gap opens under it
  });
  root.addEventListener('pointerleave', () => { mx(0); my(0); });
  return {};
}
