/* A "rising hill" of colour (after Cycloto's Scroll Gradient Reveal), driven by a
   tween instead of the scrollbar. The screen starts one colour; a soft hill rises
   from the bottom, its edge a blurred band of the brand ramp, its inside the next
   section's ground. Grain in the shader keeps the band from stepping. */

const MAX = 8;
const VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uP; uniform vec3 uCol[${MAX}]; uniform float uCount;
uniform float uAmp; uniform float uWidth; uniform float uCenter; uniform float uBand; uniform float uGrain;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 ramp(float t){
  float seg = t * (uCount - 1.0); vec3 c = uCol[0];
  for (int i = 1; i < ${MAX}; i++) { if (float(i) < uCount) { c = mix(c, uCol[i], clamp(seg - float(i - 1), 0.0, 1.0)); } }
  return c;
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float p = clamp(uP, 0.0, 1.0);
  float g = clamp(p / 0.5, 0.0, 1.0); float grow = 1.0 - (1.0 - g) * (1.0 - g);
  float rise = pow(p * p * (3.0 - 2.0 * p), 1.35);
  float aspect = uRes.x / uRes.y;
  float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);
  float a = (uv.x - uCenter) / max(w, 0.01);
  float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * exp(-a * a);
  float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 col = ramp(t);
  col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);
  gl_FragColor = vec4(col, 1.0);
}`;

const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

export function createRise(canvas, { colors, waveHeight = 0.6, waveWidth = 0.25, center = 0.5, softness = 0.38, grain = 5 }) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = {};
  ['uRes', 'uP', 'uCol', 'uCount', 'uAmp', 'uWidth', 'uCenter', 'uBand', 'uGrain'].forEach((n) => (u[n] = gl.getUniformLocation(prog, n)));
  const cols = new Float32Array(MAX * 3);
  colors.slice(0, MAX).forEach((c, i) => cols.set(rgb(c), i * 3));

  function draw(p) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u.uRes, w, h); gl.uniform1f(u.uP, p);
    gl.uniform3fv(u.uCol, cols); gl.uniform1f(u.uCount, Math.min(colors.length, MAX));
    gl.uniform1f(u.uAmp, waveHeight); gl.uniform1f(u.uWidth, waveWidth); gl.uniform1f(u.uCenter, center);
    gl.uniform1f(u.uBand, Math.max(0.02, softness)); gl.uniform1f(u.uGrain, grain);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function dispose() {
    gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
    const ext = gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext();
  }
  return { draw, dispose };
}
