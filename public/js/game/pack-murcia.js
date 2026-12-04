// DLC «Real Murcia — Orgullo grana»: jugadores, entrenadores, equipaciones y logros del Murcia.
// Es un pack más que se suma a los del Atleti y del Alba (config.js y logros.js lo mezclan con lo suyo):
// los rivales, los jefes, las armas y el equilibrio son los mismos para todos. Como el resto de las reglas,
// es lógica PURA y la carga también el servidor.
//
// No importa nada de config.js a propósito (config.js importa este fichero): solo define datos.
// Proyecto de aficionado: sin escudos, imágenes ni textos oficiales del club; los muñecos son pixel art propio.
// Los datos de juego son decisiones de diseño subjetivas, no valoraciones deportivas oficiales ni la plantilla actual.

export const PACK_MURCIA = {
  clave: 'murcia',
  nombre: 'Real Murcia',
  corto: 'Murcia',
  apodo: 'Orgullo grana',
  colores: ['#a6192e', '#f4e9d8'],
  dlc: true,
  primera: 'Camiseta grana con ribete blanco, pantalón blanco y medias granas: una interpretación pixel art de la primera del Murcia.',
};

/** Selección que necesita el DLC del Murcia: Honduras, para Roberto «Macho» Figueroa. */
export const SELECCIONES_MURCIA = {
  Honduras: {
    camiseta: { c: '#ffffff', c2: '#0073cf', p: 'mangas' },
    pantalon: '#0073cf', medias: '#ffffff', colores: ['#ffffff', '#0073cf'],
  },
};

const GRANA = '#a6192e';
const BLANCO = '#ffffff';
const CREMA = '#f4e9d8';

/** La primera del Murcia: camiseta grana con ribete blanco, pantalón blanco y medias granas. */
const murcia = { c: GRANA, c2: BLANCO, p: 'cuello' };
const jugador = (nombre, posicion, rasgos, resto) => ({
  nombre, posicion, pack: 'murcia', ...rasgos, aspecto: { camiseta: murcia, pantalon: BLANCO, medias: GRANA, botas: '#1d1d1d', ...resto },
});

/**
 * Mismas reglas que los del Atleti (ver PERSONAJES en config.js): las estadísticas salen de la posición,
 * `mods` son pequeños retoques y el número de habilidades depende de la rareza (Común 8-9, Raro 10-11,
 * Épico 12-13 y Leyenda 14-16). Hay un común por posición para el equipo inicial del DLC.
 */
export const PERSONAJES_MURCIA = {
  // ---- Porteros ----
  murciajuanmi: jugador('Juanmi García', 'portero', {
    estilo: 'Portero con personalidad y reflejos, de los que sostienen al equipo en las tardes difíciles.', armaInicial: 'barrera', mods: { vida: 1.05 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'var', 'cabezazo', 'barrera', 'despeje', 'contragolpe', 'fueraDeJuego', 'ola'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#3b2a1e', e: 'raya' }, barba: '#3b2a1e', estiloBarba: 'corta', estatura: 'alta', cara: 'cuadrada',
    camiseta: { c: '#1d7a4f', c2: BLANCO, p: 'cuello' }, pantalon: '#1d7a4f', medias: '#1d7a4f', botas: '#ffffff', guantes: '#ffd84a',
  }),
  murcianotario: jugador('Antonio Notario', 'portero', {
    estilo: 'Portero sobrio y de la casa: pocas florituras y mucha colocación bajo palos.', armaInicial: 'cabezazo', mods: { vida: 0.98 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'cabezazo', 'barrera', 'despeje', 'ola'],
  }, {
    piel: '#e0ac84', pelo: { c: '#1a1410', e: 'rapado' }, barba: '#1a1410', estiloBarba: 'perilla',
    camiseta: { c: '#2d4a8a', c2: BLANCO, p: 'cuello' }, pantalon: '#2d4a8a', medias: '#2d4a8a', botas: '#111111', guantes: '#ffffff',
  }),

  // ---- Defensas ----
  murciajuanma: jugador('Juanma Valero', 'defensa', {
    estilo: 'Defensa de oficio: ordenado, fuerte al cruce y siempre bien colocado.', armaInicial: 'despeje', mods: { vida: 1.06, cuerpo: 1.08 },
    habilidades: ['bufanda', 'presion', 'cabezazo', 'entrada', 'despeje', 'tarjeta', 'balon', 'contragolpe'],
  }, {
    piel: '#e8bb94', pelo: { c: '#1a120c', e: 'corto' }, cejas: true, cara: 'cuadrada', complexion: 'ancha', botas: '#111111',
  }),
  murciavidana: jugador('Pepe Vidaña', 'defensa', {
    estilo: 'Defensa de carácter y colocación: seguro al cruce, contundente y siempre atento a la cobertura.', armaInicial: 'despeje', mods: { vida: 1.08, cuerpo: 1.1 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'var', 'entrada', 'cabezazo', 'barrera', 'despeje', 'contragolpe', 'balon', 'presion', 'ola', 'fueraDeJuego'],
  }, {
    piel: '#e8bb94', pelo: { c: '#3a2214', e: 'entradas' }, barba: '#3a2214', estiloBarba: 'corta', cara: 'fina', botas: '#111111',
  }),
  murciapacopena: jugador('Paco Peña', 'defensa', {
    estilo: 'Central de la tierra: anticipación, juego aéreo y un sentido del puesto enorme.', armaInicial: 'cabezazo', mods: { vida: 1.08 },
    habilidades: ['bufanda', 'fueraDeJuego', 'cabezazo', 'entrada', 'barrera', 'despeje', 'tarjeta', 'var', 'canonazo', 'balon', 'contragolpe', 'silbato'],
  }, {
    piel: '#e0ac84', pelo: { c: '#6a6a6a', e: 'entradas' }, barba: '#6a6a6a', estiloBarba: 'corta', edad: 'mayor', cara: 'fina', botas: '#ffffff',
  }),
  murciaalberto: jugador('Alberto González', 'defensa', {
    estilo: 'Central seguro en el cruce y fuerte en el juego aéreo, de los que ordenan la defensa.', armaInicial: 'entrada', mods: { vida: 1.04, cuerpo: 1.06 },
    habilidades: ['bufanda', 'presion', 'cabezazo', 'entrada', 'despeje', 'tarjeta', 'balon', 'contragolpe', 'barrera', 'var', 'fueraDeJuego'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#2b1b12', e: 'degradado' }, cejas: true, cara: 'cuadrada', complexion: 'delgada', estatura: 'alta', botas: '#111111',
  }),

  // ---- Mediocentros ----
  murciapedroleon: jugador('Pedro León', 'medio', {
    estilo: 'Talento y pegada desde la banda: faltas, centros y disparos que encienden la grada.', armaInicial: 'canonazo', mods: { disparo: 1.15 },
    habilidades: ['balon', 'canonazo', 'efecto', 'vaselina', 'volea', 'penalti', 'corner', 'pared', 'regate', 'cano', 'carambola', 'champions', 'chilena', 'bufanda', 'canticos'],
  }, {
    piel: '#e8bb94', pelo: { c: '#2e1c12', e: 'tupe' }, barba: 'rgba(46,28,18,0.5)', estiloBarba: 'corta', brazalete: true, botas: '#ff8a00',
  }),
  murciaacciari: jugador('José Luis Acciari', 'medio', {
    estilo: 'Pivote de garra y jerarquía: recupera, ordena y contagia al resto del equipo.', armaInicial: 'entrada', mods: { vida: 1.08, cuerpo: 1.12 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'var', 'entrada', 'cabezazo', 'barrera', 'contragolpe', 'balon', 'canonazo', 'volea', 'presion', 'champions', 'ola'],
  }, {
    piel: '#c68642', pelo: { c: '#111111', e: 'melena' }, barba: '#111111', estiloBarba: 'candado', cara: 'cuadrada', botas: '#111111',
  }),
  murciarichi: jugador('Richi', 'medio', {
    estilo: 'Mediocentro de equilibrio: toca de primeras, recupera y no pierde la posición.', armaInicial: 'pared', mods: { vel: 1.03 },
    habilidades: ['balon', 'efecto', 'pared', 'regate', 'cano', 'contragolpe', 'entrada', 'corner', 'volea'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#3a2214', e: 'rizado' }, gesto: 'sonrisa', complexion: 'ancha', botas: '#ff3b3b',
  }),

  // ---- Delanteros ----
  murciaivanalonso: jugador('Iván Alonso', 'delantero', {
    estilo: 'Delantero de área con olfato: remate de cabeza, desmarque y gol en cada balón dividido.', armaInicial: 'cabezazo', mods: { disparo: 1.1, cuerpo: 1.15 },
    habilidades: ['cabezazo', 'penalti', 'balon', 'canonazo', 'chilena', 'volea', 'vaselina', 'corner', 'carambola', 'contragolpe', 'pared', 'regate'],
  }, {
    piel: '#f2d4b0', pelo: { c: '#5a3a20', e: 'atras' }, barba: '#5a3a20', estiloBarba: 'completa', estatura: 'alta', complexion: 'ancha', botas: '#111111',
  }),
  murciakike: jugador('Kike García', 'delantero', {
    estilo: 'Delantero grande y peleón: gana el sitio, fija a los centrales y remata todo.', armaInicial: 'volea', mods: { disparo: 1.12, cuerpo: 1.1 },
    habilidades: ['canonazo', 'penalti', 'volea', 'chilena', 'vaselina', 'efecto', 'balon', 'corner', 'pared', 'contragolpe', 'regate', 'carambola'],
  }, {
    piel: '#e0ac84', pelo: { c: '#1e140d', e: 'gomina' }, barba: '#1e140d', estiloBarba: 'perilla', nariz: 'grande', botas: '#ffffff',
  }),
  murciaaquino: jugador('Daniel «Toro» Aquino', 'delantero', {
    estilo: 'Delantero argentino de área, con oficio y remate; una referencia del murcianismo y padre de Dani «Torito» Aquino.', armaInicial: 'canonazo', mods: { disparo: 1.12, cuerpo: 1.1 },
    habilidades: ['balon', 'canonazo', 'penalti', 'volea', 'chilena', 'vaselina', 'efecto', 'corner', 'carambola', 'contragolpe', 'pared', 'regate', 'cano', 'cabezazo', 'champions'],
  }, {
    piel: '#c68642', pelo: { c: '#1a1410', e: 'afro' }, barba: '#1a1410', estiloBarba: 'completa', cara: 'cuadrada', complexion: 'ancha', estatura: 'alta', botas: '#111111',
  }),
  murciafigueroa: jugador('Roberto «Macho» Figueroa', 'delantero', {
    estilo: 'Delantero hondureño de potencia y llegada al área, recordado por su etapa en el Murcia.', armaInicial: 'chilena', mods: { disparo: 1.1, vel: 1.05 },
    habilidades: ['balon', 'canonazo', 'penalti', 'volea', 'chilena', 'vaselina', 'efecto', 'corner', 'carambola', 'contragolpe', 'pared', 'regate', 'cano', 'cabezazo', 'ruleta'],
  }, {
    piel: '#8d5524', pelo: { c: '#16110d', e: 'rizado' }, barba: '#16110d', estiloBarba: 'candado', cara: 'redonda', complexion: 'ancha', estatura: 'normal', botas: '#ffffff',
  }),
  murciachando: jugador('Chando', 'delantero', {
    estilo: 'Delantero de los de antes: se deja la piel en cada presión y aparece en el área.', armaInicial: 'balon', mods: { vel: 1.04 },
    habilidades: ['balon', 'regate', 'pared', 'contragolpe', 'volea', 'vaselina', 'cabezazo', 'entrada'],
  }, {
    piel: '#e8bb94', pelo: { c: '#4a3320', e: 'largo' }, cejas: true, cara: 'cuadrada', botas: '#111111',
  }),
};

/** Ficha de cada jugador del Murcia: nacionalidad, época en el club y una breve descripción. */
export const FICHAS_MURCIA = {
  murciajuanmi: ['España', 'Etapa en el Murcia', 'Portero de reflejos y carácter que se ganó a la grada con paradas de las que levantan a un equipo.'],
  murcianotario: ['España', 'Etapa en el Murcia', 'Portero tranquilo y bien colocado, de los que transmiten seguridad a toda la defensa.'],
  murciajuanma: ['España', 'Etapa en el Murcia', 'Defensa de oficio y colocación, siempre atento al cruce y al balón dividido en el área.'],
  murciavidana: ['España', 'Etapa en el Murcia', 'Defensa de carácter y colocación, parte de una generación recordada en el murcianismo.'],
  murciapacopena: ['España', 'Etapa en el Murcia', 'Central de la casa y referencia del juego aéreo, con un sentido del puesto muy murcianista.'],
  murciaalberto: ['España', 'Etapa en el Murcia', 'Defensa central seguro en el cruce y fuerte en el juego aéreo, con oficio para ordenar la zaga.'],
  murciapedroleon: ['España', 'Etapa en el Murcia', 'Talento y golpeo de balón; un futbolista de banda que dejó huella en el murcianismo.'],
  murciaacciari: ['Argentina', 'Etapa en el Murcia', 'Mediocentro argentino de garra y jerarquía, referencia del centro del campo y del vestuario.'],
  murciarichi: ['España', 'Etapa en el Murcia', 'Mediocentro de equilibrio y trabajo silencioso, pieza útil para sostener al equipo.'],
  murciaivanalonso: ['Uruguay', 'Etapa en el Murcia', 'Delantero uruguayo de área, con olfato de gol y un remate de cabeza muy reconocible.'],
  murciakike: ['España', 'Etapa en el Murcia', 'Delantero corpulento y luchador, de los que fijan centrales y pelean cada balón.'],
  murciachando: ['España', 'Etapa en el Murcia', 'Delantero de intensidad y presión, siempre dispuesto a dejarse la piel por el equipo.'],
  murciaaquino: ['Argentina', 'Etapa en el Murcia', 'Delantero argentino de área, recordado en el murcianismo y padre de Dani «Torito» Aquino.'],
  murciafigueroa: ['Honduras', 'Etapa en el Murcia', 'Delantero hondureño de potencia y llegada al área, recordado por su etapa en el Murcia.'],
};

/** Rareza según lo que fue cada uno EN EL MURCIA (las leyendas son las más recordadas del murcianismo). */
export const RAREZA_MURCIA = {
  leyenda: ['murciapedroleon', 'murciaacciari', 'murciaaquino', 'murciafigueroa', 'murciavidana'],
  epico: ['murciajuanmi', 'murciapacopena', 'murciaivanalonso', 'murciakike'],
  raro: ['murciaalberto'],
  comun: ['murcianotario', 'murciajuanma', 'murciarichi', 'murciachando'],
};

/**
 * Entrenadores del Murcia. Usan los mismos dos tipos de ulti que los del Atleti (ver ulti.js):
 * `onda` (golpe en área y bonus de daño, como la del Cholo) y `furia` (recarga doble, velocidad e imán, como la de Luis).
 */
export const ENTRENADORES_MURCIA = {
  murciamariosimon: {
    nombre: 'Mario Simón', apodo: 'El estratega grana', pack: 'murcia',
    mult: { dano: 1.05, vida: 1, vel: 1.05, xp: 1 },
    resumen: '+5 % de daño y +5 % de velocidad.',
    ulti: {
      tipo: 'onda',
      nombre: '¡Vamos, Murcia!',
      descripcion: 'El equipo se crece: onda que daña y aparta a todos y +25 % de daño durante 6 s.',
      radio: 600, dano: 65, danoPorNivel: 2, empuje: 400, animo: 6, bonoDano: 1.25,
    },
    aspecto: {
      piel: '#e0ac84', pelo: { c: '#2b1b12', e: 'corto' }, cejas: true, gafas: true, gesto: 'serio', cara: 'fina',
      camiseta: { c: '#1c2430', c2: '#ffffff', p: 'traje' }, pantalon: '#1c2430', medias: '#1c2430', botas: '#0b0c10', corbata: GRANA, camisa: BLANCO,
    },
  },
  murciavidal: {
    nombre: 'David Vidal', apodo: 'El míster de la intensidad', pack: 'murcia',
    mult: { dano: 1, vida: 1.1, vel: 1, xp: 1.08 },
    resumen: '+10 % de vida y +8 % de experiencia.',
    ulti: {
      tipo: 'furia',
      nombre: 'Empuje grana',
      descripcion: 'La grada aprieta: durante 7 s tus armas recargan el doble de rápido, vas un 20 % más veloz y atraes la experiencia desde lejos.',
      duracion: 7, bonoVel: 1.2, iman: 3,
    },
    aspecto: {
      piel: '#f2c6a0', pelo: { c: '#6a4a2a', e: 'tupe' }, barba: '#6a4a2a', estiloBarba: 'corta', edad: 'mayor', cara: 'redonda',
      camiseta: { c: '#222222', c2: '#ffffff', p: 'traje' }, pantalon: '#222222', medias: '#222222', botas: '#1d1d1d', corbata: '#111111', camisa: '#d8d8d8',
    },
  },
};

/** Lemas de los entrenadores del Murcia para los consejos del menú (frases del juego, no citas textuales). */
export const LEMAS_MURCIA = {
  murciamariosimon: 'El equipo manda: si cada uno cumple su parte, la grada empuja sola.',
  murciavidal: 'La intensidad no se negocia: cada balón se pelea como si fuera el último.',
};

/** Equipaciones del Murcia (la primera es la grana de cada jugador). Cada una se desbloquea con un logro de LOGROS_MURCIA. */
export const EQUIPACIONES_MURCIA = {
  murciaSegunda: {
    nombre: 'Segunda del Murcia', descripcion: 'Blanca con detalles granas, una interpretación pixel art para las tardes grandes.', pack: 'murcia',
    kit: { camiseta: { c: '#ffffff', c2: GRANA, p: 'cuello' }, pantalon: GRANA, medias: '#ffffff' },
  },
  murciaTercera: {
    nombre: 'Tercera noche grana', descripcion: 'Negra con detalles dorados, un homenaje pixel art para las noches especiales.', pack: 'murcia',
    kit: { camiseta: { c: '#151515', c2: '#d4af37', p: 'cuello' }, pantalon: '#151515', medias: '#151515' },
  },
  murciaCentenario: {
    nombre: 'Centenario grana', descripcion: 'Verde, crema y oro: una interpretación pixel art inspirada en la especial de 2007/08.', pack: 'murcia',
    kit: { camiseta: { c: '#1f7a4d', c2: '#d4af37', p: 'banda' }, pantalon: CREMA, medias: '#1f7a4d' },
  },
};

const delMurcia = (clave) => Object.hasOwn(PERSONAJES_MURCIA, clave);
const conEntrenadorDelMurcia = (clave) => Object.hasOwn(ENTRENADORES_MURCIA, clave);

/**
 * Logros del Murcia, cada uno con un dato de contexto del club (mismo formato que LOGROS en logros.js).
 *
 * OJO con «Pedro León vs. Mourinho»: el cliente sí comprueba la identidad real del jefe (r.stats.jefes,
 * con entradas { clave, nombre, t, vivo }), pero la API de la partida no envía esa lista al servidor
 * (solo tiempo, nivel, jefes, bajas y logros). Por eso el servidor usa una comprobación plausible:
 * jugador correcto y jefes >= 2 (Mourinho es el segundo en ORDEN_JEFES). No es una validación
 * antitrampas completa; el issue 67 de resultados inventados queda fuera de este DLC.
 */
export const LOGROS_MURCIA = {
  murciaPedroLeonMourinho: {
    nombre: 'Pedro León vs. Mourinho', icono: 'calavera', como: 'Vence al jefe Mourinho en una partida con Pedro León.', pack: 'murcia',
    dato: 'Duelo ficticio del juego: Pedro León fue un referente del murcianismo y aquí se mide a un jefe legendario de la grada.',
    comprobar: (r) => r.personaje === 'murciapedroleon'
      && Array.isArray(r.stats?.jefes)
      && r.stats.jefes.some((j) => j?.clave === 'mourinho'),
    servidor: (r) => r.personaje === 'murciapedroleon' && r.jefes >= 2,
  },
  murciaOrgulloGrana: {
    nombre: 'Orgullo grana', icono: 'reloj', como: 'Aguanta 10 minutos con un jugador del Murcia.', pack: 'murcia',
    dato: 'El murcianismo se reconoce en una grada que empuja incluso en las tardes más complicadas.',
    comprobar: (r) => delMurcia(r.personaje) && r.tiempo >= 600,
    servidor: (r) => delMurcia(r.personaje) && r.tiempo >= 598,
    camiseta: 'murciaSegunda',
  },
  murciaNuevaCondomina: {
    nombre: 'Nueva Condomina', icono: 'pizarra', como: 'Vence a 3 jefes con un jugador y un entrenador del Murcia.', pack: 'murcia',
    dato: 'Nueva Condomina es la casa del murcianismo moderno: un escenario reconocible para una gesta del juego.',
    comprobar: (r) => delMurcia(r.personaje) && conEntrenadorDelMurcia(r.entrenador) && r.jefes >= 3,
    servidor: (r) => delMurcia(r.personaje) && conEntrenadorDelMurcia(r.entrenador) && r.jefes >= 3,
    camiseta: 'murciaTercera',
  },
  murciaMemoriaCentenario: {
    nombre: 'Memoria del centenario', icono: 'camiseta', como: 'Ten 8 jugadores del Murcia en tu plantilla.', tipo: 'club', pack: 'murcia',
    dato: 'La memoria grana se construye con generaciones de jugadores y aficionados que mantienen vivo el club.',
    club: (p) => Object.keys(p.jugadores).filter(delMurcia).length >= 8,
    camiseta: 'murciaCentenario',
  },
};
