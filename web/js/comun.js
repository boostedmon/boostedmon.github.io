/* Datos compartidos, tipos y utilidades */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nz = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const lim = (v, a, b) => Math.min(b, Math.max(a, v));
const num = n => String(n).padStart(4, '0');
const guardar = (k, v) => { try { localStorage.setItem('bm-' + k, JSON.stringify(v)); } catch {} };
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('bm-' + k)) ?? d; } catch { return d; } };

const STATS = ['PS', 'Ataque', 'Defensa', 'At. Esp.', 'Def. Esp.', 'Velocidad'];
const TIPOS = { Normal: '#a3a38c', Fuego: '#f26a30', Agua: '#3f8ff2', Planta: '#4db34a', 'Eléctrico': '#f0c22e', Hielo: '#5fcfdb', Lucha: '#d2443f', Veneno: '#a552c9', Tierra: '#d39c50', Volador: '#8ba6f0', 'Psíquico': '#f45b8c', Bicho: '#9fba2c', Roca: '#b8a65f', Fantasma: '#7763c2', 'Dragón': '#5f58ee', Siniestro: '#7b6760', Acero: '#84a5ba', Hada: '#ee89da' };
const LT = Object.keys(TIPOS);
// tabla oficial: a quién pega fuerte (2), flojo (½) y nada (0) cada tipo atacante
const TABLA = { Normal: ['', 'Roca Acero', 'Fantasma'], Fuego: ['Planta Hielo Bicho Acero', 'Fuego Agua Roca Dragón', ''], Agua: ['Fuego Tierra Roca', 'Agua Planta Dragón', ''], Planta: ['Agua Tierra Roca', 'Fuego Planta Veneno Volador Bicho Dragón Acero', ''], 'Eléctrico': ['Agua Volador', 'Planta Eléctrico Dragón', 'Tierra'], Hielo: ['Planta Tierra Volador Dragón', 'Fuego Agua Hielo Acero', ''], Lucha: ['Normal Hielo Roca Siniestro Acero', 'Veneno Volador Psíquico Bicho Hada', 'Fantasma'], Veneno: ['Planta Hada', 'Veneno Tierra Roca Fantasma', 'Acero'], Tierra: ['Fuego Eléctrico Veneno Roca Acero', 'Planta Bicho', 'Volador'], Volador: ['Planta Lucha Bicho', 'Eléctrico Roca Acero', ''], 'Psíquico': ['Lucha Veneno', 'Psíquico Acero', 'Siniestro'], Bicho: ['Planta Psíquico Siniestro', 'Fuego Lucha Veneno Volador Fantasma Acero Hada', ''], Roca: ['Fuego Hielo Volador Bicho', 'Lucha Tierra Acero', ''], Fantasma: ['Psíquico Fantasma', 'Siniestro', 'Normal'], 'Dragón': ['Dragón', 'Acero', 'Hada'], Siniestro: ['Psíquico Fantasma', 'Lucha Siniestro Hada', ''], Acero: ['Hielo Roca Hada', 'Fuego Agua Eléctrico Acero', ''], Hada: ['Lucha Dragón Siniestro', 'Fuego Veneno Acero', ''] };
for (const k in TABLA) TABLA[k] = TABLA[k].map(x => x.split(' ').filter(Boolean));
const golpe = (a, t) => TABLA[a][2].includes(t) ? 0 : TABLA[a][0].includes(t) ? 2 : TABLA[a][1].includes(t) ? .5 : 1;
// habilidades que cambian lo que recibe el Pokémon
const DEF_AB = { levitate: { Tierra: 0 }, skyrend: { Tierra: 0 }, dragonfly: { Tierra: 0 }, eelevate: { Tierra: 0 }, dragonsawakening: { Tierra: 0 }, eartheater: { Tierra: 0 }, flashfire: { Fuego: 0 }, wellbakedbody: { Fuego: 0 }, waterabsorb: { Agua: 0 }, stormdrain: { Agua: 0 }, dryskin: { Agua: 0, Fuego: 1.25 }, voltabsorb: { 'Eléctrico': 0 }, lightningrod: { 'Eléctrico': 0 }, motordrive: { 'Eléctrico': 0 }, sapsipper: { Planta: 0 }, thickfat: { Fuego: .5, Hielo: .5 }, heatproof: { Fuego: .5 }, waterbubble: { Fuego: .5 }, purifyingsalt: { Fantasma: .5 }, fluffy: { Fuego: 2 } };
function recibe(tipos, ab) {
  const r = {};
  for (const a of LT) {
    let x = tipos.reduce((m, t) => m * golpe(a, t), 1);
    if (DEF_AB[ab]?.[a] !== undefined) x *= DEF_AB[ab][a];
    if (['filter', 'solidrock', 'prismarmor'].includes(ab) && x > 1) x *= .75;
    if (ab === 'wonderguard' && x <= 1) x = 0;
    r[a] = x;
  }
  return r;
}

/* ---------- Datos ---------- */
const D = { pk: [], por: {}, mv: [], ab: [], abk: {}, mvk: {}, en: [], enk: {}, mp: {}, sp: {}, formas: {} };
const pide = async f => { const r = await fetch('datos/' + f, { cache: 'no-cache' }); if (!r.ok) throw Error(f); return r.json(); };
const lista = pide('pokemon.json').then(p => {
  D.pk = p; for (const x of p) { D.por[x.s] = x; x.bst = x.b.reduce((a, b) => a + b, 0); x.q = nz(x.nm).replace(/[()]/g, '') + (x.s === x.f ? '' : ' ' + x.s.replace(/-/g, ' ')); (D.formas[x.f] ??= []).push(x); }
  for (const f in D.formas) if (D.formas[f][0].or) D.formas[f].sort((a, b) => a.or - b.or);
  D.evo = {}; for (const x of p) for (const e of x.ev || []) (D.evo[e] ??= []).push(x.s);
});
const extra = Promise.all([lista, pide('ataques.json'), pide('habilidades.json'), pide('movepools.json'), pide('entrenadores.json'), pide('roles.json')]).then(([, m, a, l, z, ro]) => {
  D.rol = ro; D.nomRol = new Set(ro.r.map(x => x.nm));
  D.en = z.e; D.ob = z.o; for (const x of z.e) { x.q = nz(x.nm); D.enk[x.k] = x; }
  D.mv = m; m.forEach((x, i) => { x.ix = i; x.q = nz(x.nm); D.mvk[x.k] = x; }); D.ab = a; a.forEach(x => { x.q = nz(x.nm); D.abk[x.k] = x; }); D.mp = l;
  D.quien = m.map(() => []); // quién aprende cada ataque y cómo
  for (const s in l) { const v = {}; for (const c in l[s]) for (const x of l[s][c]) (v[c === 'n' ? x[1] : x] ??= new Set()).add(c); for (const i in v) D.quien[i].push([s, v[i]]); }
  D.tiene = {}; for (const p of D.pk) if (!p.gm) for (const h of p.h) if (h) (D.tiene[h] ??= []).push(p.s);
});
let _sp; const apariciones = () => _sp ??= pide('apariciones.json').then(x => D.sp = x);
const movesDe = p => D.mp[p.mp || p.s] || {};
const setMoves = p => p._m ??= new Set(Object.entries(movesDe(p)).flatMap(([c, v]) => c === 'n' ? v.map(x => x[1]) : v));

/* ---------- Piezas ---------- */
const oscuro = c => { const n = parseInt(c.slice(1), 16); return (.299 * (n >> 16) + .587 * (n >> 8 & 255) + .114 * (n & 255)) > 140; };
const chip = t => `<span class="tipo" style="--t:${TIPOS[t] || '#888'};--tt:${oscuro(TIPOS[t] || '#888888') ? '#0b1518' : '#fff'}">${esc(t)}</span>`;
const colores = p => `--a:${TIPOS[p.t[0]]};--b:${TIPOS[p.t[1] || p.t[0]]}`;
const foto = (p, c = '') => p.x === undefined ? `<span class="foto ${c}"></span>` : `<span class="foto ${c}" style="background-image:url(img/fotos-${p.x >> 6}.webp);background-position:${(p.x & 7) / 7 * 100}% ${(p.x >> 3 & 7) / 7 * 100}%"></span>`;
const mini = (p, x = '') => `<a class="mini" href="#p-${p.s}" data-s="${p.s}" style="${colores(p)}">${foto(p)}<span><b>${esc(p.nm)}</b>${x}</span></a>`;
const estado = e => e && e !== 'Original' ? `<span class="estado ${e === 'Cambiado' || e === 'Cambiada' ? 'cam' : 'nue'}">${esc(e)}</span>` : '';

// pinta listas largas por tandas al hacer scroll
function tandas(caja, v, fn, n = 60) {
  caja._ob?.disconnect(); caja.innerHTML = ''; let i = 0;
  const fin = document.createElement('div'); fin.className = 'fin'; fin.setAttribute('aria-hidden', 'true');
  const mas = () => { fin.remove(); caja.insertAdjacentHTML('beforeend', v.slice(i, i + n).map(fn).join('')); i += n; if (i < v.length) { caja.append(fin); ob.observe(fin); } else ob.disconnect(); };
  const ob = caja._ob = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { ob.unobserve(fin); mas(); } }, { rootMargin: '900px' });
  mas(); caja._hasta = s => { const k = v.findIndex(x => x.s === s); while (k >= i && i < v.length) mas(); };
}
