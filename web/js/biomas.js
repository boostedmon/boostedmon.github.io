/* ¿Qué sale aquí?: de un bioma a los Pokémon que salen en él. datos/biomas.json lo crea scripts/biomas.py */
let _bi; const traeBiomas = () => _bi ??= Promise.all([lista, apariciones(), pide('biomas.json')]).then(([, , x]) => {
  D.bf = x.f; const tam = x.g.map((_, i) => x.b.filter(b => b[5].includes(i)).length);
  D.bi = x.b.map(([k, id, nm, en, f, g]) => ({ k, id, nm, en, f, gs: g.map(i => x.g[i]).filter(n => !/^Hábitat: /.test(n)), g: new Map(g.map(i => [x.g[i], tam[i]])), q: nz(`${nm} ${en} ${id.replace(/[_:/]/g, ' ')} ${id}`) }));
  D.bk = Object.fromEntries(D.bi.map(b => [b.k, b]));
}).catch(e => { _bi = null; throw e; });
const SB = { mo: '', lu: '', ra: '', abre: {} }, RZ = ['Común', 'Poco común', 'Raro', 'Ultra raro'], TODO = 'Todo el mundo normal';
// Cada aparición que vale en el bioma: donde "tip" son las típicas, "gen" las de cualquier parte, "est" las de estructuras y hábitats
const trozos = r => r._t ??= { b: (r[3] || '').split(', '), c: (r[5] || '').split('; ').filter(Boolean), no: (r[5] || '').split('; ').filter(x => x.startsWith('excepto en: ')).flatMap(x => x.slice(12).split(', ')) };
function deBioma(b) {
  if (b.v) return b.v; const v = [];
  for (const s in D.sp) { const p = D.por[s]; if (!p) continue;
    for (const r of D.sp[s]) { const t = trozos(r); if (t.no.some(n => b.g.has(n))) continue;
      const pr = t.b.filter(n => b.g.has(n) && n !== TODO), hab = r[4] && b.g.has(r[4]) && !r[3];
      if (r[4]) { if (hab || pr.length) v.push({ p, r, t, k: 'est', w: 0 }); continue; }
      if (pr.length) v.push({ p, r, t, k: 'tip', w: Math.min(...pr.map(n => b.g.get(n))) }); else if (t.b.includes('Cualquiera') || t.b.includes(TODO) && b.g.has(TODO)) v.push({ p, r, t, k: 'gen', w: 999 }); } }
  return b.v = v;
}
const pasaB = ({ r, t }) => { const c = t.c, me = r[2] || '';
  if (SB.mo === 'd' && c.some(x => /^(de noche|al atardecer)$/.test(x)) || SB.mo === 'n' && c.some(x => /^(de día|de mañana|al mediodía|al amanecer)$/.test(x))) return false;
  if (!SB.lu) return true; if (SB.lu === 'p') return me === 'Pesca'; if (SB.lu === 'a') return /agua/i.test(me);
  return (!me || me.includes('Tierra')) && !c.includes(SB.lu === 's' ? 'bajo techo o en cueva' : 'a cielo abierto'); };
// un Pokémon sale una vez por apartado, con su rareza más alta y las condiciones de esa aparición
function reune(v) {
  const m = new Map(); for (const x of v) { const a = m.get(x.p.s), i = RZ.indexOf(x.r[0]); if (!a || i < a.i) m.set(x.p.s, { p: x.p, i, w: x.w, L: [x] }); else if (i === a.i) { a.L.push(x); a.w = Math.min(a.w, x.w); } }
  return [...m.values()].sort((a, b) => a.w - b.w || a.p.n - b.p.n || a.p.i - b.p.i);
}
function comoSale(L) {
  const n = L.flatMap(x => x.r[1].split('-').map(Number)), a = Math.min(...n), z = Math.max(...n), co = L.map(x => [...(/^Tierra/.test(x.r[2] || 'Tierra') ? [] : [x.r[2] === 'Pesca' ? 'pescando' : x.r[2].toLowerCase()]), ...x.t.c.filter(c => !/^(excepto en|en manada)/.test(c))].join(', ')), u = [...new Set(co)];
  return `<small>Nivel ${a === z ? a : `${a}-${z}`}${u.includes('') ? '' : `, ${esc(u[0])}${u.length > 1 ? ', entre otras opciones' : ''}`}</small>`;
}
const minisB = v => `<div class="minis">${reune(v).map(x => mini(x.p, comoSale(x.L))).join('')}</div>`, cuantos = v => new Set(v.map(x => x.p.s)).size;
const porRareza = v => RZ.filter(z => !SB.ra || SB.ra === z).map(z => { const s = reune(v).filter(x => RZ[x.i] === z); return s.length ? `<h3 class="rar" data-r="${nz(z)}">${z} <span>${s.length}</span></h3><div class="minis">${s.map(x => mini(x.p, comoSale(x.L))).join('')}</div>` : ''; }).join('');
const plega = (k, t, n, d, h) => n ? `<details class="caja pleg" data-k="${k}"${SB.abre[k] ? ' open' : ''}><summary><h2>${t}</h2><span class="cuenta">${n}</span></summary>${d ? `<p class="nota">${d}</p>` : ''}${SB.abre[k] ? h() : '<div class="luego"></div>'}</details>` : '';

function vistaBiomas(m) {
  const ya = new Set(), cara = b => { const v = reune(deBioma(b).filter(x => x.k === 'tip' && RZ.indexOf(x.r[0]) >= 0)), x = v.find(x => x.i < 2 && !ya.has(x.p.s)) || v[0]; if (x) ya.add(x.p.s); return x?.p; };
  m.innerHTML = `<section class="listado biomas"><div class="cabdex"><h1>¿Qué sale aquí?</h1></div><p class="intro">Elige el bioma en el que estás y te decimos qué Pokémon salen. Si no sabes cuál es, pulsa <kbd>F3</kbd> en el juego y busca la línea «Biome».</p>
<div class="filtros"><input id="b-q" type="search" placeholder="Bioma: cerezal, moonlight grove…" aria-label="Buscar bioma" autocomplete="off" spellcheck="false"></div><div class="fams">${D.bf.map((f, i) => `<section><h2>${f}</h2><div class="minis">${D.bi.filter(b => b.f === i).map(b => { const p = cara(b); return `<a class="mini" href="#bioma-${b.k}" data-b="${b.k}" style="${p ? colores(p) : ''}">${p ? foto(p) : '<span class="foto"></span>'}<span><b>${esc(b.nm)}</b><small>${esc(b.en)}</small></span></a>`; }).join('')}</div></section>`).join('')}</div>
<p class="vacio" hidden>Ningún bioma se llama así. Prueba con una sola palabra, en español o en inglés.</p><p class="nota">Los legendarios que solo salen en su propio templo no están aquí: el sitio viene en su ficha.</p></section>`;
  const q = $('#b-q', m), filtra = () => { const t = nz(q.value).replace(/[_:/]/g, ' ').trim(); let n = 0; $$('.fams section', m).forEach(s => { let k = 0; $$('[data-b]', s).forEach(a => { a.hidden = t && !D.bk[a.dataset.b].q.includes(t); k += !a.hidden; }); s.hidden = !k; n += k; }); $('.vacio', m).hidden = !!n; };
  m.oninput = filtra; q.onkeydown = e => { if (e.key === 'Enter') $$('[data-b]', m).find(a => !a.hidden)?.click(); };
}
function vistaBioma(m, k) {
  const b = D.bk[k]; if (!b) return vistaNada(m); const v = deBioma(b), botones = (c, L) => `<div class="pest" role="group" aria-label="${{ mo: 'Momento', lu: 'Dónde buscas', ra: 'Rareza' }[c]}">${L.map(([x, n]) => `<button type="button" data-c="${c}" data-x="${x}" aria-selected="${SB[c] === x}">${n}</button>`).join('')}</div>`;
  m.innerHTML = `<section class="listado bioma"><p class="miga"><a href="#biomas">Todos los biomas</a></p><h1>${esc(b.nm)}</h1><p class="intro">${esc(b.en)}, <code>${esc(b.id)}</code>.${b.gs.length ? ` En las fichas cuenta como ${esc(b.gs.filter(x => x !== b.nm && x !== TODO).join(', ') || b.nm)}.` : ''}</p>
<div class="controles">${botones('mo', [['', 'Todo el día'], ['d', 'De día'], ['n', 'De noche']])}${botones('lu', [['', 'Todo'], ['s', 'Superficie'], ['c', 'Cueva'], ['a', 'En el agua'], ['p', 'Pescando']])}${botones('ra', [['', 'Cualquier rareza'], ...RZ.map(z => [z, z])])}</div><div class="salen"></div></section>`;
  const pon = () => { const una = L => { if (!SB.ra) return L; const s = new Set(reune(L).filter(x => RZ[x.i] === SB.ra).map(x => x.p.s)); return L.filter(x => s.has(x.p.s)); }, f = v.filter(pasaB), S = z => una(f.filter(x => x.k === z && RZ.includes(x.r[0]))), tip = S('tip'), gen = S('gen'), al = SB.ra ? [] : f.filter(x => x.r[0] === 'Alfa'), an = SB.ra ? [] : f.filter(x => x.r[0] === 'Anómalo'), est = f.filter(x => x.k === 'est' && RZ.includes(x.r[0]) && (!SB.ra || x.r[0] === SB.ra));
    const E = new Map(); est.forEach(x => { const n = x.r[4]; E.has(n) ? E.get(n).push(x) : E.set(n, [x]); });
    const H = { gen: () => porRareza(gen), al: () => minisB(al), an: () => minisB(an), est: () => [...E].sort((a, b) => a[0].localeCompare(b[0], 'es')).map(([n, L]) => `<h3>${esc(n.replace('Hábitat: ', ''))}</h3>${minisB(L)}`).join('') };
    $('.salen', m).innerHTML = `<section class="caja"><div class="cab"><h2>Típicos de aquí</h2><span class="cuenta" role="status">${cuantos(tip)} Pokémon</span></div>${porRareza(tip) || '<p class="nota">Con esos filtros no hay ninguno propio de este bioma.</p>'}</section>${plega('gen', 'En cualquier parte', cuantos(gen), 'Salen en todo el mundo normal, también aquí.', H.gen)}${plega('est', 'En estructuras y hábitats', cuantos(est), 'Solo salen dentro o alrededor de esa construcción. Los hábitats cambian de fase, y con ella los Pokémon.', H.est)}${plega('al', 'Como alfa', cuantos(al), 'Más grandes, con 3 IVs perfectos y un nivel que sube hasta superar al más fuerte de tu equipo.', H.al)}${plega('an', 'Anómalos', cuantos(an), '', H.an)}`;
    $$('.pleg', m).forEach(d => d.ontoggle = () => { SB.abre[d.dataset.k] = d.open; const l = $('.luego', d); if (d.open && l) l.outerHTML = H[d.dataset.k](); }); };
  pon();
  m.onclick = e => { const x = e.target.closest('[data-c]'); if (!x) return; SB[x.dataset.c] = x.dataset.x; $$(`[data-c="${x.dataset.c}"]`, m).forEach(y => y.setAttribute('aria-selected', y === x)); pon(); };
}
