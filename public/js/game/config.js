// Datos de equilibrio del juego: todo lo que se puede "tocar" para retocar la dificultad está aquí.
// Proyecto de aficionado sin relación oficial con ningún club ni jugador: los dibujos son originales
// (muñecos «chibi» de píxeles) y no se usan escudos ni imágenes oficiales.
import {
  PACK_ALBA, PERSONAJES_ALBA, FICHAS_ALBA, RAREZA_ALBA, ENTRENADORES_ALBA, SELECCIONES_ALBA,
} from './pack-alba.js';
import {
  PACK_MURCIA, PERSONAJES_MURCIA, FICHAS_MURCIA, RAREZA_MURCIA, ENTRENADORES_MURCIA, SELECCIONES_MURCIA,
} from './pack-murcia.js';
import {
  PACK_BRASIL, PERSONAJES_BRASIL, FICHAS_BRASIL, RAREZA_BRASIL, ENTRENADORES_BRASIL,
} from './pack-brasil.js';

export const MUNDO = {
  duracionOleada: 30, // segundos por oleada
  distanciaAparicion: 470, // los enemigos aparecen fuera de la pantalla, a esta distancia del jugador
  distanciaDescarte: 900, // si un enemigo se queda atrás, se recoloca delante
  distanciaDescarteJefe: 1600, // los jefes también, pero más lejos (fuera de cualquier pantalla): si no, se quedaban perdidos
  atasco: 5, // segundos sin avanzar (lejos de ti) para dar por atascado a un rival o a un jefe y recolocarlo
  distanciaAtasco: 450, // ...siempre que esté a más de esta distancia (no se recoloca a quien tienes delante)
  maxEnemigos: 320,
  maxGemas: 450,
  paso: 1 / 60, // tamaño del paso de simulación
  velRivales: 1.2, // multiplicador global de la velocidad de todos los rivales
};

// Cámara en 3/4: el suelo se ve algo más aplastado que un plano cenital puro y los muñecos se quedan de pie.
export const CAMARA = {
  inclinacion: 0.8, // 1 = cenital puro; menos = más inclinada
  suavizado: 8, // cuánto tarda la cámara en alcanzarte (mayor = más pegada)
  adelanto: 70, // la cámara mira un poco hacia donde corres (a ritmo máximo)
  profundidad: 0.14, // los de abajo en pantalla se ven un poco más grandes
};

// Cómo se siente el movimiento: el jugador acelera y frena con algo de inercia.
export const FISICA = { aceleracion: 15, frenada: 22 };

// Moverse tiene premio y quedarse quieto, castigo: el «ritmo» sube mientras corres y baja cuando paras.
export const MOVIMIENTO = {
  rampa: 1.1, // segundos corriendo seguidos para llegar al ritmo máximo
  caida: 0.7, // segundos parado para perderlo del todo
  bonoDano: 0.25, // +25 % de daño con el ritmo al máximo
  bonoXp: 0.2, // +20 % de experiencia con el ritmo al máximo
  cargaUlti: 0.005, // puntos de ulti por unidad de mundo recorrida
  quietoPresion: 1.5, // segundos parado hasta que la grada rival aprieta
  presionVel: 1.35, // los rivales cercanos corren un 35 % más si estás quieto
  presionRadio: 440,
};

// Campo infinito generado con ruido (como un mundo de Minecraft): cada partida es un mundo distinto, pero el
// mismo para una semilla. Un «distrito» (ruido de baja frecuencia) decide si cada parcela es estadio, plaza con
// tiendas, campo de entrenamiento, parque o prado; otro ruido levanta mesetas con escaleras; otro decide dónde
// hay barro, por dónde pasa un camino y dónde llueve. Todo se mezcla con continuidad: nada va pegado a trozos.
/**
 * Con el terreno se choca con los pies: en la vista 3/4 el muñeco se dibuja de pie sobre su sombra, así que la
 * colisión es un círculo `alto`·r por debajo del centro y de radio `radio`·r (encaja con lo que se ve).
 */
export const PIES = { alto: 1.15, radio: 0.8 };

/**
 * Dónde se le puede dar a un muñeco con un balón (o con algo que vuela, como los banderines). Los muñecos chibi
 * de 32×32 se dibujan con `alto` = 3,1·r de pie sobre sus pies (render.js), así que en pantalla el muñeco queda
 * casi entero POR ENCIMA de (x, y): la cabeza, enorme, sobresalía del círculo de radio r y los balones la
 * atravesaban sin hacer nada. Son dos círculos (en unidades de r, `y` hacia abajo): la cabeza y el cuerpo.
 */
export const CUERPO = {
  cabeza: { y: -1.2, radio: 1.1 },
  tronco: { y: 0.75, radio: 0.95 },
};

export const TERRENO = {
  celda: 640, // una parcela por celda
  baldosa: 80, // las alturas van por baldosas (bloques)
  barro: 0.5, // multiplicador de tu velocidad dentro del barro
  lluvia: 1.7, // multiplicador de la velocidad de los balones (tuyos y de los rivales) bajo la lluvia
  claroInicial: 320, // radio alrededor del inicio sin obstáculos
  escalaDistrito: 2600, // tamaño de los barrios (estadios, entrenamiento, parques, prados)
  escalaAltura: 1100, // tamaño de las mesetas
  escalaHumedad: 700, // charcos de barro
  escalaNubes: 650, // zonas de lluvia
  escalaBosque: 900, // arboledas
  umbralBarro: 0.87,
  umbralLluvia: 0.86,
  alturas: [0.67, 0.84], // ruido de altura para subir a nivel 1 y 2
  frente: 36, // fondo del talud que se ve de frente (cara sur de una meseta)
  borde: 12, // grosor de los taludes laterales
  cadaEscalera: 6, // cada cuántas baldosas de borde hay una escalera (de 2 baldosas de ancho)
};

/**
 * Ambientes: cada 5 minutos la partida «cambia de pantalla». El mapa es el mismo, pero cambia la decoración,
 * los colores, la luz y la afición; y los rivales salen más fuertes (`fuerza`, sobre lo que ya crecen con el tiempo).
 * En la final del Mundial todos visten la camiseta de su selección.
 */
export const AMBIENTES = [
  { clave: 'inicio', nombre: 'Partido de pretemporada', lugar: 'Ciudad deportiva, a mediodía', desde: 0, fuerza: 1, color: '#4ade80' },
  { clave: 'copa', nombre: 'Final de la Copa del Rey', lugar: 'Estadio neutral, tarde de sol', desde: 5, fuerza: 1.08, color: '#ffc400' },
  { clave: 'liga', nombre: 'Final de Liga', lugar: 'Última jornada, al atardecer', desde: 10, fuerza: 1.18, color: '#ff8a3c' },
  { clave: 'champions', nombre: 'Final de la Champions', lugar: 'Noche europea bajo los focos', desde: 15, fuerza: 1.36, color: '#7fb0ff' },
  { clave: 'mundial', nombre: 'Final del Mundial', lugar: 'Con la camiseta de tu selección', desde: 20, fuerza: 1.62, color: '#ffd166' },
];
/** Cuánto más fuertes salen los rivales en el ambiente del minuto `m`: vida ×fuerza y daño algo menos. */
export const fuerzaAmbiente = (m) => {
  const f = AMBIENTES[ambienteDe(m)].fuerza;
  return { vida: f, dano: 1 + (f - 1) * 0.75 };
};
/** Índice del ambiente para un minuto de partida. */
export const ambienteDe = (minutos) => {
  let i = 0;
  AMBIENTES.forEach((a, k) => { if (minutos >= a.desde) i = k; });
  return i;
};

/** Camisetas de las selecciones (para la final del Mundial) y colores de su afición. */
export const SELECCIONES = {
  'España': { camiseta: { c: '#c60b1e', c2: '#ffc400', p: 'cuello' }, pantalon: '#1b2a5c', medias: '#c60b1e', colores: ['#c60b1e', '#ffc400'] },
  Argentina: { camiseta: { c: '#75aadb', c2: '#ffffff', p: 'franjas' }, pantalon: '#1b1b1b', medias: '#ffffff', colores: ['#75aadb', '#ffffff'] },
  Uruguay: { camiseta: { c: '#5cb8e6', c2: '#ffffff', p: 'cuello' }, pantalon: '#111111', medias: '#111111', colores: ['#5cb8e6', '#ffffff'] },
  Francia: { camiseta: { c: '#1d2b6b', c2: '#ffffff', p: 'cuello' }, pantalon: '#ffffff', medias: '#c8102e', colores: ['#1d2b6b', '#ffffff', '#c8102e'] },
  Eslovenia: { camiseta: { c: '#ffffff', c2: '#1b6ec2', p: 'mangas' }, pantalon: '#ffffff', medias: '#1b6ec2', colores: ['#ffffff', '#1b6ec2', '#2fa84f'] },
  'Corea del Sur': { camiseta: { c: '#e30613', c2: '#1b2a5c', p: 'cuello' }, pantalon: '#1b2a5c', medias: '#e30613', colores: ['#e30613', '#ffffff', '#1b2a5c'] },
  Nigeria: { camiseta: { c: '#0a8f4a', c2: '#ffffff', p: 'mangas' }, pantalon: '#0a8f4a', medias: '#0a8f4a', colores: ['#0a8f4a', '#ffffff'] },
  Brasil: { camiseta: { c: '#ffd800', c2: '#0a8f4a', p: 'cuello' }, pantalon: '#1f4fbf', medias: '#ffffff', colores: ['#ffd800', '#0a8f4a', '#1f4fbf'] },
  Colombia: { camiseta: { c: '#ffd800', c2: '#1f3f8f', p: 'cuello' }, pantalon: '#1f3f8f', medias: '#e30613', colores: ['#ffd800', '#1f3f8f', '#e30613'] },
  Croacia: { camiseta: { c: '#ffffff', c2: '#e30613', p: 'cuadros' }, pantalon: '#ffffff', medias: '#1f3f8f', colores: ['#e30613', '#ffffff', '#1f3f8f'] },
  'Bélgica': { camiseta: { c: '#c8102e', c2: '#111111', p: 'cuello' }, pantalon: '#c8102e', medias: '#c8102e', colores: ['#111111', '#ffd800', '#c8102e'] },
  Inglaterra: { camiseta: { c: '#ffffff', c2: '#1b2a5c', p: 'cuello' }, pantalon: '#1b2a5c', medias: '#ffffff', colores: ['#ffffff', '#c8102e'] },
  Montenegro: { camiseta: { c: '#c8102e', c2: '#d4af37', p: 'cuello' }, pantalon: '#c8102e', medias: '#c8102e', colores: ['#c8102e', '#d4af37'] },
  Ghana: { camiseta: { c: '#ffffff', c2: '#111111', p: 'cuello' }, pantalon: '#ffffff', medias: '#ffffff', colores: ['#c8102e', '#ffd800', '#0a8f4a'] },
  Serbia: { camiseta: { c: '#c8102e', c2: '#1b2a5c', p: 'cuello' }, pantalon: '#1b2a5c', medias: '#ffffff', colores: ['#c8102e', '#1b2a5c', '#ffffff'] },
  Portugal: { camiseta: { c: '#a3151f', c2: '#0a6b3a', p: 'cuello' }, pantalon: '#0a6b3a', medias: '#a3151f', colores: ['#a3151f', '#0a6b3a', '#ffd800'] },
  Alemania: { camiseta: { c: '#ffffff', c2: '#111111', p: 'cuello' }, pantalon: '#111111', medias: '#ffffff', colores: ['#111111', '#c8102e', '#ffc400'] },
  'Países Bajos': { camiseta: { c: '#ff7a00', c2: '#111111', p: 'cuello' }, pantalon: '#ff7a00', medias: '#ff7a00', colores: ['#ff7a00', '#ffffff'] },
  Italia: { camiseta: { c: '#1f5fbf', c2: '#ffffff', p: 'cuello' }, pantalon: '#ffffff', medias: '#1f5fbf', colores: ['#0a8f4a', '#ffffff', '#c8102e'] },
  'Japón': { camiseta: { c: '#1b2f78', c2: '#ffffff', p: 'cuello' }, pantalon: '#ffffff', medias: '#1b2f78', colores: ['#ffffff', '#c8102e'] },
  'Estados Unidos': { camiseta: { c: '#ffffff', c2: '#1b2a5c', p: 'mangas' }, pantalon: '#1b2a5c', medias: '#ffffff', colores: ['#1b2a5c', '#ffffff', '#c8102e'] },
  'México': { camiseta: { c: '#0a6b3a', c2: '#ffffff', p: 'cuello' }, pantalon: '#ffffff', medias: '#c8102e', colores: ['#0a6b3a', '#ffffff', '#c8102e'] },
  Marruecos: { camiseta: { c: '#c1272d', c2: '#006233', p: 'cuello' }, pantalon: '#006233', medias: '#c1272d', colores: ['#c1272d', '#006233'] },
  Senegal: { camiseta: { c: '#ffffff', c2: '#0a8f4a', p: 'cuello' }, pantalon: '#ffffff', medias: '#ffffff', colores: ['#0a8f4a', '#ffd800', '#e30613'] },
  Dinamarca: { camiseta: { c: '#c8102e', c2: '#ffffff', p: 'cuello' }, pantalon: '#ffffff', medias: '#c8102e', colores: ['#c8102e', '#ffffff'] },
  Gales: { camiseta: { c: '#c8102e', c2: '#0a8f4a', p: 'cuello' }, pantalon: '#c8102e', medias: '#c8102e', colores: ['#c8102e', '#ffffff', '#0a8f4a'] },
  ...SELECCIONES_ALBA, // las de los jugadores del DLC del Alba (Costa Rica, Ucrania)
  ...SELECCIONES_MURCIA, // Honduras, para Roberto «Macho» Figueroa (DLC del Murcia)
};
/** En el Mundial cada equipo rival juega como una selección (y no repite la tuya: entonces sale Dinamarca). */
export const SELECCION_DE_EQUIPO = {
  madrid: 'Alemania', barca: 'Países Bajos', bayern: 'Italia', liverpool: 'Inglaterra', city: 'Argentina', united: 'Brasil',
  chelsea: 'Francia', arsenal: 'Portugal', juventus: 'Uruguay', milan: 'Bélgica', inter: 'Croacia', psg: 'Japón',
  dortmund: 'Estados Unidos', ajax: 'México', benfica: 'Marruecos', napoli: 'Senegal',
};
/** Los jefes que son jugadores también se ponen la de su selección (los entrenadores siguen de traje). */
export const SELECCION_DE_JEFE = {
  cristiano: 'Portugal', messi: 'Argentina', vinicius: 'Brasil', yamal: 'España', neymar: 'Brasil', bale: 'Gales', benzema: 'Francia', suarez: 'Uruguay',
};

// Premios repartidos por el campo: hay que ir a por ellos.
export const PREMIOS = {
  cada: 8, // segundos entre apariciones
  max: 4,
  distMin: 380,
  distMax: 640,
  distBorrado: 1100,
  tipos: {
    cura: { nombre: 'Botiquín', peso: 0.14 },
    xp: { nombre: 'Bola de experiencia', peso: 0.40 },
    energia: { nombre: 'Energía', peso: 0.30 },
    iman: { nombre: 'Imán', peso: 0.16 },
  },
};

// Botiquines: escasos a propósito (si la partida se llena de curas, la tensión desaparece).
export const CURAS = { probabilidad: 0.006, maximo: 3, cantidad: 0.12 }; // cantidad = fracción de la vida máxima (mínimo 25)

export const JUGADOR = {
  radio: 14,
  invulnerabilidad: 0.6, // segundos sin recibir daño tras un golpe
  radioImanBase: 70,
};

/**
 * Cómo crecen los rivales con el tiempo. `m` son los minutos de partida (una oleada = 0,5 min).
 * Dificultad objetivo: a los 20 minutos sobrevivir es muy difícil y a los 30 casi imposible
 * (antes eran 30 y 40). Para eso el tiempo se «comprime»: el minuto m de ahora pesa como el minuto 1,45·m + 1 de antes.
 */
/** Ayuda de novato: al empezar pegas y subes más rápido, y se va apagando hasta desaparecer (así el primer jefe es asequible con un jugador base). */
export const AYUDA_INICIAL = { duracion: 480, dano: 0.7, xp: 0.5 };
export const COMPRESION = { factor: 1.3, base: 0.8 };
const comprimido = (m) => COMPRESION.factor * m + COMPRESION.base;
/** Tramo final: desde el minuto 9 los rivales crecen mucho más rápido. Sin ULTRAS no hay quien lo aguante. */
export const TRAMO_FINAL = { desde: 9, vida: 0.1, dano: 0.1, expVida: 2.3, expDano: 1.8 };

/**
 * Rivales «curtidos»: desde el minuto `desde` los golpes normales de tus armas pegan cada vez menos (se adaptan a ti).
 * Solo lo que va en % de su vida (las ULTRAS, ver ultras.js) y los daños de fuego atraviesan esa resistencia.
 */
export const CURTIDOS = { desde: 11, k: 0.10, exp: 1.4 };
export const resistenciaCurtidos = (minutos) => 1 / (1 + CURTIDOS.k * Math.max(0, minutos - CURTIDOS.desde) ** CURTIDOS.exp);
const tarde = (m, k, exp) => 1 + k * Math.max(0, m - TRAMO_FINAL.desde) ** exp;
export const ESCALADO = {
  vida: (m) => { const t = comprimido(m); return (1 + 0.30 * t + 0.014 * t * t) * tarde(m, TRAMO_FINAL.vida, TRAMO_FINAL.expVida); },
  dano: (m) => { const t = comprimido(m); return (1 + 0.09 * t + 0.006 * t * t) * tarde(m, TRAMO_FINAL.dano, TRAMO_FINAL.expDano); },
  velocidad: (m) => Math.min(2.2, 1 + 0.024 * comprimido(m)),
  xp: (m) => 1 + 0.08 * m,
};
/** Los jefes crecen aparte: asequibles al principio y cada vez más duros con cada jefe vencido. */
export const ESCALADO_JEFE = {
  vida: (m, indice) => ESCALADO.vida(m) * (0.45 + 0.22 * indice) * (1 + 0.03 * m),
  dano: (m, indice) => ESCALADO.dano(m) * (0.8 + 0.04 * indice),
};

/** Los efectos en % de la vida de ULTRAS pegan solo esta fracción a los jefes (si no, los fundirían). */
export const ULTRA_PCT_JEFE = 0.12;

/** Rivales élite: aparecen desde la oleada `desde`, cada vez más a menudo, y son más duros que los normales. */
export const ELITES = {
  desde: 6,
  probabilidad: (oleada) => Math.min(0.4, 0.04 + 0.014 * (oleada - 6)),
  tipos: {
    blindado: { nombre: 'Blindado', color: '#ffd166', vida: 3.2, dano: 1.2, vel: 0.85, radio: 1.25, xp: 4 },
    veloz: { nombre: 'Velocista', color: '#5ee6ff', vida: 1.6, dano: 1.2, vel: 1.45, radio: 1.0, xp: 3 },
    furia: { nombre: 'Furioso', color: '#ff4d4d', vida: 2.0, dano: 2.0, vel: 1.15, radio: 1.1, xp: 4 },
  },
};
export const minutosDeOleada = (oleada) => (oleada - 1) / 2;

// Menos rivales que antes, pero cada uno más duro (y con élites): la tensión viene de la calidad, no de la cantidad.
// (Aquí y no en oleadas.js porque el servidor también las usa para validar las bajas de una partida.)
export const intervaloAparicion = (oleada) => Math.max(0.25, 1.7 - 0.072 * (oleada - 1));
export const gruposPorAparicion = (oleada) => 1 + Math.floor((oleada - 1) / 4);

/**
 * Cuántos rivales pueden haber salido como mucho en `tiempo` segundos de partida: la aparición continua,
 * los cercos, las manadas y los jefes (con sus escoltas e invocaciones), con margen. El servidor rechaza
 * una partida que diga haber eliminado más; antes usaba 20 por segundo, que se quedaba corto pasado el
 * minuto 20 (ahí salen hasta 50 por segundo) y hacía que no se guardaran las partidas largas.
 */
export function bajasPosibles(tiempo) {
  const dur = MUNDO.duracionOleada;
  let total = 0;
  for (let o = 1; (o - 1) * dur < tiempo; o += 1) {
    const segundos = Math.min(dur, tiempo - (o - 1) * dur);
    total += Math.ceil(segundos / intervaloAparicion(o) + 1) * gruposPorAparicion(o); // aparición continua
    if (o >= 2 && o % 3 === 1) total += Math.min(110, 12 + 3 * o); // cerco
    if (o >= 2 && o % 4 === 2) total += 10 + o; // manada
    if (o >= 4 && o % 4 === 0) total += 2 * 40; // jefes, escolta e invocaciones
  }
  return Math.ceil(total * 1.5) + 200;
}

// ---------------------------------------------------------------------------------------------
// Personajes jugables. Las estadísticas dependen SOLO de la posición (todos los porteros son iguales,
// todos los delanteros son iguales...). Más adelante se podrán diferenciar por jugador.
// ---------------------------------------------------------------------------------------------

export const POSICIONES = {
  portero: {
    nombre: 'Portero', vida: 170, vel: 163, cuerpo: 1.4, disparo: 0, armaInicial: 'bufanda',
    resumen: 'Muy resistente. Solo ataca cuerpo a cuerpo.',
  },
  defensa: {
    nombre: 'Defensa', vida: 135, vel: 170, cuerpo: 1.25, disparo: 0.7, armaInicial: 'bufanda',
    resumen: 'Duro y fuerte de cerca. Dispara algo.',
  },
  medio: {
    nombre: 'Mediocentro', vida: 110, vel: 177, cuerpo: 1.0, disparo: 1.0, armaInicial: 'balon',
    resumen: 'Equilibrado: cuerpo a cuerpo y disparo.',
  },
  delantero: {
    nombre: 'Delantero', vida: 90, vel: 184, cuerpo: 0.7, disparo: 1.35, armaInicial: 'balon',
    resumen: 'Frágil pero con el mejor disparo.',
  },
};

const ROJO = '#c8102e';
const BLANCO = '#ffffff';
const AZUL = '#1b2a5c';

const atleti = { c: ROJO, c2: BLANCO, p: 'franjas' };
const jugador = (nombre, posicion, rasgos, resto) => ({ nombre, posicion, ...rasgos, aspecto: { camiseta: atleti, pantalon: AZUL, medias: ROJO, botas: '#1d1d1d', ...resto } });

/**
 * `habilidades`: las armas que ese jugador puede aprender (entre 8 y 16: los mejores tienen más).
 * `mods`: pequeños retoques sobre las estadísticas de su posición. `estilo`: cómo juega.
 * `armaInicial`: con qué sale al campo (siempre está en su lista de habilidades).
 */
export const PERSONAJES = {
  oblak: jugador('Oblak', 'portero', {
    estilo: 'El muro del Metropolitano: aguanta de todo y sabe ponerse de escudo.', armaInicial: 'bufanda', mods: { vida: 1.05 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'var', 'cabezazo', 'barrera', 'despeje', 'entrada', 'contragolpe', 'champions', 'bengala', 'pared', 'fueraDeJuego', 'ola'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#3b2a1e', e: 'atras' }, barba: '#3b2a1e', estiloBarba: 'corta', estatura: 'alta', cara: 'cuadrada',
    camiseta: { c: '#d8e43a', c2: '#111111', p: 'cuello' }, pantalon: '#111111', medias: '#111111', botas: '#ff7bb0', guantes: '#ff7a1a',
  }),
  musso: jugador('Musso', 'portero', {
    estilo: 'Portero ágil que saca rápido: más veloz, y con la barrera como especialidad.', armaInicial: 'cabezazo', mods: { vida: 0.96, vel: 1.04 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'cabezazo', 'barrera', 'despeje', 'contragolpe'],
  }, {
    piel: '#e0ac84', pelo: { c: '#1a1410', e: 'atras' }, barba: '#1a1410', estiloBarba: 'completa', cejas: true,
    camiseta: { c: '#2e6bd1', c2: '#111111', p: 'cuello' }, pantalon: '#111111', medias: '#111111', botas: '#ffcc00', guantes: '#ffffff',
  }),

  godin: jugador('Godín', 'defensa', {
    estilo: 'El patrón de la zaga: cabezazos, entradas y un muro que no se mueve.', armaInicial: 'bufanda', mods: { vida: 1.08, cuerpo: 1.1 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'var', 'cabezazo', 'entrada', 'barrera', 'despeje', 'vaselina', 'balon', 'canonazo', 'champions', 'bengala', 'fueraDeJuego'],
  }, {
    piel: '#e0ac84', pelo: { c: '#2e1c12', e: 'largo' }, barba: '#2e1c12', brazalete: true, cejas: true, gesto: 'ceno', complexion: 'ancha', cara: 'cuadrada',
  }),
  lenglet: jugador('Lenglet', 'defensa', {
    estilo: 'Central zurdo que despeja y saca el balón jugado desde atrás.', armaInicial: 'despeje', mods: { vida: 1.0, disparo: 1.15 },
    habilidades: ['bufanda', 'fueraDeJuego', 'cabezazo', 'entrada', 'barrera', 'despeje', 'tarjeta', 'balon', 'canonazo'],
  }, {
    piel: '#e8bb94', pelo: { c: '#2b1b12', e: 'degradado' }, barba: '#2b1b12', estiloBarba: 'corta', estatura: 'alta',
  }),
  pubill: jugador('Pubill', 'defensa', {
    estilo: 'Joven y con piernas: rápido para ser central, listo para cortar.', armaInicial: 'entrada', mods: { vida: 0.95, vel: 1.06 },
    habilidades: ['bufanda', 'banderines', 'cabezazo', 'entrada', 'despeje', 'barrera', 'balon', 'regate', 'presion'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#3a2214', e: 'ondulado' }, edad: 'joven', estatura: 'alta',
  }),
  molina: jugador('Nahuel Molina', 'defensa', {
    estilo: 'Lateral incansable: sube y baja la banda sin parar.', armaInicial: 'entrada', mods: { vel: 1.07, vida: 0.98 },
    habilidades: ['bufanda', 'presion', 'entrada', 'regate', 'contragolpe', 'pared', 'balon', 'volea', 'corner'],
  }, {
    piel: '#e0ac84', pelo: { c: '#16110d', e: 'degradado' }, barba: '#16110d', estiloBarba: 'completa', tatuaje: '#2a2a40', botas: '#00c2a8',
  }),
  grimaldo: jugador('Grimaldo', 'defensa', {
    estilo: 'Lateral zurdo con guante en la pierna: centros, faltas y regates.', armaInicial: 'balon', mods: { vel: 1.04, disparo: 1.15, vida: 0.97 },
    habilidades: ['bufanda', 'entrada', 'regate', 'pared', 'balon', 'efecto', 'canonazo', 'corner', 'contragolpe'],
  }, {
    piel: '#e8bb94', pelo: { c: '#16110d', e: 'gomina' }, barba: '#16110d', estiloBarba: 'corta', complexion: 'delgada', estatura: 'baja', botas: '#ffffff',
  }),

  koke: jugador('Koke', 'medio', {
    estilo: 'El capitán: de todo un poco y mejor cuanto más juega.', armaInicial: 'balon', mods: { vida: 1.03 },
    habilidades: ['balon', 'efecto', 'corner', 'pared', 'vaselina', 'silbato', 'canticos', 'bufanda', 'banderines', 'tarjeta', 'var', 'regate', 'contragolpe', 'volea', 'champions', 'canonazo'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#6b4423', e: 'raya' }, barba: '#6b4423', estiloBarba: 'corta', brazalete: true, gesto: 'sonrisa', botas: '#f4f4f4',
  }),
  llorente: jugador('Marcos Llorente', 'medio', {
    estilo: 'Un pulmón de acero: arranques, entradas y disparos de media distancia.', armaInicial: 'entrada', mods: { vel: 1.07, vida: 1.05 },
    habilidades: ['bufanda', 'presion', 'entrada', 'cabezazo', 'contragolpe', 'regate', 'pared', 'balon', 'canonazo', 'volea', 'corner'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#7a5232', e: 'tupe' }, cara: 'cuadrada', complexion: 'ancha', botas: '#ff3b3b',
  }),
  barrios: jugador('Pablo Barrios', 'medio', {
    estilo: 'Mediocentro con clase: toques, regates y pases de pizarra.', armaInicial: 'pared', mods: { disparo: 1.05, vel: 1.02 },
    habilidades: ['balon', 'efecto', 'pared', 'regate', 'cano', 'vaselina', 'contragolpe', 'ruleta', 'entrada'],
  }, {
    piel: '#e0ac84', pelo: { c: '#1a1410', e: 'rizado' }, edad: 'joven', complexion: 'delgada', botas: '#4aa8ff',
  }),
  lee: jugador('Kang-in Lee', 'medio', {
    estilo: 'Zurdo técnico y desequilibrante: caños, vaselinas y mucho regate.', armaInicial: 'volea', mods: { vel: 1.05, disparo: 1.08, vida: 0.92 },
    habilidades: ['balon', 'efecto', 'vaselina', 'regate', 'cano', 'pared', 'ruleta', 'volea', 'contragolpe'],
  }, {
    piel: '#f2d4b0', pelo: { c: '#111111', e: 'flequillo' }, edad: 'joven', complexion: 'delgada', estatura: 'baja', botas: '#ffd84a',
  }),

  griezmann: jugador('Griezmann', 'delantero', {
    estilo: 'El mejor del equipo: un repertorio enorme de tiros, regates y trucos.', armaInicial: 'balon', mods: { disparo: 1.1 },
    habilidades: ['balon', 'efecto', 'corner', 'vaselina', 'chilena', 'volea', 'penalti', 'canonazo', 'pared', 'regate', 'contragolpe', 'cano', 'bufanda', 'tarjeta', 'silbato', 'var'],
  }, {
    piel: '#f7d2b0', pelo: { c: '#d8b45a', e: 'mono' }, barba: 'rgba(170,130,60,0.45)', gesto: 'sonrisa', complexion: 'delgada', botas: '#ff8a00',
  }),
  torres: jugador('Fernando Torres', 'delantero', {
    estilo: 'El Niño: velocidad, chilenas y cabezazos al segundo palo.', armaInicial: 'chilena', mods: { vel: 1.05, disparo: 1.1 },
    habilidades: ['balon', 'canonazo', 'volea', 'chilena', 'penalti', 'cabezazo', 'contragolpe', 'regate', 'efecto', 'corner', 'bufanda', 'vaselina', 'pared', 'champions', 'cano', 'carambola'],
  }, {
    piel: '#f4cba8', pelo: { c: '#e0a050', e: 'flequillo' }, pecas: true, brazalete: true, edad: 'joven', complexion: 'delgada', estatura: 'alta', cara: 'fina', botas: '#f4f4f4',
  }),
  lookman: jugador('Lookman', 'delantero', {
    estilo: 'Extremo eléctrico: regates y arrancadas por la banda.', armaInicial: 'balon', mods: { vel: 1.09, vida: 0.92 },
    habilidades: ['regate', 'cano', 'pared', 'balon', 'efecto', 'volea', 'vaselina', 'contragolpe', 'ruleta'],
  }, {
    piel: '#7a4a26', pelo: { c: '#141010', e: 'rapado' }, gesto: 'sonrisa', complexion: 'delgada', botas: '#ff8a00',
  }),
  giuliano: jugador('Giuliano Simeone', 'delantero', {
    estilo: 'Pura intensidad: presiona, corre y se mete en todos los charcos.', armaInicial: 'bufanda', mods: { vel: 1.06, cuerpo: 1.4, vida: 1.06 },
    habilidades: ['bufanda', 'entrada', 'cabezazo', 'contragolpe', 'regate', 'pared', 'balon', 'volea', 'presion'],
  }, {
    piel: '#e0ac84', pelo: { c: '#2a1a10', e: 'ondulado' }, barba: 'rgba(42,26,16,0.5)', cejas: true, gesto: 'ceno', botas: '#7cff4d',
  }),
  julian: jugador('Julián Álvarez', 'delantero', {
    estilo: 'La Araña: presiona y remata con las dos piernas.', armaInicial: 'balon', mods: { vel: 1.05, disparo: 1.1 },
    habilidades: ['balon', 'efecto', 'volea', 'chilena', 'vaselina', 'penalti', 'pared', 'regate', 'contragolpe', 'corner', 'canonazo'],
  }, {
    piel: '#e0ac84', pelo: { c: '#1e140d', e: 'degradado' }, edad: 'joven', estatura: 'baja', gesto: 'sonrisa', botas: '#4aa8ff',
  }),
  costa: jugador('Diego Costa', 'delantero', {
    estilo: 'Un delantero de los de antes: golpea, empuja y marca igual.', armaInicial: 'cabezazo', mods: { vida: 1.18, cuerpo: 1.45, vel: 0.97 },
    habilidades: ['bufanda', 'cabezazo', 'entrada', 'tarjeta', 'balon', 'canonazo', 'chilena', 'volea', 'penalti', 'presion', 'silbato', 'barrera', 'carambola'],
  }, {
    piel: '#c68642', pelo: { c: '#16110d', e: 'rapado' }, barba: '#16110d', estiloBarba: 'corta', cejas: true, gesto: 'ceno', nariz: 'grande', cara: 'cuadrada', complexion: 'ancha', botas: '#ffffff',
  }),
  forlan: jugador('Forlán', 'delantero', {
    estilo: 'Zurdazo y volea: pocos tiros, pero a la escuadra.', armaInicial: 'volea', mods: { disparo: 1.18 },
    habilidades: ['canonazo', 'penalti', 'volea', 'chilena', 'vaselina', 'efecto', 'balon', 'corner', 'pared', 'contragolpe', 'regate', 'carambola', 'cano'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#ecc95e', e: 'melena' }, cinta: '#ffffff', cara: 'fina', botas: '#f4f4f4',
  }),
  falcao: jugador('Falcao', 'delantero', {
    estilo: 'El Tigre: cabezazos y penaltis letales dentro del área.', armaInicial: 'cabezazo', mods: { disparo: 1.12, cuerpo: 1.3 },
    habilidades: ['cabezazo', 'penalti', 'balon', 'canonazo', 'chilena', 'volea', 'vaselina', 'corner', 'carambola', 'contragolpe', 'bengala'],
  }, {
    piel: '#e0ac84', pelo: { c: '#2e1c12', e: 'melena' }, cinta: '#c8102e', cintaFina: true, barba: '#2e1c12', estiloBarba: 'candado', botas: '#111111',
  }),

  // ---- Fichajes (se consiguen con las fichas de contrato; ver club.js) ----
  grbic: jugador('Grbić', 'portero', {
    estilo: 'Portero de la cantera de los guantes: poco repertorio, pero sin miedo a nada.', armaInicial: 'barrera', mods: { vida: 0.97 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'cabezazo', 'barrera', 'despeje', 'fueraDeJuego'],
  }, {
    piel: '#f0c8a6', pelo: { c: '#2b1b12', e: 'corto' }, barba: 'rgba(43,27,18,0.5)', estatura: 'alta', complexion: 'ancha',
    camiseta: { c: '#e8573a', c2: '#111111', p: 'cuello' }, pantalon: '#111111', medias: '#111111', botas: '#ffffff', guantes: '#ffd84a',
  }),
  courtois: jugador('Courtois', 'portero', {
    estilo: 'Un gigante bajo palos: parte casi todo y reacciona a todo.', armaInicial: 'barrera', mods: { vida: 1.12, vel: 1.02 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'var', 'cabezazo', 'barrera', 'despeje', 'entrada', 'contragolpe', 'fueraDeJuego', 'champions'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#4a3320', e: 'corto' }, estatura: 'alta', complexion: 'delgada', cara: 'fina', edad: 'joven',
    camiseta: { c: '#1b2a5c', c2: '#7ad7ff', p: 'cuello' }, pantalon: '#1b2a5c', medias: '#1b2a5c', botas: '#111111', guantes: '#7cff4d',
  }),

  trippier: jugador('Trippier', 'defensa', {
    estilo: 'Lateral derecho con una zurda de oro: centros y balón parado.', armaInicial: 'efecto', mods: { disparo: 1.2, vel: 1.03 },
    habilidades: ['bufanda', 'entrada', 'regate', 'pared', 'balon', 'efecto', 'corner', 'vaselina', 'canonazo', 'contragolpe', 'volea'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#5a3a20', e: 'corto' }, barba: '#5a3a20', estiloBarba: 'corta', botas: '#ffffff',
  }),
  savic: jugador('Savić', 'defensa', {
    estilo: 'Central grande y cabezón: no pasa nadie ni nada por el aire.', armaInicial: 'cabezazo', mods: { vida: 1.1, cuerpo: 1.1 },
    habilidades: ['bufanda', 'fueraDeJuego', 'cabezazo', 'entrada', 'barrera', 'despeje', 'tarjeta', 'var', 'canonazo', 'balon', 'contragolpe'],
  }, {
    piel: '#e8bb94', pelo: { c: '#2b1b12', e: 'rapado' }, barba: 'rgba(43,27,18,0.55)', cejas: true, estatura: 'alta', complexion: 'ancha', botas: '#111111',
  }),
  miranda: jugador('Miranda', 'defensa', {
    estilo: 'Capitán de la zaga del doblete: serio, seguro y un poco bruto.', armaInicial: 'despeje', mods: { vida: 1.08, cuerpo: 1.1 },
    habilidades: ['bufanda', 'banderines', 'cabezazo', 'entrada', 'barrera', 'despeje', 'tarjeta', 'silbato', 'var', 'contragolpe', 'balon', 'canonazo', 'fueraDeJuego'],
  }, {
    piel: '#a86a3c', pelo: { c: '#16110d', e: 'calvo' }, barba: '#16110d', estiloBarba: 'corta', complexion: 'ancha', cara: 'cuadrada', botas: '#111111',
  }),
  lodi: jugador('Lodi', 'defensa', {
    estilo: 'Lateral zurdo de potencia: sube, regatea y tira de lejos.', armaInicial: 'canonazo', mods: { vel: 1.05, disparo: 1.1, vida: 0.95 },
    habilidades: ['ruleta', 'entrada', 'regate', 'pared', 'balon', 'canonazo', 'corner', 'contragolpe', 'efecto'],
  }, {
    piel: '#b07040', pelo: { c: '#1a1410', e: 'afro', c2: '#c9a050' }, botas: '#00c2a8',
  }),

  baena: jugador('Baena', 'medio', {
    estilo: 'Cerebro joven del medio campo: pase, giro y poco más (de momento).', armaInicial: 'efecto', mods: { vel: 1.02 },
    habilidades: ['balon', 'efecto', 'pared', 'regate', 'vaselina', 'corner', 'contragolpe', 'bufanda', 'ruleta'],
  }, {
    piel: '#e8bb94', pelo: { c: '#2b1b12', e: 'degradado' }, barba: 'rgba(43,27,18,0.45)', estatura: 'baja', botas: '#4aa8ff',
  }),
  partey: jugador('Thomas Partey', 'medio', {
    estilo: 'Pivote atlético y poderoso: recupera, avanza y remata de lejos.', armaInicial: 'entrada', mods: { vel: 1.04, vida: 1.08 },
    habilidades: ['bufanda', 'presion', 'entrada', 'cabezazo', 'despeje', 'regate', 'pared', 'balon', 'canonazo', 'volea', 'contragolpe'],
  }, {
    piel: '#5e3a1e', pelo: { c: '#111111', e: 'rapado' }, barba: '#111111', estiloBarba: 'perilla', complexion: 'ancha', botas: '#ffd84a',
  }),
  saul: jugador('Saúl', 'medio', {
    estilo: 'Llega desde atrás como un tren: voleas, cabezazos y mucho pulmón.', armaInicial: 'volea', mods: { disparo: 1.1, vida: 1.03 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'cabezazo', 'entrada', 'balon', 'canonazo', 'volea', 'chilena', 'pared', 'ola', 'bengala', 'corner'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#5a3a20', e: 'atras' }, barba: 'rgba(90,58,32,0.5)', estatura: 'alta', botas: '#ff7a1a',
  }),
  pantic: jugador('Milinko Pantić', 'medio', {
    estilo: 'El Mono: un pie derecho que parecía un cañón y llevaba el balón pegado.', armaInicial: 'canonazo', mods: { disparo: 1.2, vida: 0.95 },
    habilidades: ['balon', 'canonazo', 'efecto', 'vaselina', 'volea', 'penalti', 'corner', 'pared', 'regate', 'cano', 'carambola', 'champions', 'chilena'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#5a3a20', e: 'largo' }, cara: 'fina', botas: '#f4f4f4',
  }),
  tiago: jugador('Tiago Mendes', 'medio', {
    estilo: 'Mediocentro elegante y serio: cumple en todo, no brilla en nada.', armaInicial: 'entrada', mods: { vida: 1.02 },
    habilidades: ['bufanda', 'entrada', 'cabezazo', 'balon', 'pared', 'regate', 'canonazo', 'volea', 'contragolpe', 'despeje', 'presion'],
  }, {
    piel: '#e0ac84', pelo: { c: '#16110d', e: 'entradas' }, barba: 'rgba(22,17,13,0.45)', cara: 'cuadrada', botas: '#111111',
  }),
  gabi: jugador('Gabi', 'medio', {
    estilo: 'El capitán que lo da todo: pelea cada balón y aprieta a los suyos.', armaInicial: 'bufanda', mods: { vida: 1.05, cuerpo: 1.15 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'entrada', 'silbato', 'tarjeta', 'pared', 'balon', 'bengala', 'barrera', 'despeje', 'contragolpe', 'corner', 'volea', 'presion', 'ola'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#3e2616', e: 'corto' }, barba: 'rgba(62,38,22,0.45)', brazalete: true, cejas: true, gesto: 'grito', cara: 'cuadrada', estatura: 'baja', botas: '#111111',
  }),
  futre: jugador('Futre', 'medio', {
    estilo: 'El extremo de las pelucas y los caños: el Niño Bonito de los 90.', armaInicial: 'cano', mods: { vel: 1.08, disparo: 1.1, vida: 0.95 },
    habilidades: ['balon', 'efecto', 'vaselina', 'regate', 'cano', 'pared', 'corner', 'volea', 'canonazo', 'chilena', 'contragolpe', 'ruleta', 'champions'],
  }, {
    piel: '#f2c6a0', pelo: { c: '#2b1b12', e: 'ondulado' }, gesto: 'sonrisa', complexion: 'delgada', botas: '#ff3bd4',
  }),
  simeone: jugador('Diego Simeone', 'medio', {
    estilo: 'El Cholo jugador: garra, tarjetas y partido a partido desde el centro del campo.', armaInicial: 'tarjeta', mods: { cuerpo: 1.2, vida: 1.05 },
    habilidades: ['bufanda', 'banderines', 'canticos', 'silbato', 'tarjeta', 'var', 'entrada', 'cabezazo', 'barrera', 'contragolpe', 'balon', 'champions', 'presion'],
  }, {
    piel: '#e0ac84', pelo: { c: '#16110d', e: 'melena' }, cejas: true, gesto: 'ceno', barba: 'rgba(22,17,13,0.4)', botas: '#111111',
  }),
  adelardo: jugador('Adelardo', 'medio', {
    estilo: 'Leyenda del Atleti de los 60 y 70: sacrificio, toque y una fe inmensa.', armaInicial: 'balon', mods: { vida: 1.04 },
    habilidades: ['balon', 'efecto', 'pared', 'regate', 'vaselina', 'corner', 'canticos', 'bufanda', 'bengala', 'canonazo', 'volea', 'silbato', 'tarjeta', 'contragolpe', 'carambola', 'ola'],
  }, {
    piel: '#e8bb94', pelo: { c: '#1e140d', e: 'raya' }, cejas: true, cara: 'cuadrada', estatura: 'baja', botas: '#111111',
  }),

  aragones: jugador('Luis Aragonés', 'delantero', {
    estilo: 'El Sabio de Hortaleza: pocos tiros, pero cada uno con su idea.', armaInicial: 'balon', mods: { disparo: 1.08 },
    habilidades: ['balon', 'efecto', 'canonazo', 'volea', 'cabezazo', 'penalti', 'contragolpe', 'regate', 'canticos', 'bufanda', 'corner', 'vaselina', 'chilena', 'pared', 'tarjeta', 'carambola'],
  }, {
    piel: '#e0ac84', pelo: { c: '#2b1b12', e: 'gomina' }, nariz: 'grande', cara: 'fina', botas: '#111111',
  }),
  kun: jugador('Kun Agüero', 'delantero', {
    estilo: 'Bajito, explosivo y letal: del Calderón al gol que paró el mundo.', armaInicial: 'volea', mods: { disparo: 1.15, vel: 1.05, vida: 0.95 },
    habilidades: ['balon', 'efecto', 'volea', 'chilena', 'vaselina', 'penalti', 'regate', 'cano', 'pared', 'contragolpe', 'carambola'],
  }, {
    piel: '#e0ac84', pelo: { c: '#16110d', e: 'rizado' }, pendiente: '#ffffff', barba: 'rgba(22,17,13,0.4)', gesto: 'sonrisa', estatura: 'baja', complexion: 'ancha', botas: '#4aa8ff',
  }),
};

/**
 * Ficha de cada jugador: nacionalidad, época en el club y una breve descripción (se ve en el vestuario y al ficharlo).
 */
const FICHAS = {
  oblak: ['Eslovenia', 'Desde 2014', 'El portero que más veces ha parado al mundo entero: sereno, enorme y casi imbatible en el Metropolitano.'],
  musso: ['Argentina', 'Desde 2024', 'Portero ágil y seguro con los pies, llegó para pelear los guantes del Atleti con la calma de los grandes.'],
  grbic: ['Croacia', 'Desde 2022', 'Portero croata de buena planta que creció a la sombra de los mejores; sobrio, sin florituras.'],
  courtois: ['Bélgica', 'Cedido 2011-2014', 'Con 19 años levantó una Europa League, una Copa y una Supercopa bajo palos; hoy es de los mejores del planeta.'],
  godin: ['Uruguay', '2010-2019', 'El patrón de la defensa del Cholo: garra, cabeza y gol en los partidos grandes. Un mito del Calderón.'],
  lenglet: ['Francia', 'Cedido 2022-2023', 'Central zurdo y elegante, bueno con el balón en los pies; llegó para dar salida desde atrás.'],
  pubill: ['España', 'Cantera', 'Joven central del filial con piernas y personalidad; todo un proyecto de futuro rojiblanco.'],
  molina: ['Argentina', 'Desde 2022', 'Lateral derecho incansable: sube, baja y marca cuando menos se espera, como en el Mundial de Qatar.'],
  grimaldo: ['España', 'Actualidad', 'Lateral zurdo de calidad con centros y faltas peligrosas; un talento formado en La Masia.'],
  trippier: ['Inglaterra', '2019-2022', 'Lateral con una pierna derecha de lujo: centros medidos y faltas que acaban en la escuadra.'],
  savic: ['Montenegro', '2015-2022', 'Central de dos metros, fuerte en el juego aéreo y más rápido de lo que parece; pieza clave del Atleti campeón de Liga.'],
  miranda: ['Brasil', '2011-2015', 'Líder de la zaga del doblete 2013-14: bravo, seguro y con una salida de balón muy limpia.'],
  lodi: ['Brasil', '2019-2022', 'Lateral zurdo de potencia y mucho recorrido; sus subidas y su pegada se hicieron famosas.'],
  koke: ['España', 'Desde 2009', 'El capitán y el alma del vestuario: toda una vida con la camiseta rojiblanca y más de 700 partidos.'],
  llorente: ['España', 'Desde 2019', 'Pulmón de acero: lo mismo ataja en defensa que acaba la jugada en el área contraria.'],
  barrios: ['España', 'Cantera', 'Mediocentro con toque y visión de juego; un chico de la casa con mucha clase en cada pase.'],
  lee: ['Corea del Sur', 'Desde 2025', 'Zurdo muy técnico y desequilibrante; sus regates y su visión del pase son marca de la casa.'],
  baena: ['España', 'Desde 2024', 'Cerebro joven del centro del campo: pase corto, giro y una enorme confianza en sus recursos.'],
  partey: ['Ghana', '2015-2020', 'Pivote poderoso y ágil que lo cubre todo; salió de la cantera para ser fijo en la medular del Cholo.'],
  saul: ['España', '2012-2021', 'Mediocentro llegador de la cantera: gol de volea, cabezazos y una lucha constante.'],
  pantic: ['Serbia', '1995-1998', 'El Mono: pie derecho prodigioso, ídolo del doblete de 1996; goleaba y volcaba el campo a base de calidad.'],
  tiago: ['Portugal', '2010-2014', 'Mediocentro seguro y duro, de mucha experiencia, que aportó equilibrio a los campeones.'],
  gabi: ['España', '2004-2007 / 2011-2018', 'El Capi de toda la vida: levantó la Liga 2013-14, la Europa League y la Supercopa con el brazalete. El Cholo dentro del campo.'],
  futre: ['Portugal', '1987-1993 / 1997-1998', 'Extremo mágico y revolucionario: sus caños, sus melenas y sus goles hicieron soñar a los atléticos.'],
  simeone: ['Argentina', '1994-1997 / 2003-2005', 'Como jugador fue ya el Cholo: pura garra, pero también goles y buen toque; pilar del doblete.'],
  adelardo: ['España', '1959-1976', 'Mito de los 60 y 70: 12 títulos con el Atleti. Un centrocampista de sacrificio y mucha clase.'],
  griezmann: ['Francia', 'Desde 2014', 'El mejor del equipo: goleador, asistidor y defensor. Máximo anotador de la historia rojiblanca.'],
  torres: ['España', 'Cantera / 2015-2018', 'El Niño: capitán con 19 años, ídolo de toda una generación y símbolo del Atleti de los 2000.'],
  lookman: ['Nigeria', 'Desde 2025', 'Extremo veloz y eléctrico, con un gol en cada regate y un desborde que se hace imposible de seguir.'],
  giuliano: ['Argentina', 'Desde 2023', 'Hijo del Cholo, puro corazón: presiona hasta el final y se deja la piel por el escudo.'],
  julian: ['Argentina', 'Desde 2024', 'La Araña: campeón del mundo, presiona sin descanso y remata con las dos piernas.'],
  costa: ['Brasil', '2010-2014 / 2018-2021', 'El delantero más bravo y más peleón: golpeó, empujó y marcó para ganar la Liga 2013-14.'],
  forlan: ['Uruguay', '2007-2010', 'Pichichi, Bota de Oro y campeón de Europa League: un zurdazo que valía un título cada vez.'],
  falcao: ['Colombia', '2011-2013', 'El Tigre: en dos años levantó una Europa League y una Supercopa con un hat-trick memorable.'],
  aragones: ['España', '1964-1974 (jugador)', 'El Sabio de Hortaleza: pilar del Atleti de los 60 y 70, goleador y luego mítico entrenador.'],
  kun: ['Argentina', '2006-2011', 'Bajito, explosivo y goleador nato: brilló en el Calderón y ganó la Europa League de 2010, pero se marchó pronto.'],
};
/**
 * Rareza de cada jugador según lo que fue EN EL ATLETI (años en el club, títulos y peso en la historia),
 * no según su fama fuera. Cuanto más rara, menos probable en un contrato y más habilidades puede aprender:
 * Común 8-9, Raro 10-11, Épico 12-13 y Leyenda 14-16.
 */
export const RAREZAS = {
  comun: { nombre: 'Común', peso: 1, color: '#3fbf8f' },
  raro: { nombre: 'Raro', peso: 0.55, color: '#3d8bff' },
  epico: { nombre: 'Épico', peso: 0.25, color: '#a35cff' },
  leyenda: { nombre: 'Leyenda', peso: 0.09, color: '#ffb703' },
};
const RAREZA_DE = {
  leyenda: ['oblak', 'godin', 'koke', 'griezmann', 'torres', 'gabi', 'adelardo', 'aragones'],
  epico: ['simeone', 'futre', 'costa', 'forlan', 'miranda', 'saul', 'courtois', 'pantic'],
  raro: ['kun', 'falcao', 'julian', 'llorente', 'savic', 'trippier', 'tiago', 'partey'],
  comun: ['musso', 'grbic', 'lenglet', 'pubill', 'molina', 'grimaldo', 'lodi', 'barrios', 'baena', 'lee', 'lookman', 'giuliano'],
};
// ---------------------------------------------------------------------------------------------
// Packs: el Atleti (el juego de siempre), el DLC del Albacete Balompié (ver pack-alba.js), el DLC del
// Real Murcia (ver pack-murcia.js) y el DLC de la Selección Brasileña (ver pack-brasil.js). Cada jugador,
// entrenador y equipación lleva su `pack`; los rivales, los jefes y el equilibrio son comunes a todos.
// ---------------------------------------------------------------------------------------------

export const PACKS = {
  atleti: {
    clave: 'atleti', nombre: 'Atlético de Madrid', corto: 'Atleti', apodo: 'Los colchoneros', colores: ['#c8102e', '#ffffff'], dlc: false,
    primera: 'La rojiblanca de toda la vida.',
  },
  alba: PACK_ALBA,
  murcia: PACK_MURCIA,
  brasil: PACK_BRASIL,
};
export const PACK_BASE = 'atleti';

Object.values(PERSONAJES).forEach((p) => { p.pack = PACK_BASE; });
Object.assign(PERSONAJES, PERSONAJES_ALBA);
Object.assign(PERSONAJES, PERSONAJES_MURCIA);
Object.assign(PERSONAJES, PERSONAJES_BRASIL);

[RAREZA_DE, RAREZA_ALBA, RAREZA_MURCIA, RAREZA_BRASIL].forEach((tabla) => Object.entries(tabla).forEach(([r, claves]) => claves.forEach((k) => { if (PERSONAJES[k]) PERSONAJES[k].rareza = r; })));

[FICHAS, FICHAS_ALBA, FICHAS_MURCIA, FICHAS_BRASIL].forEach((tabla) => Object.entries(tabla).forEach(([clave, [nacionalidad, epoca, descripcion]]) => {
  if (PERSONAJES[clave]) Object.assign(PERSONAJES[clave], { nacionalidad, epoca, descripcion });
}));

/** Pack de un jugador o de un entrenador (el del Atleti si no se sabe). */
export const packDe = (clave) => PERSONAJES[clave]?.pack ?? PACK_BASE;
export const packDeEntrenador = (clave) => ENTRENADORES[clave]?.pack ?? PACK_BASE;
/** Claves de los jugadores de un pack, en el orden en que se definen. */
export const jugadoresDePack = (pack) => Object.keys(PERSONAJES).filter((k) => PERSONAJES[k].pack === pack);

// ---------------------------------------------------------------------------------------------
// Entrenadores: multiplican las estadísticas y aportan una ulti que se carga con las bajas.
// Pensados para brillar al principio y quedarse cortos al final (la ulti hace daño fijo, no un %).
// ---------------------------------------------------------------------------------------------

export const ULTI = { base: 50, incremento: 25, tope: 250, pasiva: 0.5 }; // carga necesaria y carga por segundo

export const ENTRENADORES = {
  cholo: {
    nombre: 'Cholo Simeone', apodo: 'El Cholo',
    mult: { dano: 1.1, vida: 1.05, vel: 1, xp: 1 },
    resumen: '+10 % de daño y +5 % de vida.',
    ulti: {
      tipo: 'onda', // ver ulti.js: onda que daña y aparta + bonus de daño
      nombre: '¡Partido a partido!',
      descripcion: 'La grada ruge: onda gigante que daña y aparta a todos y +30 % de daño durante 6 s.',
      radio: 650, dano: 70, danoPorNivel: 2, empuje: 420, animo: 6, bonoDano: 1.3,
    },
    aspecto: {
      piel: '#e8bb94', pelo: { c: '#141414', e: 'gomina' }, cejas: true, gesto: 'ceno', cara: 'fina',
      camiseta: { c: '#15171c', c2: '#2a2d36', p: 'traje' }, pantalon: '#15171c', medias: '#15171c', botas: '#0b0c10', corbata: '#0b0c10', camisa: '#2a2c34',
    },
  },
  aragones: {
    nombre: 'Luis Aragonés', apodo: 'El Sabio',
    mult: { dano: 1, vida: 1, vel: 1.05, xp: 1.12 },
    resumen: '+5 % de velocidad y +12 % de experiencia.',
    ulti: {
      tipo: 'furia', // ver ulti.js: recarga doble, velocidad e imán durante unos segundos
      nombre: 'Furia Roja',
      descripcion: 'Durante 7 s tus armas recargan el doble de rápido, vas un 25 % más veloz y atraes la experiencia desde lejos.',
      duracion: 7, bonoVel: 1.25, iman: 3,
    },
    aspecto: {
      piel: '#e8bb94', pelo: { c: '#e6e6e6', e: 'entradas' }, gafas: true, edad: 'mayor', nariz: 'grande',
      camiseta: { c: '#2d4a8a', c2: '#ffffff', p: 'traje' }, pantalon: '#2d4a8a', medias: '#2d4a8a', botas: '#2d2d2d', corbata: ROJO,
    },
  },
};
Object.values(ENTRENADORES).forEach((e) => { e.pack = PACK_BASE; });
Object.assign(ENTRENADORES, ENTRENADORES_ALBA); // Benito Floro y César Ferrando (DLC del Alba)
Object.assign(ENTRENADORES, ENTRENADORES_MURCIA); // Mario Simón y David Vidal (DLC del Murcia)
Object.assign(ENTRENADORES, ENTRENADORES_BRASIL); // Mário Zagallo y Luiz Felipe Scolari (DLC de Brasil)

// ---------------------------------------------------------------------------------------------
// Rivales: 16 equipos famosos con jugadores genéricos. Cada equipo se desbloquea en una oleada.
// `kit` = camiseta del equipo (patrones: liso, franjas, aros, mitad, mangas, cuello, banda).
// ---------------------------------------------------------------------------------------------

export const PIELES = ['#f2c6a0', '#e0ac84', '#c68642', '#8d5524', '#ffdbb4'];
export const PELOS = [
  { c: '#2b1b12', e: 'corto' }, { c: '#6b4423', e: 'raya' }, { c: '#d9b24c', e: 'degradado' }, { c: '#111111', e: 'rizado' },
  { c: '#7a2f1d', e: 'largo' }, { c: '#16110d', e: 'rapado' }, { c: '#3a2214', e: 'tupe' }, { c: '#1a1410', e: 'afro' },
];

const equipo = (nombre, stats, camiseta, extra = {}) => ({ nombre, ...stats, kit: { camiseta, ...extra } });

export const EQUIPOS = {
  madrid: equipo('Real Madrid', { vida: 10, velocidad: 55, radio: 12, dano: 4, xp: 1, peso: 1, desde: 1 },
    { c: '#fafafa', c2: '#7b3fa0', p: 'cuello' }, { pantalon: '#fafafa', medias: '#fafafa', botas: '#222222' }),
  barca: equipo('FC Barcelona', { vida: 8, velocidad: 62, radio: 11, dano: 4, xp: 1, peso: 0.9, desde: 1 },
    { c: '#a50044', c2: '#004d98', p: 'franjas' }, { pantalon: '#004d98', medias: '#a50044', botas: '#222222' }),
  bayern: equipo('Bayern', { vida: 14, velocidad: 52, radio: 13, dano: 5, xp: 2, peso: 0.6, desde: 3 , dispara: { cada: 7, vel: 230, rango: 540 } },
    { c: '#dc052d', c2: '#ffffff', p: 'cuello' }, { pantalon: '#ffffff', medias: '#dc052d', botas: '#111111' }),
  liverpool: equipo('Liverpool', { vida: 7, velocidad: 92, radio: 10, dano: 3, xp: 1, peso: 0.5, desde: 2 , embiste: { cada: 4.5, mult: 2.3, dur: 0.7 } },
    { c: '#d4101e', c2: '#ffffff', p: 'liso' }, { pantalon: '#d4101e', medias: '#d4101e', botas: '#f4f4f4' }),
  city: equipo('Man. City', { vida: 16, velocidad: 56, radio: 12, dano: 5, xp: 2, peso: 0.55, desde: 3 , dispara: { cada: 6, vel: 225, rango: 540 } },
    { c: '#6cabdd', c2: '#ffffff', p: 'liso' }, { pantalon: '#ffffff', medias: '#6cabdd', botas: '#222222' }),
  united: equipo('Man. United', { vida: 55, velocidad: 38, radio: 19, dano: 9, xp: 5, peso: 0.22, desde: 3 },
    { c: '#da291c', c2: '#111111', p: 'mangas' }, { pantalon: '#ffffff', medias: '#111111', botas: '#111111' }),
  chelsea: equipo('Chelsea', { vida: 16, velocidad: 60, radio: 12, dano: 5, xp: 2, peso: 0.5, desde: 4 , dispara: { cada: 6.5, vel: 215, rango: 520 } },
    { c: '#034694', c2: '#ffffff', p: 'liso' }, { pantalon: '#034694', medias: '#ffffff', botas: '#f4f4f4' }),
  arsenal: equipo('Arsenal', { vida: 13, velocidad: 72, radio: 11, dano: 4, xp: 2, peso: 0.5, desde: 4 , embiste: { cada: 6, mult: 2.2, dur: 0.6 } },
    { c: '#ef0107', c2: '#ffffff', p: 'mangas' }, { pantalon: '#ffffff', medias: '#ef0107', botas: '#222222' }),
  juventus: equipo('Juventus', { vida: 24, velocidad: 56, radio: 13, dano: 6, xp: 3, peso: 0.45, desde: 5 , dispara: { cada: 7.5, vel: 220, rango: 520 } },
    { c: '#111111', c2: '#ffffff', p: 'franjas' }, { pantalon: '#111111', medias: '#ffffff', botas: '#111111' }),
  milan: equipo('Milan', { vida: 26, velocidad: 54, radio: 13, dano: 6, xp: 3, peso: 0.45, desde: 5 , dispara: { cada: 7.5, vel: 220, rango: 520 } },
    { c: '#fb090b', c2: '#111111', p: 'franjas' }, { pantalon: '#111111', medias: '#fb090b', botas: '#222222' }),
  inter: equipo('Inter', { vida: 26, velocidad: 57, radio: 13, dano: 6, xp: 3, peso: 0.45, desde: 6 , dispara: { cada: 6, vel: 235, rango: 540 } },
    { c: '#0068a8', c2: '#111111', p: 'franjas' }, { pantalon: '#111111', medias: '#0068a8', botas: '#f4f4f4' }),
  psg: equipo('PSG', { vida: 18, velocidad: 96, radio: 10, dano: 5, xp: 3, peso: 0.4, desde: 6 , embiste: { cada: 5, mult: 2.2, dur: 0.7 } },
    { c: '#00183f', c2: '#e30613', p: 'banda' }, { pantalon: '#00183f', medias: '#00183f', botas: '#f4f4f4' }),
  dortmund: equipo('Dortmund', { vida: 12, velocidad: 108, radio: 10, dano: 4, xp: 2, peso: 0.4, desde: 7 , embiste: { cada: 4, mult: 2.4, dur: 0.8 } },
    { c: '#fde100', c2: '#111111', p: 'liso' }, { pantalon: '#111111', medias: '#fde100', botas: '#111111' }),
  ajax: equipo('Ajax', { vida: 22, velocidad: 66, radio: 12, dano: 5, xp: 3, peso: 0.45, desde: 8 },
    { c: '#ffffff', c2: '#d2122e', p: 'banda' }, { pantalon: '#ffffff', medias: '#ffffff', botas: '#222222' }),
  benfica: equipo('Benfica', { vida: 80, velocidad: 36, radio: 21, dano: 11, xp: 7, peso: 0.2, desde: 8 },
    { c: '#e30613', c2: '#ffffff', p: 'cuello' }, { pantalon: '#ffffff', medias: '#e30613', botas: '#111111' }),
  napoli: equipo('Nápoles', { vida: 34, velocidad: 62, radio: 13, dano: 7, xp: 4, peso: 0.4, desde: 9 , dispara: { cada: 5.5, vel: 240, rango: 560 } },
    { c: '#12a0d7', c2: '#ffffff', p: 'aros' }, { pantalon: '#ffffff', medias: '#12a0d7', botas: '#222222' }),
};

// ---------------------------------------------------------------------------------------------
// Jefes: entrenadores y estrellas de los grandes rivales. Salen cada 5 oleadas, uno tras otro.
// ---------------------------------------------------------------------------------------------

export const ORDEN_JEFES = ['guardiola', 'mourinho', 'cristiano', 'messi', 'vinicius', 'yamal', 'neymar', 'bale', 'benzema', 'suarez'];

export const JEFES = {
  guardiola: {
    desde: 0,
    nombre: 'Pep Guardiola', equipo: 'FC Barcelona', vida: 500, velocidad: 46, radio: 24, dano: 12, xp: 40, freno: 0.15,
    habilidad: 'Rondo, pases en círculo, tiki-taka y espiral de balones', cada: 7,
    aspecto: {
      piel: '#f0c8a6', pelo: { c: '#3a2a20', e: 'calvo' }, barba: 'rgba(120,115,110,0.5)', cejas: true, complexion: 'delgada', cara: 'fina', ropa: 'jersey',
      camiseta: { c: '#5d6270', c2: '#a50044', p: 'traje' }, pantalon: '#1d2a3c', medias: '#1d2a3c', botas: '#111111', corbata: '#a50044', camisa: '#dfe8f2',
    },
  },
  mourinho: {
    desde: 0,
    nombre: 'José Mourinho', equipo: 'Real Madrid', vida: 800, velocidad: 40, radio: 28, dano: 15, xp: 50, freno: 0.1,
    habilidad: 'Autobús: ondas de choque, muro de defensas y embestida', cada: 6, radioPulso: 210,
    aspecto: {
      piel: '#e0b08a', pelo: { c: '#b8b8b8', e: 'corto' }, barba: 'rgba(130,130,130,0.55)', cejas: true, edad: 'mayor', gesto: 'chulo', ropa: 'abrigo',
      camiseta: { c: '#353a46', c2: '#ffffff', p: 'traje' }, pantalon: '#16161a', medias: '#16161a', botas: '#111111', corbata: '#7b3fa0',
    },
  },
  cristiano: {
    desde: 1,
    nombre: 'Cristiano Ronaldo', equipo: 'Real Madrid', vida: 600, velocidad: 58, radio: 24, dano: 14, xp: 45, freno: 0.15,
    habilidad: 'Cañonazos, ráfagas y el salto «Siuuu»', cada: 2.6,
    aspecto: {
      piel: '#e2b48c', pelo: { c: '#16110d', e: 'tupe' }, pendiente: '#ffffff', cejas: true, gesto: 'chulo', cara: 'cuadrada', complexion: 'ancha',
      camiseta: { c: '#fafafa', c2: '#7b3fa0', p: 'cuello' }, pantalon: '#fafafa', medias: '#fafafa', botas: '#f2c94c',
    },
  },
  messi: {
    desde: 1,
    nombre: 'Leo Messi', equipo: 'FC Barcelona', vida: 400, velocidad: 78, radio: 20, dano: 13, xp: 45, freno: 0.2,
    habilidad: 'Regates: embestidas encadenadas, rosca y extremos', cada: 3.2,
    aspecto: {
      piel: '#ecc09c', pelo: { c: '#5a3a22', e: 'atras' }, barba: '#5a3a22', tatuaje: '#2a2a40', estatura: 'baja',
      camiseta: { c: '#a50044', c2: '#004d98', p: 'franjas' }, pantalon: '#004d98', medias: '#a50044', botas: '#111111',
    },
  },
  vinicius: {
    desde: 0,
    nombre: 'Vinicius Jr.', equipo: 'Real Madrid', vida: 430, velocidad: 82, radio: 20, dano: 13, xp: 46, freno: 0.2,
    habilidad: 'Embestidas en zigzag, rosca y ráfagas', cada: 3.0,
    aspecto: {
      piel: '#6b4423', pelo: { c: '#111111', e: 'rastas' }, pendiente: '#ffd84a', dientes: true, complexion: 'delgada',
      camiseta: { c: '#fafafa', c2: '#7b3fa0', p: 'cuello' }, pantalon: '#fafafa', medias: '#fafafa', botas: '#7cff4d',
    },
  },
  yamal: {
    desde: 1,
    nombre: 'Lamine Yamal', equipo: 'FC Barcelona', vida: 390, velocidad: 88, radio: 18, dano: 12, xp: 48, freno: 0.2,
    habilidad: 'Rosca, tiki-taka y extremos', cada: 2.8,
    aspecto: {
      piel: '#a56a3c', pelo: { c: '#111111', e: 'rizado' }, edad: 'joven', gesto: 'sonrisa', complexion: 'delgada',
      camiseta: { c: '#a50044', c2: '#004d98', p: 'franjas' }, pantalon: '#004d98', medias: '#a50044', botas: '#ffd84a',
    },
  },
  neymar: {
    desde: 2,
    nombre: 'Neymar Jr.', equipo: 'Brasil', vida: 540, velocidad: 64, radio: 22, dano: 14, xp: 52, freno: 0.15,
    habilidad: 'Lluvia de bicicletas, saltos y espirales', cada: 3.0,
    aspecto: {
      piel: '#c68642', pelo: { c: '#f0d870', e: 'cresta', c2: '#3a2a20' }, tatuaje: '#3a2a20', pendiente: '#ffffff', barba: '#3a2a20', estiloBarba: 'perilla', gesto: 'chulo', complexion: 'delgada',
      camiseta: { c: '#f2c200', c2: '#1a7a3a', p: 'cuello' }, pantalon: '#1b3f9c', medias: '#ffffff', botas: '#ff3bd4',
    },
  },
  bale: {
    desde: 2,
    nombre: 'Gareth Bale', equipo: 'Real Madrid', vida: 660, velocidad: 70, radio: 24, dano: 15, xp: 55, freno: 0.12,
    habilidad: 'Cañonazos enormes y arrancadas de velocista', cada: 2.8,
    aspecto: {
      piel: '#f0c8a6', pelo: { c: '#6b4423', e: 'mono' }, barba: '#6b4423', cara: 'fina',
      camiseta: { c: '#fafafa', c2: '#7b3fa0', p: 'cuello' }, pantalon: '#fafafa', medias: '#fafafa', botas: '#1d1d1d',
    },
  },
  benzema: {
    desde: 3,
    nombre: 'Karim Benzema', equipo: 'Real Madrid', vida: 720, velocidad: 52, radio: 24, dano: 15, xp: 56, freno: 0.12,
    habilidad: 'Disparos de precisión, rondos y toques de primera', cada: 2.9,
    aspecto: {
      piel: '#d9a77a', pelo: { c: '#111111', e: 'rapado' }, barba: '#111111', cejas: true, complexion: 'ancha',
      camiseta: { c: '#fafafa', c2: '#7b3fa0', p: 'cuello' }, pantalon: '#fafafa', medias: '#fafafa', botas: '#d8d8d8',
    },
  },
  suarez: {
    desde: 3,
    nombre: 'Luis Suárez', equipo: 'FC Barcelona', vida: 780, velocidad: 66, radio: 24, dano: 16, xp: 58, freno: 0.1,
    habilidad: 'Mordiscos: embestidas con pulso, murallas y autobús', cada: 3.0, radioPulso: 190,
    aspecto: {
      piel: '#e0ac84', pelo: { c: '#3a2214', e: 'raya' }, barba: 'rgba(58,34,20,0.45)', dientes: true, cara: 'cuadrada',
      camiseta: { c: '#a50044', c2: '#004d98', p: 'franjas' }, pantalon: '#004d98', medias: '#a50044', botas: '#111111',
    },
  },
};

// ---------------------------------------------------------------------------------------------
// Armas. `tipo`: 'disparo' (el portero no puede usarlas), 'cuerpo' o 'movil' (regates y movilidad). Índice 0 = nivel 1.
// `familia` (solo visual): las de área llevan 'area'; las demás se pintan con el color de su `tipo`.
// ---------------------------------------------------------------------------------------------

export const ARMAS = {
  balon: {
    nombre: 'Balón de reglamento', tipo: 'disparo', icono: 'balon',
    descripcion: 'Chuta balones a los rivales más cercanos.',
    niveles: [
      { cd: 1.0, n: 1, dano: 8, perfora: 1 },
      { cd: 0.9, n: 2, dano: 8, perfora: 1 },
      { cd: 0.85, n: 2, dano: 11, perfora: 2 },
      { cd: 0.75, n: 3, dano: 11, perfora: 2 },
      { cd: 0.6, n: 4, dano: 14, perfora: 3 },
    ],
    mejoras: ['Un balón más', 'Más daño y atraviesa un rival más', 'Un balón más', 'Más daño, atraviesa y chuta más rápido'],
  },
  canonazo: {
    nombre: 'Cañonazo de falta', tipo: 'disparo', icono: 'canon',
    descripcion: 'Un chutazo enorme que atraviesa a muchos rivales y los lanza por los aires.',
    niveles: [
      { cd: 3.2, dano: 34, perfora: 4, r: 12 },
      { cd: 2.9, dano: 44, perfora: 5, r: 13 },
      { cd: 2.6, dano: 56, perfora: 6, r: 14 },
      { cd: 2.3, dano: 70, perfora: 8, r: 15 },
      { cd: 1.9, dano: 95, perfora: 12, r: 17 },
    ],
    mejoras: ['Más daño', 'Más daño y atraviesa más', 'Más daño y atraviesa más', 'Mucho más daño y dispara más rápido'],
  },
  corner: {
    nombre: 'Saque de esquina', tipo: 'disparo', icono: 'esquina',
    descripcion: 'Lanza balones en todas las direcciones a la vez.',
    niveles: [
      { cd: 3.6, n: 6, dano: 8, perfora: 1 },
      { cd: 3.3, n: 8, dano: 9, perfora: 1 },
      { cd: 3.0, n: 10, dano: 11, perfora: 1 },
      { cd: 2.7, n: 12, dano: 13, perfora: 2 },
      { cd: 2.3, n: 16, dano: 16, perfora: 2 },
    ],
    mejoras: ['Más balones y daño', 'Más balones y daño', 'Más balones, daño y atraviesan', 'Muchos más balones y más rápido'],
  },
  efecto: {
    nombre: 'Balón con efecto', tipo: 'disparo', icono: 'efecto',
    descripcion: 'Balones teledirigidos que persiguen a un rival hasta darle.',
    niveles: [
      { cd: 1.8, n: 1, dano: 11 },
      { cd: 1.6, n: 2, dano: 11 },
      { cd: 1.4, n: 2, dano: 14 },
      { cd: 1.2, n: 3, dano: 14 },
      { cd: 0.9, n: 4, dano: 18 },
    ],
    mejoras: ['Un balón más', 'Más daño', 'Un balón más', 'Un balón más, más daño y más rápido'],
  },
  bufanda: {
    nombre: 'Bufanda rojiblanca', tipo: 'cuerpo', icono: 'bufanda',
    descripcion: 'Un latigazo de bufanda golpea a todos los que tengas delante.',
    niveles: [
      { cd: 1.5, largo: 95, ancho: 1.05, dano: 12, ambos: false },
      { cd: 1.35, largo: 108, ancho: 1.1, dano: 15, ambos: false },
      { cd: 1.2, largo: 120, ancho: 1.2, dano: 18, ambos: false },
      { cd: 1.05, largo: 135, ancho: 1.3, dano: 21, ambos: true },
      { cd: 0.9, largo: 150, ancho: 1.4, dano: 26, ambos: true },
    ],
    mejoras: ['Más alcance y daño', 'Más alcance y daño', 'Golpea a los dos lados', 'Más alcance, daño y velocidad'],
  },
  banderines: {
    nombre: 'Banderines de córner', tipo: 'cuerpo', icono: 'banderin',
    descripcion: 'Banderines que giran a tu alrededor y empujan a quien se acerca.',
    niveles: [
      { n: 1, radio: 70, dano: 6, vel: 2.4 },
      { n: 2, radio: 76, dano: 7, vel: 2.5 },
      { n: 2, radio: 86, dano: 9, vel: 2.7 },
      { n: 3, radio: 96, dano: 10, vel: 2.9 },
      { n: 4, radio: 108, dano: 12, vel: 3.2 },
    ],
    mejoras: ['Un banderín más', 'Más daño y radio', 'Un banderín más', 'Un banderín más y más rápidos'],
  },
  canticos: {
    nombre: 'Cántico de la grada', tipo: 'cuerpo', icono: 'megafono', familia: 'area',
    descripcion: 'La grada canta y una onda sonora aparta y daña a los rivales.',
    niveles: [
      { cd: 6.0, radio: 120, dano: 10, empuje: 300 },
      { cd: 5.4, radio: 140, dano: 14, empuje: 330 },
      { cd: 4.9, radio: 165, dano: 18, empuje: 360 },
      { cd: 4.3, radio: 190, dano: 24, empuje: 390 },
      { cd: 3.5, radio: 225, dano: 32, empuje: 430 },
    ],
    mejoras: ['Más radio y daño', 'Más radio y daño', 'Más radio, daño y frecuencia', 'Mucho más radio y daño'],
  },
  silbato: {
    nombre: 'Silbato del árbitro', tipo: 'cuerpo', icono: 'silbato', familia: 'area',
    descripcion: 'Pitido que ralentiza a todos los rivales cercanos y los hiere un poco.',
    niveles: [
      { cd: 9.0, radio: 280, dano: 4, lento: 2.0 },
      { cd: 8.0, radio: 320, dano: 6, lento: 2.5 },
      { cd: 7.2, radio: 360, dano: 8, lento: 3.0 },
      { cd: 6.5, radio: 420, dano: 11, lento: 3.5 },
      { cd: 5.5, radio: 520, dano: 15, lento: 4.5 },
    ],
    mejoras: ['Más radio y duración', 'Más radio y duración', 'Más radio, daño y duración', 'Mucho más radio y más a menudo'],
  },
  tarjeta: {
    nombre: 'Tarjeta roja', tipo: 'cuerpo', icono: 'tarjeta',
    descripcion: 'Expulsa a los rivales más fuertes: daño extra según su vida (poco contra jefes).',
    niveles: [
      { cd: 8.0, n: 1, dano: 20, pct: 0.10 },
      { cd: 7.0, n: 1, dano: 28, pct: 0.14 },
      { cd: 6.2, n: 2, dano: 36, pct: 0.18 },
      { cd: 5.4, n: 2, dano: 46, pct: 0.22 },
      { cd: 4.5, n: 3, dano: 60, pct: 0.28 },
    ],
    mejoras: ['Más daño', 'Expulsa a un rival más', 'Más daño', 'Un rival más y más a menudo'],
  },
  var: {
    nombre: 'VAR', tipo: 'cuerpo', icono: 'var', familia: 'area',
    descripcion: 'Revisa la jugada: caen rayos sobre varios rivales de la pantalla.',
    niveles: [
      { cd: 5.0, n: 2, dano: 22, radio: 50 },
      { cd: 4.5, n: 3, dano: 28, radio: 55 },
      { cd: 4.1, n: 4, dano: 36, radio: 60 },
      { cd: 3.6, n: 5, dano: 46, radio: 66 },
      { cd: 3.0, n: 6, dano: 60, radio: 74 },
    ],
    mejoras: ['Un rayo más', 'Un rayo más y más daño', 'Un rayo más y más área', 'Un rayo más y mucho más daño'],
  },
  // --- Cuerpo a cuerpo ---
  cabezazo: {
    nombre: 'Cabezazo', tipo: 'cuerpo', icono: 'cabezazo',
    descripcion: 'Un testarazo corto y brutal contra el rival más cercano: daña, aparta y aturde.',
    niveles: [
      { cd: 2.6, largo: 85, ancho: 0.9, dano: 22, aturde: 0.8 },
      { cd: 2.4, largo: 92, ancho: 1.0, dano: 28, aturde: 1.0 },
      { cd: 2.2, largo: 100, ancho: 1.1, dano: 36, aturde: 1.2 },
      { cd: 2.0, largo: 110, ancho: 1.25, dano: 46, aturde: 1.4 },
      { cd: 1.6, largo: 125, ancho: 1.4, dano: 62, aturde: 1.8 },
    ],
    mejoras: ['Más daño y aturde más', 'Más alcance y daño', 'Más daño y aturde más', 'Mucho más daño, alcance y rapidez'],
  },
  entrada: {
    nombre: 'Entrada rasante', tipo: 'cuerpo', icono: 'entrada',
    descripcion: 'Te deslizas hacia delante llevándote por delante a todos los que cruzas.',
    desdeMinuto: [0, 0, 0, 10, 15],
    cdMin: 3,
    niveles: [
      { cd: 5.5, largo: 150, ancho: 36, dano: 20, empuje: 380 },
      { cd: 5.0, largo: 170, ancho: 38, dano: 26, empuje: 400 },
      { cd: 4.6, largo: 190, ancho: 40, dano: 34, empuje: 420 },
      { cd: 4.2, largo: 210, ancho: 44, dano: 44, empuje: 450 },
      { cd: 3.4, largo: 240, ancho: 50, dano: 60, empuje: 500 },
    ],
    mejoras: ['Más recorrido y daño', 'Más recorrido y daño', 'Más daño y ancho', 'Mucho más daño y más a menudo'],
  },
  barrera: {
    nombre: 'Barrera defensiva', tipo: 'cuerpo', icono: 'barrera', familia: 'area',
    descripcion: 'Una barrera te protege unos segundos: no recibes daño y los balones rivales rebotan.',
    niveles: [
      { cd: 14, dur: 2.0, radio: 60 },
      { cd: 13, dur: 2.5, radio: 64 },
      { cd: 12, dur: 3.0, radio: 70 },
      { cd: 11, dur: 3.6, radio: 76 },
      { cd: 9, dur: 4.5, radio: 84 },
    ],
    mejoras: ['Dura más', 'Dura más y se activa antes', 'Dura más y más grande', 'Dura mucho más y se activa antes'],
  },
  despeje: {
    nombre: 'Despeje', tipo: 'cuerpo', icono: 'despeje',
    descripcion: 'Un patadón en abanico que lanza lejos a los rivales de delante y destruye sus balones.',
    niveles: [
      { cd: 4.0, radio: 150, dano: 14, empuje: 520 },
      { cd: 3.7, radio: 165, dano: 18, empuje: 560 },
      { cd: 3.4, radio: 180, dano: 24, empuje: 600 },
      { cd: 3.0, radio: 200, dano: 32, empuje: 650 },
      { cd: 2.4, radio: 230, dano: 44, empuje: 720 },
    ],
    mejoras: ['Más alcance y daño', 'Más alcance y daño', 'Más daño y fuerza', 'Mucho más alcance y más a menudo'],
  },
  // --- Disparo ---
  vaselina: {
    nombre: 'Vaselina', tipo: 'disparo', icono: 'vaselina',
    descripcion: 'Balones por alto que caen sobre los rivales y explotan en área.',
    niveles: [
      { cd: 3.4, n: 1, dano: 26, radio: 70 },
      { cd: 3.1, n: 2, dano: 26, radio: 72 },
      { cd: 2.9, n: 2, dano: 34, radio: 80 },
      { cd: 2.6, n: 3, dano: 34, radio: 86 },
      { cd: 2.1, n: 4, dano: 46, radio: 100 },
    ],
    mejoras: ['Un balón más', 'Más daño y área', 'Un balón más', 'Un balón más, más daño y más rápido'],
  },
  chilena: {
    nombre: 'Chilena', tipo: 'disparo', icono: 'chilena',
    descripcion: 'Una chilena espectacular: dos balones potentes salen en direcciones opuestas.',
    niveles: [
      { cd: 2.8, dano: 18, perfora: 3, pares: 1 },
      { cd: 2.6, dano: 22, perfora: 3, pares: 1 },
      { cd: 2.4, dano: 26, perfora: 4, pares: 2 },
      { cd: 2.1, dano: 32, perfora: 4, pares: 2 },
      { cd: 1.7, dano: 42, perfora: 6, pares: 3 },
    ],
    mejoras: ['Más daño', 'Un par de balones más', 'Más daño y atraviesa más', 'Un par más, mucho más daño y más rápido'],
  },
  volea: {
    nombre: 'Volea', tipo: 'disparo', icono: 'volea',
    descripcion: 'Una ráfaga de remates de primera contra el rival más cercano.',
    niveles: [
      { cd: 2.2, n: 3, dano: 7 },
      { cd: 2.0, n: 4, dano: 8 },
      { cd: 1.8, n: 5, dano: 9 },
      { cd: 1.6, n: 6, dano: 11 },
      { cd: 1.3, n: 8, dano: 14 },
    ],
    mejoras: ['Un remate más', 'Un remate más', 'Dos remates más y más daño', 'Dos remates más, más daño y más rápido'],
  },
  penalti: {
    nombre: 'Penalti', tipo: 'disparo', icono: 'penalti',
    descripcion: 'Un chut certero al rival más duro de la pantalla: no falla.',
    niveles: [
      { cd: 7.0, dano: 60 },
      { cd: 6.4, dano: 85 },
      { cd: 5.8, dano: 115 },
      { cd: 5.0, dano: 150 },
      { cd: 4.0, dano: 220 },
    ],
    mejoras: ['Más daño', 'Más daño', 'Mucho más daño', 'Daño enorme y se lanza más a menudo'],
  },
  // --- Regates y movilidad ---
  regate: {
    nombre: 'Regate', tipo: 'movil', icono: 'regate',
    descripcion: 'Un quiebro rápido en tu dirección: eres intocable un momento y apartas a quien cruzas.',
    // Muy fuerte a niveles altos (te hace intocable): los niveles 3, 4 y 5 no salen hasta bien avanzada la partida
    // y, por mucho que bajes la recarga, nunca se lanza más a menudo que cada `cdMin` segundos.
    desdeMinuto: [0, 0, 8, 13, 18],
    cdMin: 4.5,
    niveles: [
      { cd: 7.0, impulso: 480, invul: 0.3, dano: 8, empuje: 200 },
      { cd: 6.5, impulso: 500, invul: 0.35, dano: 12, empuje: 230 },
      { cd: 6.0, impulso: 520, invul: 0.4, dano: 18, empuje: 260 },
      { cd: 5.5, impulso: 560, invul: 0.45, dano: 26, empuje: 300 },
      { cd: 5.0, impulso: 600, invul: 0.55, dano: 36, empuje: 340 },
    ],
    mejoras: ['Más impulso y un poco más intocable', 'Más daño (desde el minuto 8)', 'Más impulso y daño (desde el minuto 13)', 'El regate definitivo (desde el minuto 18)'],
  },
  cano: {
    nombre: 'Caño', tipo: 'movil', icono: 'cano',
    descripcion: 'Humillas a los rivales de tu alrededor: se quedan aturdidos un buen rato.',
    niveles: [
      { cd: 8.0, radio: 110, aturde: 1.0, dano: 6 },
      { cd: 7.2, radio: 125, aturde: 1.3, dano: 8 },
      { cd: 6.5, radio: 140, aturde: 1.6, dano: 11 },
      { cd: 5.8, radio: 160, aturde: 1.9, dano: 15 },
      { cd: 4.8, radio: 190, aturde: 2.4, dano: 22 },
    ],
    mejoras: ['Más radio y aturdimiento', 'Más radio y aturdimiento', 'Más radio, daño y aturdimiento', 'Mucho más radio y más a menudo'],
  },
  pared: {
    nombre: 'Pared', tipo: 'movil', icono: 'pared',
    descripcion: 'Un balón que va a por el rival más cercano y vuelve a tus pies, golpeando a la ida y a la vuelta.',
    niveles: [
      { cd: 2.4, n: 1, dano: 10 },
      { cd: 2.2, n: 1, dano: 13 },
      { cd: 2.0, n: 2, dano: 13 },
      { cd: 1.8, n: 2, dano: 17 },
      { cd: 1.4, n: 3, dano: 22 },
    ],
    mejoras: ['Más daño', 'Un balón más', 'Más daño', 'Un balón más, más daño y más rápido'],
  },
  contragolpe: {
    nombre: 'Contragolpe', tipo: 'movil', icono: 'contragolpe',
    descripcion: 'Arrancas a toda velocidad un rato: corres más y pegas más fuerte mientras dura.',
    desdeMinuto: [0, 0, 6, 11, 16],
    niveles: [
      { cd: 9.0, dur: 2.5, vel: 0.25, dano: 0.10 },
      { cd: 8.4, dur: 3.0, vel: 0.28, dano: 0.14 },
      { cd: 7.8, dur: 3.5, vel: 0.32, dano: 0.18 },
      { cd: 7.0, dur: 4.0, vel: 0.36, dano: 0.24 },
      { cd: 5.8, dur: 5.0, vel: 0.42, dano: 0.32 },
    ],
    mejoras: ['Dura más y más veloz', 'Dura más y más daño', 'Dura más y más veloz', 'Dura mucho más y se activa antes'],
  },
  champions: {
    nombre: 'Himno de la Champions', tipo: 'cuerpo', icono: 'champions', familia: 'area',
    descripcion: 'Una onda de estadio sacude todo a tu alrededor: daña, empuja y aturde.',
    niveles: [
      { cd: 6.5, radio: 150, dano: 26, aturde: 0.8 },
      { cd: 6.0, radio: 180, dano: 36, aturde: 1.0 },
      { cd: 5.5, radio: 210, dano: 48, aturde: 1.2 },
      { cd: 5.0, radio: 245, dano: 66, aturde: 1.5 },
      { cd: 4.2, radio: 290, dano: 95, aturde: 2.0 },
    ],
    mejoras: ['Onda más grande y más daño', 'Más grande, más daño y aturde más', 'Mucho más daño y alcance', 'Enorme, aturde mucho y suena más a menudo'],
  },
  bengala: {
    nombre: 'Bengala de la grada', tipo: 'cuerpo', icono: 'bengala', familia: 'area',
    descripcion: 'Lanzas bengalas que dejan fuego en el suelo: los rivales que lo pisan se queman.',
    niveles: [
      { cd: 5.0, n: 1, dano: 7, radio: 52, dur: 3.0 },
      { cd: 4.6, n: 1, dano: 9, radio: 58, dur: 3.4 },
      { cd: 4.2, n: 2, dano: 11, radio: 62, dur: 3.8 },
      { cd: 3.8, n: 2, dano: 14, radio: 68, dur: 4.2 },
      { cd: 3.2, n: 3, dano: 18, radio: 78, dur: 5.0 },
    ],
    mejoras: ['Más daño y dura más', 'Otra bengala más', 'Más daño y más grande', 'Una bengala más y fuego enorme'],
  },
  // --- Habilidades nuevas (fase 7) ---
  carambola: {
    nombre: 'Gol de carambola', tipo: 'disparo', icono: 'carambola',
    descripcion: 'Un balón que rebota de rival en rival: cada rebote pega un 10 % más fuerte.',
    niveles: [
      { cd: 2.2, n: 1, dano: 9, rebotes: 2 },
      { cd: 2.0, n: 1, dano: 11, rebotes: 3 },
      { cd: 1.8, n: 2, dano: 12, rebotes: 3 },
      { cd: 1.6, n: 2, dano: 14, rebotes: 4 },
      { cd: 1.3, n: 3, dano: 18, rebotes: 5 },
    ],
    mejoras: ['Más daño y un rebote más', 'Un balón más', 'Más daño y un rebote más', 'Un balón más, más daño, un rebote más y más rápido'],
  },
  presion: {
    nombre: 'Presión alta', tipo: 'cuerpo', icono: 'presion',
    descripcion: 'Canteranos rojiblancos te acompañan y salen a presionar al rival más cercano: lo golpean, lo frenan y vuelven.',
    // `cd`: lo que tarda cada canterano en volver a salir; `alcance`: hasta dónde sale; `radio`: el golpe al llegar
    niveles: [
      { cd: 1.8, n: 1, dano: 10, alcance: 210, radio: 30 },
      { cd: 1.7, n: 2, dano: 11, alcance: 230, radio: 32 },
      { cd: 1.5, n: 2, dano: 15, alcance: 250, radio: 36 },
      { cd: 1.3, n: 3, dano: 18, alcance: 270, radio: 40 },
      { cd: 1.0, n: 4, dano: 24, alcance: 300, radio: 46 },
    ],
    mejoras: ['Un canterano más', 'Más daño y más alcance', 'Un canterano más', 'Un canterano más, más daño y presionan más a menudo'],
  },
  ola: {
    nombre: 'La ola', tipo: 'cuerpo', icono: 'ola', familia: 'area',
    descripcion: 'La grada hace la ola: un frente de aficionados sale de ti, barre el campo y arrastra a todos los rivales que pilla.',
    niveles: [
      { cd: 7.0, largo: 300, dano: 14, empuje: 260, olas: 1 },
      { cd: 6.4, largo: 340, dano: 18, empuje: 280, olas: 1 },
      { cd: 5.8, largo: 380, dano: 24, empuje: 300, olas: 1 },
      { cd: 5.2, largo: 420, dano: 30, empuje: 330, olas: 2 },
      { cd: 4.4, largo: 480, dano: 40, empuje: 360, olas: 2 },
    ],
    mejoras: ['Más ancha y más daño', 'Más ancha y más daño', 'Dos olas a la vez: hacia delante y hacia atrás', 'Más ancha, más daño y más a menudo'],
  },
  fueraDeJuego: {
    nombre: 'Fuera de juego', tipo: 'cuerpo', icono: 'fuera', familia: 'area',
    descripcion: 'Adelantas la línea: los rivales que la pisan caen en fuera de juego, se quedan clavados y reciben daño.',
    niveles: [
      { cd: 8.0, largo: 220, dano: 16, aturde: 1.0, dur: 3.0 },
      { cd: 7.4, largo: 260, dano: 22, aturde: 1.2, dur: 3.4 },
      { cd: 6.8, largo: 300, dano: 30, aturde: 1.4, dur: 3.8 },
      { cd: 6.0, largo: 340, dano: 40, aturde: 1.6, dur: 4.2 },
      { cd: 5.0, largo: 400, dano: 54, aturde: 2.0, dur: 5.0 },
    ],
    mejoras: ['Línea más larga y aturde más', 'Más daño y dura más', 'Más larga, más daño y aturde más', 'La línea perfecta: enorme y más a menudo'],
  },
  ruleta: {
    nombre: 'Ruleta', tipo: 'movil', icono: 'ruleta',
    descripcion: 'Giras sobre el balón: apartas a los que te rodean y les devuelves sus balones convertidos en disparos tuyos.',
    niveles: [
      { cd: 6.0, radio: 90, dano: 10, devuelto: 18 },
      { cd: 5.5, radio: 100, dano: 14, devuelto: 24 },
      { cd: 5.0, radio: 115, dano: 18, devuelto: 32 },
      { cd: 4.4, radio: 130, dano: 24, devuelto: 42 },
      { cd: 3.6, radio: 150, dano: 32, devuelto: 56 },
    ],
    mejoras: ['Más radio y daño', 'Más radio y devuelve más fuerte', 'Más radio, daño y más a menudo', 'La ruleta perfecta: enorme y muy a menudo'],
  },
};

/**
 * Mejoras pasivas: cada nivel suma `porNivel` a su atributo. Máximo 5 niveles.
 * `soloDisparo`: solo mejora los disparos, así que no se ofrece a quien no puede disparar (el portero).
 */
export const PASIVAS = {
  botas: { nombre: 'Botas de tacos', descripcion: '+8 % de velocidad de movimiento por nivel.', icono: 'bota', porNivel: 0.08 },
  iman: { nombre: 'Imán de balones', descripcion: '+30 % de radio para recoger experiencia por nivel.', icono: 'iman', porNivel: 0.3 },
  pasion: { nombre: 'Pasión rojiblanca', descripcion: '+20 de vida máxima por nivel y te cura 20.', icono: 'corazon', porNivel: 20 },
  tactica: { nombre: 'Pizarra del míster', descripcion: '+12 % de daño de todas las armas por nivel.', icono: 'pizarra', porNivel: 0.12 },
  cantera: { nombre: 'Cantera', descripcion: '+12 % de experiencia por nivel.', icono: 'estrella', porNivel: 0.12 },
  masaje: { nombre: 'Masajista', descripcion: 'Recuperas 0,5 de vida por segundo y nivel.', icono: 'cruz', porNivel: 0.5 },
  espinilleras: { nombre: 'Espinilleras', descripcion: '-6 % de daño recibido por nivel.', icono: 'escudo', porNivel: 0.06 },
  pulmones: { nombre: 'Pulmones de acero', descripcion: 'Tus armas recargan un 7 % más rápido por nivel.', icono: 'viento', porNivel: 0.07 },
  vision: { nombre: 'Visión de juego', descripcion: '+8 % de área y alcance de tus habilidades por nivel (ondas, golpes, líneas y explosiones).', icono: 'vision', porNivel: 0.08 },
  grandes: { nombre: 'Partidos grandes', descripcion: '+10 % de daño a jefes y rivales élite por nivel: apareces cuando más se te necesita.', icono: 'grandes', porNivel: 0.10 },
  // --- Poderes de los grandes premios: cambian cómo se juega ---
  // Poderes: más fuertes que las mejoras básicas, así que no salen desde el principio (`desdeMinuto` por nivel).
  // Los nombres de los premios de verdad (Balón de Oro, Bota de Oro, Zamora…) se reservan para las ULTRAS.
  balonOro: {
    nombre: 'Toque dorado', poder: true, soloDisparo: true, icono: 'balonOro', porNivel: 0.14, desdeMinuto: [5, 5, 8, 11, 14],
    descripcion: 'Tus balones se vuelven dorados: +14 % de daño de disparo por nivel y atraviesan más rivales (niveles 3 y 5).',
  },
  botaOro: {
    nombre: 'Botas en llamas', poder: true, icono: 'botaOro', porNivel: 1, desdeMinuto: [5, 5, 8, 11, 14],
    descripcion: 'Tus balones llevan fuego: queman al rival (daño cada medio segundo, más fuerte por nivel).',
  },
  guanteOro: {
    nombre: 'Paradón', poder: true, icono: 'guanteOro', porNivel: 1, desdeMinuto: [4, 4, 7, 10, 13],
    descripcion: 'Paras golpes: cada carga anula un impacto y se recupera sola (más cargas y más rápido por nivel).',
  },
  brazalete: {
    nombre: 'Brazalete de capitán', poder: true, icono: 'brazalete', porNivel: 0.25,
    descripcion: 'La ulti se carga un 25 % más rápido por nivel y +3 % de velocidad.',
  },
  trebol: {
    nombre: 'Trébol rojiblanco', poder: true, icono: 'trebol', porNivel: 0.06,
    descripcion: '+6 % de golpe crítico por nivel (los críticos hacen el doble de daño).',
  },
  prorroga: {
    nombre: 'Prórroga', poder: true, icono: 'reloj', porNivel: 1, desdeMinuto: [9, 9, 12, 15, 18],
    descripcion: 'Si caes a 0 de vida te levantas con el 40 % (+10 % por nivel) y expulsas a los rivales cercanos. Al nivel 5, dos veces.',
  },
};

/** Mejoras sin límite: salen cuando ya tienes casi todo al máximo, así la partida nunca se bloquea. */
export const EXTRAS = {
  dano: { nombre: 'Trabajo extra', descripcion: '+4 % de daño (se acumula sin límite).', icono: 'mas' },
  vida: { nombre: 'Doble sesión', descripcion: '+12 de vida máxima y te cura 12.', icono: 'corazon' },
  vel: { nombre: 'Piernas frescas', descripcion: '+2 % de velocidad (hasta +40 %).', icono: 'bota' },
  xp: { nombre: 'Ojeador', descripcion: '+5 % de experiencia.', icono: 'estrella' },
  recarga: { nombre: 'Ritmo de juego', descripcion: 'Las armas recargan un 2 % más rápido (hasta -55 %).', icono: 'viento' },
};


/**
 * Combinaciones («metas»): al juntar ciertas habilidades a cierto nivel se activa un bonus.
 * `requiere`: { habilidad: nivelMínimo }. `distintas`: { cuantas, nivel } = tener N armas distintas a ese nivel.
 * `bonus` (se suman o multiplican en `recalcular`): dano, vel, cd (reduce), armadura, regen, disparo, cuerpo, xp,
 * perfora (+N a los balones), aturde (+segundos) y cdArbitro (recarga de silbato, tarjeta y VAR).
 */
export const SINERGIAS = {
  muro: {
    nombre: 'Muro rojiblanco', icono: 'barrera', requiere: { barrera: 2, cabezazo: 2, despeje: 2 },
    descripcion: '+12 % de resistencia y +15 % de daño cuerpo a cuerpo.', bonus: { armadura: 0.12, cuerpo: 0.15 },
  },
  tikitaka: {
    nombre: 'Tiki-taka', icono: 'pared', requiere: { pared: 3, regate: 2, efecto: 2 },
    descripcion: 'Armas recargan un 10 % más rápido y +8 % de velocidad.', bonus: { cd: 0.10, vel: 0.08 },
  },
  contra: {
    nombre: 'Contraataque letal', icono: 'contragolpe', requiere: { contragolpe: 3, regate: 2, volea: 2 },
    descripcion: '+18 % de daño y +8 % de velocidad.', bonus: { dano: 0.18, vel: 0.08 },
  },
  catenaccio: {
    nombre: 'Catenaccio', icono: 'escudo', requiere: { barrera: 3, tarjeta: 2, silbato: 2 },
    descripcion: '+15 % de resistencia y recuperas 1 de vida por segundo.', bonus: { armadura: 0.15, regen: 1 },
  },
  pichichi: {
    nombre: 'Pichichi', icono: 'penalti', requiere: { penalti: 3, volea: 3, chilena: 2 },
    descripcion: '+30 % de daño de disparo.', bonus: { disparo: 0.30 },
  },
  bombardeo: {
    nombre: 'Bombardeo', icono: 'canon', requiere: { canonazo: 3, corner: 3, vaselina: 2 },
    descripcion: 'Los balones atraviesan a un rival más y +10 % de daño.', bonus: { perfora: 1, dano: 0.10 },
  },
  cholista: {
    nombre: 'Partido a partido', icono: 'bufanda', requiere: { bufanda: 4, banderines: 3, canticos: 3 },
    descripcion: '+30 % de daño cuerpo a cuerpo.', bonus: { cuerpo: 0.30 },
  },
  aereo: {
    nombre: 'Dominio aéreo', icono: 'cabezazo', requiere: { cabezazo: 3, despeje: 3, vaselina: 2 },
    descripcion: 'Aturdes casi un segundo más.', bonus: { aturde: 0.8 },
  },
  arbitro: {
    nombre: 'El árbitro está de nuestra parte', icono: 'var', requiere: { var: 3, tarjeta: 3, silbato: 3 },
    descripcion: 'Silbato, tarjeta y VAR recargan un 30 % más rápido.', bonus: { cdArbitro: 0.30 },
  },
  jugon: {
    nombre: 'Jugón', icono: 'cano', requiere: { regate: 3, cano: 3, pared: 2 },
    descripcion: '+10 % de velocidad y las armas recargan un 8 % más rápido.', bonus: { vel: 0.10, cd: 0.08 },
  },
  doblete: {
    nombre: 'Doblete', icono: 'balon', requiere: { balon: 5, efecto: 5 },
    descripcion: 'Los balones atraviesan a un rival más y +15 % de daño de disparo.', bonus: { perfora: 1, disparo: 0.15 },
  },
  lineaDura: {
    nombre: 'Línea dura', icono: 'entrada', requiere: { entrada: 3, cabezazo: 3, tarjeta: 3 },
    descripcion: '+20 % de daño cuerpo a cuerpo y aturdes medio segundo más.', bonus: { cuerpo: 0.20, aturde: 0.5 },
  },
  balonParado: {
    nombre: 'Balón parado', icono: 'esquina', requiere: { corner: 3, canonazo: 3, efecto: 3 },
    descripcion: '+20 % de daño de disparo.', bonus: { disparo: 0.20 },
  },
  fisico: {
    nombre: 'Preparación física', icono: 'pizarra', requiere: { tactica: 3, pulmones: 3, botas: 3 },
    descripcion: '+10 % de daño y las armas recargan un 8 % más rápido.', bonus: { dano: 0.10, cd: 0.08 },
  },
  leyenda: {
    nombre: 'Leyenda rojiblanca', icono: 'estrella', distintas: { cuantas: 6, nivel: 3 },
    requiere: {}, descripcion: '+10 % de daño, +10 % de experiencia y +5 % de resistencia.', bonus: { dano: 0.10, xp: 0.10, armadura: 0.05 },
  },
  golazo: {
    nombre: 'Golazo de otro planeta', icono: 'chilena', requiere: { chilena: 3, efecto: 3, vaselina: 2 },
    descripcion: '+22 % de daño de disparo y tus balones atraviesan a un rival más.', bonus: { disparo: 0.22, perfora: 1 },
  },
  remontada: {
    nombre: 'Remontada épica', icono: 'reloj', requiere: { prorroga: 2, guanteOro: 2, brazalete: 2 },
    descripcion: '+10 % de resistencia y recuperas 1,5 de vida por segundo.', bonus: { armadura: 0.10, regen: 1.5 },
  },
  maquina: {
    nombre: 'Máquina de goles', icono: 'canon', requiere: { balon: 4, canonazo: 3, corner: 3 },
    descripcion: '+18 % de daño de disparo y las armas recargan un 8 % más rápido.', bonus: { disparo: 0.18, cd: 0.08 },
  },
  triplete: {
    nombre: 'Triple Corona', icono: 'balonOro', requiere: { balonOro: 3, botaOro: 3, guanteOro: 3 },
    descripcion: '+20 % de daño, +10 % de crítico y +8 % de resistencia.', bonus: { dano: 0.20, critico: 0.10, armadura: 0.08 },
  },
  infierno: {
    nombre: 'Infierno del Metropolitano', icono: 'bengala', requiere: { bengala: 3, botaOro: 3, corner: 2 },
    descripcion: 'Todo lo que quemas arde un 50 % más fuerte y +10 % de daño.', bonus: { fuego: 0.5, dano: 0.10 },
  },
  nocheEuropea: {
    nombre: 'Noche europea', icono: 'champions', requiere: { champions: 3, canticos: 3, silbato: 2 },
    descripcion: 'Las armas recargan un 12 % más rápido y aturdes 0,5 s más.', bonus: { cd: 0.12, aturde: 0.5 },
  },
  fortuna: {
    nombre: 'Estrella de la suerte', icono: 'trebol', requiere: { trebol: 3, cantera: 3, brazalete: 2 },
    descripcion: '+20 % de experiencia y +12 % de crítico.', bonus: { xp: 0.20, critico: 0.12 },
  },
  capitan: {
    nombre: 'Capitán eterno', icono: 'brazalete', requiere: { brazalete: 3, guanteOro: 2, pasion: 3 },
    descripcion: '+12 % de resistencia y recuperas 1 de vida por segundo.', bonus: { armadura: 0.12, regen: 1 },
  },
  plantilla: {
    nombre: 'Plantilla completa', icono: 'camiseta', distintas: { cuantas: 9, nivel: 1 },
    requiere: {}, descripcion: '+20 % de experiencia.', bonus: { xp: 0.20 },
  },
  // --- Con las habilidades nuevas (fase 7) ---
  // El lema de la grada en los años del Cholo: nadie corre ni aprieta más que este equipo.
  coraje: {
    nombre: 'Coraje y corazón', icono: 'presion', requiere: { presion: 3, entrada: 2, bufanda: 3 },
    descripcion: '+20 % de daño cuerpo a cuerpo y +6 % de resistencia.', bonus: { cuerpo: 0.20, armadura: 0.06 },
  },
  // Una defensa que se movía como una sola pieza y llevó al Atleti a dos finales de la Champions.
  bloque: {
    nombre: 'El bloque del Cholo', icono: 'fuera', requiere: { fueraDeJuego: 3, barrera: 2, despeje: 2 },
    descripcion: '+12 % de resistencia y aturdes 0,4 s más.', bonus: { armadura: 0.12, aturde: 0.4 },
  },
  // Medio siglo a orillas del Manzanares: el estadio donde la grada empujaba al equipo en cada partido.
  calderon: {
    nombre: 'El Calderón ruge', icono: 'ola', requiere: { ola: 3, canticos: 3, bengala: 2 },
    descripcion: 'Las armas recargan un 10 % más rápido y +12 % de daño cuerpo a cuerpo.', bonus: { cd: 0.10, cuerpo: 0.12 },
  },
  // El grito de la Liga 2013-14: hasta el último rebote puede acabar en gol.
  creer: {
    nombre: 'Nunca dejes de creer', icono: 'carambola', requiere: { carambola: 3, volea: 3, balon: 2 },
    descripcion: 'Los balones atraviesan a un rival más (la carambola rebota una vez más) y +15 % de daño de disparo.', bonus: { perfora: 1, disparo: 0.15 },
  },
  // Futre y Schuster ganaron la Copa del Rey de 1992 con fantasía y desparpajo.
  final92: {
    nombre: 'La final del 92', icono: 'ruleta', requiere: { ruleta: 3, regate: 2, pared: 2 },
    descripcion: '+8 % de crítico y +6 % de velocidad.', bonus: { critico: 0.08, vel: 0.06 },
  },
};

/**
 * ULTRAS: poderes de leyenda. Se consiguen solos al juntar `cuantas` de las combinaciones de la lista `de`
 * (`minArmas` = cuántas de ellas deben ser combinaciones con armas, para que no salgan solo con pasivas;
 * `maestria` = suma mínima de niveles de armas: hay que dominar tu juego, no tocar de todo). Sin ellas, el tramo final de la partida es casi imposible.
 */
export const ULTRAS = {
  puskas: {
    nombre: 'Premio Puskás', titulo: 'El gol más bello del año', icono: 'puskas', color: '#ff5ec8', de: ['golazo', 'balonParado', 'doblete', 'tikitaka'], cuantas: 3, maestria: 28,
    descripcion: 'Cada pocos segundos lanzas dos cometas que dibujan una curva imposible, lo atraviesan todo y explotan al final.',
    cd: 5.5, dano: 70, pct: 0.04, explosion: 190, explosionPct: 0.18, radioExplosion: 150,
  },
  balonOro: {
    nombre: 'Ganador del Balón de Oro', titulo: 'El mejor del mundo', icono: 'balonOro', color: '#ffd24a', de: ['triplete', 'pichichi', 'doblete', 'maquina'], cuantas: 3, maestria: 36,
    descripcion: 'Una lluvia continua de balones de oro cae sobre los rivales y se lleva por delante todo lo que pisa.',
    cada: 0.33, dano: 75, pct: 0.07, radio: 78, disparo: 0.25,
  },
  champions: {
    nombre: 'MVP de la Champions', titulo: 'Mejor jugador de la final', icono: 'champions', color: '#6ea8ff', de: ['nocheEuropea', 'bombardeo', 'arbitro', 'aereo', 'remontada', 'calderon'], cuantas: 3, minArmas: 2, maestria: 36,
    descripcion: 'Seis estrellas de la copa giran a tu alrededor destrozando todo y cada pocos segundos estalla una supernova.',
    estrellas: 6, radio: 150, dano: 38, pct: 0.025, supernovaCada: 9, supernova: 150, supernovaPct: 0.25, supernovaRadio: 340,
  },
  zamora: {
    nombre: 'Trofeo Zamora', titulo: 'El portero menos goleado', icono: 'zamora', color: '#8fe3ff', de: ['muro', 'catenaccio', 'lineaDura', 'aereo', 'capitan', 'remontada', 'bloque', 'coraje'], cuantas: 2, minArmas: 1, maestria: 30,
    descripcion: 'Una cúpula te protege y quema a quien se acerca; cada pocos segundos el «muro infranqueable» lo empuja todo y borra los balones rivales.',
    radio: 118, tick: 0.5, dano: 22, pct: 0.03, armadura: 0.25, muroCada: 8, muroDano: 150, muroPct: 0.35, muroRadio: 360,
  },
  botaOro: {
    nombre: 'Bota de Oro histórica', titulo: 'Máximo goleador de Europa', icono: 'botaOro', color: '#ff7a1a', de: ['infierno', 'contra', 'balonParado', 'maquina', 'bombardeo', 'creer'], cuantas: 3, maestria: 30,
    descripcion: 'Dejas un rastro de fuego a tu paso y todo rival que muere ardiendo explota en cadena.',
    cada: 0.16, radio: 50, dano: 16, pct: 0.012, dur: 2.6, explosion: 52, explosionDano: 28, explosionPct: 0.2,
  },
  mundial: {
    nombre: 'Mejor jugador del Mundial', titulo: 'Cuando el mundo se detiene', icono: 'mundial', color: '#b784ff', de: ['tikitaka', 'jugon', 'contra', 'fisico', 'leyenda', 'final92'], cuantas: 2, minArmas: 1, maestria: 34,
    descripcion: 'Cada pocos segundos el tiempo se para: los rivales quedan helados, tú vas más rápido y pegas el doble, dejando estelas de ti mismo.',
    cada: 13, dur: 3.2, vel: 0.45, dano: 0.8, pctTick: 0.05,
  },
};

export const NIVEL_MAXIMO = 5;

/** Experiencia necesaria para pasar del nivel `n` al siguiente. */
export function xpParaSubir(n) {
  return Math.round(6 + (n - 1) * 5.5 + 0.34 * (n - 1) ** 2.1);
}
