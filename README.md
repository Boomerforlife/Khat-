# The Khat Society — website redesign

An animated, scroll-driven redesign of [khatsociety.com](https://khatsociety.com), built on the Khat Society Brand Guidelines (Edition 01).

## Flow

0. **Loader**: a wax seal stamps, the brass ring fills as assets load, and the envelope flap lifts away
1. **Hero**: a Three.js envelope among floating framed prints. Scrolling breaks the seal, opens the flap, raises the letter and moves the camera into it
2. **Founder's note**: ख़त (*khat*, n.) and Kirti's letter, which unfolds in 3D while the ink fills in word by word, followed by the three pillars
3. **Gallery + invitation suites**: a curved, pinned horizontal wall of framed prints on maroon
4. **Shop + Snail Mail Club**: tilt cards, plus subscription plans styled as perforated postage stamps
5. **How it works**: an envelope travels a postal route drawn as you scroll
6. **Shipping & FAQ**: a postmark that lands, and animated answers
7. **The Registry** (wishlist): email signup that folds into a sealed envelope
8. **Footer**: the closing line "Things worth keeping."

Navigation is hidden behind the **Menu** button.

## Stack

Vite · GSAP 3 (ScrollTrigger, MotionPath) · Lenis smooth scroll · Three.js

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # static site in dist/
```

## Brand rules followed

Palette (Khat Maroon `#5E1F2D`, Cotton Rag `#F4ECDD`, Iron-gall Ink `#2A1A17`, Brass `#C8963E`, Marigold `#E2BE7A`), Cormorant Garamond / Spectral / Tiro Devanagari Hindi / IBM Plex Mono, square corners, hairline rules, no drop shadows, gradients or pill buttons, gold never used for body text on paper, and motifs shown as real scanned artefacts.

Motion follows the viewer's **Reduce Motion** setting: with it on, the loader, pinning and scrubbing are skipped and everything is shown in its final state.

## To do before launch

- **Plan prices and contents** in the Snail Mail Club are placeholders.
- **Registry** sign-ups are only stored in the browser (`localStorage`). They need a real mailing-list or backend endpoint.
- Shop cards link to the Registry until real product pages exist.
