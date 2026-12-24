/* Portada del server */
// Enlace a la carpeta de descargas. Vacío: la web dice que se pida el enlace
const DESCARGA = '';
// Capturas del server. f: nombre del archivo en img/portada (sin .webp). Las que tengan f vacío no salen en la web publicada
const LUGARES = [
  { f: '', t: 'El estadio', d: 'Aquí se juega el Frente Batalla. Abre el libro del atril, elige rival y el combate empieza en una pista libre.', a: ['#entrenadores-frente-batalla', 'Ver los rivales'] },
  { f: '', t: 'La arena', d: 'El césped donde se combate, con las gradas alrededor y sitio para varios combates a la vez.' },
  { f: '', t: 'La torre de batalla', d: 'Siete pisos y una cúpula, con un puente de piedra que cruza el lago.' },
  { f: '', t: 'Las estatuas', d: 'Dos gigantes de piedra: uno vigila la arena desde el sur y el otro mira a la torre.' },
];
const PORTADA = '';   // captura grande de arriba, mismo sistema
const enObras = !location.hostname.endsWith('github.io');
const captura = (f, alt, c = '') => f ? `<img class="${c}" src="img/portada/${f}.webp" alt="${esc(alt)}" loading="lazy" decoding="async">` : `<span class="falta ${c}">Aquí va una captura</span>`;
function vistaPortada(m) {
  const base = D.pk.filter(p => p.f === p.s), reh = base.filter(p => p.o && p.o.some((x, i) => x !== p.b[i])).length, n = x => x.toLocaleString('es', { useGrouping: 'always' });
  const eev = base.filter(p => p.n > 2000), mov = D.mv.filter(x => x.e === 'Cambiado').length, movN = D.mv.filter(x => x.e === 'Nuevo').length, abN = D.ab.filter(x => x.e === 'Nueva').length;
  const fr = D.en.filter(e => e.r === 'Frente Batalla'), ka = D.en.filter(e => e.r === 'Kanto'), he = D.por['mewtwo-mega-sax'], lu = LUGARES.filter(x => x.f || enObras);
  m.innerHTML = `<article class="ficha portada"><div class="escena${PORTADA ? ' confoto' : ''}" style="${colores(he)}"><div class="fondo">${PORTADA ? captura(PORTADA, 'El server visto desde arriba') : ''}</div>${PORTADA ? '' : `<div class="modelo" style="--pie:${he.y || 0}">${foto(he, 'grande')}</div>`}
<div class="titulo"><h1>Boostedmon</h1><p>Un server de Minecraft con Pokémon entre amigos. ${n(reh)} de los ${n(base.length)} Pokémon tienen otras stats, así que lo que sabes de los juegos aquí no siempre vale.</p><div class="acciones"><button type="button" class="bt" data-ir="jugar">Cómo entrar</button><a class="bt suave" href="#pokedex">Abrir la Pokédex</a></div></div></div>
${lu.length ? `<section class="lugares" aria-label="Lugares del server">${lu.map(x => `<figure>${captura(x.f, x.t)}<figcaption><h2>${x.t}</h2><p>${x.d}</p>${x.a ? `<a href="${x.a[0]}">${x.a[1]}</a>` : ''}</figcaption></figure>`).join('')}</section>` : ''}
<section class="tramo"><div><h2>Pokémon que solo existen aquí</h2><p>${eev.length} evoluciones nuevas de Eevee, Mewtwo con armadura, Lugia oscuro… Cada uno con su modelo, sus stats y su movepool.</p><button type="button" class="bt suave" data-ge="c">Ver los propios</button></div><div class="fila3">${eev.map(p => `<a href="#p-${p.s}" data-s="${p.s}" style="${colores(p)}">${foto(p)}<b>${esc(p.nm)}</b></a>`).join('')}</div></section>
<section class="tramo"><div><h2>Rivales con equipo de competición</h2><p>Primero, los ocho gimnasios y la Liga de Kanto. Después, el Frente Batalla: ${fr.length} combates a nivel 100 contra protagonistas de los juegos, que se repiten cuando quieras y dan fichas.</p><a class="bt suave" href="#entrenadores-frente-batalla">Ver el Frente Batalla</a></div><div class="fila3">${[...fr, ka[ka.length - 1]].filter(e => e && e.co !== 'Doble').slice(0, 14).map(e => `<a href="#entrenador-${e.k}" data-s="${e.k}" style="${tonoE(e)}">${retrato(e)}<b>${esc(e.nm)}</b></a>`).join('')}</div></section>
<section class="tramo solo"><h2>Combates con otras reglas</h2><p>${mov} ataques cambiados y ${movN} nuevos, y ${abN} habilidades que no están en ningún juego. La wiki dice siempre qué hace cada cosa en este server y qué cambia respecto al original.</p><div class="acciones"><a class="bt suave" href="#ataques">Ataques</a><a class="bt suave" href="#habilidades">Habilidades</a><a class="bt suave" href="#roles">Roles</a></div></section>
<section class="jugar" id="jugar"><h2>Cómo entrar</h2><ol><li><h3>Descarga el modpack</h3><p>${DESCARGA ? 'En la carpeta están el modpack y unas notas con los pasos y la dirección del server.' : 'Pide el enlace a quien te haya hablado del server. En la carpeta están el modpack y unas notas con los pasos y la dirección.'}</p>${DESCARGA ? `<a class="bt" href="${DESCARGA}" target="_blank" rel="noopener">Abrir la carpeta de Drive</a>` : ''}</li><li><h3>Impórtalo en tu launcher</h3><p>Vale <a href="https://modrinth.com/app" target="_blank" rel="noopener">Modrinth App</a> o <a href="https://prismlauncher.org/download/" target="_blank" rel="noopener">Prism Launcher</a>. Busca «Importar» y elige el archivo <b>.mrpack</b>.</p></li><li><h3>Dale memoria</h3><p>En los ajustes de la instancia, pon un máximo de 8192 MB de RAM o más. Con menos, el juego va a tirones.</p></li><li><h3>Entra</h3><p>El server sale en Multijugador. Acepta el paquete de recursos cuando te lo pida: sin él, algunos nombres salen sin traducir.</p></li></ol><p class="nota">¿Vienes de la versión 1.7? No borres tu instancia: las notas explican cómo traerte los controles y los mapas.</p></section></article>`;
  if (!PORTADA) montar3D($('.modelo', m), he);
  m.onclick = e => { const i = e.target.closest('[data-ir]'), g = e.target.closest('[data-ge]');
    if (i) $('#' + i.dataset.ir, m).scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth' });
    if (g) { Object.assign(S, { q: '', t: [], ge: [g.dataset.ge], ab: '', mv: [], ro: [], fo: true }); location.hash = '#pokedex'; } };
}
