/* Roles: colores por clase y leyenda. Un rol se lee por piezas: clima + clase + trabajo («Rain Physical Sweeper») */
const CLIMAS = { Sun: ['Sol', '<circle cx="10" cy="10" r="4"/><path d="M10 1v3M10 16v3M1 10h3M16 10h3M3.6 3.6l2.1 2.1M14.3 14.3l2.1 2.1M16.4 3.6l-2.1 2.1M5.7 14.3l-2.1 2.1"/>'], Rain: ['Lluvia', '<path d="M10 2c3.4 4.6 5.2 7.4 5.2 10a5.2 5.2 0 0 1-10.4 0C4.8 9.4 6.6 6.6 10 2z"/>'], Sand: ['Arena', '<path d="M2 6h11a2.5 2.5 0 1 0-2.5-2.500M2 10.500h15M4 15h9a2.3 2.3 0 1 1-2.3 2.3"/>'], Snow: ['Nieve', '<path d="M10 1.500v17M2.6 5.700l14.8 8.600M17.4 5.7 2.6 14.3"/>'] };
const TERRENOS = { 'Electric Terrain': ['Campo Eléctrico', '<path d="M11.5 1.5 4 11.500h5L8 18.500l8-10.500h-5.200z"/>'], 'Grassy Terrain': ['Campo de Hierba', '<path d="M10 18.500V9M10 13C5.5 13 3 10.5 2.5 6 7 6 10 8.5 10 13zM10 9.500c0-4.5 3-7 7.5-7.5 0 5-3 7.5-7.5 7.500z"/>'], 'Misty Terrain': ['Campo de Niebla', '<path d="M5.5 11.500a3.5 3.5 0 1 1 .8-6.9 4.5 4.5 0 0 1 8.5 1.3 2.9 2.9 0 0 1-.3 5.600zM4 15h12M7 18.500h7"/>'], 'Psychic Terrain': ['Campo Psíquico', '<path d="M10 10.500a1.5 1.5 0 1 1 1.5-1.500c0 2.5-2 4-4 4S4 11.5 4 9s2.5-6 6-6 6.5 2.8 6.5 6.500S13.5 17.5 9 17.5"/>'] }, ZONAS = { 'Trick Room': ['Espacio Raro', '<path d="M3 7.500h12.500M12 4l3.5 3.500L12 11M17 13.500H4.500M8 10l-3.500 3.500L8 17"/>'] }, AMBI = { ...CLIMAS, ...TERRENOS, ...ZONAS };
const CLASES = { Physical: 'fisico', Special: 'especial', Mixed: 'mixto' }, slugR = b => b.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const icoClima = c => `<svg class="cli ${c.split(' ')[0].toLowerCase()}" viewBox="0 0 20 20" role="img" aria-label="${AMBI[c][0]}">${AMBI[c][1]}</svg>`;
// Un Tank hace las dos cosas: lleva por dónde pega (at) y qué aguanta (de), sacado de sus stats. En el Excel se puede forzar con guion: «Special-Mixed Tank»
const ladoStat = (f, e) => Math.abs(f - e) <= .15 * Math.max(f, e) ? 'Mixed' : f > e ? 'Physical' : 'Special';
// «Mixed Sweeper» pega por los dos lados y «Mixed Wall» aguanta por los dos: se separan por el trabajo, y los que defienden llevan escudo
const DEFIENDE = { Wall: 1, Tank: 1, Staller: 1 }, LADOS = ['a', 'd'].flatMap(l => Object.keys(CLASES).map(c => ({ k: `${l}:${c}`, l, c, nm: `${c} ${l === 'a' ? 'atacante' : 'defensor'}` }))), LADO = Object.fromEntries(LADOS.map(x => [x.k, x]));
const icoLado = l => `<svg class="cli lado" viewBox="0 0 20 20" role="img" aria-label="${l === 'a' ? 'Ataca' : 'Defiende'}">${l === 'a' ? '<path d="M17.5 2.5 8 12M17.5 2.5h-4L6.5 10l3.5 3.5 7.5-7zM4 11.500l4.5 4.500M6 14l-3.5 3.5"/>' : '<path d="M10 2 3.5 4.500V10c0 4 2.8 6.8 6.5 8 3.7-1.2 6.5-4 6.5-8V4.500z"/>'}</svg>`;
const nmRol = k => LADO[k]?.nm || k, claseRol = k => CLASES[LADO[k]?.c] || '', icoRol = k => LADO[k] ? icoLado(LADO[k].l) : AMBI[k] ? icoClima(k) : '';
function partesRol(r, b) {
  return (r || '').replace(/\b(Sun|Rain|Sand|Snow)\/(?=Sun|Rain|Sand|Snow)/g, '$1+').split('/').map(x => x.trim()).filter(Boolean).map(x => {
    const te = x.match(/^(?:(Electric|Grassy|Misty|Psychic)( Terrain)?|Trick Room) (?=\S)/), dos = x.match(/(Physical|Special|Mixed)-(Physical|Special|Mixed)/), w = x.slice(te ? te[0].length : 0).replace(dos?.[0], dos?.[2]).split(/[ +]/), t = w.filter((y, i) => !CLIMAS[y] && !(CLASES[y] && i < w.length - 1)).join(' ');
    const ca = w.find(y => CLASES[y]), q = { x: x.replace('+', '/'), cl: [...(te ? [te[1] ? te[1] + ' Terrain' : 'Trick Room'] : []), ...w.filter(y => CLIMAS[y])], ca, b: t };
    if (ca && t === 'Tank') { q.at = dos ? dos[1] : b ? ladoStat(b[1], b[3]) : ca; q.de = dos ? dos[2] : b ? ladoStat(b[2], b[4]) : ca; } else if (ca) q[DEFIENDE[t] ? 'de' : 'at'] = ca;
    return q;
  });
}
const partes = p => p._r ??= partesRol(p.rol, p.b);
// quien pone un clima o un terreno lleva su icono delante de «Weather Setter» o «Field Setter»
const quePone = (b, po = []) => po.filter(k => b === 'Weather Setter' ? CLIMAS[k] : b === 'Field Setter' && TERRENOS[k]);
const claseTxt = (c, ico, t) => `<span class="rl ${CLASES[c]}"><span class="junto">${ico}${t}</span></span>`;
const rolHtml = (p, enlaza) => partes(p).map(q => {
  const cl = [...q.cl, ...quePone(q.b, p.po)].map(icoClima).join('');
  let t, c = `rl ${q.ca ? CLASES[q.at && q.de ? q.de : q.ca] : ''}`;
  if (q.at && q.de) t = (cl ? cl + esc(q.cl.join('/')) + ' ' : '') + (q.at === q.de ? `<span class="junto">${icoLado('a')}${icoLado('d')}${q.at}</span> Tank` : `${claseTxt(q.at, icoLado('a'), q.at)} <span class="junto">${icoLado('d')}${q.de}</span> Tank`);
  else { const ic = cl + (q.de ? icoLado('d') : ''), [w1, ...w2] = q.x.split(' '); t = ic ? `<span class="junto">${ic}${esc(w1)}</span> ${esc(w2.join(' '))}` : esc(q.x); }
  return enlaza && /^[A-Z][a-z]+( [A-Z][a-z]+)?$/.test(q.b) ? `<a class="${c}" href="#rol-${slugR(q.b)}">${t}</a>` : `<span class="${c}">${t}</span>`;
}).join(enlaza ? '' : '<i> / </i>');
// filtro de la Pokédex: cada trabajo elegido tiene que estar, y la clase y el clima, en uno de esos trabajos.
// Con «Weather Setter» o «Field Setter» elegido, el clima o el terreno es el que pone; un terreno suelto, el que pone o aprovecha
function cumpleRol(p, sel) {
  if (!sel.length) return true; const P = partes(p), X = sel.filter(s => CLIMAS[s] || ZONAS[s] || LADO[s]), Z = sel.filter(s => TERRENOS[s]), T = sel.filter(s => !X.includes(s) && !Z.includes(s));
  if (!T.every(t => P.some(q => q.b === t))) return false; const en = T.length ? P.filter(q => T.includes(q.b)) : P;
  return X.every(x => en.some(q => LADO[x] ? q[LADO[x].l === 'a' ? 'at' : 'de'] === LADO[x].c : q.cl.includes(x) || quePone(q.b, T.length ? p.po : []).includes(x)))
    && Z.every(z => T.includes('Field Setter') ? p.po?.includes(z) : p.po?.includes(z) || p.us?.includes(z) || P.some(q => q.cl.includes(z)));
}
const conCorchetes = t => esc(t).replace(/\[([^\]]+)\]/g, (_, n) => { const q = nz(n), a = D.mv.find(x => x.q === q), h = !a && D.ab.find(x => x.q === q); return a ? `<a href="#ataque-${a.k}">${n}</a>` : h ? `<a href="#habilidad-${h.k}">${n}</a>` : n; });
const USOS = u => /indiv\+/i.test(u) ? 'Individual y dobles, mejor en individual' : /^amb/i.test(u) ? 'Individual y dobles' : /^ind/i.test(u) ? 'Individual' : u;
const verRol = (sel, t) => `<button type="button" class="bt suave verol" data-rol="${sel}">${t}</button>`;

// fotos de quién pone o aprovecha algo: de cada familia, solo la última etapa, y la mega si su base no lo hace
const quienes = (c, k) => finales(D.pk.filter(p => rep(p) && !p.gm && p[c]?.includes(k)));
function finales(v) {
  const ss = new Set(v.map(p => p.s)), sigue = p => (D.evo[p.s] || []).some(s => ss.has(s) || sigue(D.por[s]));
  return v.filter(p => !sigue(p) && (p.f === p.s || !ss.has(p.f))).sort((a, b) => b.bst - a.bst);
}
const filaFotos = (t, v, n = 10, sin) => v.length ? `<h4>${t}</h4><div class="mifo">${v.slice(0, n).map(p => `<a href="#p-${p.s}" style="${colores(p)}" title="${esc(p.nm)}" aria-label="${esc(p.nm)}">${foto(p)}</a>`).join('')}${v.length > n && !sin ? `<span>y ${v.length - n} más</span>` : ''}</div>` : '';

// un rol de verdad partido en sus tres partes; la del clima se deja en blanco si no lo necesita
function anat(p) {
  const q = partes(p).find(x => x.ca && x.b), c = q.cl[0];
  return `<div class="anat${c ? '' : ' sinclima'}" style="${colores(p)}"><a class="campo" href="#p-${p.s}" aria-label="Ficha de ${esc(p.nm)}">${foto(p)}</a><div><p>${c ? 'Por ejemplo, ' : 'En cambio, '}${esc(p.nm)} es</p><dl><div class="c1"><dt>${c ? icoClima(c) + c : '&nbsp;'}</dt><dd><i>1</i><span>${c ? 'Clima, terreno o Trick Room. Solo sale si lo necesita' : 'En blanco: no necesita ninguno'}</span></dd></div><div class="${CLASES[q.ca]}"><dt>${q.ca}</dt><dd><i>2</i><span>Por dónde pega o aguanta</span></dd></div><div><dt>${q.b}</dt><dd><i>3</i><span>Trabajo</span></dd></div></dl></div></div>`;
}
function vistaRoles(m, k) {
  const con = s => D.pk.filter(p => rep(p) && !p.gm && cumpleRol(p, [s])), cuantos = s => juntar(D.pk.filter(p => cumpleRol(p, [s])), true).length, ej = D.pk.find(p => p.s === 'kabutops' && partes(p).some(x => x.cl.length && x.ca)) || D.pk.find(p => partes(p).some(x => x.cl.length === 1 && x.ca && x.b)), ej2 = [D.por.greninja, ...D.pk].find(p => p && partes(p).length === 1 && partes(p).every(x => !x.cl.length && x.ca && x.b));
  const listaHab = c => { const h = D.rol.p.find(x => x.nm === c)?.ha; return h ? `<h4>Habilidades que lo aprovechan</h4><ul class="lhb">${h.map(x => { const [n, ...e] = x.split(':'); return `<li>${conCorchetes(n)}${e.length ? `<span>${conCorchetes(e.join(':').trim().replace(/^./, y => y.toUpperCase()))}</span>` : ''}</li>`; }).join('')}</ul>` : ''; };
  const dosTank = ['nidoqueen', 'muk', 'golem'].map(x => D.por[x]).filter(p => p && partes(p).some(q => q.at && q.de));
  // Trick Room: quién lo necesita y, de quienes aprenden Espacio Raro, los de Support, Pivot o defensivos que lo pueden poner por él
  const raro = finales(con('Trick Room')), ponen = finales(D.quien[D.mvk.trickroom.ix].map(([s]) => D.por[s]).filter(p => p && rep(p) && !p.gm && partes(p).some(q => q.b === 'Support' || q.b === 'Wall'))).sort((a, b) => partes(b).some(q => q.b === 'Support') - partes(a).some(q => q.b === 'Support'));
  const PZ = Object.fromEntries(D.rol.p.map(x => [x.nm, x.d]));
  m.innerHTML = `<section class="roles"><div class="cabdex"><h1>Roles</h1></div><p class="entra">El rol dice para qué está pensado cada Pokémon en combate. Se lee en tres partes, siempre en este orden.</p>
${anat(ej)}${ej2 ? anat(ej2) : ''}
<h2><i>1</i>Clima, terreno o Trick Room</h2><p class="entra">Esta parte solo sale si el Pokémon lo necesita para hacer su rol. Si no lo necesita, se queda en blanco.</p><h3 class="sub">Climas</h3><p class="entra">${conCorchetes(PZ.Weather || '')}</p><div class="pzs cuatro">${Object.keys(CLIMAS).map(c => `<div><h3>${icoClima(c)}${c}</h3><p>${conCorchetes(PZ[c] || '')}</p>${listaHab(c)}${filaFotos('Lo ponen', quienes('po', c))}${verRol(c, `Ver los ${cuantos(c)} que lo necesitan`)}</div>`).join('')}</div>
<h3 class="sub" id="r-terrenos">Terrenos</h3><p class="entra">${conCorchetes(PZ.Terrain || '')}</p><div class="pzs cuatro">${Object.keys(TERRENOS).map(c => `<div class="terr"><h3>${icoClima(c)}${c}</h3><p class="nota">${TERRENOS[c][0]}</p><p>${conCorchetes(PZ[c] || '')}</p>${listaHab(c)}${filaFotos('Lo ponen', quienes('po', c))}${verRol(c, `Ver los ${cuantos(c)} en la Pokédex`)}</div>`).join('')}</div>
${raro.length ? `<h3 class="sub" id="r-trick-room">${icoClima('Trick Room')}Trick Room</h3><p class="nota">Espacio Raro</p><p class="entra">${conCorchetes(PZ['Trick Room'] || '')}</p><div class="pzs raro"><div>${filaFotos('Lo necesitan', raro)}${verRol('Trick Room', `Ver los ${cuantos('Trick Room')} en la Pokédex`)}</div><div>${filaFotos('Quién se lo puede poner', ponen)}<p><a href="#ataque-trickroom">Ver todos los que aprenden Espacio Raro</a></p></div></div>` : ''}
<h2><i>2</i>Por dónde pega o aguanta</h2>
${[['a', 'Si ataca, por dónde pega', 'Vale para Sweeper, Wall Breaker, Glass Cannon y Revenge Killer.'], ['d', 'Si defiende, qué golpes aguanta', 'Vale para Wall y Staller, que llevan un escudo delante. Aquí la misma palabra habla de sus defensas, no de sus ataques.']].map(([l, t, n]) => `<h3 class="sub">${t}</h3><p class="entra">${n}</p><div class="pzs">${LADOS.filter(x => x.l === l).map(({ k, c }) => `<div class="${CLASES[c]}"><h3>${icoLado(l)}${c}</h3><p>${conCorchetes(PZ[l === 'a' ? c : c + ' (defiende)'] || '')}</p>${filaFotos('Por ejemplo', con(k).filter((p, i, L) => L.findIndex(q => q.f === p.f) === i).sort((a, b) => b.bst - a.bst), 6, 1)}${verRol(k, `Ver los ${cuantos(k)}`)}</div>`).join('')}</div>`).join('')}
<h3 class="sub">Si es un Tank, las dos cosas</h3><p class="entra">${conCorchetes(PZ.Tank || '')}</p>${dosTank ? `<div class="dostank">${dosTank.map(p => `<a href="#p-${p.s}" style="${colores(p)}"><span class="campo">${foto(p)}</span><span><b>${esc(p.nm)}</b><span class="rol">${rolHtml({ ...p, _r: partes(p).filter(q => q.at && q.de) })}</span><small>${[['Ataque', 1], ['At. Esp.', 3], ['Defensa', 2], ['Def. Esp.', 4]].map(([n, i]) => `${n} ${p.b[i]}`).join(', ')}</small></span></a>`).join('')}</div>` : ''}
<h2><i>3</i>Trabajo</h2><p class="entra">Lo que hace en el combate. Hay ${D.rol.r.length}, y un Pokémon puede tener varios.</p><nav class="indice" aria-label="Ir a un rol">${D.rol.r.map(r => `<a href="#rol-${slugR(r.nm)}">${esc(r.nm)}</a>`).join('')}</nav>
${D.rol.r.map(r => { const kr = r.nm === 'Mixed' ? 'a:Mixed' : r.nm, v = con(kr), me = [0, 1, 2, 4, 5].map(i => v.length ? Math.round(v.reduce((a, p) => a + (i === 1 ? Math.max(p.b[1], p.b[3]) : p.b[i]), 0) / v.length) : 0), mu = [...(r.ej || []).map(s => D.por[s]), ...[...v].sort((a, b) => b.bst - a.bst)].filter((p, i, L) => p && L.findIndex(q => q.f === p.f) === i).slice(0, 6);
    return `<article class="unrol" id="r-${slugR(r.nm)}"><div class="que"><h3>${esc(r.nm)}</h3><p class="def">${esc(r.d || '')}</p>${r.u ? `<p class="nota">${esc(USOS(r.u))}</p>` : ''}<div class="mues">${mu.map(p => `<a href="#p-${p.s}" style="${colores(p)}" title="${esc(p.nm)}" aria-label="${esc(p.nm)}">${foto(p)}</a>`).join('')}</div>${verRol(kr, `Ver los ${cuantos(kr)} en la Pokédex`)}</div>
<div class="como"><dl>${[['Cómo se juega', r.j], ['Qué necesita', r.n], ['Cómo pararlo', r.pa], ['No lo confundas', r.df]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${conCorchetes(b)}</dd></div>`).join('')}${r.ob ? `<div><dt>Objetos que le van</dt><dd class="obs">${r.ob.map(o => `<span>${icono(o)}${esc(o)}</span>`).join('')}</dd></div>` : ''}</dl></div>
<div class="perfil" role="group" aria-label="Media de stats"><h4>Su perfil medio</h4>${['PS', 'Mejor ataque', 'Defensa', 'Def. Esp.', 'Velocidad'].map((n, i) => `<div><span>${n}</span><b>${me[i]}</b><i style="width:${lim(me[i] / 150 * 100, 4, 100)}%;background:${tono(me[i])}"></i></div>`).join('')}</div></article>`; }).join('')}
<p class="nota">Los perfiles son la media de los Pokémon que llevan ese rol en el server. «Mejor ataque» cuenta el más alto entre Ataque y At. Esp. Las preevoluciones no tienen rol.</p></section>`;
  m.onclick = e => { const b = e.target.closest('[data-rol]'); if (!b) return; Object.assign(S, { q: '', t: [], ge: [], ab: '', mv: [], ro: [b.dataset.rol] }); S.fo = F0.fo; location.hash = '#pokedex'; };
  if (k) requestAnimationFrame(() => { const a = $('#r-' + CSS.escape(k), m); if (!a) return; a.scrollIntoView({ block: 'start', behavior: 'instant' }); a.classList.add('aqui'); });
}
