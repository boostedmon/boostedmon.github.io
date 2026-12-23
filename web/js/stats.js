/* Panel de stats: barras, calculadora, comparador y polígono */
const NAT = [['Neutra', -1, -1], ['Firme', 1, 3], ['Huraña', 1, 2], ['Pícara', 1, 4], ['Audaz', 1, 5], ['Osada', 2, 1], ['Agitada', 2, 3], ['Floja', 2, 4], ['Plácida', 2, 5], ['Modesta', 3, 1], ['Afable', 3, 2], ['Alocada', 3, 4], ['Mansa', 3, 5], ['Serena', 4, 1], ['Amable', 4, 2], ['Cauta', 4, 3], ['Grosera', 4, 5], ['Miedosa', 5, 1], ['Activa', 5, 2], ['Alegre', 5, 3], ['Ingenua', 5, 4]];
const CMP = ['#4aa8ff', '#ff9440', '#d678ff'];
const calcular = (b, i, iv, ev, nv, na) => i === 0 ? (b === 1 ? 1 : Math.floor((2 * b + iv + (ev >> 2)) * nv / 100) + nv + 10) : Math.floor((Math.floor((2 * b + iv + (ev >> 2)) * nv / 100) + 5) * (NAT[na][1] === i ? 1.1 : NAT[na][2] === i ? .9 : 1));
const tono = v => `hsl(${lim((v - 25) * 1.45, 0, 195)} 78% ${v > 150 ? 62 : 56}%)`;
// comparador: mismo color por Pokémon, apagado si el stat es bajo y vivo si es alto
const viveza = (c, v) => `color-mix(in oklab, ${c} ${Math.round(lim(42 + (v - 40) * .62, 42, 100))}%, #101010)`;

class PanelStats {
  constructor(caja, p) {
    this.c = caja; this.v = [p.s]; this.calc = false; this.orig = false; this.nv = 50; this.na = 0; this.iv = Array(6).fill(31); this.ev = Array(6).fill(0); this.act = null;
    caja.innerHTML = `<div class="cab"><h2>Stats</h2><div class="acciones"><button type="button" class="bt" data-q="calc" aria-pressed="false">Calcular</button><button type="button" class="bt" data-q="comp">Comparar</button><button type="button" class="bt suave" data-q="orig" aria-pressed="false">Ver originales</button></div></div>
<div class="lados" hidden></div><div class="panel"><div class="barras"></div><div class="dibujo"><div><svg class="radar" viewBox="-150 -132 300 264" role="img" aria-label="Polígono de stats"></svg></div></div></div>
<div class="plegable calc"><div><div class="ajustes"><label>Nivel <select id="c-nivel"><option>50</option><option>100</option></select></label><label>Naturaleza <select id="c-nat">${NAT.map((n, i) => `<option value="${i}">${n[0]}${i ? ` (+${STATS[n[1]]}, −${STATS[n[2]]})` : ''}</option>`).join('')}</select></label><p class="resto" role="status"></p><button type="button" class="bt suave" data-q="cero">Quitar EVs</button></div>
<div class="reguladores"><span></span><span class="t">EVs</span><span></span><span class="t">IVs</span>${STATS.map((s, i) => `<label for="ev-${i}">${s}</label><input type="range" id="ev-${i}" min="0" max="252" step="4" value="0" data-ev="${i}" aria-label="EVs de ${s}"><output id="evo-${i}">0</output><input type="number" id="iv-${i}" min="0" max="31" value="31" data-iv="${i}" aria-label="IVs de ${s}">`).join('')}</div></div></div>`;
    caja.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const q = b.dataset.q;
      if (q === 'calc') this.calc = !this.calc; else if (q === 'orig') this.orig = !this.orig; else if (q === 'cero') { this.ev.fill(0); $$('[data-ev]', caja).forEach(x => x.value = 0); } else if (q === 'comp') return abrirBuscador(x => { if (!this.v.includes(x) && this.v.length < 3) this.v.push(x); this.pinta(); }, 'Comparar con…'); else if (q === 'quita') this.v = this.v.filter(x => x !== b.dataset.s); this.pinta(); });
    caja.addEventListener('input', e => { const t = e.target;
      if (t.dataset.ev) { const i = +t.dataset.ev, otros = this.ev.reduce((a, b, j) => a + (j === i ? 0 : b), 0); this.ev[i] = Math.min(+t.value, 252, 510 - otros) & ~3; t.value = this.ev[i]; }
      else if (t.dataset.iv) this.iv[+t.dataset.iv] = lim(Math.round(+t.value) || 0, 0, 31);
      else if (t.id === 'c-nivel') this.nv = +t.value; else if (t.id === 'c-nat') this.na = +t.value; else return; this.pinta(); });
    caja.addEventListener('focusout', e => { if (e.target.dataset?.iv) e.target.value = this.iv[+e.target.dataset.iv]; });
    this.pinta();
  }
  pinta() {
    const c = this.c, P = this.v.map(s => D.por[s]), multi = P.length > 1, p = P[0], fin = q => q.b.map((b, i) => calcular(b, i, this.iv[i], this.ev[i], this.nv, this.na));
    c.classList.toggle('con-calc', this.calc); c.classList.toggle('con-radar', this.calc || multi);
    $('[data-q=calc]', c).setAttribute('aria-pressed', this.calc); const bo = $('[data-q=orig]', c); bo.setAttribute('aria-pressed', this.orig); bo.hidden = multi; $('[data-q=comp]', c).hidden = P.length > 2;
    const la = $('.lados', c); la.hidden = !multi; la.innerHTML = multi ? P.map((x, i) => `<span style="--c:${CMP[i]}"><i></i>${esc(x.nm)}${i ? `<button type="button" data-q="quita" data-s="${x.s}" aria-label="Quitar a ${esc(x.nm)}">×</button>` : ''}</span>`).join('') : '';
    const F = P.map(fin), ba = $('.barras', c), firma = this.v.join() + this.calc;
    if (ba.dataset.f !== firma) { // solo se rehace si cambian los Pokémon; si no, las barras se animan
      ba.dataset.f = firma;
      ba.innerHTML = [...STATS, 'Total'].map((s, i) => `<div class="fila${i > 5 ? ' total' : ''}" data-i="${i}"><span class="nom">${s}</span><div class="vals">${P.map(() => `<div class="uno"><b class="base"></b>${i < 6 ? '<div class="via"><i class="barra"></i><i class="marca" hidden></i></div>' : '<span class="via vacia"></span>'}<span class="res"></span></div>`).join('')}</div></div>`).join('');
      ba.offsetWidth;
    }
    $$('.fila', ba).forEach((f, i) => $$('.uno', f).forEach((u, j) => {
      const x = P[j], tot = i > 5, b = tot ? x.bst : x.b[i], o = this.orig && !multi ? (x.o ? (tot ? x.o.reduce((a, z) => a + z, 0) : x.o[i]) : b) : null;
      const mejor = multi && P.every((y, k) => k === j || (tot ? y.bst : y.b[i]) < b); u.classList.toggle('gana', mejor);
      $('.base', u).textContent = b;
      if (!tot) { const w = $('.barra', u); w.style.width = lim(b / 200 * 100, 1, 100) + '%'; w.style.background = multi ? viveza(CMP[j], b) : tono(b); const m = $('.marca', u); m.hidden = o === null || o === b; if (o !== null) m.style.left = lim(o / 200 * 100, 0, 100) + '%'; }
      const d = o === null ? 0 : b - o, n = !tot && NAT[this.na][1] === i ? ' up' : !tot && NAT[this.na][2] === i ? ' dn' : '';
      const z = $('.res', u); z.className = 'res' + (this.calc && !tot ? ' real' + n : d > 0 ? ' up' : d < 0 ? ' dn' : ''); z.textContent = this.calc && !tot ? F[j][i] : o === null ? '' : d ? (d > 0 ? '+' : '−') + Math.abs(d) : '=';
    }));
    const us = this.ev.reduce((a, b) => a + b, 0); $('.resto', c).textContent = `Quedan ${510 - us} EVs`; this.ev.forEach((e, i) => { $('#evo-' + i, c).textContent = e; $('#ev-' + i, c).style.setProperty('--p', e / 252 * 100 + '%'); });
    // polígono
    const tope = STATS.map((_, i) => this.calc ? calcular(165, i, 31, 252, this.nv, 0) : 165), fr = v => v.map((x, i) => lim(x / tope[i], .04, 1.12));
    const cap = this.calc ? F.map(fr) : P.map(x => fr(x.b));
    if (this.calc && !multi) cap.unshift(fr(p.b.map((b, i) => calcular(b, i, this.iv[i], 0, this.nv, 0))));
    this.meta = cap; this.cols = this.calc && !multi ? ['#8fa8a8', TIPOS[p.t[0]]] : P.map((x, i) => multi ? CMP[i] : TIPOS[x.t[0]]); this.rot = this.calc ? F.map(f => f) : P.map(x => x.b); this.base1 = this.calc && !multi; this.anima();
  }
  anima() {
    cancelAnimationFrame(this.raf); if (!this.act || this.act.length !== this.meta.length) this.act = this.meta.map(m => m.map((_, i) => this.act?.[0]?.[i] ?? .04));
    const paso = () => { let mueve = false; this.act = this.act.map((a, k) => a.map((x, i) => { const d = this.meta[k][i] - x; if (Math.abs(d) > .002 && !quieto.matches) { mueve = true; return x + d * .2; } return this.meta[k][i]; })); this.radar(); if (mueve && this.c.isConnected) this.raf = requestAnimationFrame(paso); }; paso();
  }
  radar() {
    const O = [0, 1, 2, 5, 4, 3], R = 88, pt = (k, r) => { const a = -Math.PI / 2 + k * Math.PI / 3; return [Math.cos(a) * r * R, Math.sin(a) * r * R]; }, poly = f => O.map((s, k) => pt(k, f(s)).map(z => z.toFixed(1)).join()).join(' ');
    $('.radar', this.c).innerHTML = [.25, .5, .75, 1].map(r => `<polygon class="red" points="${poly(() => r)}"/>`).join('') + O.map((_, k) => { const [x, y] = pt(k, 1); return `<line class="red" x2="${x}" y2="${y}"/>`; }).join('') +
      this.act.map((a, j) => `<polygon points="${poly(i => a[i])}" fill="${this.cols[j]}" fill-opacity="${this.base1 && !j ? .0 : .3}" stroke="${this.cols[j]}" stroke-width="2.5" stroke-linejoin="round" ${this.base1 && !j ? 'stroke-dasharray="4 4"' : ''}/>`).join('') +
      O.map((s, k) => { const [x, y] = pt(k, 1.17), an = Math.abs(x) < 5 ? 'middle' : x > 0 ? 'start' : 'end'; return `<text x="${x}" y="${y + (k === 0 ? -8 : k === 3 ? 6 : -2)}" text-anchor="${an}">${STATS[s]}${this.rot.length > 1 ? '' : `<tspan class="n" x="${x}" dy="15">${this.rot[0][s]}</tspan>`}</text>`; }).join('');
  }
}
