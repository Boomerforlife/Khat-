import * as THREE from 'three';

/* Brand palette */
const C = {
  maroon: '#5E1F2D', wax: '#7A2632', waxD: '#6A2230', brass: '#C8963E',
  marigold: '#E2BE7A', paper: '#F4ECDD', parch: '#E9DCC3', ink: '#2A1A17', red: '#B3322B', rule: '#D9C9AC',
};

/* ---------------- canvas helpers ---------------- */
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
// paper tooth: specks + faint fibres, so surfaces read as cotton-rag, never flat digital
function paperTooth(ctx, w, h, base, amount = 1) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  const n = Math.floor(w * h / 900 * amount);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 0.07;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(42,26,23,${a})` : `rgba(255,250,240,${a})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
  ctx.strokeStyle = 'rgba(110,90,78,.06)';
  for (let i = 0; i < 40 * amount; i++) {
    ctx.beginPath();
    const x = Math.random() * w, y = Math.random() * h;
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y + 10 - Math.random() * 20, x + 30 + Math.random() * 40, y + Math.random() * 10);
    ctx.stroke();
  }
}
function drawCover(ctx, img, x, y, w, h, crop) {
  const sx0 = crop ? crop[0] * img.width : 0, sy0 = crop ? crop[1] * img.height : 0;
  const sw0 = crop ? crop[2] * img.width : img.width, sh0 = crop ? crop[3] * img.height : img.height;
  const r = Math.max(w / sw0, h / sh0);
  const sw = w / r, sh = h / r;
  ctx.drawImage(img, sx0 + (sw0 - sw) / 2, sy0 + (sh0 - sh) / 2, sw, sh, x, y, w, h);
}
function tex(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* framed print — brass rule + paper mat, like a mounted print */
function framedTexture(img, crop) {
  const [c, x] = makeCanvas(512, 640);
  paperTooth(x, 512, 640, C.paper, 0.6);
  x.strokeStyle = C.brass; x.lineWidth = 3; x.strokeRect(6, 6, 500, 628);
  drawCover(x, img, 26, 26, 460, 588, crop);
  return tex(c);
}

/* the back of the envelope (flap side) */
function envelopeBackTexture(W, H) {
  const [c, x] = makeCanvas(W, H);
  paperTooth(x, W, H, C.parch, 1.2);
  x.strokeStyle = 'rgba(200,150,62,.75)'; x.lineWidth = 3;
  // side + bottom folds meeting under the flap
  x.beginPath();
  x.moveTo(0, H); x.lineTo(W * 0.5, H * 0.52); x.lineTo(W, H);
  x.moveTo(0, 0); x.lineTo(W * 0.36, H * 0.5);
  x.moveTo(W, 0); x.lineTo(W * 0.64, H * 0.5);
  x.stroke();
  x.strokeStyle = C.brass; x.lineWidth = 4; x.strokeRect(2, 2, W - 4, H - 4);
  return tex(c);
}

/* the front of the envelope: address, stamp, postmark */
function envelopeFrontTexture(W, H, postmarkImg) {
  const [c, x] = makeCanvas(W, H);
  paperTooth(x, W, H, C.parch, 1.2);
  x.strokeStyle = C.brass; x.lineWidth = 4; x.strokeRect(2, 2, W - 4, H - 4);
  // stamp
  const sx = W - 190, sy = 40, sw = 140, sh = 170;
  x.fillStyle = C.paper; x.fillRect(sx - 8, sy - 8, sw + 16, sh + 16);
  x.fillStyle = C.red; x.fillRect(sx, sy, sw, sh);
  x.fillStyle = C.paper;
  for (let i = 0; i <= sw; i += 14) { x.beginPath(); x.arc(sx + i, sy - 8, 5, 0, 7); x.arc(sx + i, sy + sh + 8, 5, 0, 7); x.fill(); }
  x.strokeStyle = C.marigold; x.lineWidth = 2; x.strokeRect(sx + 10, sy + 10, sw - 20, sh - 20);
  x.fillStyle = C.marigold; x.font = '80px "Tiro Devanagari Hindi"'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('क', sx + sw / 2, sy + sh / 2 + 10);
  x.font = '500 16px "IBM Plex Mono"'; x.fillText('INDIA · 3', sx + sw / 2, sy + sh - 24);
  // postmark over the stamp
  if (postmarkImg) {
    x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.8;
    x.translate(sx - 30, sy + 110); x.rotate(-0.2);
    x.drawImage(postmarkImg, -130, -88, 260, 174); x.restore();
  }
  // address, by hand
  x.fillStyle = C.maroon; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.font = 'italic 500 50px "Cormorant Garamond"';
  x.fillText('For the people you keep,', W * 0.3, H * 0.56);
  x.font = 'italic 400 38px "Cormorant Garamond"';
  x.fillText('by registered post', W * 0.34, H * 0.68);
  x.fillText('from the desk, Calcutta.', W * 0.38, H * 0.79);
  x.strokeStyle = 'rgba(94,31,45,.35)'; x.lineWidth = 1.5;
  [0.585, 0.705, 0.815].forEach((r, i) => { x.beginPath(); x.moveTo(W * (0.29 + i * 0.04), H * r); x.lineTo(W * 0.9, H * r); x.stroke(); });
  x.font = '500 20px "IBM Plex Mono"'; x.fillStyle = C.wax;
  x.fillText('REG. POST · No. 01', 46, 70);
  return tex(c);
}

function flapTexture(W, H) {
  const [c, x] = makeCanvas(W, H);
  paperTooth(x, W, H, C.parch, 1.2);
  x.strokeStyle = C.brass; x.lineWidth = 5;
  x.beginPath(); x.moveTo(2, 2); x.lineTo(W / 2, H - 4); x.lineTo(W - 2, 2); x.stroke();
  return tex(c);
}

function sealTexture() {
  const [c, x] = makeCanvas(512, 512);
  x.fillStyle = C.wax; x.fillRect(0, 0, 512, 512);
  // pooled wax
  for (let i = 0; i < 900; i++) {
    x.fillStyle = `rgba(${Math.random() > .5 ? '42,10,16' : '150,60,70'},${Math.random() * 0.08})`;
    x.beginPath(); x.arc(Math.random() * 512, Math.random() * 512, Math.random() * 6, 0, 7); x.fill();
  }
  x.strokeStyle = C.waxD; x.lineWidth = 34; x.beginPath(); x.arc(256, 256, 200, 0, 7); x.stroke();
  x.strokeStyle = C.brass; x.lineWidth = 5; x.beginPath(); x.arc(256, 256, 176, 0, 7); x.stroke();
  x.fillStyle = C.marigold; x.font = '250px "Tiro Devanagari Hindi"'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('क', 256, 296);
  return tex(c);
}

function letterTexture(W, H) {
  const [c, x] = makeCanvas(W, H);
  paperTooth(x, W, H, C.paper, 1);
  x.strokeStyle = C.brass; x.lineWidth = 3; x.strokeRect(18, 18, W - 36, H - 36);
  x.fillStyle = C.maroon; x.textAlign = 'center';
  x.font = '150px "Tiro Devanagari Hindi"'; x.fillText('ख़त', W / 2, H * 0.36);
  x.font = 'italic 500 54px "Cormorant Garamond"'; x.fillStyle = C.ink;
  x.fillText('khat (n.) — a letter, by hand.', W / 2, H * 0.52);
  x.strokeStyle = C.brass; x.lineWidth = 2; x.beginPath(); x.moveTo(W * 0.36, H * 0.58); x.lineTo(W * 0.64, H * 0.58); x.stroke();
  // handwriting lines
  x.strokeStyle = 'rgba(42,26,23,.42)'; x.lineWidth = 2.2;
  for (let r = 0; r < 4; r++) {
    const y = H * (0.67 + r * 0.075);
    x.beginPath(); x.moveTo(W * 0.12, y);
    let px = W * 0.12;
    const end = W * (r === 3 ? 0.55 : 0.88);
    while (px < end) { px += 10 + Math.random() * 10; x.lineTo(px, y + (Math.random() - 0.5) * 9); }
    x.stroke();
  }
  return tex(c);
}

/* ---------------- scene ---------------- */
export function createHero(canvas, images, { reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  scene.add(new THREE.AmbientLight(0xfff0dc, 1.9));
  const key = new THREE.DirectionalLight(0xffe0b0, 1.5); key.position.set(-3, 4, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc8963e, 0.8); rim.position.set(4, -2, -3); scene.add(rim);

  /* ---- envelope ---- */
  const EW = 3.2, EH = 2.1, FH = EH * 0.58;
  const root = new THREE.Group(); scene.add(root);     // positioned/scaled per breakpoint
  const env = new THREE.Group(); root.add(env);         // rotated by mouse + scroll

  const std = (map, extra = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.85, metalness: 0, ...extra });

  const back = new THREE.Mesh(new THREE.PlaneGeometry(EW, EH), std(envelopeBackTexture(1024, 672)));
  back.position.z = 0; env.add(back);

  const front = new THREE.Mesh(new THREE.PlaneGeometry(EW, EH), std(envelopeFrontTexture(1024, 672, images.postmark)));
  front.rotation.y = Math.PI; front.position.z = -0.012; env.add(front);

  // letter inside, between the two faces
  const LW = EW * 0.9, LH = EH * 0.94;
  const letter = new THREE.Mesh(new THREE.PlaneGeometry(LW, LH), std(letterTexture(1024, 680), { side: THREE.DoubleSide }));
  letter.position.set(0, 0, -0.005); env.add(letter);

  // flap: hinged on the top edge of the front (address) layer
  const flapGeo = new THREE.BufferGeometry();
  flapGeo.setAttribute('position', new THREE.Float32BufferAttribute([-EW / 2, 0, 0, EW / 2, 0, 0, 0, -FH, 0], 3));
  flapGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2));
  flapGeo.computeVertexNormals();
  const hinge = new THREE.Group(); hinge.position.set(0, EH / 2, -0.012); env.add(hinge);
  const flap = new THREE.Mesh(flapGeo, std(flapTexture(1024, 620), { side: THREE.DoubleSide }));
  flap.position.z = 0.02; hinge.add(flap);

  // wax seal on the flap tip: a wax body plus a flat stamped face (a disc maps the glyph upright)
  const R = 0.34;
  const sealMat = std(sealTexture(), { roughness: 0.38, metalness: 0.05 });
  const waxMat = new THREE.MeshStandardMaterial({ color: C.waxD, roughness: 0.5 });
  const seal = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.06, 0.07, 64), waxMat);
  body.rotation.x = Math.PI / 2; seal.add(body);
  const face = new THREE.Mesh(new THREE.CircleGeometry(R, 64), sealMat);
  face.position.z = 0.0365; seal.add(face);
  seal.position.set(0, -FH + 0.14, 0.06); hinge.add(seal);
  // two halves for the break, hidden until the seal cracks
  const sealHalves = [[Math.PI / 2, -1], [-Math.PI / 2, 1]].map(([start, dir]) => {
    const g = new THREE.Group();
    const back = new THREE.Mesh(new THREE.CircleGeometry(R * 1.04, 32, start, Math.PI), waxMat);
    const front = new THREE.Mesh(new THREE.CircleGeometry(R, 32, start, Math.PI), sealMat);
    front.position.z = 0.03; g.add(back, front);
    g.visible = false; g.userData.dir = dir;
    g.position.copy(seal.position); hinge.add(g); return g;
  });

  /* ---- floating framed prints ---- */
  const cardSpecs = [
    { img: 'stillLife', p: [-0.5, 2.4, -2.2], r: [0.1, 0.4, -0.12] },
    { img: 'buta', p: [0.1, -2.4, -1.0], r: [-0.15, 0.3, 0.1] },
    { img: 'jharokha', p: [5.0, 2.1, -3.6], r: [0.05, -0.45, 0.08] },
    { img: 'chitthi', p: [4.5, -1.9, -1.2], r: [0.12, -0.3, -0.1], crop: [0, 0.27, 1, 0.46] },
    { img: 'bagru', p: [2.4, 3.0, -5.0], r: [0.2, 0.1, 0.06] },
    { img: 'lotus', p: [2.5, -3.1, -3.4], r: [-0.25, -0.15, 0.2] },
    { img: 'haveli', p: [-6.4, 3.0, -7.5], r: [0, 0.5, 0.05] },
    { img: 'postmark', p: [7.2, 0.3, -5.0], r: [0, -0.5, -0.1] },
  ];
  const cards = cardSpecs.filter(s => images[s.img]).map((s, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.375), std(framedTexture(images[s.img], s.crop), { side: THREE.DoubleSide, roughness: 0.9 }));
    m.position.set(...s.p); m.rotation.set(...s.r);
    m.userData = { base: new THREE.Vector3(...s.p), rot: new THREE.Euler(...s.r), phase: i * 1.7 };
    scene.add(m); return m;
  });

  /* ---- state ---- */
  const state = { progress: 0, intro: reduce ? 1 : 0, mx: 0, my: 0, tx: 0, ty: 0 };
  let layout = { x: 1.7, y: 0.15, s: 0.9 };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const mobile = w < 720;
    layout = mobile ? { x: 0, y: 1.05, s: 0.62 } : w < 1100 ? { x: 1.35, y: 0.25, s: 0.72 } : { x: 1.8, y: 0.15, s: 0.92 };
  }
  resize();
  window.addEventListener('resize', resize);
  if (!reduce) {
    window.addEventListener('pointermove', (e) => {
      state.tx = (e.clientX / window.innerWidth) * 2 - 1;
      state.ty = (e.clientY / window.innerHeight) * 2 - 1;
    });
  }

  const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  const seg = (p, a, b) => ease((p - a) / (b - a));
  const clock = new THREE.Clock();
  let running = true, raf = 0;
  const camTarget = new THREE.Vector3();

  function frame() {
    const t = reduce ? 0 : clock.getElapsedTime();
    const p = state.progress;
    state.mx += (state.tx - state.mx) * 0.05;
    state.my += (state.ty - state.my) * 0.05;

    // intro: envelope arrives spinning (address side first), cards drift in
    const ip = ease(state.intro);
    root.position.set(layout.x, layout.y + (1 - ip) * -0.6, 0);
    root.scale.setScalar(layout.s);

    // scroll choreography
    const pOpen = seg(p, 0.08, 0.38);   // seal breaks, flap opens
    const pRise = seg(p, 0.34, 0.68);   // letter rises out
    const pFly = seg(p, 0.55, 1.0);     // camera into the letter

    env.rotation.y = (1 - ip) * Math.PI * 1.75 + (-0.32 + state.mx * 0.28) * (1 - pOpen * 0.85) + Math.sin(t * 0.5) * 0.05 * (1 - pOpen);
    env.rotation.x = (0.14 + state.my * 0.18) * (1 - pOpen * 0.8) + Math.sin(t * 0.7) * 0.03;
    env.rotation.z = (-0.06) * (1 - pOpen);
    env.position.y = Math.sin(t * 0.9) * 0.06 * (1 - pFly);

    // seal: breaks in two at the start of the open
    const crack = seg(p, 0.06, 0.2);
    seal.visible = crack <= 0.001;
    sealHalves.forEach((h) => {
      h.visible = crack > 0.001;
      h.position.x = seal.position.x + h.userData.dir * crack * 0.5;
      h.position.y = seal.position.y - crack * 0.9;
      h.position.z = seal.position.z + crack * 0.35;
      h.rotation.z = h.userData.dir * crack * 0.9;
      h.scale.setScalar(1 - seg(p, 0.2, 0.36) * 0.999);
    });

    hinge.rotation.x = -Math.PI * 1.03 * pOpen; // just past flat, so the flap tucks behind the rising letter
    letter.position.y = pRise * EH * 0.98;
    letter.position.z = -0.005 + pRise * 0.03;

    // cards: float idly, then scatter past the camera
    cards.forEach((m) => {
      const d = m.userData;
      const k = 1 + pFly * 1.6;
      m.position.x = d.base.x * k + state.mx * 0.25 * (d.base.z + 6) * 0.1;
      m.position.y = d.base.y * k + Math.sin(t * 0.6 + d.phase) * 0.12 + state.my * -0.2;
      m.position.z = d.base.z + pFly * 9 + (1 - ip) * -6;
      m.rotation.x = d.rot.x + Math.sin(t * 0.4 + d.phase) * 0.06;
      m.rotation.y = d.rot.y + Math.cos(t * 0.35 + d.phase) * 0.08 + pFly * d.rot.y * 2;
      m.rotation.z = d.rot.z;
    });

    // camera: gentle parallax, then dolly into the risen letter
    letter.getWorldPosition(camTarget);
    const cx = THREE.MathUtils.lerp(state.mx * 0.35, camTarget.x, pFly);
    const cy = THREE.MathUtils.lerp(-state.my * 0.25, camTarget.y, pFly);
    camera.position.set(cx, cy, THREE.MathUtils.lerp(9, 3.2, pFly));
    camera.lookAt(THREE.MathUtils.lerp(0, camTarget.x, pFly), THREE.MathUtils.lerp(0, camTarget.y, pFly), 0);

    renderer.render(scene, camera);
    if (running && !reduce) raf = requestAnimationFrame(frame);
  }

  return {
    state,
    start() { if (!running) { running = true; clock.start(); } cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    render: frame,
  };
}
