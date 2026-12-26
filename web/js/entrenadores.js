/* Líderes de gimnasio, Liga y rivales del Frente Batalla */
const tonoE = e => e.im ? '--a:#5b2f86;--b:#0f8a9c' : e.r === 'Jugadores' ? '--a:#c8402f;--b:#d9962c' : e.t ? `--a:${TIPOS[e.t]};--b:${TIPOS[e.t]}` : '--a:#3f6fd8;--b:#7a4fd0';
// im: ilustración propia en img/jugadores (nombre.webp, cuerpo entero; nombre-busto.webp), en lugar de la skin en 3D
const retrato = (e, q = 0, c = '') => { if (e.im) return `<span class="foto propia ${c}" style="background-image:url(img/jugadores/${e.im}${q ? '' : '-busto'}.webp)"></span>`; const i = (e.x ?? 0) * 2 + q; return `<span class="foto ret ${c}" style="background-position:${i % 6 / 5 * 100}% ${Math.floor(i / 6) / (Math.ceil(D.en.length / 3) - 1) * 100}%"></span>`; };
const icono = (n, c = '') => { const i = D.ob?.[n] ?? D.ob?.[String(n).replace(/^\d+ × /, '')]; return i === undefined ? '' : `<i class="obj ${c}" style="--x:${i % 16};--y:${i >> 4}" aria-hidden="true"></i>`; };
const nivelesE = e => { const l = e.eq.map(p => p.l), a = Math.min(...l), b = Math.max(...l); return a === b ? `Nivel ${a}` : `Nivel ${a} a ${b}`; };
const fichasE = e => e.pr?.[0].match(/^(\d+) × Ficha/)?.[1];   // fichas de la primera victoria, solo en el Frente Batalla
const cortoE = e => fichasE(e) ? `Premio: ${fichasE(e)} fichas` : e.ti.replace('Líder del gimnasio', 'Gimnasio');

// Rivales que aún no están en el server: clave web y aviso. Salen con ese aviso y no cuentan en la portada
const AUN_NO = {};
// Tope de nivel: en Kanto, el del Pokémon más fuerte del siguiente al que hay que ganar
const topeE = e => e.r === 'Kanto' ? Math.max(...e.eq.map(p => p.l)) : 0;
// Secciones: una por cada valor de la columna «Región» de la hoja Entrenadores. Las de PRONTO salen apagadas hasta que tengan entrenadores
const PRONTO = ['Frente Batalla'], INTRO = { Kanto: 'Se ganan en orden: hasta que no vences a uno, el siguiente no acepta el combate. También marcan tu tope de nivel, que es el del Pokémon más fuerte del siguiente rival: tus Pokémon no pasan de ahí hasta que le ganas.', 'Frente Batalla': 'Rivales de nivel 100 con equipos de competición. Se eligen en el libro del estadio, en el orden que quieras y tantas veces como quieras.', Jugadores: 'Los equipos de quienes jugamos en el server, elegidos por cada uno. Se eligen en el libro del estadio, como los del Frente Batalla, y también dan fichas. De momento está TheDrMario; irán llegando más.' };
const tarjetaE = e => `<li data-s="${e.k}"${/Campeón|Jefe final|Creador/.test(e.ti) ? ' class="campeon"' : ''} style="${tonoE(e)}"><a class="cuerpo" href="#entrenador-${e.k}"><span class="campo">${retrato(e)}${e.md ? icono(e.md, 'med') : ''}</span><span class="txt"><small>${esc(/Jefe|Creador/.test(e.ti) ? e.ti : cortoE(e))}</small><b class="nm" style="--l:${Math.max(...e.nm.split(' ').map(x => x.length))}">${esc(e.nm)}</b>${e.fr ? `<q>${esc(e.fr)}</q>` : ''}<span class="tipos">${e.t ? chip(e.t) : ''}${e.co === 'Doble' ? '<span class="cl">Doble</span>' : ''}</span><small>${topeE(e) ? `Tope de nivel: ${topeE(e)}` : nivelesE(e)}</small></span></a></li>`;
const secciones = () => [...new Set([...D.en.map(e => e.r), ...PRONTO])].sort((a, b) => (a === 'Jugadores') - (b === 'Jugadores')).map(n => ({ n, k: slugR(n), v: D.en.filter(e => e.r === n) }));
function vistaEntrenadores(m, k) {
  const SE = secciones(), se = SE.find(x => x.k === k && x.v.length) || SE[0], g = {}; for (const e of se.v) (g[e.g] ??= []).push(e);
  m.innerHTML = `<section class="lideres"><div class="cabdex"><h1>Entrenadores</h1></div><nav class="secc" aria-label="Secciones de entrenadores">${SE.map(x => x.v.length ? `<a href="#entrenadores-${x.k}"${x === se ? ' aria-current="page"' : ''}>${esc(x.n)}<small>${x.v.length}</small></a>` : `<span>${esc(x.n)}<small>Pronto</small></span>`).join('')}</nav>${INTRO[se.n] ? `<p>${INTRO[se.n]}</p>` : ''}
${Object.entries(g).map(([n, v]) => `<h2>${n}</h2><ol class="ruta">${v.map(tarjetaE).join('')}</ol>`).join('')}</section>`;
}

// Pokémon de regalo: «Eevee shiny» o «5 Ditto de nivel 5 con…, uno de cada naturaleza: …»
function regalo(t) {
  const q = D.pk.filter(p => p.f === p.s && (' ' + t + ' ').includes(` ${p.nm} `)).sort((a, b) => b.nm.length - a.nm.length)[0], [a, ...b] = t.split(', ');
  return `<li class="regalo">${q ? `<a href="#p-${q.s}" aria-label="Ficha de ${esc(q.nm)}" style="${colores(q)}">${foto(q)}</a>` : ''}<span>${esc(a)}${b.length ? `<small>${esc(b.join(', ').replace(/^./, c => c.toUpperCase()))}</small>` : ''}</span></li>`;
}

function vistaEntrenador(m, k) {
  const e = D.enk[k]; if (!e) return vistaNada(m);
  const se = D.en.filter(x => x.r === e.r), j = se.indexOf(e), an = se[j - 1], si = se[j + 1], ab = new Set(leer('equipos', false) ? e.eq.map((_, i) => i) : []);
  const cuenta = {}; for (const c of (e.re || []).flat()) if (c) cuenta[c] = (cuenta[c] || 0) + 1;
  m.innerHTML = `<article class="ficha entr" style="${tonoE(e)}"><div class="escena" data-s="${e.k}"><div class="fondo"></div><div class="modelo" style="--pie:.06">${retrato(e, 1, 'grande')}</div>
<div class="titulo"><span class="nro">${esc(e.ti)}</span><h1 style="--l:${Math.max(...e.nm.split(' ').map(x => x.length))}">${esc(e.nm)}</h1><div class="tipos">${e.t ? chip(e.t) : ''}</div>${e.en ? `<p class="rol">En el juego sale como ${esc(e.en)}</p>` : ''}${e.fr ? `<p class="rol">«${esc(e.fr)}»</p>` : ''}${e.md ? `<p class="medalla">${icono(e.md)}${esc(e.md)}</p>` : ''}</div>
<nav class="vecinos" aria-label="Entrenadores vecinos">${an ? `<a href="#entrenador-${an.k}" aria-label="Anterior: ${esc(an.nm)}"><svg viewBox="0 0 20 20"><path d="m12 4-6 6 6 6"/></svg></a>` : ''}${si ? `<a href="#entrenador-${si.k}" aria-label="Siguiente: ${esc(si.nm)}"><svg viewBox="0 0 20 20"><path d="m8 4 6 6-6 6"/></svg></a>` : ''}</nav><p class="gira">Arrastra para girarlo</p></div>
<dl class="datos"><div><dt>Combate</dt><dd>${esc(e.co)}</dd></div><div><dt>Equipo</dt><dd>${nivelesE(e)}</dd></div>${topeE(e) ? `<div><dt>Tope de nivel hasta ganarle</dt><dd>${topeE(e)}</dd></div>` : ''}<div><dt>Se cura con</dt><dd>${e.me ? icono(e.me) + esc(e.me) : 'No usa objetos'}</dd></div>${e.an ? `<div><dt>Antes hay que ganar a</dt><dd><a href="#entrenador-${D.en.find(x => x.nm === e.an)?.k}">${esc(e.an)}</a></dd></div>` : ''}</dl>
${AUN_NO[e.k] ? `<p class="caja aunno"><b>Muy pronto.</b> ${AUN_NO[e.k]}</p>` : ''}<section class="caja equipo"><div class="cab"><h2>Equipo</h2><div class="acciones"><label class="inter"><input type="checkbox" id="e-ver"${leer('equipos', false) ? ' checked' : ''}><i></i>Mostrar siempre los equipos</label></div></div><p class="nota aviso">Toca una silueta para descubrirla, o muéstralos todos si no te importan los spoilers.</p><div class="seis"></div></section>
<section class="caja contra" hidden></section>
<div class="cols">${e.ll ? `<section class="caja"><h2>Cómo llegar</h2><p>${e.si === 'Gimnasio' ? 'Su gimnasio' : 'La ' + esc(e.si)} aparece en <b>${esc(e.bi)}</b>${e.di === 'Mundo normal' ? '' : `, en ${esc(e.di)}`}.</p><p>Para encontrarl${e.si === 'Gimnasio' ? 'o' : 'a'} hace falta una llave: <b>${esc(e.ll)}</b>. Ponla con un mapa en blanco en la <b>${esc(e.ms)}</b> y saldrá un mapa que lleva hasta allí.</p><p class="nota">No vale la mesa de cartografía normal: hay que fabricar la del modpack con ${esc(e.mf)}.</p>
<div class="receta"><div class="mesa" role="img" aria-label="Receta: ${esc(Object.entries(cuenta).map(([n, c]) => `${c} de ${n}`).join(', '))}">${e.re.flat().map(c => `<span${c ? ` title="${esc(c)}"` : ''}>${c ? icono(c) : ''}</span>`).join('')}</div><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg><div class="sale">${icono(e.ll)}</div><ul>${Object.entries(cuenta).map(([n, c]) => `<li>${icono(n)}${c} × ${esc(n)}</li>`).join('')}</ul></div></section>` : `<section class="caja"><h2>Cómo llegar</h2><p>Está en el estadio. El waystone <b>Arena</b> te deja al lado.</p><p>Dentro, abre el libro <b>Frente Batalla</b> del atril y pulsa en su nombre: el combate empieza en una pista libre.</p>${e.co === 'Doble' ? '<p>Es un combate doble: sacas dos Pokémon a la vez.</p>' : ''}</section>`}
<section class="caja"><h2>Premio</h2>${e.pr ? `<ul class="premios">${e.pr.map(p => p.startsWith('Una al azar: ') ? `<li class="azar"><span>Una de estas MT, al azar:</span><ul>${[...new Set(p.slice(13).split(', '))].map(x => { const a = D.mv.find(z => z.q === nz(x.replace(/^MT /, ''))); return `<li>${a ? `<a href="#ataque-${a.k}">${esc(a.nm)}</a>${chip(a.t)}` : esc(x)}</li>`; }).join('')}</ul></li>` : p.startsWith('Pokémon: ') ? regalo(p.slice(9)) : `<li>${icono(p.split(', ')[0])}<span>${esc(p.split(', ')[0])}${p.includes(', ') ? `<small>${esc(p.split(', ')[1].replace(/^./, c => c.toUpperCase()))}</small>` : ''}</span></li>`).join('')}</ul>` : '<p>No da objetos. Ganarle abre el paso al siguiente combate de la Liga.</p>'}${e.un ? '<p class="nota">Solo se le puede ganar una vez.</p>' : ''}</section></div></article>`;
  if (!e.im) montar3D($('.modelo', m), { x: 0, s: e.k, pq: 'entrenadores' });
  const S6 = $('.seis', m), tf = new Set(), pinta = nuevo => {
    S6.innerHTML = e.eq.map((p, i) => ab.has(i) ? pieza(p, i === nuevo, tf.has(i), i) : `<button type="button" class="tapado" data-i="${i}" aria-label="Descubrir el Pokémon ${i + 1}, nivel ${p.l}">${foto(D.por[p.s])}<span>Nivel ${p.l}</span></button>`).join('');
    $('.aviso', m).hidden = ab.size === 6; const c = $('.contra', m); c.hidden = ab.size < e.eq.length; if (!c.hidden) c.innerHTML = contra(e);
  };
  pinta(); S6.onclick = x => { const t = x.target.closest('[data-tf]');
    if (t) { const i = +t.dataset.tf; tf.has(i) ? tf.delete(i) : tf.add(i); S6.children[i].outerHTML = pieza(e.eq[i], true, tf.has(i), i); $('[data-tf]', S6.children[i]).focus({ preventScroll: true }); return; }
    const b = x.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; ab.add(i); pinta(i); $$('.pieza a', S6.children[i])[0]?.focus({ preventScroll: true }); };
  $('#e-ver', m).onchange = x => { guardar('equipos', x.target.checked); ab.clear(); if (x.target.checked) e.eq.forEach((_, i) => ab.add(i)); pinta(); };
}

// tipos y habilidad con los que acaba peleando: los de la Mega o el tipo de la Tera
const teraDe = p => p.me?.match(/Teracristal (\S+)/)?.[1];
const formaFinal = p => { const a = p.a && D.por[p.a], t = teraDe(p); return a && !a.gm ? [a.t, a.h.find(Boolean)] : [t ? [t] : D.por[p.s].t, p.h]; };
const debiles = (t, h) => { const R = recibe(t, h), v = LT.filter(x => R[x] > 1).sort((a, b) => R[b] - R[a]); return v.length ? v.map(x => chip(x) + (R[x] > 2 ? '<b>×4</b>' : '')).join('') : 'nada'; };
// en qué se transforma durante el combate, si le cambian las stats. Gigamax y Dinamax, sin botón (Mario, 26-12)
// CAMBIA: Pokémon: [habilidad que necesita, forma final, cuándo cambia (@ es el enlace a la forma), 1 si también le cambian los PS]. Las reglas son las de showdown/data/abilities.js del server
const CAMBIA = {
  aegislash: ['stancechange', 'aegislash-blade', 'Al atacar pasa a @, y con Escudo Real vuelve'],
  'greninja-bond': ['battlebond', 'greninja-ash', 'Al debilitar a un rival pasa a @'],
  darmanitan: ['zenmode', 'darmanitan-zen', 'Con la mitad de los PS o menos pasa a @'],
  'darmanitan-galar': ['zenmode', 'darmanitan-galar-zen', 'Con la mitad de los PS o menos pasa a @'],
  minior: ['shieldsdown', 'minior-meteor', 'Con más de la mitad de los PS es @; por debajo, se queda sin coraza'],
  'minior-meteor': ['shieldsdown', 'minior', 'Con la mitad de los PS o menos pasa a @'],
  wishiwashi: ['schooling', 'wishiwashi-school', 'Desde el nivel 20 y con más de un cuarto de los PS es @'],
  'wishiwashi-school': ['schooling', 'wishiwashi', 'Con un cuarto de los PS o menos pasa a @'],
  eiscue: ['iceface', 'eiscue-noice-face', 'El primer ataque físico no le hace daño, pero le rompe la cara y pasa a @'],
  palafin: ['zerotohero', 'palafin-hero', 'Al retirarse del combate pasa a @'],
  zygarde: ['powerconstruct', 'zygarde-complete', 'Con la mitad de los PS o menos pasa a @', 1],
  'zygarde-10': ['powerconstruct', 'zygarde-complete', 'Con la mitad de los PS o menos pasa a @', 1],
  terapagos: ['terashift', 'terapagos-terastal', 'Al salir a combatir pasa a @', 1],
};
const cambiaE = p => { const c = CAMBIA[p.s]; return c && c[0] === p.h ? c : null; };
const cambio = p => { const a = p.a && D.por[p.a], c = cambiaE(p); return p.me === 'Mega' && a ? { q: a, nm: a.nm } : c ? { q: D.por[c[1]], nm: D.por[c[1]].nm, ps: c[3] } : null; };
function pieza(p, nuevo, final, n) {
  const q0 = D.por[p.s], cb = cambio(p), fin = final && cb, q = fin ? cb.q : q0, kh = fin ? q.h.find(Boolean) : p.h, h = D.abk[kh], tera = teraDe(p), [f, fh] = tera ? formaFinal(p) : [q.t, kh];
  const real = z => z.b.map((b, i) => calcular(b, i, p.iv ? p.iv[i] : 31, p.ev[i], p.l, p.na)), s0 = real(q0), st = fin ? real(q).map((v, i) => i || cb.ps ? v : s0[0]) : s0;   // al cambiar de forma los PS se quedan como estaban
  const me = p.me || '', tr = p.a && D.por[p.a], mz = me === 'Movimiento Z' && q0.z?.find(z => z[0] === p.o);
  const extra = /^Mega/.test(me) && tr ? `Megaevoluciona a <a href="#p-${tr.s}">${esc(tr.nm)}</a>` : me === 'Gigamax' && tr ? `Se transforma en <a href="#p-${tr.s}">${esc(tr.nm)}</a>${tr.mg ? ` y usa <a href="#ataque-${tr.mg}">${esc(D.mvk[tr.mg].nm)}</a>` : ''}` : me === 'Dinamax' ? 'Se dinamaxiza' : me.startsWith('Teracristal') ? `Teracristaliza a tipo ${chip(me.split(' ')[1])}` : mz ? `Puede usar <a href="#ataque-${mz[1]}">${esc(D.mvk[mz[1]].nm)}</a>` : '', cf = cambiaE(p), forma = cf ? `<p class="meca">${cf[2].replace('@', `<a href="#p-${cf[1]}">${esc(D.por[cf[1]].nm)}</a>`)}.</p>` : '';
  return `<article class="pieza${nuevo ? ' nueva' : ''}${fin ? ' final' : ''}" style="${colores(q)}"><header><a class="campo" href="#p-${q.s}" aria-label="Ficha de ${esc(q.nm)}">${foto(q)}</a><div><small>Nivel ${p.l}${p.g ? `, ${p.g === 'm' ? 'macho' : 'hembra'}` : ''}${p.v ? `, ${p.v.toLowerCase()}` : ''}</small><h3><a href="#p-${q.s}">${esc(fin ? cb.nm : q.nm)}</a></h3><div class="tipos">${q.t.map(chip).join('')}</div>${p.o ? `<p class="lleva">${icono(p.o)}${esc(p.o)}</p>` : ''}</div></header>
${extra ? `<p class="meca">${extra}.</p>` : ''}${forma}${cb ? `<button type="button" class="bt cambia" data-tf="${n}">${fin ? `Volver a ${esc(q0.nm)}` : `Ver stats de ${esc(cb.nm)}`}</button>` : ''}<ul class="ataques">${p.m.map(i => D.mv[i]).map(a => fin && q.s === 'zygarde-mega' && a.k === 'coreenforcer' ? `<li><span class="at" title="Núcleo Castigo cambia a este ataque al megaevolucionar. Daña también a los de tipo Hada e ignora las subidas de defensa.">${chip(a.t)}<b>Luz Devastadora</b><span class="cl ${nz(a.c)}">${a.c}</span><span class="nu">100</span></span></li>` : `<li><a href="#ataque-${a.k}">${chip(a.t)}<b>${esc(a.nm)}</b><span class="cl ${nz(a.c)}">${a.c}</span><span class="nu">${a.p ?? '–'}</span></a></li>`).join('')}</ul>
<dl class="fino"><div><dt>Habilidad</dt><dd>${h ? `<a href="#habilidad-${h.k}">${esc(h.nm)}</a>` : '–'}</dd></div><div><dt>Naturaleza</dt><dd>${NAT[p.na][0]}</dd></div><div class="deb"><dt>${tera ? `Débil a, con la Tera ${tera}` : 'Débil a'}</dt><dd>${debiles(f, fh)}</dd></div>${tera ? `<div class="deb"><dt>Débil a, antes de teracristalizar</dt><dd>${debiles(q.t, p.h)}</dd></div>` : ''}</dl>
<div class="reales" role="group" aria-label="Stats a nivel ${p.l}">${st.map((v, i) => `<span title="${STATS[i]}: ${q.b[i]} de base${p.ev[i] ? `, ${p.ev[i]} EVs` : ''}${p.iv && p.iv[i] < 31 ? `, ${p.iv[i]} IVs` : ''}"><small>${['PS', 'Atq', 'Def', 'AtE', 'DfE', 'Vel'][i]}</small><b class="${NAT[p.na][1] === i ? 'up' : NAT[p.na][2] === i ? 'dn' : ''}">${v}</b>${fin ? `<em class="${v > s0[i] ? 'up' : v < s0[i] ? 'dn' : ''}">${v === s0[i] ? '=' : (v > s0[i] ? '+' : '−') + Math.abs(v - s0[i])}</em>` : ''}<i style="width:${lim(q.b[i] / 180 * 100, 4, 100)}%;background:${tono(q.b[i])}"></i></span>`).join('')}</div></article>`;
}
function contra(e) {
  const T = LT.map(t => { const r = e.eq.map(p => { const [f, h] = formaFinal(p); return [p, recibe(f, h)[t]]; }); return { t, v: r.filter(x => x[1] > 1).map(x => x[0]), res: r.filter(x => x[1] < 1).length, n: r.reduce((a, x) => a + (x[1] > 2 ? 1.4 : x[1] > 1 ? 1 : x[1] === 0 ? -.8 : x[1] < 1 ? -.4 : 0), 0) }; }).filter(x => x.v.length > 1).sort((a, b) => b.n - a.n).slice(0, 5);
  return `<h2>Qué tipos le hacen daño</h2><div class="tcontra">${T.map(x => `<div><span class="gt">${chip(x.t)}</span><span class="caen">${x.v.map(p => `<a href="#p-${p.s}" title="${esc(D.por[p.s].nm)}" aria-label="${esc(D.por[p.s].nm)}" style="${colores(D.por[p.s])}">${foto(D.por[p.s])}</a>`).join('')}</span><small>Muy eficaz contra ${x.v.length} de ${e.eq.length}${x.res ? `, ${x.res} lo ${x.res > 1 ? 'resisten' : 'resiste'}` : ''}</small></div>`).join('')}</div><p class="nota">Cuenta sus habilidades y los tipos con los que acaba: los de la Mega o el de la Tera.</p>`;
}
