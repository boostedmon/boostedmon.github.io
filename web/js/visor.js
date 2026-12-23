// Visor 3D de modelos Bedrock (los de Cobblemon). WebGL a pelo, sin librerías.
(() => {
const RAD = Math.PI / 180;

/* ---------- Molang: las animaciones son fórmulas de texto ---------- */
const FN = { sin: a => Math.sin(a * RAD), cos: a => Math.cos(a * RAD), abs: Math.abs, pow: Math.pow, sqrt: Math.sqrt, floor: Math.floor, ceil: Math.ceil, round: Math.round, trunc: Math.trunc, exp: Math.exp, ln: Math.log, min: Math.min, max: Math.max, mod: (a, b) => a % b, clamp: (v, a, b) => Math.min(b, Math.max(a, v)), lerp: (a, b, t) => a + (b - a) * t, asin: a => Math.asin(a) / RAD, acos: a => Math.acos(a) / RAD, atan: a => Math.atan(a) / RAD, atan2: (a, b) => Math.atan2(a, b) / RAD, random: (a = 0, b = 1) => (a + b) / 2 };
const memo = new Map();
function molang(src) {
  if (memo.has(src)) return memo.get(src);
  const tk = String(src).toLowerCase().split(';')[0].replace(/^\s*return\s/, '').match(/\d*\.?\d+(?:e-?\d+)?f?|[a-z_][\w.]*|&&|\|\||[<>=!]=|\?\?|[-+*/%()?:,<>!]/g) || ['0'];
  let i = 0;
  const pk = () => tk[i], eat = x => tk[i] === x && (i++, true);
  const bin = (next, ops) => () => { let a = next(); while (ops[pk()]) { const o = ops[tk[i++]], l = a, r = next(); a = t => o(l(t), r(t)); } return a; };
  function prim() {
    if (eat('(')) { const e = tern(); eat(')'); return e; }
    if (eat('-')) { const e = prim(); return t => -e(t); }
    if (eat('+')) return prim();
    if (eat('!')) { const e = prim(); return t => +!e(t); }
    const x = tk[i++] ?? '0';
    if (/^[\d.]/.test(x)) { const n = parseFloat(x); return () => n; }
    let args = null;
    if (eat('(')) { args = []; while (pk() !== undefined && !eat(')')) { args.push(tern()); eat(','); } }
    if (x.startsWith('math.')) { const n = x.slice(5); if (n === 'pi') return () => Math.PI; const f = FN[n]; return f ? t => f(...(args || []).map(a => a(t))) : () => 0; }
    if (/^(q|query)\.(anim_time|life_time)$/.test(x)) return t => t;
    return () => 0;
  }
  const mul = bin(prim, { '*': (a, b) => a * b, '/': (a, b) => b ? a / b : 0, '%': (a, b) => a % b });
  const add = bin(mul, { '+': (a, b) => a + b, '-': (a, b) => a - b });
  const cmp = bin(add, { '<': (a, b) => +(a < b), '>': (a, b) => +(a > b), '<=': (a, b) => +(a <= b), '>=': (a, b) => +(a >= b), '==': (a, b) => +(a === b), '!=': (a, b) => +(a !== b) });
  const log = bin(cmp, { '&&': (a, b) => +(a && b), '||': (a, b) => +(a || b), '??': a => a });
  function tern() { const c = log(); if (!eat('?')) return c; const a = tern(); if (!eat(':')) return t => c(t) ? a(t) : 0; const b = tern(); return t => c(t) ? a(t) : b(t); }
  let f; try { f = tern(); f(0); } catch { f = () => 0; }
  memo.set(src, f); return f;
}
const comp = v => typeof v === 'number' ? () => v : molang(v);
function canal(c) {
  if (!c) return null;
  if (Array.isArray(c)) { const f = c.map(comp); return t => [f[0](t), f[1](t), f[2](t)]; }
  const K = c.k.map(([s, v, cr]) => [s, v.map(comp), cr]), n = K.length;
  const at = (k, t) => K[k][1].map(f => f(t));
  return t => {
    if (t <= K[0][0]) return at(0, t);
    if (t >= K[n - 1][0]) return at(n - 1, t);
    let a = 0; while (K[a + 1][0] <= t) a++;
    const u = (t - K[a][0]) / (K[a + 1][0] - K[a][0]), p1 = at(a, t), p2 = at(a + 1, t);
    if (!K[a][2] && !K[a + 1][2]) return p1.map((x, j) => x + (p2[j] - x) * u);
    const p0 = at(Math.max(0, a - 1), t), p3 = at(Math.min(n - 1, a + 2), t);
    return p1.map((x, j) => .5 * (2 * x + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * x + 4 * p2[j] - p3[j]) * u * u + (3 * x - p0[j] - 3 * p2[j] + p3[j]) * u * u * u));
  };
}

/* ---------- Matrices 3x4 por filas ---------- */
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const mul = (a, b) => { const r = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0); return r; };
function trs(p, rx, ry, rz, s, q) { // T(p) · Rz·Ry·Rx · S · T(-q)
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  const m = [c * e, b * d * e - a * f, a * d * e + b * f, c * f, b * d * f + a * e, a * d * f - b * e, -d, b * c, a * c], r = new Array(12);
  for (let i = 0; i < 3; i++) { const x = m[i * 3] * s[0], y = m[i * 3 + 1] * s[1], z = m[i * 3 + 2] * s[2]; r[i * 4] = x; r[i * 4 + 1] = y; r[i * 4 + 2] = z; r[i * 4 + 3] = p[i] - x * q[0] - y * q[1] - z * q[2]; }
  return r;
}

/* ---------- Geometría ---------- */
// cada cara: 4 esquinas (sup-izq, sup-der, inf-izq, inf-der) y normal
const CARAS = {
  north: [[1, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 0], [0, 0, -1]], south: [[0, 1, 1], [1, 1, 1], [0, 0, 1], [1, 0, 1], [0, 0, 1]],
  east: [[1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0], [1, 0, 0]], west: [[0, 1, 0], [0, 1, 1], [0, 0, 0], [0, 0, 1], [-1, 0, 0]],
  up: [[0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 1, 1], [0, 1, 0]], down: [[0, 0, 1], [1, 0, 1], [0, 0, 0], [1, 0, 0], [0, -1, 0]] };
function uvCaja(u, v, w, h, d, m) {
  w = Math.floor(w); h = Math.floor(h); d = Math.floor(d);
  const r = { east: [u, v + d, u + d, v + d + h], west: [u + d + w, v + d, u + 2 * d + w, v + d + h], up: [u + d + w, v + d, u + d, v], down: [u + d + 2 * w, v, u + d + w, v + d], south: [u + 2 * d + w, v + d, u + 2 * d + 2 * w, v + d + h], north: [u + d, v + d, u + d + w, v + d + h] };
  if (m) { [r.east, r.west] = [r.west, r.east]; for (const k in r) { const f = r[k]; [f[0], f[2]] = [f[2], f[0]]; } }
  return r;
}
function preparar(M) {
  const huesos = M.b.map(b => ({ q: b.q, v: [-b.v[0], b.v[1], b.v[2]], r: b.r || [0, 0, 0], ar: canal(b.a?.r), ap: canal(b.a?.p), as: canal(b.a?.s), ver: !b.t || b.t[0] }));
  const P = [], N = [], U = [], H = [];
  M.b.forEach((b, hi) => (b.c || []).forEach(c => {
    const g = c.i || 0, [sx, sy, sz] = c.s, a = [-(c.o[0] + sx) - g, c.o[1] - g, c.o[2] - g], z = [a[0] + sx + 2 * g, a[1] + sy + 2 * g, a[2] + sz + 2 * g];
    let L = null;
    if (c.r) { const pv = c.p || [0, 0, 0], q = [-pv[0], pv[1], pv[2]]; L = trs(q, -c.r[0] * RAD, -c.r[1] * RAD, c.r[2] * RAD, [1, 1, 1], q); }
    let uv;
    if (Array.isArray(c.u)) uv = uvCaja(c.u[0], c.u[1], sx, sy, sz, c.m);
    else { uv = {}; for (const f in c.u) { const [u, v, w, h] = c.u[f]; uv[f] = f === 'up' || f === 'down' ? [u + w, v + h, u, v] : [u, v, u + w, v + h]; } }
    for (const f in uv) {
      const C = CARAS[f]; if (!C) continue;
      let [u0, v0, u1, v1] = uv[f]; if (Math.abs(u1 - u0) < .01 || Math.abs(v1 - v0) < .01) continue;
      const e = .02; u0 += u1 > u0 ? e : -e; u1 += u1 > u0 ? -e : e; v0 += v1 > v0 ? e : -e; v1 += v1 > v0 ? -e : e;
      const pt = [0, 1, 2, 3].map(k => { const q = C[k], p = [q[0] ? z[0] : a[0], q[1] ? z[1] : a[1], q[2] ? z[2] : a[2]]; return L ? ap(L, p) : p; });
      const n = L ? dir(L, C[4]) : C[4], t = [[u0, v0], [u1, v0], [u0, v1], [u1, v1]];
      for (const k of [0, 2, 1, 1, 2, 3]) { P.push(...pt[k]); N.push(...n); U.push(t[k][0] / M.w, t[k][1] / M.h); H.push(hi); }
    }
  }));
  return { huesos, P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), H, n: H.length, l: M.l || 0, f: M.f };
}
const ap = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
const dir = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];
function posar(G, t, out) {
  if (G.l > 0) t %= G.l;
  const W = [];
  G.huesos.forEach((h, i) => {
    const r = h.ar ? h.ar(t) : [0, 0, 0], p = h.ap ? h.ap(t) : [0, 0, 0], s = h.as ? h.as(t) : [1, 1, 1], pad = h.q < 0 ? ID : W[h.q];
    if (!h.ver || !pad) { W[i] = null; return; }
    const m = trs([h.v[0] - p[0], h.v[1] + p[1], h.v[2] + p[2]], -(h.r[0] + r[0]) * RAD, -(h.r[1] + r[1]) * RAD, (h.r[2] + r[2]) * RAD, s, h.v);
    W[i] = mul(pad, m);
  });
  for (let k = 0; k < G.n; k++) {
    const m = W[G.H[k]], a = k * 3, o = k * 6;
    if (!m) { out[o] = out[o + 1] = out[o + 2] = 0; continue; }
    const x = G.P[a], y = G.P[a + 1], z = G.P[a + 2], u = G.N[a], v = G.N[a + 1], w = G.N[a + 2];
    out[o] = m[0] * x + m[1] * y + m[2] * z + m[3]; out[o + 1] = m[4] * x + m[5] * y + m[6] * z + m[7]; out[o + 2] = m[8] * x + m[9] * y + m[10] * z + m[11];
    out[o + 3] = m[0] * u + m[1] * v + m[2] * w; out[o + 4] = m[4] * u + m[5] * v + m[6] * w; out[o + 5] = m[8] * u + m[9] * v + m[10] * w;
  }
}

/* ---------- Visor ---------- */
const VS = `attribute vec3 p,n;attribute vec2 u;uniform vec4 c;uniform vec4 r;varying vec2 t;varying float l;
void main(){vec3 q=(p-c.xyz)*c.w;vec3 a=vec3(q.x*r.x+q.z*r.y,q.y,-q.x*r.y+q.z*r.x);a=vec3(a.x,a.y*r.z-a.z*r.w,a.y*r.w+a.z*r.z);
vec3 m=normalize(n);vec3 b=vec3(m.x*r.x+m.z*r.y,m.y,-m.x*r.y+m.z*r.x);b=vec3(b.x,b.y*r.z-b.z*r.w,b.y*r.w+b.z*r.z);
float w=1.+a.z*.16;gl_Position=vec4(-a.x,a.y,a.z*.2,w);t=u;l=.66+.34*max(0.,dot(b,normalize(vec3(.45,.75,-.6))))+.1*b.y;}`;
const FS = `precision mediump float;uniform sampler2D s;uniform float f;varying vec2 t;varying float l;
void main(){vec4 c=texture2D(s,t);if(f>.5?(c.a<.05||c.a>.93):c.a<=.93)discard;gl_FragColor=vec4(c.rgb*(c.a>.97&&c.a<.99?1.08:l),1.)*c.a;}`;
class Visor {
  constructor(cv, op = {}) {
    this.cv = cv; const g = this.g = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!op.guardar });
    if (!g) { this.mal = true; return; }
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, pr = this.pr = g.createProgram();
    g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
    this.lo = {}; for (const k of ['c', 'r', 'f']) this.lo[k] = g.getUniformLocation(pr, k);
    this.at = ['p', 'n', 'u'].map(k => g.getAttribLocation(pr, k)); this.at.forEach(a => g.enableVertexAttribArray(a));
    this.b1 = g.createBuffer(); this.b2 = g.createBuffer(); this.tx = g.createTexture();
    g.enable(g.DEPTH_TEST); g.enable(g.CULL_FACE); // los cubos de tamaño negativo solo se ven por dentro
    g.depthFunc(g.LEQUAL); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    this.giro = -.62; this.incl = .2;
  }
  poner(M, img) {
    const g = this.g, G = this.G = preparar(M); this.out = new Float32Array(G.n * 6);
    g.bindTexture(g.TEXTURE_2D, this.tx); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.bindBuffer(g.ARRAY_BUFFER, this.b2); g.bufferData(g.ARRAY_BUFFER, G.U, g.STATIC_DRAW); g.vertexAttribPointer(this.at[2], 2, g.FLOAT, false, 0, 0);
    this.enc = G.f || this.caja();
  }
  caja() { posar(this.G, 0, this.out); const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], o = this.out; for (let i = 0; i < o.length; i += 6) for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], o[i + j]); b[j] = Math.max(b[j], o[i + j]); } const r = Math.hypot(...a.map((x, j) => b[j] - x)) / 2 || 1; return [...a.map((x, j) => (x + b[j]) / 2), 1 / r]; }
  pintar(t) {
    if (this.mal || !this.G) return; const g = this.g, G = this.G; posar(G, t, this.out);
    g.viewport(0, 0, this.cv.width, this.cv.height); g.clearColor(0, 0, 0, 0); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.bindBuffer(g.ARRAY_BUFFER, this.b1); g.bufferData(g.ARRAY_BUFFER, this.out, g.DYNAMIC_DRAW);
    g.vertexAttribPointer(this.at[0], 3, g.FLOAT, false, 24, 0); g.vertexAttribPointer(this.at[1], 3, g.FLOAT, false, 24, 12);
    g.uniform4f(this.lo.c, ...this.enc); g.uniform4f(this.lo.r, Math.cos(this.giro), Math.sin(this.giro), Math.cos(this.incl), Math.sin(this.incl));
    g.disable(g.BLEND); g.uniform1f(this.lo.f, 0); g.drawArrays(g.TRIANGLES, 0, G.n);
    g.enable(g.BLEND); g.depthMask(false); g.uniform1f(this.lo.f, 1); g.drawArrays(g.TRIANGLES, 0, G.n); g.depthMask(true);
  }
}
window.Visor = Visor;
})();
