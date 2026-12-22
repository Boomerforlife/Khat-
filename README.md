# The Khat Society — website redesign

An animated, scroll-driven redesign of [khatsociety.com](https://khatsociety.com), built on the Khat Society Brand Guidelines (Edition 01).

## Flow (revision 2)

0. **Loader**: the क is written stroke by stroke (headline, stem, loop, curl, ring), turns into a wax seal, turns over like a coin into the real seal logo, and a hill of colour rises into the hero (after Cycloto's Scroll Gradient Reveal, in WebGL)
1. **Hero**: *The / Khat / Society* set high and from one left margin, as a heat map (after Bencho's Heat Word): the words glow through wax, post-box red, brass and marigold wherever the pointer moves. On the right a nimbu-mirchi hangs from the top of the page on a brass thread (नज़र न लगे, for luck): it is lowered in on load, swings in a light breeze as a loose double pendulum, and can be picked up and dragged on its thread, swinging from wherever it is let go; a tap gives it a small swing. Scrolling flies the camera through "Khat" (3D page flythrough)
2. **The letter**: चिट्ठी मिली? written in akshara by akshara on the poster's red, the letters a window onto the jali (text mask), "Art you can hold. Letters that arrive." and two rails moving with the scroll. The whole poster is then posted, genie-style, into a letter slot
3. **How it works**: back on cotton rag; an envelope travels the post route
4. **The gallery**: a full-frame grid; any piece opens to full size with its description (after Aceternity's Layout Grid, with GSAP Flip)
5. **From Kirti**: a frame of stamps (drawn in code from the studio's own art) around her note; the words ink in and the key lines are highlighted as you scroll
6. **Shop & the Club**: expanding panels; the Snail Mail Club without prices, linking to **plans.html**, where "Hold my place" returns to the Registry
7. **Join the Registry**: the title large on the left with the seal, the form on the right; the Join button floods with wax on hover; signing up draws, folds and seals an envelope
8. **Shipping & FAQ**: questions beside a turning drum of the work (cylinder carousel)
9. **Footer**: the supplied collage (`public/assets/footer-collage.webp`, its white ground knocked out so it sits on the paper) framing the page in a U, with "Things worth keeping.", the links, and ख़त set large in the open middle, in Khula, one solid post-box red with a chalk grain. The collage rises in when the footer arrives and drifts with the pointer; on phones it runs along the bottom

Navigation lives behind the **Menu** button only.

## Stack

Vite (two pages: `index.html`, `plans.html`) · GSAP 3 (ScrollTrigger, MotionPath, Flip) · Lenis smooth scroll · plain WebGL for the loader and hero

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # static site in dist/
```

## Brand rules followed

Khat Maroon `#5E1F2D`, Sealing Wax, Post-box Red, Brass, Marigold, Cotton Rag and Iron-gall Ink; Cormorant Garamond and Spectral; Sahitya for Devanagari and JetBrains Mono for labels (self-hosted from `public/fonts`, OFL); square corners, hairline rules, no drop shadows or pill buttons. No mention of a city or "atelier" anywhere.

Motion follows the viewer's **Reduce Motion** setting: with it on there is no loader, pinning or scrubbing, and everything is shown in its final state.

## To do before launch

- **Plan prices and contents** on `plans.html` are placeholders.
- **Registry** sign-ups are only stored in the browser (`localStorage`). They need a real mailing-list or backend endpoint.
- **Footer**: no social links or copyright line yet; "Returns" points to the FAQ.
- How it works is waiting on the extra hooks and art.
