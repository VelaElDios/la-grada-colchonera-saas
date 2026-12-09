// DLC «Selección Brasileña — A Canarinha»: jugadores históricos y actuales de las selecciones brasileñas,
// seleccionadores, equipaciones desbloqueables y logros de la Seleção.
// Es un pack más que se suma a los del Atleti, del Alba y del Murcia (config.js y logros.js lo mezclan con lo suyo):
// los rivales, los jefes, las armas y el equilibrio son los mismos para todos. Como el resto de las reglas,
// es lógica PURA y la carga también el servidor.
//
// No importa nada de config.js a propósito (config.js importa este fichero): solo define datos.
// Proyecto de aficionado: sin escudos, imágenes ni textos oficiales de la CBF; los muñecos son pixel art propio.
// Los datos de juego son decisiones de diseño subjetivas, no valoraciones deportivas oficiales ni una convocatoria actual.

export const PACK_BRASIL = {
  clave: 'brasil',
  nombre: 'Selección Brasileña',
  corto: 'Brasil',
  en: 'la Seleção',
  apodo: 'A Canarinha',
  colores: ['#ffd800', '#009c3b'],
  dlc: true,
  primera: 'Camiseta amarilla canarinha con cuello verde, pantalón azul y medias blancas: una interpretación pixel art de la Seleção.',
};

const AMARILLO = '#ffd800';
const VERDE = '#009c3b';
const AZUL = '#002776';
const BLANCO = '#ffffff';

/** La primera de Brasil: camiseta amarilla canarinha con cuello verde, pantalón azul y medias blancas. */
const canarinha = { c: AMARILLO, c2: VERDE, p: 'cuello' };
const jugador = (nombre, posicion, rasgos, resto) => ({
  nombre, posicion, pack: 'brasil', ...rasgos, aspecto: { camiseta: canarinha, pantalon: AZUL, medias: BLANCO, botas: '#1d1d1d', ...resto },
});

/**
 * Mismas reglas que los del Atleti (ver PERSONAJES en config.js): las estadísticas salen de la posición,
 * `mods` son pequeños retoques y el número de habilidades depende de la rareza (Común 8-9, Raro 10-11,
 * Épico 12-13 y Leyenda 14-16). Hay un común por posición para el equipo inicial al activar el DLC.
 */
export const PERSONAJES_BRASIL = {
  // ---- Porteros ----
  brasilmarcos: jugador('Marcos', 'portero', {
    estilo: 'Portero sobrio y valiente en las salidas: sostuvo la portería del pentacampeonato con paradas decisivas.', armaInicial: 'barrera', mods: { vida: 0.98, vel: 1.02 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'cabezazo', 'barrera', 'despeje', 'fueraDeJuego', 'ola'],
  }, {
    piel: '#e0ac84', pelo: { c: '#2b1b12', e: 'entradas' }, cejas: true, cara: 'redonda', estatura: 'alta', gesto: 'serio',
    camiseta: { c: '#0d6b5a', c2: AMARILLO, p: 'cuello' }, pantalon: '#111111', medias: '#0d6b5a', botas: '#ffffff', guantes: AMARILLO,
  }),
  brasilalisson: jugador('Alisson Becker', 'portero', {
    estilo: 'Guardameta imponente en el mano a mano y seguro con los pies, garantía en los torneos modernos de la Seleção.', armaInicial: 'barrera', mods: { vida: 1.04, cuerpo: 1.04 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'var', 'cabezazo', 'barrera', 'despeje', 'contragolpe', 'fueraDeJuego'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#4a3320', e: 'atras' }, barba: '#4a3320', estiloBarba: 'completa', estatura: 'alta', complexion: 'ancha', cara: 'cuadrada',
    camiseta: { c: '#1b1d24', c2: VERDE, p: 'cuello' }, pantalon: '#1b1d24', medias: '#1b1d24', botas: '#7cff4d', guantes: '#ffffff',
  }),
  brasiltaffarel: jugador('Cláudio Taffarel', 'portero', {
    estilo: 'Reflejos de acero y templo en las finales: el guardameta que sostuvo a Brasil en la gran cita de 1994.', armaInicial: 'despeje', mods: { vida: 1.08, vel: 1.02 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'var', 'cabezazo', 'barrera', 'despeje', 'entrada', 'contragolpe', 'fueraDeJuego', 'ola'],
  }, {
    piel: '#f4cba8', pelo: { c: '#c9a050', e: 'ondulado' }, cejas: true, cara: 'fina', gesto: 'grito',
    camiseta: { c: '#1f5fbf', c2: AMARILLO, p: 'mangas' }, pantalon: AZUL, medias: '#1f5fbf', botas: '#111111', guantes: '#ff8a00',
  }),

  // ---- Defensas ----
  brasilmarquinhos: jugador('Marquinhos', 'defensa', {
    estilo: 'Central rápido y limpio al corte: anticipa, ordena la zaga y saca el balón jugado con calma.', armaInicial: 'despeje', mods: { vida: 1.02, vel: 1.03 },
    habilidades: ['bufanda', 'cabezazo', 'entrada', 'barrera', 'despeje', 'fueraDeJuego', 'presion', 'contragolpe', 'balon'],
  }, {
    piel: '#d9a77a', pelo: { c: '#1a1410', e: 'degradado' }, barba: 'rgba(26,20,16,0.45)', estiloBarba: 'corta', cara: 'fina', complexion: 'delgada', botas: '#4aa8ff',
  }),
  brasillucio: jugador('Lúcio', 'defensa', {
    estilo: 'Central poderoso por arriba y al choque, capaz de cruzar todo el campo en conducción.', armaInicial: 'cabezazo', mods: { vida: 1.08, cuerpo: 1.1 },
    habilidades: ['bufanda', 'presion', 'cabezazo', 'entrada', 'barrera', 'despeje', 'tarjeta', 'var', 'fueraDeJuego', 'balon', 'contragolpe'],
  }, {
    piel: '#e0ac84', pelo: { c: '#2b1b12', e: 'rapado' }, cejas: true, gesto: 'ceno', estatura: 'alta', complexion: 'ancha', cara: 'cuadrada', botas: '#ffffff',
  }),
  brasilcafu: jugador('Cafú', 'defensa', {
    estilo: 'Lateral derecho incansable con recorrido infinito: defiende, dobla por banda y empuja a todo el equipo.', armaInicial: 'entrada', mods: { vel: 1.08, vida: 1.04 },
    habilidades: ['bufanda', 'presion', 'entrada', 'cabezazo', 'barrera', 'despeje', 'regate', 'pared', 'contragolpe', 'balon', 'efecto', 'corner', 'ola'],
  }, {
    piel: '#7a4a26', pelo: { c: '#111111', e: 'corto' }, brazalete: true, dientes: true, cara: 'cuadrada', botas: '#111111',
  }),
  brasilrobertocarlos: jugador('Roberto Carlos', 'defensa', {
    estilo: 'Lateral zurdo explosivo con uno de los cañonazos con efecto más potentes de la historia del fútbol.', armaInicial: 'canonazo', mods: { vel: 1.1, disparo: 1.25, vida: 1.02 },
    habilidades: ['bufanda', 'entrada', 'cabezazo', 'despeje', 'barrera', 'canonazo', 'efecto', 'corner', 'balon', 'volea', 'vaselina', 'regate', 'pared', 'contragolpe', 'presion'],
  }, {
    piel: '#8d5524', pelo: { c: '#16110d', e: 'calvo' }, estatura: 'baja', complexion: 'ancha', cara: 'redonda', gesto: 'sonrisa', botas: '#ff8a00',
  }),

  // ---- Mediocentros ----
  brasilpaqueta: jugador('Lucas Paquetá', 'medio', {
    estilo: 'Mediocentro creativo con toque, paredes cortas y desparpajo para romper líneas con regates.', armaInicial: 'pared', mods: { vel: 1.03, disparo: 1.02 },
    habilidades: ['balon', 'efecto', 'pared', 'regate', 'cano', 'ruleta', 'contragolpe', 'volea', 'entrada'],
  }, {
    piel: '#e8bb94', pelo: { c: '#1a1410', e: 'tupe' }, barba: '#1a1410', estiloBarba: 'corta', gesto: 'sonrisa', tatuaje: '#2a2a40', botas: '#ff3bd4',
  }),
  brasilcasemiro: jugador('Casemiro', 'medio', {
    estilo: 'Pivote infranqueable: corta, protege a los centrales y suelta disparos potentes desde la frontal.', armaInicial: 'entrada', mods: { vida: 1.08, cuerpo: 1.12 },
    habilidades: ['bufanda', 'presion', 'entrada', 'cabezazo', 'barrera', 'despeje', 'tarjeta', 'silbato', 'balon', 'canonazo', 'contragolpe'],
  }, {
    piel: '#c68642', pelo: { c: '#111111', e: 'rapado' }, cara: 'redonda', complexion: 'ancha', cejas: true, gesto: 'serio', botas: '#111111',
  }),
  brasilsocrates: jugador('Sócrates', 'medio', {
    estilo: 'El Doctor del balón: elegancia, taconazos, visión total y liderazgo de la inolvidable selección de 1982.', armaInicial: 'pared', mods: { disparo: 1.08, vida: 1.03 },
    habilidades: ['balon', 'efecto', 'pared', 'regate', 'cano', 'ruleta', 'vaselina', 'volea', 'corner', 'canonazo', 'canticos', 'ola'],
  }, {
    piel: '#c68642', pelo: { c: '#16110d', e: 'afro' }, barba: '#16110d', estiloBarba: 'completa', cinta: AMARILLO, brazalete: true, estatura: 'alta', complexion: 'delgada', cara: 'fina', botas: '#111111',
  }),
  brasilkaka: jugador('Kaká', 'medio', {
    estilo: 'Conducción vertiginosa a zancadas y golpeo limpio: arranca desde el centro y llega solo al área.', armaInicial: 'balon', mods: { vel: 1.08, disparo: 1.1 },
    habilidades: ['balon', 'efecto', 'canonazo', 'volea', 'vaselina', 'penalti', 'pared', 'regate', 'cano', 'contragolpe', 'ruleta', 'corner', 'champions'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#2e1c12', e: 'corto' }, edad: 'joven', gesto: 'sonrisa', cara: 'fina', estatura: 'alta', complexion: 'delgada', botas: '#ffffff',
  }),
  brasilronaldinho: jugador('Ronaldinho Gaúcho', 'medio', {
    estilo: 'Fantasía pura con la pelota: caños, elásticas, vaselinas y una sonrisa capaz de parar cualquier estadio.', armaInicial: 'cano', mods: { vel: 1.06, disparo: 1.12 },
    habilidades: ['balon', 'efecto', 'vaselina', 'chilena', 'volea', 'canonazo', 'corner', 'penalti', 'pared', 'regate', 'cano', 'ruleta', 'contragolpe', 'carambola', 'ola'],
  }, {
    piel: '#a86a3c', pelo: { c: '#141010', e: 'melena' }, cinta: VERDE, dientes: true, cara: 'fina', botas: '#ffd800',
  }),

  // ---- Delanteros ----
  brasilraphinha: jugador('Raphinha', 'delantero', {
    estilo: 'Extremo vertical y eléctrico: desborda por fuera, recorta hacia dentro y dispara con rosca.', armaInicial: 'balon', mods: { vel: 1.06, disparo: 1.04 },
    habilidades: ['balon', 'efecto', 'volea', 'vaselina', 'pared', 'regate', 'contragolpe', 'cano', 'carambola'],
  }, {
    piel: '#b07040', pelo: { c: '#16110d', e: 'degradado', c2: '#d9b24c' }, barba: '#16110d', estiloBarba: 'perilla', complexion: 'delgada', pendiente: AMARILLO, botas: '#00c2a8',
  }),
  brasilrivaldo: jugador('Rivaldo', 'delantero', {
    estilo: 'Zurdo letal de chilenas, faltas con rosca y disparos lejanos que deciden eliminatorias enteras.', armaInicial: 'chilena', mods: { disparo: 1.14, vida: 0.98 },
    habilidades: ['balon', 'efecto', 'canonazo', 'chilena', 'volea', 'vaselina', 'penalti', 'corner', 'pared', 'regate', 'carambola'],
  }, {
    piel: '#8d5524', pelo: { c: '#111111', e: 'corto' }, nariz: 'grande', cara: 'fina', estatura: 'alta', complexion: 'delgada', cejas: true, botas: '#ffffff',
  }),
  brasilromario: jugador('Romário', 'delantero', {
    estilo: 'O Baixinho: genio del área pequeña, definición con puntera y vaselinas imposibles ante cualquier defensa.', armaInicial: 'vaselina', mods: { disparo: 1.15, vel: 1.04 },
    habilidades: ['balon', 'efecto', 'vaselina', 'volea', 'penalti', 'chilena', 'canonazo', 'carambola', 'pared', 'regate', 'cano', 'contragolpe', 'ruleta'],
  }, {
    piel: '#a56a3c', pelo: { c: '#141010', e: 'rizado' }, estatura: 'baja', gesto: 'chulo', cara: 'redonda', botas: '#111111',
  }),
  brasilgarrincha: jugador('Garrincha', 'delantero', {
    estilo: 'La Alegría del Pueblo: regate imparable por la derecha, fintas interminables y fantasía bicampeona.', armaInicial: 'regate', mods: { vel: 1.1, disparo: 1.08 },
    habilidades: ['balon', 'efecto', 'vaselina', 'volea', 'chilena', 'canonazo', 'corner', 'carambola', 'pared', 'regate', 'cano', 'ruleta', 'contragolpe', 'canticos', 'ola'],
  }, {
    piel: '#c68642', pelo: { c: '#1a1410', e: 'raya' }, estatura: 'baja', gesto: 'sonrisa', cara: 'cuadrada', botas: '#111111',
  }),
  brasilronaldo: jugador('Ronaldo Nazário', 'delantero', {
    estilo: 'O Fenômeno: arrancada demoledora, bicicletas a máxima velocidad y gol con las dos piernas.', armaInicial: 'volea', mods: { vel: 1.08, disparo: 1.16, cuerpo: 1.1 },
    habilidades: ['balon', 'efecto', 'canonazo', 'volea', 'chilena', 'vaselina', 'penalti', 'corner', 'carambola', 'pared', 'regate', 'cano', 'ruleta', 'contragolpe', 'cabezazo', 'bengala'],
  }, {
    piel: '#b07040', pelo: { c: '#111111', e: 'rapado' }, dientes: true, cara: 'redonda', complexion: 'ancha', cejas: true, botas: '#4aa8ff',
  }),
  brasilpele: jugador('Pelé', 'delantero', {
    estilo: 'O Rei: lo dominaba todo —chilenas, cabezazos, regates, visión y gol— en tres Mundiales conquistados.', armaInicial: 'chilena', mods: { disparo: 1.15, vel: 1.07, vida: 1.06 },
    habilidades: ['balon', 'efecto', 'canonazo', 'volea', 'chilena', 'vaselina', 'penalti', 'corner', 'carambola', 'cabezazo', 'pared', 'regate', 'cano', 'ruleta', 'contragolpe', 'ola'],
  }, {
    piel: '#5e3a1e', pelo: { c: '#111111', e: 'rizado' }, brazalete: true, gesto: 'sonrisa', cara: 'cuadrada', botas: '#111111',
  }),
};

/** Ficha de cada jugador de la Seleção: nacionalidad, etapa en la selección y una breve descripción. */
export const FICHAS_BRASIL = {
  brasilmarcos: ['Brasil', 'Penta 2002', 'Portero titular de la Brasil campeona en Corea y Japón 2002, recordado por sus intervenciones clave en las eliminatorias.'],
  brasilalisson: ['Brasil', 'Seleção actual', 'Guardameta referente de la Brasil moderna y campeón de la Copa América 2019, muy fiable en el uno contra uno.'],
  brasiltaffarel: ['Brasil', 'Tetra 1994', 'Portero campeón del mundo en Estados Unidos 1994 y protagonista en tandas decisivas bajo los palos de la Canarinha.'],
  brasilmarquinhos: ['Brasil', 'Seleção actual', 'Defensa central y capitán de la generación reciente de Brasil, campeón de la Copa América 2019 y pilar de la zaga.'],
  brasillucio: ['Brasil', 'Penta 2002', 'Central corpulento y competitivo, campeón del mundo en 2002 y capitán en la Copa Confederaciones de 2009.'],
  brasilcafu: ['Brasil', 'Tetra 94 · Penta 02', 'Capitán que levantó la quinta estrella en 2002 y único futbolista en disputar tres finales consecutivas del Mundial.'],
  brasilrobertocarlos: ['Brasil', 'Penta 2002', 'Lateral izquierdo legendario de la Seleção, famoso por su velocidad incansable y sus disparos imposibles a balón parado.'],
  brasilpaqueta: ['Brasil', 'Seleção actual', 'Centrocampista creativo de la selección brasileña actual, especialista en asociarse en corto y aparecer desde segunda línea.'],
  brasilcasemiro: ['Brasil', 'Seleção 2018-2024', 'Mediocentro defensivo campeón de la Copa América 2019, encargado de dar equilibrio, fuerza y liderazgo al centro del campo.'],
  brasilsocrates: ['Brasil', 'Selección de 1982', 'Capitán y cerebro de la mágica Brasil de España 1982, símbolo eterno del juego asociativo, elegante y sin complejos.'],
  brasilkaka: ['Brasil', 'Penta 2002 · Balón de Oro', 'Mediapunta campeón del mundo en 2002 y Balón de Oro en 2007, célebre por sus arrancadas eléctricas con balón controlado.'],
  brasilronaldinho: ['Brasil', 'Penta 2002', 'Genio del regate y la fantasía, campeón mundial en 2002 y rostro universal del joga bonito con la camiseta amarilla.'],
  brasilraphinha: ['Brasil', 'Seleção actual', 'Extremo desequilibrante de la selección brasileña contemporánea, muy peligroso a campo abierto y en el golpeo con efecto.'],
  brasilrivaldo: ['Brasil', 'Penta 2002', 'Zurdo determinante en el pentacampeonato de 2002 y en la Copa América 1999, autor de remates acrobáticos inolvidables.'],
  brasilromario: ['Brasil', 'Tetra 1994', 'Mejor jugador del Mundial de 1994 y delantero letal dentro del área, dueño de una definición fría e inconfundible.'],
  brasilgarrincha: ['Brasil', 'Bicampeón 58 · 62', 'Extremo derecho inolvidable de las selecciones campeonas de 1958 y 1962, figura clave del segundo título mundial brasileño.'],
  brasilronaldo: ['Brasil', 'Tetra 94 · Penta 02', 'Máximo goleador del Mundial de 2002 y autor de los dos tantos de la final de Yokohama, icono absoluto del ataque brasileño.'],
  brasilpele: ['Brasil', 'Tricampeón 58 · 62 · 70', 'Único futbolista campeón de tres Mundiales (1958, 1962 y 1970), emblema eterno de la camiseta número diez de Brasil.'],
};

/** Rareza según el peso histórico de cada jugador en las selecciones brasileñas. */
export const RAREZA_BRASIL = {
  leyenda: ['brasilpele', 'brasilronaldo', 'brasilronaldinho', 'brasilgarrincha', 'brasilrobertocarlos'],
  epico: ['brasiltaffarel', 'brasilcafu', 'brasilsocrates', 'brasilkaka', 'brasilromario'],
  raro: ['brasilalisson', 'brasillucio', 'brasilcasemiro', 'brasilrivaldo'],
  comun: ['brasilmarcos', 'brasilmarquinhos', 'brasilpaqueta', 'brasilraphinha'],
};

/**
 * Seleccionadores de Brasil. Usan los mismos dos tipos de ulti que los del Atleti (ver ulti.js):
 * `onda` (golpe en área y bonus de daño) y `furia` (recarga doble, velocidad e imán).
 */
export const ENTRENADORES_BRASIL = {
  brasilzagallo: {
    nombre: 'Mário Zagallo', apodo: 'O Velho Lobo', pack: 'brasil',
    mult: { dano: 1.06, vida: 1.04, vel: 1.02, xp: 1 },
    resumen: '+6 % de daño, +4 % de vida y +2 % de velocidad.',
    ulti: {
      tipo: 'onda',
      nombre: '¡Joga Bonito!',
      descripcion: 'Fútbol arte de 1970: onda dorada que daña y aparta a todos y +25 % de daño durante 6 s.',
      radio: 620, dano: 68, danoPorNivel: 2, empuje: 410, animo: 6, bonoDano: 1.25,
    },
    aspecto: {
      piel: '#e8bb94', pelo: { c: '#d8d8d8', e: 'corto' }, gafas: true, edad: 'mayor', gesto: 'sonrisa', cara: 'fina',
      camiseta: { c: AZUL, c2: AMARILLO, p: 'traje' }, pantalon: AZUL, medias: AZUL, botas: '#111111', corbata: VERDE, camisa: BLANCO,
    },
  },
  brasilscolari: {
    nombre: 'Luiz Felipe Scolari', apodo: 'Felipão', pack: 'brasil',
    mult: { dano: 1.02, vida: 1.08, vel: 1.02, xp: 1.08 },
    resumen: '+8 % de vida, +8 % de experiencia y +2 % de daño y velocidad.',
    ulti: {
      tipo: 'furia',
      nombre: '¡Pentacampeones!',
      descripcion: 'La torcida aprieta: durante 7 s tus armas recargan el doble de rápido, vas un 22 % más veloz y atraes la experiencia desde lejos.',
      duracion: 7, bonoVel: 1.22, iman: 3,
    },
    aspecto: {
      piel: '#f2c6a0', pelo: { c: '#b8b8b8', e: 'raya' }, barba: '#9a9a9a', estiloBarba: 'corta', edad: 'mayor', cejas: true, gesto: 'ceno', cara: 'cuadrada', complexion: 'ancha',
      camiseta: { c: '#0b5d2a', c2: AMARILLO, p: 'traje' }, pantalon: '#161b22', medias: '#161b22', botas: '#111111', corbata: AMARILLO, camisa: '#f4f4f4',
    },
  },
};

/** Lemas de los seleccionadores brasileños para los consejos del menú (frases del juego, no citas textuales). */
export const LEMAS_BRASIL = {
  brasilzagallo: 'El talento gana partidos, pero jugar en equipo con alegría gana Mundiales.',
  brasilscolari: 'En un Mundial se juega con cabeza fría, corazón caliente y la torcida detrás.',
};

/** Equipaciones desbloqueables de Brasil (la primera es la canarinha de cada jugador). Cada una sale de un logro de LOGROS_BRASIL. */
export const EQUIPACIONES_BRASIL = {
  brasilAzul58: {
    nombre: 'Segunda azul 1958', descripcion: 'Azul cobalto con cuello blanco y pantalón blanco: homenaje pixel art a la final de Suecia 1958.', pack: 'brasil',
    kit: { camiseta: { c: AZUL, c2: BLANCO, p: 'cuello' }, pantalon: BLANCO, medias: AZUL },
  },
  brasilBlanca50: {
    nombre: 'Blanca clásica', descripcion: 'Camiseta blanca con cuello azul y pantalón azul, inspirada en las primeras selecciones brasileñas.', pack: 'brasil',
    kit: { camiseta: { c: BLANCO, c2: AZUL, p: 'cuello' }, pantalon: AZUL, medias: BLANCO },
  },
  brasilPenta: {
    nombre: 'Edición Pentacampeona', descripcion: 'Verde esmeralda con banda amarilla canarinha y pantalón azul para celebrar las cinco estrellas.', pack: 'brasil',
    kit: { camiseta: { c: VERDE, c2: AMARILLO, p: 'banda' }, pantalon: AZUL, medias: VERDE },
  },
};

const delBrasil = (clave) => Object.hasOwn(PERSONAJES_BRASIL, clave);
const conEntrenadorDeBrasil = (clave) => Object.hasOwn(ENTRENADORES_BRASIL, clave);

/**
 * Logros de la Selección Brasileña, cada uno con un dato histórico de la Seleção (mismo formato que LOGROS en logros.js).
 *
 * En «Superclásico sudamericano», el cliente comprueba la identidad real del jefe en `r.stats.jefes` (`clave === 'messi'`).
 * Como la API de fin de partida no recibe `stats.jefes` para logros, el servidor usa una comprobación plausible:
 * jugador de Brasil y `jefes >= 2` (Messi tiene `desde: 1`, así que puede salir a partir del segundo jefe).
 */
export const LOGROS_BRASIL = {
  brasilSuperclasico: {
    nombre: 'Superclásico sudamericano', icono: 'calavera', como: 'Vence al jefe Leo Messi en una partida con un jugador de la Selección Brasileña.', pack: 'brasil',
    dato: 'Brasil y Argentina protagonizan una de las rivalidades más célebres del fútbol internacional, con finales históricas en Sudamérica.',
    comprobar: (r) => delBrasil(r.personaje)
      && Array.isArray(r.stats?.jefes)
      && r.stats.jefes.some((j) => j?.clave === 'messi'),
    servidor: (r) => delBrasil(r.personaje) && r.jefes >= 2,
  },
  brasilEstocolmo58: {
    nombre: 'Estocolmo 1958', icono: 'reloj', como: 'Aguanta 10 minutos con un jugador de la Selección Brasileña.', pack: 'brasil',
    dato: 'En la final del Mundial de 1958 frente a Suecia, Brasil vistió de azul y conquistó la primera de sus cinco Copas del Mundo.',
    comprobar: (r) => delBrasil(r.personaje) && r.tiempo >= 600,
    servidor: (r) => delBrasil(r.personaje) && r.tiempo >= 598,
    camiseta: 'brasilAzul58',
  },
  brasilJogaBonito: {
    nombre: 'Joga Bonito', icono: 'pizarra', como: 'Vence a 3 jefes en una partida con un jugador y un seleccionador de Brasil.', pack: 'brasil',
    dato: 'Las generaciones brasileñas del 70, 82, 94 y 2002 convirtieron el regate, la pared y el disparo lejano en sello del fútbol arte.',
    comprobar: (r) => delBrasil(r.personaje) && conEntrenadorDeBrasil(r.entrenador) && r.jefes >= 3,
    servidor: (r) => delBrasil(r.personaje) && conEntrenadorDeBrasil(r.entrenador) && r.jefes >= 3,
    camiseta: 'brasilBlanca50',
  },
  brasilPentacampeona: {
    nombre: 'Selección Pentacampeona', icono: 'trofeo', como: 'Ten 10 jugadores de la Selección Brasileña en tu plantilla.', tipo: 'club', pack: 'brasil',
    dato: 'Brasil es la única selección con cinco títulos mundiales (1958, 1962, 1970, 1994 y 2002), forjados por varias generaciones de leyendas.',
    club: (p) => Object.keys(p.jugadores).filter(delBrasil).length >= 10,
    camiseta: 'brasilPenta',
  },
};
