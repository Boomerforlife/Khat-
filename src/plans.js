import './style.css';
import './plans.css';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Leaving for the main page: the letter is closed and sealed on the way out, and the main
   page opens it on arrival instead of writing its whole intro again. */
const markReturn = () => { try { sessionStorage.setItem('khat-from-plans', '1'); } catch (e) { /* private mode */ } };
window.addEventListener('pagehide', markReturn); // the back button too
const doors = document.getElementById('doors');
const closeDoors = (href) => {
  const L = doors.querySelector('.door--l'), R = doors.querySelector('.door--r');
  gsap.timeline({ onComplete: () => { window.location.href = href; } })
    .set(doors, { visibility: 'visible', pointerEvents: 'auto' })
    .fromTo(L, { xPercent: -52 }, { xPercent: 0, duration: 0.42, ease: 'expo.in' }, 0)
    .fromTo(R, { xPercent: 52 }, { xPercent: 0, duration: 0.42, ease: 'expo.in' }, 0)
    .fromTo(doors.querySelectorAll('.door__seal'), { scale: 1.5, opacity: 0 }, { scale: 1.14, opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.34);
};
document.querySelectorAll('a[href^="index.html"]').forEach((a) => a.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  markReturn();
  if (reduce) return;
  e.preventDefault();
  closeDoors(a.href);
}));
// coming back to this page from the cache: the doors are open again
window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(doors, { visibility: 'hidden', pointerEvents: 'none' }); });

if (!reduce) {
  const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  gsap.timeline({ delay: 0.15 })
    .from('.pg__top > *', { y: -20, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'expo.out' })
    .from('.pg__hero .eyebrow', { y: 16, opacity: 0, duration: 0.7, ease: 'expo.out' }, 0.1)
    .from('.pg__title .rt > *', { yPercent: 110, duration: 1.2, stagger: 0.12, ease: 'expo.out' }, 0.2)
    .from('.pg__lede', { y: 20, opacity: 0, duration: 0.9, ease: 'expo.out' }, 0.6)
    .from('.pg__hero .band', { scaleX: 0, transformOrigin: '0 50%', duration: 1.2, ease: 'expo.inOut' }, 0.4);

  gsap.from('.pg__what .sec-head > *, .pg__steps li', { y: 40, opacity: 0, duration: 1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: '.pg__what', start: 'top 75%' } });
  gsap.from('.pg__plans .sec-head > *', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.pg__plans', start: 'top 75%' } });
  // the stamps are turned face-up one after another
  gsap.from('.stamp', {
    rotateY: -90, opacity: 0, transformPerspective: 900, transformOrigin: '0% 50%', duration: 1.1, stagger: 0.14, ease: 'expo.out',
    scrollTrigger: { trigger: '.plans', start: 'top 80%' },
  });
  // a gentle tilt under the pointer
  document.querySelectorAll('.stamp').forEach((el) => {
    const rx = gsap.quickTo(el, 'rotateX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotateY', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 8);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}
