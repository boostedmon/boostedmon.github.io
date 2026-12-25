/* Navegación con transiciones y buscador global */
const M = $('#contenido'), rutas = [[/^p-(.+)$/, vistaFicha, 0], [/^ataques$/, vistaAtaques, 1], [/^ataque-(.+)$/, vistaAtaque, 1], [/^habilidades$/, vistaHabilidades, 1], [/^habilidad-(.+)$/, vistaHabilidad, 1], [/^roles$/, vistaRoles, 1], [/^rol-(.+)$/, vistaRoles, 1], [/^(?:entrenadores|lideres)(?:-(.+))?$/, vistaEntrenadores, 1], [/^entrenador-(.+)$/, vistaEntrenador, 1], [/^guia(?:-(.+))?$/, vistaGuia, 2], [/^biomas$/, vistaBiomas, 3], [/^bioma-(.+)$/, vistaBioma, 3], [/^pokedex$/, vistaDex, 0], [/^$/, vistaPortada, 1]];
const altura = {}; let actual = null, turno = 0;
const FE = /^(?:p|entrenador)-(.+)/, nombre = () => decodeURIComponent(location.hash.slice(1));
function visible(s) { return s && $$(`[data-s="${CSS.escape(s)}"]`, M).map(x => $('.foto', x)).find(f => { if (!f) return false; const r = f.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width; }); }
async function ir(primera) {
  const h = nombre(), yo = ++turno, r = rutas.find(([x]) => x.test(h)) || [null, vistaNada, 0], arg = r[0]?.exec(h)?.[1];
  await (r[2] === 3 ? traeBiomas() : r[2] === 2 ? traeGuia() : r[2] ? extra : lista); if (yo !== turno) return;
  if (actual !== null) altura[actual] = scrollY;
  const venia = actual?.match(FE)?.[1], voy = h.match(FE)?.[1], atras = ir.atras; ir.atras = false;
  const cambia = () => {
    soltar(true); cancelAnimationFrame(bucle3); M.oninput = M.onclick = null; actual = h; const x = r[1](M, arg);
    const y = atras || (h === 'pokedex' || h === '' || /^(entrenadores|lideres)/.test(h)) && venia ? altura[h] ?? 0 : 0;
    if (y && venia) x?.sitio?._hasta?.(D.por[venia]?.f); scrollTo({ top: y, behavior: 'instant' });
    document.title = (voy ? (h[0] === 'p' ? D.por[voy] : D.enk[voy])?.nm + ', ' : /^(entrenadores|lideres)/.test(h) ? 'Entrenadores, ' : r[1] === vistaRoles ? 'Roles, ' : r[1] === vistaAtaque ? (D.mvk[arg]?.nm || '') + ', ' : r[1] === vistaHabilidad ? (D.abk[arg]?.nm || '') + ', ' : h === 'pokedex' ? 'Pokédex, ' : r[1] === vistaGuia ? 'Guía, ' : r[1] === vistaBiomas ? '¿Qué sale aquí?, ' : r[1] === vistaBioma ? (D.bk[arg]?.nm || '') + ', ' : '') + (h ? 'Boostedmon Wiki' : 'Boostedmon, server de Cobblemon');
    $('.logo').toggleAttribute('aria-current', !h); $$('.barra nav a').forEach(a => { const k = a.hash.slice(1), si = k === 'pokedex' ? /^(p-|bioma)/.test(h) || h === k : k === 'entrenadores' ? /^(entrenador|lideres)/.test(h) : k === 'roles' ? /^rol(es$|-)/.test(h) : h.startsWith(k.slice(0, 6)); si ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    if (!primera) M.focus({ preventScroll: true });
  };
  if (primera || !document.startViewTransition || quieto.matches) return cambia();
  // elemento compartido: la foto vuela entre la lista y la ficha
  const de = voy && voy !== venia ? visible(voy) || (venia && $('.escena .foto', M)) : venia ? $('.escena .foto', M) : null; $$('.escena .foto', M).forEach(f => f.style.viewTransitionName = 'none'); if (lienzo) lienzo.style.visibility = 'hidden'; if (de) de.style.viewTransitionName = 'foto';
  document.documentElement.dataset.vt = voy ? 'entra' : venia ? 'sale' : 'cruza'; let a;
  const t = document.startViewTransition(() => { cambia(); if (lienzo) lienzo.style.visibility = ''; a = voy ? $('.escena .foto', M) : venia ? visible(venia) || visible(D.por[venia]?.gr) || visible(D.por[venia]?.f) : null; if (a) a.style.viewTransitionName = de ? 'foto' : 'none'; });
  t.ready.catch(() => {}); t.finished.catch(() => {}).finally(() => { if (a) a.style.viewTransitionName = ''; });
}
addEventListener('popstate', () => { ir.atras = true; }); addEventListener('hashchange', () => { if (dlg.open) dlg.close(); ir(); });
document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) setTimeout(() => { ir.atras = false; }); }, true);
history.scrollRestoration = 'manual';

/* ---------- Buscador ---------- */
const dlg = $('#buscador'), inp = $('#busca'), res = $('#resultados'); let elegir = null, sel = 0;
function abrirBuscador(cb = null, ph = 'Pokémon, ataque, bioma, rival o guía') { elegir = cb; inp.placeholder = ph; inp.value = ''; soltar(); dlg.showModal(); buscar(); inp.focus(); extra.then(() => dlg.open && buscar()); if (!cb) traeBiomas().then(() => dlg.open && buscar()).catch(() => {}); }
function puntua(x, q) { const i = x.q.indexOf(q); if (i < 0) { const e = x.en ? nz(x.en).indexOf(q) : -1; return e < 0 ? -1 : e === 0 ? 2 : 1; } return x.q === q ? 5 : i === 0 ? 4 : x.q[i - 1] === ' ' ? 3 : 2; }
function buscar() {
  const q = nz(inp.value.trim()), top = (L, n) => q ? L.map(x => [puntua(x, q), x]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || a[1].q.length - b[1].q.length).slice(0, n).map(x => x[1]) : [];
  let pk = q && /^\d+$/.test(q) ? D.pk.filter(p => p.n === +q).slice(0, 8) : top(D.pk, elegir ? 12 : 8); const rec = leer('ult', []).map(s => D.por[s]).filter(Boolean); if (!q) pk = rec.length ? rec : ['venusaur', 'charizard', 'blastoise', 'pikachu', 'umbreon', 'garchomp'].map(s => D.por[s]).filter(Boolean);
  const g = [[q ? 'Pokémon' : rec.length ? 'Vistos hace poco' : 'Para empezar', pk.map(p => `<a role="option" href="#p-${p.s}" data-p="${p.s}" style="${colores(p)}">${foto(p)}<b>${esc(p.nm)}</b><span class="tipos">${p.t.map(chip).join('')}</span></a>`)]];
  if (!elegir) g.push(['Entrenadores', top(D.en, 4).map(e => `<a role="option" href="#entrenador-${e.k}" style="${tonoE(e)}">${retrato(e)}<b>${esc(e.nm)}</b><small>${esc(e.ti)}</small><span class="tipos">${e.t ? chip(e.t) : ''}</span></a>`)], ['Biomas', top(D.bi || [], 4).map(b => `<a role="option" href="#bioma-${b.k}"><b>${esc(b.nm)}</b><small>Qué sale en ${esc(b.en)}</small></a>`)], ['Guía', top(buscaGuia, 3).map(x => `<a role="option" href="#guia-${x.k}"><b>${esc(x.nm)}</b><small>${esc(x.de)}</small></a>`)], ['Ataques', top(D.mv, 5).map(m => `<a role="option" href="#ataque-${m.k}"><b>${esc(m.nm)}</b>${estado(m.e)}<span class="tipos">${chip(m.t)}<span class="cl ${nz(m.c)}">${m.c}</span></span></a>`)], ['Habilidades', top(D.ab, 5).map(a => `<a role="option" href="#habilidad-${a.k}"><b>${esc(a.nm)}</b>${estado(a.e)}<small>${esc(a.d)}</small></a>`)]);
  res.innerHTML = g.filter(x => x[1].length).map(([n, v]) => `<div class="grupo"><h3>${n}</h3>${v.join('')}</div>`).join('') || `<p class="vacio">Nada con «${esc(inp.value)}». Prueba con el nombre en español o en inglés.</p>`; sel = 0; marca();
}
const marca = () => $$('[role=option]', res).forEach((a, i) => { a.setAttribute('aria-selected', i === sel); if (i === sel) a.scrollIntoView({ block: 'nearest' }); });
inp.oninput = buscar;
dlg.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); return dlg.close(); } const n = $$('[role=option]', res).length; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : n - 1)) % (n || 1); marca(); } else if (e.key === 'Enter') { e.preventDefault(); $$('[role=option]', res)[sel]?.click(); } });
dlg.addEventListener('click', e => { if (e.target === dlg) return dlg.close(); const a = e.target.closest('[role=option]'); if (!a) return; if (elegir && a.dataset.p) { e.preventDefault(); elegir(a.dataset.p); } dlg.close(); });
$('#abrir-buscador').onclick = () => abrirBuscador();
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' || e.key === '/' && !e.target.closest('input,select,textarea')) { e.preventDefault(); dlg.open ? dlg.close() : abrirBuscador(); } else if (e.key === 'Escape') soltar(); else if (!dlg.open && !e.target.closest('input,select,textarea') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && FE.test(actual || '')) $(`.vecinos a[aria-label^="${e.key === 'ArrowLeft' ? 'Ant' : 'Sig'}"]`)?.click(); });
addEventListener('hashchange', () => { const s = nombre().match(/^p-(.+)/)?.[1]; if (s) guardar('ult', [s, ...leer('ult', []).filter(x => x !== s)].slice(0, 6)); });

ir(true).catch(() => { M.innerHTML = '<section class="listado"><h1>No se han podido cargar los datos</h1><p>Recarga la página. Si la has abierto como archivo suelto, tiene que servirse desde una web o un servidor local.</p></section>'; });
