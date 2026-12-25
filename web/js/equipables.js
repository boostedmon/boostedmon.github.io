/* Guía, tercera parte: objetos que llevan los Pokémon */
const hbG = k => D.abk[k] ? `<a href="#habilidad-${k}">${esc(D.abk[k].nm)}</a>` : '', moG = k => D.mvk[k] ? `<a href="#ataque-${k}">${esc(D.mvk[k].nm)}</a>` : '';
const pkG = (s, x = '') => { const p = D.por[s]; return p ? `<a class="gpk" href="#p-${s}" style="${colores(p)}" title="${esc(p.nm)}" aria-label="${esc(p.nm)}${x ? ', ' + x : ''}">${foto(p)}${x ? `<small>${x}</small>` : ''}</a>` : ''; };
const porc = n => String(n).replace('.', ',') + ' %';
// cómo se consigue: receta y Pokémon que lo sueltan salen de los datos; x, lo que haya que añadir
const comoG = (k, x = '') => { const e = D.gu.eq[k] || {}; return `${e.r ? `<div class="cg"><b>Receta</b>${recG(e.r)}</div>` : ''}${e.d ? `<div class="cg"><b>Lo sueltan</b><span class="sueltan">${e.d.map(([s, p]) => pkG(s, porc(p))).join('')}</span></div>` : ''}${x ? `<div class="cg"><b>${Array.isArray(x) ? x[0] : e.r || e.d ? 'También' : 'Cómo'}</b><p>${Array.isArray(x) ? x[1] : x}</p></div>` : ''}`; };
const iconG = k => obG(D.gu.eq[k]?.i ?? k);
const fichaO = ([k, ef, qu, x], pq = 'Para quién') => `<li class="oeq" id="o-${k}"><div class="ocab">${iconG(k)}<h4>${esc(nomG(D.gu.eq[k].i))}</h4></div><p class="oef">${ef}</p>${qu ? `<p><b>${pq}:</b> ${qu}</p>` : ''}${comoG(k, x)}</li>`;
const irO = (sec, t) => `<a href="#guia-${sec}" data-sec="${sec}">${t}</a>`;

const VALIOSOS = () => ({
  pegar: [
    ['life_orb', 'Todos sus ataques hacen un 30 % más de daño. A cambio, pierde 1/10 de sus PS cada vez que pega.', `casi cualquier sweeper, porque deja cambiar de ataque. Con ${hbG('magicguard')} no pierde PS, y con ${hbG('sheerforce')} tampoco en los ataques que esa habilidad potencia.`],
    ['choice_band', 'Ataque ×1,5, pero solo puede repetir el primer ataque que use hasta que salga del combate.', 'wall breakers físicos que entran, pegan y se van.'],
    ['choice_specs', 'Lo mismo con el Ataque Especial: ×1,5, atado al primer ataque que use.', 'wall breakers especiales.'],
    ['choice_scarf', 'Velocidad ×1,5, atado al primer ataque que use.', 'revenge killers. Un Pokémon de Velocidad media pasa a adelantar a casi todos.'],
    ['expert_belt', 'Los ataques supereficaces hacen un 20 % más de daño. No tiene ninguna pega.', 'los que llevan ataques de muchos tipos y casi siempre dan en la debilidad.'],
    ['weakness_policy', 'Cuando le dan con un ataque supereficaz, sube 2 niveles el Ataque y otros 2 el Ataque Especial. Una vez por combate.', 'tanks que aguanten ese golpe. Con el Dinamax es aún más fácil sobrevivir.'],
    ['loaded_dice', 'Los ataques que dan de 2 a 5 golpes dan siempre 4 o 5.', `quien use ${moG('bulletseed')}, ${moG('rockblast')}, ${moG('iciclespear')} o ${moG('scaleshot')}. Con ${hbG('skilllink')} no hace falta.`],
  ],
  aguantar: [
    ['leftovers', 'Recupera 1/16 de sus PS al final de cada turno.', 'walls, tanks y los que se suben stats. Si dudas, nunca está de más.', `comiendo manzanas. Está explicado en ${irO('granja-restos', 'cómo farmear Restos')}.`],
    ['black_sludge', 'Lo mismo que Restos, pero solo para los de tipo Veneno. A los demás les quita 1/8 cada turno.', 'cualquier defensivo de tipo Veneno. Se encuentra antes que Restos, y si el rival se lo queda con un cambio de objetos, le hace daño.'],
    ['assault_vest', 'Def. Esp. ×1,5, pero no puede usar ataques de estado.', 'tanks con cuatro ataques de daño.'],
    ['eviolite', 'Defensa y Def. Esp. ×1,5 si el Pokémon todavía puede evolucionar.', 'los que aguantan mucho sin su última evolución, como Chansey, Porygon2 o Dusclops.'],
    ['rocky_helmet', 'Quien le pegue con un ataque de contacto pierde 1/6 de sus PS.', 'walls físicos.'],
    ['heavy_duty_boots', `No le afectan las trampas al entrar: ni ${moG('stealthrock')}, ni ${moG('spikes')}, ni ${moG('toxicspikes')}, ni ${moG('stickyweb')}.`, 'pivots y Pokémon débiles a Roca, que entran y salen mucho.'],
    ['sitrus_berry', 'Cuando baja de la mitad de PS, recupera 1/4. Se gasta.', 'los que aguantan pocos turnos y prefieren la cura de golpe.', `cruzando bayas. Está explicado en ${irO('granja-zidra', 'cómo cultivar Bayas Zidra')}.`],
  ],
  asegurar: [
    ['focus_sash', 'Con todos los PS, sobrevive con 1 a un golpe que lo debilitaría. Una vez por combate.', 'leads y sweepers muy frágiles. Con las trampas puestas, al entrar pierde PS y ya no funciona.'],
    ['air_balloon', 'Es inmune a los ataques de Tierra hasta que le den con cualquier otro ataque.', 'los que tienen Tierra como peor debilidad: Acero, Eléctrico, Fuego, Roca o Veneno.'],
    ['white_herb', 'Deshace las bajadas de stats una vez.', `quien use ${moG('shellsmash')}, ${moG('dracometeor')} o ${moG('leafstorm')}.`, `cultivándola. Está explicado en ${irO('granja-hierbas', 'cómo cultivar hierbas')}.`],
    ['clear_amulet', 'El rival no puede bajarle las stats.', `atacantes físicos que sufren con ${hbG('intimidate')}.`],
    ['lum_berry', 'Le cura cualquier problema de estado o la confusión. Se gasta.', 'los que se suben stats y no pueden permitirse una quemadura o un sueño.', 'cruzando Baya Aranja con Zreza, Atania, Meloc, Safre o Perasi.'],
    ['mental_herb', `Le quita una vez ${moG('taunt')}, ${moG('encore')}, el enamoramiento y otros efectos parecidos.`, 'leads y supports que tienen que poner algo sí o sí.', `cultivándola, igual que la hierba blanca: ${irO('granja-hierbas', 'cómo cultivar hierbas')}.`],
    ['covert_cloak', 'No le afectan los efectos secundarios de los ataques: ni retroceder, ni quemarse, ni que le bajen stats.', 'walls que no quieren depender de la suerte.'],
  ],
  combos: [
    ['flame_orb', 'Quema a quien lo lleva al final del primer turno.', `los que mejoran con un estado: ${hbG('guts')}, ${hbG('flareboost')} o ${hbG('marvelscale')}. Además, ya no pueden dormirlos ni paralizarlos.`],
    ['toxic_orb', 'Envenena gravemente a quien lo lleva al final del primer turno.', `${hbG('poisonheal')}, que cura en vez de quitar, y ${hbG('toxicboost')}, que aquí dobla la potencia de los ataques físicos.`],
    ['light_clay', `${moG('reflect')}, ${moG('lightscreen')} y ${moG('auroraveil')} duran 8 turnos en vez de 5.`, 'supports que ponen pantallas.'],
    ['heat_rock', 'El sol que ponga dura 8 turnos en vez de 5. Hay una para cada clima: Roca lluvia, Roca suave (arena) y Roca helada (nieve).', 'el que pone el clima, no el que lo aprovecha.', ['Las demás', 'La misma receta con otra piedra o gema: de agua para la lluvia y de hielo para la nieve. Para la arena vale arena fina, o una gema de roca o de tierra.']],
    ['terrain_extender', 'Los campos que ponga duran 8 turnos en vez de 5.', 'el que pone el campo.'],
    ['scope_lens', 'Un nivel más de probabilidad de golpe crítico. La Garra afilada hace lo mismo.', `${hbG('sniper')} y ${hbG('superluck')}, o ataques que ya dan muchos críticos.`],
    ['throat_spray', 'Al usar un ataque de sonido, sube 1 nivel el At. Esp. Una vez por combate.', `quien use ${moG('hypervoice')} o ${moG('boomburst')}.`, 'en el soporte para pociones, con una Poción y una Baya Yapati.'],
    ['power_herb', 'Se salta el turno de carga de un ataque. Se gasta.', `${moG('meteorbeam')}, ${moG('solarbeam')} sin sol o ${moG('geomancy')}.`, `cultivándola: ${irO('granja-hierbas', 'cómo cultivar hierbas')}.`],
    ['mirror_herb', 'Cuando el rival se sube stats, copia esas subidas. Una vez.', 'pillar por sorpresa a los que se suben stats delante de ti.', `cultivándola: ${irO('granja-hierbas', 'cómo cultivar hierbas')}.`],
  ],
});
const PORROL = [
  ['Sweeper', ['life_orb', 'expert_belt', 'choice_scarf'], 'Vidasfera si aguanta el desgaste, Cinta experto si no quieres pagar nada, Pañuelo si le falta Velocidad.'],
  ['Set Up', ['focus_sash', 'leftovers', 'lum_berry', 'white_herb'], 'Banda aguante para asegurarse el turno de subirse stats. Restos si tiene aguante para subirse más de una vez.'],
  ['Wall Breaker', ['choice_band', 'choice_specs', 'life_orb'], 'Cinta si pega por lo físico, Gafas si es especial. Vidasfera si necesita cambiar de ataque.'],
  ['Revenge Killer', ['choice_scarf'], 'Lo suyo es salir y rematar antes de que el otro mueva.'],
  ['Tank', ['assault_vest', 'leftovers', 'weakness_policy'], 'Chaleco si solo lleva ataques de daño. Seguro debilidad si aguanta un supereficaz.'],
  ['Wall', ['leftovers', 'rocky_helmet', 'black_sludge', 'eviolite'], 'Casco dentado contra físicos, Lodo negro si es de tipo Veneno, Mineral evolutivo si aún puede evolucionar.'],
  ['Staller', ['leftovers', 'black_sludge', 'toxic_orb'], 'Toxisfera solo con Antídoto.'],
  ['Lead', ['focus_sash', 'mental_herb', 'lum_berry'], 'Tiene que hacer su trabajo el primer turno, pase lo que pase.'],
  ['Hazard Setter', ['focus_sash', 'leftovers', 'rocky_helmet'], 'Banda si es frágil. Si aguanta, Restos o Casco.'],
  ['Support', ['light_clay', 'leftovers', 'mental_herb'], 'Refleluz si pone pantallas.'],
  ['Weather Setter', ['heat_rock', 'damp_rock', 'smooth_rock', 'icy_rock'], 'La roca de su clima: 8 turnos en vez de 5.'],
  ['Field Setter', ['terrain_extender', 'leftovers'], 'Tres turnos más de campo para el resto del equipo.'],
  ['Pivot', ['heavy_duty_boots', 'leftovers'], 'Entra y sale todo el rato, así que las trampas le hacen mucho daño.'],
  ['Trapper', ['leftovers', 'grip_claw', 'binding_band'], 'Garra garfio y Banda atadura, solo si usa ataques que atrapan y van quitando PS.'],
];
const BOOST = ['silk_scarf', 'charcoal_stick', 'mystic_water', 'miracle_seed', 'magnet', 'never_melt_ice', 'black_belt', 'poison_barb', 'soft_sand', 'sharp_beak', 'twisted_spoon', 'silver_powder', 'hard_stone', 'spell_tag', 'dragon_fang', 'black_glasses', 'metal_coat', 'fairy_feather'];
const PROPIOS = () => [
  ['light_ball', 'Dobla el Ataque y el At. Esp. de Pikachu, también con disfraz. En los de gorra y Let\'s Go es ×1,5.', ''],
  ['bone', 'Dobla el Ataque de Cubone y Marowak. Sí, un hueso normal de Minecraft.', '', 'matando esqueletos.'],
  ['medicinal_leek', 'Farfetch\'d y Sirfetch\'d dan muchos más críticos: 2 niveles.', '', 'lo sueltan ellos mismos muy a menudo, y se puede plantar.'],
  ['booster_energy', `Activa ${hbG('protosynthesis')} o ${hbG('quarkdrive')} sin necesidad de sol ni de Campo Eléctrico. Se usa una vez por combate.`, 'los Pokémon Paradoja.'],
  ['adamant_orb', 'Los ataques de Acero y Dragón de Dialga pegan un 20 % más.', ''],
  ['lustrous_orb', 'Los ataques de Agua y Dragón de Palkia pegan un 20 % más.', ''],
  ['griseous_orb', 'Los ataques de Fantasma y Dragón de Giratina pegan un 20 % más.', ''],
  ['soul_dew', 'Los ataques de Psíquico y Dragón de Latias y Latios pegan un 20 % más.', ''],
  ['quick_powder', 'Dobla la Velocidad de Ditto mientras no se transforme.', '', 'lo suelta Ditto.'],
  ['metal_powder', 'Dobla la Defensa de Ditto mientras no se transforme.', ''],
  ['deep_sea_tooth', 'Dobla el At. Esp. de Clamperl.', ''],
  ['deep_sea_scale', 'Dobla la Def. Esp. de Clamperl.', ''],
];
const FUERA = () => [
  ['lucky_egg', 'Quien lo lleva gana un 50 % más de experiencia.', 'subir de nivel rápido. Blissey lo suelta una de cada cuatro veces.'],
  ['exp_share', 'Quien lo lleva se lleva la mitad de la experiencia sin combatir, y también los EVs.', 'subir a los que aún no pueden pelear.'],
  ['power_bracer', 'Hay uno por stat. Suma 8 EVs por cada rival debilitado que ya diera de esa stat.', `entrenar EVs. Está explicado en ${irO('recios', 'objetos recios')}.`],
  ['destiny_knot', 'En la crianza, la cría hereda 5 IVs de los padres.', `sacar buenos IVs. Está explicado en ${irO('crianza', 'crianza')}.`],
  ['everstone', 'En la crianza, pasa la naturaleza. Quien la lleva no evoluciona.', 'criar con la naturaleza que quieres, y para fabricar el Mineral evolutivo.'],
  ['soothe_bell', 'Quien lo lleva gana más amistad.', 'evoluciones que piden amistad.'],
];
const PLANTA = { electric_seed: 'Voltaconia', grassy_seed: 'Verdroot', misty_seed: 'Mistleaf', psychic_seed: 'Lucibell' };
const RESTO = [
  ['muscle_band', 'Los ataques físicos pegan un 10 % más. Es la base de la Cinta elección.'], ['wise_glasses', 'Los ataques especiales pegan un 10 % más. Es la base de las Gafas elección.'], ['punching_glove', 'Los puñetazos pegan un 10 % más y no cuentan como contacto.'], ['metronome', 'Cada vez que repite el mismo ataque pega un 20 % más, hasta el doble.'], ['razor_claw', 'Un nivel más de probabilidad de golpe crítico.'], ['wide_lens', 'Un 10 % más de precisión.'], ['zoom_lens', 'Un 20 % más de precisión si ataca después del rival.'],
  ['shell_bell', 'Recupera 1/8 del daño que hace.'], ['big_root', 'Los ataques que absorben PS curan un 30 % más.'], ['focus_band', 'Un 10 % de las veces aguanta con 1 PS un golpe que lo debilitaría.'], ['bright_powder', 'Los ataques del rival tienen un 10 % menos de precisión.'], ['protective_pads', 'Sus ataques no cuentan como contacto para el rival: ni Casco dentado, ni Piel Tosca.'], ['safety_goggles', 'Inmune a los polvos y esporas y al daño del clima.'], ['utility_umbrella', 'No le afectan ni el sol ni la lluvia.'], ['ability_shield', 'Nadie puede cambiarle ni anularle la habilidad.'],
  ['quick_claw', 'Un 20 % de las veces ataca el primero.'], ['kings_rock', 'Sus ataques hacen retroceder un 10 % de las veces.'], ['razor_fang', 'Igual que la Roca del rey: 10 % de hacer retroceder.'], ['blunder_policy', 'Si falla un ataque por precisión, sube 2 niveles la Velocidad. Una vez.'],
  ['electric_seed', 'Sube 1 nivel la Defensa si hay Campo Eléctrico. Se gasta.'], ['grassy_seed', 'Sube 1 nivel la Defensa si hay Campo de Hierba. Se gasta.'], ['misty_seed', 'Sube 1 nivel la Def. Esp. si hay Campo de Niebla. Se gasta.'], ['psychic_seed', 'Sube 1 nivel la Def. Esp. si hay Campo Psíquico. Se gasta.'],
  ['absorb_bulb', 'Si le dan con un ataque de Agua, sube 1 nivel el At. Esp.'], ['luminous_moss', 'Si le dan con un ataque de Agua, sube 1 nivel la Def. Esp.'], ['cell_battery', 'Si le dan con un ataque Eléctrico, sube 1 nivel el Ataque.'],
  ['eject_button', 'Cuando le pegan, vuelve y entra otro del equipo.'], ['eject_pack', 'Cuando le bajan una stat, vuelve y entra otro del equipo.'], ['red_card', 'Cuando le pegan, obliga al rival a cambiar.'], ['shed_shell', 'Puede cambiarse aunque lo tengan atrapado.'], ['grip_claw', 'Los ataques que atrapan duran 7 turnos.'], ['binding_band', 'Los ataques que atrapan quitan 1/6 por turno en vez de 1/8.'],
  ['room_service', 'Con Espacio Raro, baja 1 nivel su Velocidad.'], ['iron_ball', 'Velocidad a la mitad y le afectan los ataques de Tierra. Útil con Espacio Raro.'], ['lagging_tail', 'Ataca siempre el último.'], ['float_stone', 'Pesa la mitad.'],
  ['sticky_barb', 'Quita 1/8 de los PS por turno a quien lo lleva y se pega al que lo toca.'], ['ring_target', 'Quien lo lleva pierde las inmunidades de su tipo. Se le endosa al rival.'],
];

function guiaObjetos() {
  const V = VALIOSOS(), G = D.gu, li = (v, q) => `<ul class="oeqs">${v.map(o => fichaO(o, q)).join('')}</ul>`;
  const usa = r => { const c = {}; for (const e of D.en) if (e.r === r) for (const p of e.eq) if (p.o) c[p.o] = (c[p.o] || 0) + 1; return Object.entries(c).filter(([n]) => !/ita( [XYZ])?$|ite( [XYZ])?$| Z$/.test(n)).sort((a, b) => b[1] - a[1]).slice(0, 6); };
  const top = r => { const v = usa(r), mx = v[0]?.[1] || 1; return `<ol class="topo">${v.map(([n, c]) => { const k = Object.keys(G.eq).find(k => nz(nomG(G.eq[k].i)) === nz(n)); return `<li>${k ? iconG(k) : ''}<span>${esc(n)}</span><i style="width:${c / mx * 100}%"></i><b>${c}</b></li>`; }).join('')}</ol>`; };
  return parte('equipar', `<div class="gtx"><p>Cada Pokémon puede llevar <b>un objeto</b>, y solo hace efecto mientras lo lleva. Para dárselo, saca al Pokémon, agáchate, haz clic derecho en él y elige la opción de darle un objeto. Se lo puedes quitar igual.</p><p>La megapiedra y el cristal Z ocupan ese hueco, así que ese Pokémon no llevará otra cosa. El Dinamax y la Tera no necesitan objeto: van bien con cualquiera, aunque la Cinta, las Gafas y el Pañuelo elección no suben nada mientras dura el Dinamax.</p></div>`, {
    'se-gastan': `<p>Lo normal es que el objeto <b>vuelva al acabar el combate</b>, aunque se haya usado: la Banda aguante, el Globo helio o el Seguro debilidad te duran para siempre. Solo se pierden de verdad estos, y solo si se llegan a usar:</p><div class="gastan" role="table" aria-label="Qué objetos se gastan"><div role="row"><span role="columnheader">Contra</span><span role="columnheader">Bayas</span><span role="columnheader">Gemas</span><span role="columnheader">Hierbas</span><span role="columnheader">Semillas de campo</span></div>${[['Pokémon salvajes', 1, 1, 1, 0], ['Entrenadores', 1, 1, 1, 1], ['Otros jugadores', 1, 1, 0, 1]].map(([n, ...v]) => `<div role="row"><b role="rowheader">${n}</b>${v.map(x => `<span role="cell" class="${x ? 'si' : ''}">${x ? 'Se gastan' : 'Vuelven'}</span>`).join('')}</div>`).join('')}</div>`,
    'donde-salen': `<p>En cada objeto tienes su receta y los Pokémon que lo sueltan al debilitarlos, con la probabilidad. Además salen en otros sitios:</p><ul class="lisg"><li><b>Entrenadores del mundo.</b> Al ganarles pueden dar objetos equipables, y los mejores (Vidasfera, Restos, los de elección) son los más raros.</li><li><b>Cofres.</b> En mazmorras, bastiones, ruinas y pueblos.</li><li><b>Tu propia granja.</b> Restos, hierbas y bayas se pueden farmear: ${irO('granjas', 'cómo farmearlos')}.</li></ul>` })
  + parte('valiosos', '<div class="gtx"><p>Están agrupados según para qué los quieras. Los números son los de este server.</p></div>', { pegar: li(V.pegar), aguantar: li(V.aguantar), asegurar: li(V.asegurar), combos: li(V.combos) })
  + parte('cual', '<div class="gtx"><p>Si no sabes por dónde empezar, mira el rol de tu Pokémon en su ficha y prueba el primero de su fila.</p></div>', {
    'por-rol': `<div class="orol" role="table" aria-label="Objetos por rol">${PORROL.map(([r, v, d]) => `<div role="row"><a role="rowheader" href="#rol-${slugR(r)}">${r}</a><span role="cell" class="oo">${v.map(k => `<span class="con">${iconG(k)}<span>${esc(nomG(G.eq[k].i))}</span></span>`).join('')}</span><span role="cell" class="cu">${d}</span></div>`).join('')}</div>`,
    'usan-rivales': `<p>Sirve de pista: son los que más se repiten en los equipos de los rivales, sin contar megapiedras ni cristales Z.</p><div class="modos dos"><div><h4 class="gh4">Frente Batalla</h4>${top('Frente Batalla')}</div><div><h4 class="gh4">Gimnasios y Liga de Kanto</h4>${top('Kanto')}</div></div>` })
  + parte('por-tipo', `<div class="gtx"><p>Hay uno por tipo: los ataques de ese tipo pegan un <b>20 % más</b>, sin pegas y sin gastarse. Pegan menos que la Vidasfera, pero no quitan PS, y son fáciles de hacer desde el principio porque casi todos salen de una gema.</p><p>Las propias <b>gemas</b> también se pueden equipar: dan un 30 % a un solo ataque de su tipo y desaparecen. Sale mejor guardarlas para teralitos y cristales Z.</p></div><div class="recetas boost" role="table" aria-label="Potenciadores de tipo"><div class="rcab" role="row"><span role="columnheader">Tipo</span><span role="columnheader">Objeto</span><span role="columnheader">Receta</span></div>${LT.map((t, i) => { const e = G.eq[BOOST[i]]; return `<div role="row"><span role="rowheader">${chip(t)}</span><span role="cell" class="con">${obG(e.i)}<b>${esc(nomG(e.i))}</b></span><span role="cell">${e.r ? recG(e.r) : ''}</span></div>`; }).join('')}</div>`)
  + parte('propios-obj', `${li(PROPIOS())}`)
  + parte('sin-combate', `${li(FUERA(), 'Para qué')}`)
  + parte('granjas', '<div class="gtx"><p>Tres de los mejores objetos no se fabrican, pero se pueden sacar en casa sin límite.</p></div>', {
    'granja-restos': `<p>Cada vez que <b>te comes una manzana</b> hay un 2,5 % de que te queden ${conG('leftovers')}. De media sale uno cada 40 manzanas. Valen también las de Cobblemon: ácida, dulce, melosa y caramelizada.</p><p>Si tienes sitio, planta robles y ve comiendo manzanas en vez de otra comida. Si prefieres combatir, Snorlax y Garbodor los sueltan un 5 % de las veces.</p>`,
    'granja-hierbas': pasos([['Busca la hierba revivir', `<p>La ${conG('revival_herb')} crece sola en las cuevas frondosas, las mismas de las maxisetas.</p>`], ['Plántala', '<p>En tierra de cultivo, como el trigo.</p>'], ['Échale abono sorpresa', `<p>Mientras crece, antes de que madure, usa ${conG('surprise_mulch')} sobre ella. Se convierte siempre en una de estas cuatro, al azar: blanca, mental, única o copia.</p>${recG([[G.ic.mulch_base, 1], [G.ic.glistering_melon_slice, 1]])}<p>El abono normal se hace así:</p>${recG([[G.ic.bone_meal, 1], [G.ic.rotten_flesh, 1], [G.ic.dirt, 1], [G.ic.paper, 1]])}`], ['Recoge', '<p>Madura te da la hierba especial y, además, de 3 a 4 hierbas revivir para volver a plantar.</p>']]),
    'granja-zidra': `<p>Dos bayas distintas plantadas una al lado de la otra se cruzan: cada vez que crecen hay un <b>12,5 %</b> de que una de las bayas salga distinta. Con ${conG('surprise_mulch')} en la planta, es un <b>50 %</b>.</p>${pasos([['Consigue Ziuela', `<p>Planta juntas ${conG('oran_berry')} y ${conG('cheri_berry')}. Las dos crecen salvajes.</p>`], ['Consigue Higog', `<p>Planta juntas ${conG('cheri_berry')} y ${conG('persim_berry')}, que también es salvaje.</p>`], ['Cruza las dos', `<p>${conG('lum_berry')} con ${conG('figy_berry')} da ${conG('sitrus_berry')}.</p>`], ['Multiplícala', '<p>Con la primera ya no hace falta cruzar más: plántala y vuelve a plantar lo que dé.</p>']])}` })
  + parte('resto-obj', `<label class="gbus">Busca un objeto <input type="search" id="g-resto" placeholder="Lupa, crítico, retroceder…" autocomplete="off"></label><div class="recetas resto">${RESTO.map(([k, d]) => { const e = G.eq[k], n = nomG(e.i); return `<div data-q="${esc(nz(n + ' ' + d))}"><span class="con">${obG(e.i)}<b>${esc(n)}</b></span><span>${d}</span><span class="ccon">${e.r ? recG(e.r) : ''}${!e.r && e.d ? `<span class="sueltan">${e.d.slice(0, 4).map(([s, p]) => pkG(s, porc(p))).join('')}</span>` : ''}${/_seed$/.test(k) ? `<small>También la da la planta ${PLANTA[k]}</small>` : ''}</span></div>`; }).join('')}<p class="vacio" hidden>No hay ningún objeto con eso.</p></div>`);
}
function vidaObjetos(m) {
  const i = $('#g-resto', m), T = $('.resto', m);
  m.oninput = e => { if (e.target !== i) return; const q = nz(i.value.trim()); let n = 0; $$('[data-q]', T).forEach(f => { f.hidden = !!q && !f.dataset.q.includes(q); if (!f.hidden) n++; }); $('.vacio', T).hidden = n > 0; };
}
