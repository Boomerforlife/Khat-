/* The hand-drawn क, stroke by stroke, in the order a pen makes it:
   the headline, the stem, the left loop, the right curl, then the ring.
   Drawn on a 200 × 200 box with the ring centred at (100, 100). */

export const KA_STROKES = [
  // shirorekha, the headline
  { d: 'M34 53 C 70 51.5, 120 51, 158 50.5', w: 8.5, t: 0.42 },
  // the stem, falling with a slight lean
  { d: 'M87 56 C 89 80, 92 110, 95.5 143', w: 8.5, t: 0.4 },
  // the left loop, out and round, back across the stem
  { d: 'M91 92.5 C 81.5 77, 55 75, 47 94.7 C 39.7 114.5, 57.3 134.3, 74.9 128.6 C 85.9 124.2, 92.5 114.5, 97 106.6', w: 8.5, t: 0.7 },
  // the right curl, up and over, a tail flicked out low
  { d: 'M97 106.6 C 105.7 90.3, 123.3 77.1, 136.5 83.7 C 149.7 90.3, 147.5 112.3, 136.5 119.8 C 127.7 126.4, 118.9 131.2, 110 134.8', w: 8.5, t: 0.6 },
];
// the ring, begun top-right and drawn clockwise, closing a little past its start
export const KA_RING = { d: 'M167.4 43.4 A 88 88 0 1 1 32.6 156.6 A 88 88 0 1 1 176.2 56', w: 7.5, t: 1.0 };

let uid = 0;
/** Markup for the brush-drawn mark. `ring` adds the circle; `filter` roughens the edges like a brush. */
export function kaMarkup({ ring = true, filter = true, cls = 'ka' } = {}) {
  const id = `kaRough${++uid}`;
  const f = filter
    ? `<defs><filter id="${id}" x="-10%" y="-10%" width="120%" height="120%">
         <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
         <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
       </filter></defs>`
    : '';
  const strokes = [...KA_STROKES, ...(ring ? [KA_RING] : [])]
    .map((s, i) => `<path class="${cls}__s ${i === KA_STROKES.length ? `${cls}__ring` : ''}" d="${s.d}" stroke-width="${s.w}"/>`)
    .join('');
  return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true">${f}<g ${filter ? `filter="url(#${id})"` : ''} fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${strokes}</g></svg>`;
}

/** Prepare every stroke in `svg` to be drawn on: returns [{el, len, t}] in stroke order. */
export function primeStrokes(svg) {
  const all = [...KA_STROKES, KA_RING];
  return [...svg.querySelectorAll('path')].map((el, i) => {
    const len = el.getTotalLength();
    el.style.strokeDasharray = `${len} ${len}`;
    el.style.strokeDashoffset = String(len);
    return { el, len, t: (all[i] || KA_RING).t };
  });
}
