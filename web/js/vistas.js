/* Vistas: Pokédex, ficha, ataques y habilidades */
const F0 = { q: '', t: [], ge: [], o: 'n', d: 1, st: false, fo: false, ab: '', mv: [], ro: [] };
const S = { ...F0, ...leer('dex', {}), q: '', ab: '', mv: [], ro: [] };
// generación de cada forma según su región: el Raichu de Alola cuenta en la 7. Hisui va en la 8 y se puede elegir suelta
const GENS = [['1', 'Kanto'], ['2', 'Johto'], ['3', 'Hoenn'], ['4', 'Sinnoh'], ['5', 'Teselia'], ['6', 'Kalos'], ['7', 'Alola'], ['8', 'Galar y Hisui'], ['h', 'solo esa región'], ['9', 'Paldea'], ['c', 'propios de Boostedmon']]
  .map(([k, de]) => { const nm = k === 'h' ? 'Hisui' : k === 'c' ? 'Custom' : 'Gen ' + k; return { k, nm, de, q: nz(`${nm} ${de}`) }; });
const GDE = { Kanto: ['1'], Johto: ['2'], Hoenn: ['3'], Sinnoh: ['4'], Teselia: ['5'], Kalos: ['6'], Alola: ['7'], Galar: ['8'], Hisui: ['8', 'h'], Paldea: ['9'], Custom: ['c'] }, gensDe = p => GDE[p.r] || [];
S.ge = (Array.isArray(S.ge) ? S.ge : []).filter(k => GENS.some(g => g.k === k)); delete S.r;
const LISTA_ORD = [['n', 'Número'], ['nm', 'Nombre'], ['bst', 'Total'], ...STATS.map((s, i) => [String(i), s])];

/* ================= Pokédex ================= */
const barritas = p => `<span class="ministats">${p.b.map((v, i) => `<span title="${STATS[i]}"><i style="height:${lim(v / 180 * 100, 5, 100)}%;background:${tono(v)}"></i><b>${v}</b></span>`).join('')}</span>`;
// primero megas y Gigamax, después el resto de formas
// los grupos (los disfraces de Pikachu, por ejemplo) salen como una sola forma
const rep = p => !p.gr || p.gr === p.s, rotulo = p => p.gn || p.nm;
const formasDe = p => D.formas[p.f].filter(x => x !== p && rep(x) && x.s !== p.gr).sort((a, b) => (a.or || 0) - (b.or || 0) || peso(a) - peso(b) || a.i - b.i), peso = x => /-mega/.test(x.s) ? 0 : x.gm ? 1 : 2;
function carta(p) {
  const g = formasDe(p).length;
  return `<article class="carta" data-s="${p.s}" style="${colores(p)}"><a class="cuerpo" href="#p-${p.s}"><span class="campo">${foto(p)}<span class="nro">${p.i > 90000 ? 'Custom' : num(p.n)}</span>${g ? `<span class="mas">+${g}</span>` : ''}</span><span class="txt"><b class="nm">${esc(rotulo(p))}</b><span class="tipos">${p.t.map(chip).join('')}</span><span class="rol">${rolHtml(p)}</span>${S.st ? `${barritas(p)}<span class="tot">Total <b>${p.bst}</b></span>` : ''}</span></a></article>`;
}
// ab y mv son claves: una habilidad como mucho y todos los ataques que se quiera (tiene que aprenderlos todos)
function pasan(menos = '') {
  const q = nz(S.q.trim()), ab = menos !== 'ab' && S.ab, ms = S.mv.map(k => D.mvk[k]?.ix).filter(x => x !== undefined);
  return D.pk.filter(p => (!q || p.q.includes(q) || String(p.n) === q || num(p.n) === q) && S.t.every(t => p.t.includes(t)) && (menos === 'ge' || !S.ge.length || gensDe(p).some(k => S.ge.includes(k))) && (!ab || p.h.includes(ab)) && (!ms.length || ms.every(i => setMoves(p).has(i))) && cumpleRol(p, S.ro));
}
const hayFiltro = () => !!(S.q.trim() || S.t.length || S.ge.length || S.ab || S.mv.length || S.ro.length);
function juntar(v, hay) {  // sin «Megas y formas», cada especie sale una vez; una forma suelta solo si su base no cumple
  if (!S.fo) { const b = new Set(v.filter(p => p.f === p.s).map(p => p.s)); v = v.filter(p => p.f === p.s || (hay && !b.has(p.f))); }
  const ya = new Set(v.map(p => p.s)); return v.filter(p => rep(p) || !ya.has(p.gr));
}
function filtrados() {
  const v = juntar(pasan(), hayFiltro()), k = S.o, val = k === 'n' ? p => p.n * 1e6 + (p.or || p.i) : k === 'nm' ? null : k === 'bst' ? p => p.bst : p => p.b[+k];
  return v.sort((a, b) => (val ? val(a) - val(b) : a.q.localeCompare(b.q, 'es')) * S.d || a.n - b.n);
}
/* Desplegables de habilidad y ataques. Cada opción dice cuántos Pokémon quedarían al elegirla */
const PZROL = [...LADOS.map(x => ({ ...x, q: nz(x.nm), pz: 1 })), ...[...Object.keys(CLIMAS), ...Object.keys(TERRENOS), ...Object.keys(ZONAS)].map(k => ({ k, nm: k, q: nz(k), en: AMBI[k][0], pz: 1 }))];
const DESP = { ge: { t: 'Generación', ph: 'Buscar generación', L: () => GENS, de: gensDe }, ro: { t: 'Rol', ph: 'Buscar rol', L: () => [...PZROL, ...D.rol.r.filter(x => x.nm !== 'Mixed').map(x => ({ k: x.nm, nm: x.nm, q: nz(x.nm) }))] }, ab: { t: 'Habilidad', ph: 'Buscar habilidad', L: () => D.ab, de: p => p.h.filter(Boolean) }, mv: { t: 'Ataques', ph: 'Buscar ataque', L: () => D.mv, de: p => [...setMoves(p)].map(i => D.mv[i].k) },
  ef: { t: 'Efectos', ph: 'Buscar efecto', L: () => EFECTOS, va: (m, k) => EFK[k].va(m) }, fl: { t: 'Etiquetas', ph: 'Buscar etiqueta', L: () => [...new Set(D.mv.flatMap(etiq))].map(k => ({ k, nm: k, q: nz(k) })), va: (m, k) => etiq(m).includes(k) } };
let FM;   // filtros de efectos y etiquetas en uso: los de la lista de ataques o los del movepool de la ficha
const EST = c => DESP[c].va ? FM : S;
const raton = matchMedia('(hover:hover)').matches;
const elegido = (c, k) => c === 'ab' ? S.ab === k : EST(c)[c].includes(k);
const desplegable = c => `<div class="desp" data-c="${c}"><button type="button" class="bt suave" aria-expanded="false" aria-haspopup="listbox"><span></span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></button><div class="dpan" hidden><input type="search"${c === 'ge' ? ' hidden' : ''} placeholder="${DESP[c].ph}" aria-label="${DESP[c].ph}" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="o-${c}" aria-autocomplete="list"><div class="opcs" id="o-${c}" role="listbox" aria-label="${DESP[c].t}"${c === 'ab' ? '' : ' aria-multiselectable="true"'}></div>${c === 'ro' ? '<a class="quees" href="#roles">Qué significa cada rol</a>' : ''}</div></div>`;
function opciones(d, cuenta = true) {
  const c = d.dataset.c, q = nz($('input', d).value.trim()), o = $('.opcs', d);
  if (DESP[c].va) { if (cuenta || !d._n) { const v = FM.lista(); d._n = new Map(DESP[c].L().map(x => [x.k, v.filter(m => DESP[c].va(m, x.k)).length])); } }
  else if (c === 'ro' && (cuenta || !d._n)) { const v = pasan(); d._n = new Map(DESP.ro.L().map(x => [x.k, juntar(v.filter(p => cumpleRol(p, [...S.ro, x.k])), true).length])); }
  else if (cuenta || !d._n) { const g = new Map(); for (const p of pasan(c)) for (const k of DESP[c].de(p)) g.has(k) ? g.get(k).push(p) : g.set(k, [p]); d._n = new Map([...g].map(([k, v]) => [k, juntar(v, true).length])); }
  const v = DESP[c].L().filter(x => (elegido(c, x.k) || d._n.get(x.k)) && (!q || x.q.includes(q) || nz(x.en || '').includes(q))).sort((a, b) => (c === 'ge' ? 0 : elegido(c, b.k) - elegido(c, a.k)) || (q ? b.q.startsWith(q) - a.q.startsWith(q) : 0) || (c === 'ro' || c === 'ef' || c === 'ge' ? 0 : a.nm.localeCompare(b.nm, 'es')));
  let gr = '';
  o.innerHTML = v.map(x => `${x.gr && !q && !elegido(c, x.k) && gr !== x.gr ? `<p class="gru" role="presentation">${gr = x.gr}</p>` : ''}<button type="button" role="option" tabindex="-1" data-k="${x.k}" aria-selected="${elegido(c, x.k)}"><i></i><b${c === 'ro' && claseRol(x.k) ? ` class="rl ${claseRol(x.k)}"` : ''}>${c === 'ro' ? icoRol(x.k) : ''}${esc(x.nm)}</b>${c === 'mv' ? `${chip(x.t)}<span class="cl ${nz(x.c)}">${x.c}</span>` : ''}${c === 'ge' ? `<span class="nreg">${x.de}</span>` : ''}<small>${d._n.get(x.k) || 0}</small></button>`).join('') || `<p class="nota">${q ? `Nada con ese nombre entre los ${DESP[c].va ? 'ataques' : 'Pokémon'} que quedan.` : `Ningún ${DESP[c].va ? 'ataque' : 'Pokémon'} cumple los demás filtros.`}</p>`;
}
function abreDesp(d, si) {
  if (si) $$('.desp.abierto').forEach(x => x !== d && abreDesp(x, false));
  d.classList.toggle('abierto', si); $('.dpan', d).hidden = !si; $('button', d).setAttribute('aria-expanded', si); if (!si) return;
  d.classList.remove('dcha'); if ($('.dpan', d).getBoundingClientRect().right > document.documentElement.clientWidth - 8) d.classList.add('dcha');
  const i = $('input', d); i.value = ''; $('.opcs', d).innerHTML = '<p class="nota">Cargando…</p>'; if (raton) i.focus({ preventScroll: true });   // en el móvil, el teclado taparía las opciones
  extra.then(() => { if (!d.classList.contains('abierto')) return; opciones(d); $('.opcs', d).scrollTop = 0; });
}
document.addEventListener('pointerdown', e => $$('.desp.abierto').forEach(d => d.contains(e.target) || abreDesp(d, false)));
const teclaDesp = e => { const d = e.target.closest('.desp'); if (!d) return; const ops = $$('[role=option]', d), i = ops.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); abreDesp(d, false); $('button', d).focus(); }
    else if (d.classList.contains('abierto') && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && ops.length) { e.preventDefault(); const n = i + (e.key === 'ArrowDown' ? 1 : -1); n < 0 ? $('input', d).focus() : ops[Math.min(n, ops.length - 1)].focus(); }
    else if (e.key === 'Enter' && e.target.matches('input') && ops.length) { e.preventDefault(); ops[0].click(); } };
// clic dentro de un desplegable: devuelve true si era suyo
function clicDesp(e, elige) {
  const op = e.target.closest('.desp [role=option]'), dd = e.target.closest('.desp'); if (!dd) return false;
  if (op) { const { k } = op.dataset, c = dd.dataset.c, i = $('input', dd), y = $('.opcs', dd).scrollTop, bus = i.value; elige(c, k);
    if (c === 'ab') { abreDesp(dd, false); $('button', dd).focus({ preventScroll: true }); } else { i.value = ''; opciones(dd); $('.opcs', dd).scrollTop = bus ? 0 : y; if (i.hidden) $(`[data-k="${k}"]`, dd)?.focus({ preventScroll: true }); else if (raton) i.focus({ preventScroll: true }); } }
  else if (e.target.closest('button')) abreDesp(dd, !dd.classList.contains('abierto'));
  return true;
}
const quitar = (c, k, n, t) => `<button type="button" data-q="${c}" data-k="${k}" aria-label="Quitar ${esc(n)}"${t ? ` style="--t:${TIPOS[t]}"` : ''}>${esc(n)}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg></button>`;
function vistaDex(m) {
  m.innerHTML = `<section class="dex"><div class="cabdex"><h1>Pokédex</h1><p class="cuenta" role="status"></p><a class="bt suave aqui-sale" href="#biomas">¿Qué sale aquí?</a></div>
<div class="filtros"><input id="f-q" type="search" placeholder="Nombre o número" aria-label="Filtrar por nombre o número" value="${esc(S.q)}" autocomplete="off">
<label class="sel"><span>Ordenar</span><select id="f-o">${LISTA_ORD.map(([k, n]) => `<option value="${k}"${k === S.o ? ' selected' : ''}>${n}</option>`).join('')}</select></label><button type="button" class="bt cuad" id="f-d" aria-label="Cambiar el sentido del orden"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v13m-5-5 5 5 5-5"/></svg></button>
<label class="inter"><input type="checkbox" id="f-st"${S.st ? ' checked' : ''}><i></i>Mostrar stats</label><label class="inter"><input type="checkbox" id="f-fo"${S.fo ? ' checked' : ''}><i></i>Megas y formas</label>
</div><div class="cruces">${desplegable('ge')}${desplegable('ro')}${desplegable('ab')}${desplegable('mv')}<div class="elegidos" role="group" aria-label="Generación, rol, habilidad y ataques elegidos"></div></div>
<div class="ftipos" role="group" aria-label="Filtrar por tipo, hasta dos">${LT.map(t => `<button type="button" data-t="${t}" aria-pressed="${S.t.includes(t)}" style="--t:${TIPOS[t]};--tt:${oscuro(TIPOS[t]) ? '#0b1518' : '#fff'}">${t}</button>`).join('')}<button type="button" class="limpia" hidden>Quitar filtros</button></div>
<div class="rejilla"></div></section>`;
  const rej = $('.rejilla', m), rotula = () => {
    for (const d of $$('.desp', m)) { const c = d.dataset.c, n = c === 'ab' ? +!!S.ab : S[c].length; $('button span', d).textContent = c === 'ab' ? (S.ab ? D.abk[S.ab].nm : 'Habilidad') : DESP[c].t + (n ? ` (${n})` : ''); d.classList.toggle('con', !!n); }
    $('.elegidos', m).innerHTML = [...GENS.filter(g => S.ge.includes(g.k)).map(g => ['ge', g.k, g.nm]), ...S.ro.map(k => ['ro', k, nmRol(k)]), ...(S.ab ? [['ab', S.ab, D.abk[S.ab].nm]] : []), ...S.mv.map(k => ['mv', k, D.mvk[k].nm, D.mvk[k].t])].map(x => quitar(...x)).join('') + (S.mv.length > 1 ? '<span class="nota">Salen los que aprenden todos esos ataques.</span>' : '');
  }, elige = (c, k) => { if (c === 'ab') S.ab = S.ab === k ? '' : k; else S[c] = S[c].includes(k) ? S[c].filter(x => x !== k) : [...S[c], k]; pon(); }, pon = (an = true) => {
    const v = filtrados(); $('.cuenta', m).textContent = v.length === 1 ? '1 Pokémon' : `${v.length.toLocaleString('es')} Pokémon`;
    rej.classList.toggle('con-stats', S.st); $('.limpia', m).hidden = !(S.t.length || S.ge.length || S.q || S.ab || S.mv.length || S.ro.length); rotula(); $('#f-d', m).classList.toggle('arriba', S.d < 0);
    if (v.length) tandas(rej, v, carta); else { rej._ob?.disconnect(); rej.innerHTML = '<p class="vacio">Ningún Pokémon cumple todos los filtros. Quita alguno para ver más.</p>'; }
    if (an && !quieto.matches) $$('.carta', rej).slice(0, 24).forEach((c, i) => c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 12, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    guardar('dex', { t: S.t, ge: S.ge, o: S.o, d: S.d, st: S.st, fo: S.fo });
  };
  pon(false); let tm;
  m.oninput = e => { const x = e.target, id = x.id, dd = x.closest('.desp'); if (dd) { opciones(dd, false); $('.opcs', dd).scrollTop = 0; return; }
    if (id === 'f-q') { S.q = x.value; clearTimeout(tm); tm = setTimeout(pon, 120); return; }
    if (id === 'f-o') { S.o = x.value; S.d = 'n nm'.split(' ').includes(S.o) ? 1 : -1; if (S.d < 0 && !S.st) { S.st = true; $('#f-st', m).checked = true; } }
    else if (id === 'f-st') S.st = x.checked; else if (id === 'f-fo') S.fo = x.checked;
    else return; pon(); };
  m.onkeydown = teclaDesp;
  m.onclick = e => { if (clicDesp(e, elige)) return; const qui = e.target.closest('[data-q]');
    if (qui) return elige(qui.dataset.q, qui.dataset.k);
    const t = e.target.closest('[data-t]');
    if (t) { const k = t.dataset.t; S.t = S.t.includes(k) ? S.t.filter(x => x !== k) : [...S.t, k].slice(-2); $$('[data-t]', m).forEach(b => b.setAttribute('aria-pressed', S.t.includes(b.dataset.t))); pon(); }
    else if (e.target.closest('#f-d')) { S.d *= -1; pon(); }
    else if (e.target.closest('.limpia')) { Object.assign(S, { q: '', t: [], ge: [], ab: '', mv: [], ro: [] }); vistaDex(m); } };
  return { sitio: rej };
}
/* Lupa: al enfocar una carta crece, salen sus formas y se desenfoca el resto */
let tmF, act = null;
function enfocar(c) {
  if (act === c) return; soltar(true); act = c; const p = D.por[c.dataset.s], f = formasDe(p).slice(0, 12), rest = formasDe(p).length - f.length;
  c.classList.add('foco'); if (!f.length) return;
  document.body.classList.add('con-velo');
  const d = document.createElement('div'); d.className = 'formas' + (f.length > 8 ? ' muchas' : ''); d.innerHTML = f.map((x, i) => `<a href="#p-${x.s}" data-s="${x.s}" style="${colores(x)};--i:${i}">${foto(x)}<b>${esc(rotulo(x))}</b></a>`).join('') + (rest > 0 ? `<span class="nota">y ${rest} más en su ficha</span>` : '');
  c.append(d); const r = c.getBoundingClientRect(), a = d.offsetWidth, x = lim(r.left + r.width / 2 - a / 2, 12, document.documentElement.clientWidth - a - 12); d.style.left = x - r.left + 'px';
  if (r.bottom + d.offsetHeight + 24 > innerHeight && r.top > d.offsetHeight + 80) d.classList.add('sube');
}
function soltar(ya) { clearTimeout(tmF); if (!act) return; act.classList.remove('foco'); $('.formas', act)?.remove(); act = null; if (!ya) document.body.classList.remove('con-velo'); else document.body.classList.remove('con-velo'); }
if (matchMedia('(hover:hover)').matches) {
  document.addEventListener('pointerover', e => { const c = e.target.closest?.('.rejilla .carta'); if (c === act && c) { clearTimeout(tmF); return; } clearTimeout(tmF); tmF = setTimeout(() => c ? enfocar(c) : soltar(), c ? (act ? 140 : 260) : 120); });
  document.addEventListener('focusin', e => { const c = e.target.closest?.('.rejilla .carta'); if (c && e.target.matches(':focus-visible')) { clearTimeout(tmF); enfocar(c); } else if (!c && act) soltar(); });
}

/* ================= Ficha ================= */
let visor3, bucle3, lienzo; const paquetes = {};
function montar3D(caja, p) {
  if (p.x === undefined) return;
  if (!lienzo) { lienzo = document.createElement('canvas'); lienzo.className = 'lienzo'; lienzo.setAttribute('aria-hidden', 'true'); visor3 = new Visor(lienzo); lienzo.addEventListener('webglcontextlost', () => { lienzo = null; }); }
  if (visor3.mal) return; const v = visor3, n = p.pq ?? Math.floor(p.x / 12), yo = montar3D.t = Symbol();
  cancelAnimationFrame(bucle3); lienzo.classList.remove('listo'); v.G = null;
  (paquetes[n] ??= fetch(`modelos/${n}.json`).then(r => r.json())).then(async o => {
    const [M, tx] = o[p.s], im = new Image(); im.src = tx; await im.decode(); if (montar3D.t !== yo || !caja.isConnected) return;
    v.poner(M, im); v.enc = [...M.f.slice(0, 3), M.f[3] / 1.6]; v.giro = M.g ?? -.62; v.incl = .2; caja.append(lienzo); let t0 = null, vy = 0, ag = null, ult = 0;
    const talla = () => { const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(lienzo.clientWidth * k) || 600; if (lienzo.width !== w) lienzo.width = lienzo.height = w; };
    lienzo.onpointerdown = e => { ag = [e.clientX, e.clientY]; lienzo.setPointerCapture(e.pointerId); vy = 0; caja.classList.add('girado'); };
    lienzo.onpointermove = e => { if (!ag) return; vy = (e.clientX - ag[0]) * .011; v.giro += vy; v.incl = lim(v.incl + (e.clientY - ag[1]) * .008, -.5, 1.1); ag = [e.clientX, e.clientY]; if (quieto.matches) v.pintar(0); };
    lienzo.onpointerup = lienzo.onpointercancel = () => { ag = null; };
    const cuadro = t => { if (montar3D.t !== yo || !lienzo?.isConnected) return; bucle3 = requestAnimationFrame(cuadro); if (t - ult < 24) return; ult = t; t0 ??= t; if (!ag && Math.abs(vy) > .0005) { v.giro += vy; vy *= .93; } talla(); v.pintar(quieto.matches ? 0 : (t - t0) / 1000); };
    talla(); v.pintar(0); lienzo.classList.add('listo'); caja.classList.add('con3d'); if (!quieto.matches) bucle3 = requestAnimationFrame(cuadro);
  }).catch(() => { delete paquetes[n]; });
}
function arbol(p) { let r = p; const v = new Set(); while (r.ev?.length && !v.has(r.s)) { v.add(r.s); r = D.por[r.ev[0]]; } const vis = new Set(), rama = x => { vis.add(x.s); const h = (D.evo[x.s] || []).filter(s => !vis.has(s)).map(s => D.por[s]); return { x, h: h.map(rama) }; }; return rama(r); }
const pintaRama = (n, yo) => `<div class="rama"><a class="evo${n.x === yo ? ' yo' : ''}" href="#p-${n.x.s}" data-s="${n.x.s}" style="${colores(n.x)}"${n.x === yo ? ' aria-current="page"' : ''}>${foto(n.x)}<b>${esc(n.x.nm)}</b></a>${n.h.length ? `<div class="hijos${n.h.length > 3 ? ' muchos' : ''}">${n.h.map(h => `<div class="paso"><span class="como">${esc((h.x.co || '').split(' / ').slice(0, 2).join(' o ') + ((h.x.co || '').split(' / ').length > 2 ? '…' : ''))}</span>${pintaRama(h, yo)}</div>`).join('')}</div>` : ''}</div>`;

function vistaFicha(m, s) {
  const p = D.por[s]; if (!p) return vistaNada(m);
  const base = D.pk.filter(x => x.f === x.s), k = base.findIndex(x => x.s === p.f), an = base[k - 1], si = base[k + 1], F = D.formas[p.f].filter(rep), V = p.gr ? D.formas[p.f].filter(x => x.gr === p.gr) : [];
  m.innerHTML = `<article class="ficha" style="${colores(p)}"><div class="escena" data-s="${p.s}"><div class="fondo"></div><div class="modelo" style="--pie:${p.y || 0}">${foto(p, 'grande')}</div>
<div class="titulo"><span class="nro">${p.i > 90000 ? 'Custom' : 'Nº ' + num(p.n)}</span><h1 style="--l:${Math.max(...p.nm.split(' ').map(x => x.length))}">${esc(p.nm)}</h1><div class="tipos">${p.t.map(chip).join('')}</div>${p.rol ? `<p class="rol">${rolHtml(p, true)}</p>` : ''}</div>
<nav class="vecinos" aria-label="Pokémon vecinos">${an ? `<a href="#p-${an.s}" aria-label="Anterior: ${esc(an.nm)}"><svg viewBox="0 0 20 20"><path d="m12 4-6 6 6 6"/></svg></a>` : ''}${si ? `<a href="#p-${si.s}" aria-label="Siguiente: ${esc(si.nm)}"><svg viewBox="0 0 20 20"><path d="m8 4 6 6-6 6"/></svg></a>` : ''}</nav>
<p class="gira">Arrastra para girarlo</p></div>
${F.length > 1 ? `<div class="tiraformas" role="navigation" aria-label="Formas">${F.map(x => `<a href="#p-${x.s}"${x === p || p.gr === x.s ? ' aria-current="page"' : ''} style="${colores(x)}">${foto(x)}<b>${esc(rotulo(x))}</b></a>`).join('')}</div>` : ''}
${V.length > 1 ? `<nav class="variantes" aria-label="Variantes de ${esc(p.gn)}">${V.map(x => `<a href="#p-${x.s}"${x === p ? ' aria-current="page"' : ''} style="${colores(x)}">${foto(x)}${esc(x.va)}</a>`).join('')}</nav>` : ''}
${p.gm ? `<section class="caja giga"><h2>Gigamax</h2><p>${p.mg ? `Su ataque Gigamax es <a href="#ataque-${p.mg}" class="gat">este</a>. ` : ''}<span class="gde"></span></p><p>Mientras dura, sus PS se multiplican entre ×1,5 y ×2 según su nivel Dinamax. El resto de stats no cambia.</p>${p.sm ? '<p class="nota">El modpack no trae modelo Gigamax para este Pokémon, así que se muestra el normal.</p>' : ''}</section>` : ''}
${p.xm ? '<section class="caja giga"><h2>Ataque del disfraz</h2><p class="xm"></p><p class="nota">Con la Maleta de Pikachu se pasa de un disfraz a otro: olvida el ataque del anterior y aprende el del nuevo. No funciona con un Pikachu sin disfraz.</p></section>' : ''}
${p.z ? `<section class="caja giga"><h2>${p.z.length > 1 ? 'Movimientos Z propios' : 'Movimiento Z propio'}</h2><div class="zl"></div><p class="nota">Tiene que llevar el cristal equipado y saber ese ataque. Solo se puede usar un movimiento Z por combate.</p></section>` : ''}
<div class="cols"><div class="lado"><section class="caja stats"></section><section class="caja deb"><h2>Lo que recibe</h2><div class="dl"></div></section></div><section class="caja habs"><h2>Habilidades</h2><div class="hl"><p class="cargando">Cargando…</p></div></section></div>
<section class="caja evos"><h2>Evolución</h2></section>
<section class="caja movs"><h2>Movepool</h2><div class="ml"><p class="cargando">Cargando ataques…</p></div></section>
<section class="caja sitios"><div class="cab"><h2>Dónde aparece</h2><a href="#biomas">Buscar por bioma</a></div><div class="sl"><p class="cargando">Cargando…</p></div></section></article>`;
  new PanelStats($('.stats', m), p); montar3D($('.modelo', m), p);
  const A = arbol(p); if (A.h.length) $('.evos', m).insertAdjacentHTML('beforeend', `<div class="arbol">${pintaRama(A, p)}</div>`); else $('.evos', m).remove();
  let hab = p.h.find(Boolean);
  const deb = () => { const r = recibe(p.t, hab), g = {}; for (const t in r) if (r[t] !== 1) (g[r[t]] ??= []).push(t); $('.dl', m).innerHTML = Object.keys(g).map(Number).sort((a, b) => b - a).map(x => `<div class="mult ${x > 1 ? 'mal' : x === 0 ? 'cero' : 'bien'}"><b>×${({ .5: '½', .25: '¼', .125: '⅛' })[x] || String(+x.toFixed(2)).replace('.', ',')}</b><span>${g[x].map(chip).join('')}</span></div>`).join('') + (hab && DEF_AB[hab] || ['filter', 'solidrock', 'prismarmor', 'wonderguard'].includes(hab) ? `<p class="nota">Contando ${esc(D.abk[hab]?.nm || '')}.</p>` : ''); };
  deb();
  extra.then(() => { if (!m.contains($('.hl', m))) return; if (p.mg) { const g = D.mvk[p.mg]; $('.gat', m).textContent = g.nm; $('.gde', m).innerHTML = deQuien(g) + ' Los ataques de otros tipos pasan a ser el ataque Dinamax de su tipo, y los de estado, <a href="#ataque-maxguard">Maxibarrera</a>.'; }
    if (p.xm) { const x = D.mvk[p.xm[0]]; $('.xm', m).innerHTML = x ? `<a href="#ataque-${x.k}" class="gat">${esc(x.nm)}</a> ${chip(x.t)}${x.p ? ` ${x.p} de potencia.` : ''} ${p.xm[1] ? 'Lo lleva por el disfraz, aunque otros Pikachu también lo aprenden por MT.' : 'Es exclusivo de este disfraz: ningún otro Pikachu puede aprenderlo.'}${p.h.includes('incharacter') ? ` Con la habilidad <a href="#habilidad-incharacter">${esc(D.abk.incharacter.nm)}</a> tiene STAB.` : ''}` : 'Es el único disfraz que no trae un ataque propio.'; }
    if (p.z) $('.zl', m).innerHTML = p.z.map(([c, z, b]) => `<div class="zm"><b>${esc(c)}</b><p>Convierte <a href="#ataque-${b}">${esc(D.mvk[b].nm)}</a> en <a href="#ataque-${z}">${esc(D.mvk[z].nm)}</a>${D.mvk[z].p ? `, de ${D.mvk[z].p} de potencia` : ''}. ${chip(D.mvk[z].t)}</p></div>`).join('');
    const hl = $('.hl', m), pinta = () => hl.innerHTML = p.h.map((h, i) => { const a = D.abk[h]; return a ? `<div class="hab${h === hab ? ' activa' : ''}"><button type="button" data-h="${h}" aria-pressed="${h === hab}"><b>${esc(a.nm)}</b>${i === 2 ? '<span class="oculta">Oculta</span>' : ''}${estado(a.e)}</button><p>${esc(a.d)}</p><a href="#habilidad-${h}">Quién la tiene</a></div>` : ''; }).join('') || '<p class="nota">Sin habilidades registradas.</p>';
    pinta(); deb(); hl.onclick = e => { const b = e.target.closest('[data-h]'); if (b) { hab = b.dataset.h; pinta(); deb(); $(`[data-h="${hab}"]`, hl).focus(); } }; movepool($('.ml', m), p); });
  apariciones().then(() => { const c = $('.sl', m); if (!c) return; const v = D.sp[p.s] || [];
    const fila = ([r, n, me, b, es, co]) => { const h = /^Hábitat: /.test(es || ''), a = h ? es.slice(9) : b, z = h ? b : es; return `<div class="spawn"><b class="rar" data-r="${nz(r)}">${esc(r)}</b><span class="sb">${esc(a)}${z ? `<small>${esc(z)}</small>` : ''}</span><span class="sd">Nivel ${esc(n)}${me ? `, ${esc(me.toLowerCase())}` : ''}${co ? `<small>${esc(co)}</small>` : ''}</span></div>`; };
    const orden = ['Anómalo', 'Común', 'Poco común', 'Raro', 'Ultra raro'], hab = x => /^Hábitat: /.test(x[4] || ''), por = L => L.sort((a, b) => orden.indexOf(a[0]) - orden.indexOf(b[0]));
    const G = [['', '', por(v.filter(x => x[0] !== 'Alfa' && !hab(x)))], ['En hábitats', 'Estructuras de la 1.8 que se encuentran explorando terreno nuevo. Cada una cambia de fase, y con ella los Pokémon que salen más.', por(v.filter(hab))], ['Como alfa', 'Más grande, con 3 IVs perfectos y un nivel que sube hasta superar al más fuerte de tu equipo.', v.filter(x => x[0] === 'Alfa')]].filter(g => g[2].length);
    const lista = L => `<div class="spawns">${L.slice(0, 12).map(fila).join('')}</div>${L.length > 12 ? `<details class="mas"><summary>Ver ${L.length - 12} más</summary><div class="spawns">${L.slice(12).map(fila).join('')}</div></details>` : ''}`;
    c.innerHTML = v.length ? G.map(([t, d, L]) => `${t ? `<h3>${t}</h3><p class="nota">${d}</p>` : ''}${lista(L)}`).join('') : `<p>No aparece salvaje. ${p.ev ? `Se consigue evolucionando a ${esc(p.ev.map(x => D.por[x].nm).join(' o '))}.` : p.f !== p.s ? 'Es una forma de ' + esc(D.por[p.f].nm) + '.' : ''}</p>`; });
}
// lo elegido en Efectos y Etiquetas, igual en la lista de ataques y en el movepool
const cambiaEf = (F, c, k) => { F[c] = F[c].includes(k) ? F[c].filter(x => x !== k) : [...F[c], k]; };
function rotulaEf(m, F) {
  for (const d of $$('.desp', m)) { const c = d.dataset.c, n = F[c].length; $('button span', d).textContent = DESP[c].t + (n ? ` (${n})` : ''); d.classList.toggle('con', !!n); }
  $('.elegidos', m).innerHTML = ['ef', 'fl'].flatMap(c => F[c].map(k => quitar(c, k, k))).join('');
}
const VIAS = [['n', 'Nivel'], ['m', 'MT'], ['h', 'Huevo'], ['t', 'Tutor'], ['l', 'Legado'], ['e', 'Especial']];
const filaMov = (m, l, ex) => `<a class="fmov${m.e === 'Cambiado' ? ' camb' : ''}" href="#ataque-${m.k}"><span class="lv">${l ?? ''}</span><b>${esc(m.nm)}${m.e === 'Cambiado' ? '<span class="oye">, cambiado en el server</span>' : estado(m.e)}${ex ? `<small class="porq">${esc(ex)}</small>` : ''}</b>${chip(m.t)}<span class="cl ${m.mx ? '' : nz(m.c)}">${m.mx ? 'Variable' : m.c}</span><span class="nu">${m.p ?? '–'}</span><span class="nu">${m.a ?? '–'}</span><span class="nu pp">${m.pp}</span></a>`;
function movepool(c, p) {
  const L = movesDe(p), vias = VIAS.filter(([k]) => L[k]?.length); if (!vias.length) { c.innerHTML = '<p>Sin ataques registrados.</p>'; return; }
  const todos = [...new Set(Object.entries(L).flatMap(([k, x]) => k === 'n' ? x.map(y => y[1]) : x))], de = k => k === '*' ? todos.map(i => [null, D.mv[i]]) : k === 'n' ? L.n.map(([l, i]) => [l, D.mv[i]]) : L[k].map(i => [null, D.mv[i]]);
  let v = vias[0][0], q = '', t = '', cl = '', or = null, di = 1;
  const pasa = ([, m]) => (!q || m.q.includes(nz(q))) && (!t || m.t === t) && (!cl || m.c === cl) && cumpleEf(m, F), F = FM = { ef: [], fl: [], lista: () => [...new Set(de(v).filter(pasa).map(x => x[1]))] };
  c.innerHTML = `<div class="controles"><div class="pest" role="tablist" aria-label="Cómo lo aprende">${[...vias, ['*', 'Todos']].map(([k, n]) => `<button type="button" role="tab" data-v="${k}">${n}<small></small></button>`).join('')}</div><div class="fm"><input type="search" id="m-q" placeholder="Filtrar ataques" aria-label="Filtrar ataques" autocomplete="off"><select id="m-t" aria-label="Tipo"><option value="">Tipo</option>${LT.map(x => `<option>${x}</option>`).join('')}</select><select id="m-c" aria-label="Categoría"><option value="">Categoría</option><option>Físico</option><option>Especial</option><option>Estado</option></select></div></div>
<div class="cruces">${desplegable('ef')}${desplegable('fl')}<div class="elegidos" role="group" aria-label="Efectos y etiquetas elegidos"></div><button type="button" class="limpia" hidden>Quitar filtros</button></div>
<div class="fmov cabm"><button type="button" data-o="lv">Nivel</button><button type="button" data-o="q">Ataque</button><button type="button" data-o="t">Tipo</button><button type="button" data-o="c" class="cl">Categoría</button><button type="button" data-o="p">Pot.</button><button type="button" data-o="a">Prec.</button><button type="button" data-o="pp" class="pp">PP</button></div><div class="tabla"></div><p class="nota leyenda"><i class="punto"></i>Cambiado en el server</p>`;
  const pon = () => { const R = de(v).filter(pasa), o = or || (v === 'n' ? 'lv' : 'q');
    R.sort((a, b) => { const x = o === 'lv' ? a[0] : a[1][o], y = o === 'lv' ? b[0] : b[1][o]; return (typeof (x ?? y) === 'number' ? (x ?? -1) - (y ?? -1) : String(x).localeCompare(String(y), 'es')) * di || a[1].q.localeCompare(b[1].q, 'es'); });
    c.classList.toggle('sin-nivel', v !== 'n'); $$('.pest [data-v]', c).forEach(b => { b.setAttribute('aria-selected', b.dataset.v === v); $('small', b).textContent = de(b.dataset.v).filter(pasa).length; }); $$('[data-o]', c).forEach(b => b.dataset.a = b.dataset.o === o ? di : '');
    rotulaEf(c, F); $('.limpia', c).hidden = !(q || t || cl || F.ef.length || F.fl.length);
    const T = $('.tabla', c), n = R.length ? 0 : todos.filter(i => pasa([null, D.mv[i]])).length; if (R.length) tandas(T, R, ([l, m]) => filaMov(m, l, porque(m, F)), 40); else { T._ob?.disconnect(); T.innerHTML = `<p class="vacio">${n ? `Aquí ninguno cumple los filtros, pero en «Todos» ${n === 1 ? 'hay 1' : `hay ${n}`}.` : 'Ningún ataque suyo cumple los filtros.'}</p>`; } };
  pon(); c.onkeydown = teclaDesp;
  c.onclick = e => { if (clicDesp(e, (k, x) => { cambiaEf(F, k, x); pon(); })) return; const b = e.target.closest('.pest [data-v]'), o = e.target.closest('[data-o]'), qui = e.target.closest('[data-q]');
    if (qui) { cambiaEf(F, qui.dataset.q, qui.dataset.k); pon(); } else if (e.target.closest('.limpia')) { q = t = cl = ''; F.ef = []; F.fl = []; $$('.fm input,.fm select', c).forEach(x => x.value = ''); pon(); }
    else if (b) { v = b.dataset.v; or = null; di = 1; const f = $('.tabla', c); pon(); if (!quieto.matches) f.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); } else if (o) { const k = o.dataset.o; di = or === k ? -di : 'p a pp'.split(' ').includes(k) ? -1 : 1; or = k; pon(); } };
  c.oninput = e => { const x = e.target, dd = x.closest('.desp'); if (dd) { opciones(dd, false); $('.opcs', dd).scrollTop = 0; return; } if (x.id === 'm-q') q = x.value; else if (x.id === 'm-t') t = x.value; else if (x.id === 'm-c') cl = x.value; pon(); };
}

/* ================= Ataques y habilidades ================= */
const F2 = { mq: '', mt: '', mc: '', me: '', mo: 'q', md: 1, ef: [], fl: [], hq: '', he: '', lista: () => D.mv.filter(pasaMov) };
function vistaAtaques(m) {
  FM = F2;
  const sel = (id, t, todos, v, x) => `<label class="sel"><span>${t}</span><select id="${id}"><option value="">${todos}</option>${v.map(y => `<option${y === x ? ' selected' : ''}>${y}</option>`).join('')}</select></label>`;
  m.innerHTML = `<section class="listado"><div class="cabdex"><h1>Ataques</h1><p class="cuenta" role="status"></p></div><div class="filtros"><input type="search" id="a-q" placeholder="Nombre del ataque" aria-label="Filtrar por nombre" value="${esc(F2.mq)}" autocomplete="off">
${sel('a-t', 'Tipo', 'Todos', LT, F2.mt)}${sel('a-c', 'Categoría', 'Todas', ['Físico', 'Especial', 'Estado'], F2.mc)}${sel('a-e', 'En el server', 'Todos', ['Cambiado', 'Nuevo', 'Original'], F2.me)}
<label class="sel"><span>Ordenar</span><select id="a-o">${Object.entries(ORDM).map(([k, n]) => `<option value="${k}"${k === F2.mo ? ' selected' : ''}>${n}</option>`).join('')}</select></label><button type="button" class="bt cuad" id="a-d" aria-label="Cambiar el sentido del orden"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v13m-5-5 5 5 5-5"/></svg></button></div>
<div class="cruces">${desplegable('ef')}${desplegable('fl')}<div class="elegidos" role="group" aria-label="Efectos y etiquetas elegidos"></div><button type="button" class="limpia" hidden>Quitar filtros</button></div><p class="nota leyenda"><i class="punto"></i>Cambiado en el server</p>
<div class="fmov cabm sin"><span class="lv"></span><button type="button" data-o="q">Ataque</button><span>Tipo</span><span class="cl">Categoría</span><button type="button" data-o="p">Pot.</button><button type="button" data-o="a">Prec.</button><button type="button" data-o="pp" class="pp">PP</button></div><div class="tabla sin"></div></section>`;
  const pon = () => { const f = valM[F2.mo], v = D.mv.filter(pasaMov).sort((a, b) => (f ? f(a) - f(b) : a.q.localeCompare(b.q, 'es')) * F2.md || a.q.localeCompare(b.q, 'es')); $('.cuenta', m).textContent = v.length === 1 ? '1 ataque' : v.length + ' ataques';
    rotulaEf(m, F2); $('.limpia', m).hidden = !(F2.mq || F2.mt || F2.mc || F2.me || F2.ef.length || F2.fl.length);
    $('#a-o', m).value = F2.mo; $('#a-d', m).classList.toggle('arriba', F2.md > 0); $$('[data-o]', m).forEach(b => b.dataset.a = b.dataset.o === F2.mo ? F2.md : '');
    const T = $('.tabla', m); if (v.length) tandas(T, v, x => filaMov(x, null, porque(x, F2)), 50); else { T._ob?.disconnect(); T.innerHTML = '<p class="vacio">Ningún ataque cumple todos los filtros. Quita alguno para ver más.</p>'; } };
  const orden = k => { F2.md = k === F2.mo ? -F2.md : k === 'q' ? 1 : -1; F2.mo = k; pon(); }, elige = (c, k) => { cambiaEf(F2, c, k); pon(); };
  pon(); m.onkeydown = teclaDesp;
  m.oninput = e => { const x = e.target, dd = x.closest('.desp'); if (dd) { opciones(dd, false); $('.opcs', dd).scrollTop = 0; return; }
    if (x.id === 'a-o') { F2.mo = ''; return orden(x.value); } const k = { 'a-q': 'mq', 'a-t': 'mt', 'a-c': 'mc', 'a-e': 'me' }[x.id]; if (k) { F2[k] = x.value; pon(); } };
  m.onclick = e => { if (clicDesp(e, elige)) return; const o = e.target.closest('[data-o]'), qui = e.target.closest('[data-q]');
    if (o) orden(o.dataset.o); else if (qui) elige(qui.dataset.q, qui.dataset.k); else if (e.target.closest('#a-d')) { F2.md *= -1; pon(); }
    else if (e.target.closest('.limpia')) { Object.assign(F2, { mq: '', mt: '', mc: '', me: '', ef: [], fl: [] }); vistaAtaques(m); } };
}
function vistaHabilidades(m) {
  m.innerHTML = `<section class="listado"><div class="cabdex"><h1>Habilidades</h1><p class="cuenta" role="status"></p></div><div class="filtros"><input type="search" id="h-q" placeholder="Nombre o efecto" aria-label="Filtrar por nombre o efecto" value="${esc(F2.hq)}" autocomplete="off"><label class="sel"><span>En el server</span><select id="h-e"><option value="">Todas</option>${['Nueva', 'Cambiada', 'Original'].map(x => `<option${x === F2.he ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div><div class="lhab"></div></section>`;
  const pon = () => { const q = nz(F2.hq.trim()), v = D.ab.filter(x => (D.tiene[x.k] || x.e !== 'Original') && (!q || x.q.includes(q) || nz(x.en).includes(q) || nz(x.d).includes(q)) && (!F2.he || x.e === F2.he)).sort((a, b) => (nz(b.nm).startsWith(q) - nz(a.nm).startsWith(q)) || a.q.localeCompare(b.q, 'es')); $('.cuenta', m).textContent = v.length + ' habilidades'; const T = $('.lhab', m); if (v.length) tandas(T, v, x => `<a class="thab" href="#habilidad-${x.k}"><b>${esc(x.nm)}${estado(x.e)}</b><p>${esc(x.d)}</p><small>${D.tiene[x.k]?.length || 0} Pokémon</small></a>`, 40); else { T._ob?.disconnect(); T.innerHTML = '<p class="vacio">Ninguna habilidad coincide con el filtro.</p>'; } };
  pon(); m.oninput = e => { if (e.target.id === 'h-q') F2.hq = e.target.value; else if (e.target.id === 'h-e') F2.he = e.target.value; else return; pon(); };
}
// de qué ataque sale un movimiento Dinamax, Gigamax o Z
const deQuien = a => `Sale de cualquier ataque de daño de tipo ${chip(a.t)}. ${a.p ? `Siempre tiene ${a.p} de potencia, sea cual sea el original.` : 'Cuanta más potencia tenga el original, más fuerte será.'}`;
function origen(a) {
  if (a.zc) { const b = D.mvk[a.zc[1]], u = D.pk.filter(p => p.z?.some(z => z[1] === a.k)); return b ? `<p>Es un movimiento Z: sale de <a href="#ataque-${b.k}">${esc(b.nm)}</a> llevando el cristal <b>${esc(a.zc[0])}</b>. Solo lo ${u.length > 1 ? 'pueden usar los Pokémon' : 'puede usar el Pokémon'} de abajo.</p>` : `<p>Es un movimiento Z. ${deQuien(a)} Hace falta llevar el cristal <b>${esc(a.zc[0])}</b>.</p>`; }
  if (a.k === 'maxguard') return '<p>Sale de cualquier ataque de estado mientras el Pokémon está dinamaxizado.</p>';
  if (a.mx) return `<p>${deQuien(a)} ${a.k.startsWith('gmax') ? 'Hace falta la forma Gigamax de un Pokémon de abajo.' : 'Hace falta que el Pokémon esté dinamaxizado.'}</p>`;
  const Z = new Map(); for (const p of D.pk) for (const [c, z, b] of p.z || []) if (b === a.k) Z.set(z, [c, [...(Z.get(z)?.[1] || []), p]]);
  return [...Z].map(([z, [c, u]]) => `<p>Con <b>${esc(c)}</b> se convierte en <a href="#ataque-${z}">${esc(D.mvk[z].nm)}</a> si lo usa ${u.length > 4 ? esc(D.por[u[0].f].nm) : u.map(p => `<a href="#p-${p.s}">${esc(p.nm)}</a>`).join(u.length > 2 ? ', ' : ' o ')}.</p>`).join('');
}
function vistaAtaque(m, k) {
  const a = D.mvk[k]; if (!a) return vistaNada(m); const GM = D.pk.filter(p => p.mg === k || p.z?.some(z => z[1] === k)), Q = D.quien[a.ix].map(([s, v]) => [D.por[s], v]).filter(x => x[0]).sort((x, y) => x[0].n - y[0].n || (x[0].or || 0) - (y[0].or || 0)), vias = VIAS.filter(([c]) => Q.some(x => x[1].has(c))); let v = '';
  m.innerHTML = `<article class="hoja" style="--a:${TIPOS[a.t] || '#888'};--b:${TIPOS[a.t] || '#888'}"><header class="cabhoja"><div class="fondo"></div><h1>${esc(a.nm)}</h1>${nz(a.en) === a.q ? '' : `<p class="ing">${esc(a.en)}</p>`}<div class="tipos">${chip(a.t)}<span class="cl ${nz(a.c)}">${a.mx ? 'Categoría del ataque original' : a.c}</span>${estado(a.e)}</div><dl class="cifras"><div><dt>Potencia</dt><dd>${a.p ?? (a.mx ? 'Variable' : '–')}</dd></div><div><dt>Precisión</dt><dd>${a.a ? a.a + ' %' : 'No falla'}</dd></div>${a.mx ? '' : `<div><dt>PP</dt><dd>${a.pp}</dd></div>`}${a.pr ? `<div><dt>Prioridad</dt><dd>${a.pr > 0 ? '+' : '−'}${Math.abs(a.pr)}</dd></div>` : ''}</dl></header>
<div class="cols"><section class="caja"><h2>Cómo funciona</h2>${a.d ? `<p>${esc(a.d)}</p>` : ''}${a.ef ? `<ul class="efectos">${a.ef.split('; ').map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${origen(a)}<p class="nota">Objetivo: ${esc((a.ob || '').toLowerCase())}.${a.et ? ` Etiquetas: ${esc(a.et.toLowerCase())}.` : ''}</p></section>
${a.ch ? `<section class="caja"><h2>Qué cambia en el server</h2><ul class="efectos">${a.ch.split('; ').map(x => `<li>${esc(x[0].toUpperCase() + x.slice(1))}</li>`).join('')}</ul></section>` : ''}</div>
<section class="caja"><h2>${GM.length ? 'Quién lo usa' : 'Quién lo aprende'}</h2>${GM.length ? `<div class="minis">${GM.map(p => mini(p)).join('')}</div>` : Q.length ? `<div class="pest" role="group" aria-label="Cómo lo aprende"><button type="button" data-v="" aria-selected="true">Todos<small>${Q.length}</small></button>${vias.map(([c, n]) => `<button type="button" data-v="${c}" aria-selected="false">${n}<small>${Q.filter(x => x[1].has(c)).length}</small></button>`).join('')}</div><div class="minis"></div>` : `<p>${a.mx || a.k === 'maxguard' ? 'No se aprende: se transforma en combate.' : 'Ningún Pokémon del server lo aprende.'}</p>`}</section></article>`;
  if (!Q.length) return; const pon = () => tandas($('.minis', m), Q.filter(x => !v || x[1].has(v)), ([p, w]) => mini(p, `<small>${VIAS.filter(([c]) => w.has(c)).map(([c, n]) => c === 'n' ? 'Nivel ' + (D.mp[p.s].n.find(z => z[1] === a.ix) || [''])[0] : n).join(', ')}</small>`), 60); pon();
  m.onclick = e => { const b = e.target.closest('.pest [data-v]'); if (b) { v = b.dataset.v; $$('.pest button', m).forEach(x => x.setAttribute('aria-selected', x === b)); pon(); } };
}
function vistaHabilidad(m, k) {
  const a = D.abk[k]; if (!a) return vistaNada(m); const Q = (D.tiene[k] || []).map(s => D.por[s]).sort((x, y) => x.n - y.n || (x.or || 0) - (y.or || 0));
  m.innerHTML = `<article class="hoja hh"><header class="cabhoja"><div class="fondo"></div><h1>${esc(a.nm)}</h1>${nz(a.en) === a.q ? '' : `<p class="ing">${esc(a.en)}</p>`}<div class="tipos">${estado(a.e)}</div><p class="efecto">${esc(a.d)}</p></header>${a.o ? `<section class="caja"><h2>Antes del cambio</h2><p>${esc(a.o)}</p></section>` : ''}<section class="caja"><h2>Quién la tiene</h2>${Q.length ? '<div class="minis"></div>' : '<p>Ningún Pokémon del server la tiene.</p>'}</section></article>`;
  if (Q.length) tandas($('.minis', m), Q, p => mini(p, p.h[2] === k ? '<small>Oculta</small>' : ''), 60);
}
function vistaNada(m) { m.innerHTML = '<section class="listado"><h1>Aquí no hay nada</h1><p>Ese enlace no corresponde a ninguna ficha de la wiki. Puedes buscarlo o volver a la <a href="#pokedex">Pokédex</a>.</p></section>'; }
