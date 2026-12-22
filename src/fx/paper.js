/* Paper goods drawn in code: the postmark (no city on it) and the sheet of stamps
   that frames Kirti's note. */

export function postmarkSVG() {
  return `<svg class="postmark" viewBox="0 0 200 200" aria-hidden="true">
    <defs><path id="pmTop" d="M30 100 a70 70 0 0 1 140 0"/><path id="pmBot" d="M24 100 a76 76 0 0 0 152 0"/></defs>
    <g fill="none" stroke="currentColor"><circle cx="100" cy="100" r="88" stroke-width="3"/><circle cx="100" cy="100" r="62" stroke-width="1.5"/>
      <path d="M44 82 H156 M44 118 H156" stroke-width="1.5"/></g>
    <text font-size="13" letter-spacing="3" text-anchor="middle"><textPath href="#pmTop" startOffset="50%">THE KHAT SOCIETY</textPath></text>
    <text font-size="12" letter-spacing="3" text-anchor="middle"><textPath href="#pmBot" startOffset="50%">BY HAND · REGD.</textPath></text>
    <text x="100" y="108" text-anchor="middle" font-size="30" class="pm-deva">ख़त</text>
    <text x="100" y="136" text-anchor="middle" font-size="12" letter-spacing="2">2026</text>
  </svg>`;
}

export function fillPostmarks(root = document) {
  root.querySelectorAll('[data-postmark]').forEach((el) => { el.innerHTML = postmarkSVG(); });
}

const ART = [
  'print-letter-still-life.jpg', 'print-one-buta.jpg', 'elite-jharokha-letter.jpg', 'textile-bagru.jpg',
  'lotus-medallion.jpg', 'haveli-door.jpg', 'mehndi-paisley.jpg', 'pancha-kamal-saheli.jpg', 'band-mehndi.jpg', 'chitthi-mili-postbox.jpg',
];
const INKS = ['#7A2632', '#B3322B', '#5E1F2D', '#A07A35', '#2A1A17'];
const WORDS = ['डाक', 'ख़त', 'चिट्ठी', 'पत्र', 'मोहर'];
const VALUES = ['5', '10', '15', '20', '25', '50', '75', '100'];

// a seeded random, so the sheet is the same on every visit
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const cancel = () => `<svg class="pstamp__cancel" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6">
  <circle cx="30" cy="40" r="20"/><path d="M50 30 q6 -5 12 0 t12 0 t12 0 t12 0 M50 40 q6 -5 12 0 t12 0 t12 0 t12 0 M50 50 q6 -5 12 0 t12 0 t12 0 t12 0"/></g></svg>`;

/**
 * Lay stamps over the whole stage, leaving a clear rectangle round `hole`
 * (a DOMRect of the note, in viewport space): the stamps make the frame.
 * Positions are kept in % so the sheet stretches with the window.
 */
export function buildStamps(container, hole, asset) {
  const r = rng(26);
  const W = container.clientWidth, H = container.clientHeight;
  // the strip below the frame that the stamps run on into (the next section's top)
  const spill = parseFloat(getComputedStyle(container.parentElement).getPropertyValue('--spill')) || 0;
  const edge = H - spill;
  const cr = container.getBoundingClientRect();
  const hx0 = hole.left - cr.left - 18, hx1 = hole.right - cr.left + 18;
  const hy0 = hole.top - cr.top - 18, hy1 = hole.bottom - cr.top + 18;
  const cell = Math.max(78, Math.min(122, W / 13));
  const cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / (cell * 1.15)) + 1;
  const out = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const land = r() < 0.3;
      const w = cell * (land ? 1.18 : 0.9) * (0.92 + r() * 0.16);
      const h = land ? w * 0.8 : w * 1.22;
      const x = i * cell - cell * 0.35 + (r() - 0.5) * cell * 0.4 + (j % 2) * cell * 0.4;
      const y0 = j * cell * 1.15 - cell * 0.4 + (r() - 0.5) * cell * 0.35;
      // keep the middle clear for her words. Where the note runs nearly edge to edge
      // (phones) the stamps it would cover slide out to sit snug above or below it,
      // so both bands fill right up to the note; otherwise they are dropped.
      let y = y0;
      if (x + w > hx0 && x < hx1 && y + h > hy0 && y < hy1) {
        if (hx1 - hx0 < W * 0.8) continue;
        const up = hy0 - h - 4, down = hy1 + 4;
        y = (y + h / 2 < (hy0 + hy1) / 2) ? up : down;
        if (Math.abs(y - y0) > h * 1.1 || y > H || y + h < 0) continue;
      }
      // past the foot of the frame they loosen out, fewer the further down they run
      // (and none is cut: every stamp ends inside the strip, above the next heading)
      if (spill && y + h > H - 8) continue;
      if (spill && y > edge - h) {
        const t = (y - (edge - h)) / (spill + h);
        if (r() < 0.25 + t * 0.9) continue;
      }
      const el = document.createElement('div');
      el.className = 'pstamp';
      const ink = INKS[Math.floor(r() * INKS.length)];
      el.style.cssText = `left:${(x / W) * 100}%;top:${(y / H) * 100}%;--w:${w.toFixed(0)}px;--ar:${(w / h).toFixed(3)};--r:${((r() - 0.5) * 14).toFixed(1)}deg;--c:${ink}`;
      const art = ART[Math.floor(r() * ART.length)];
      el.innerHTML = `<div class="pstamp__in">
          <img src="${asset(art)}" alt="" loading="lazy" style="object-position:${Math.round(r() * 100)}% ${Math.round(r() * 100)}%">
          <div class="pstamp__row"><span>${WORDS[Math.floor(r() * WORDS.length)]}</span><b>${VALUES[Math.floor(r() * VALUES.length)]}</b></div>
        </div>${r() < 0.32 ? cancel() : ''}`;
      container.appendChild(el);
      out.push({ el, d: Math.hypot(x + w / 2 - W / 2, y + h / 2 - H / 2) });
    }
  }
  // stuck on from the note outward
  return out.sort((a, b) => a.d - b.d).map((o) => o.el);
}
