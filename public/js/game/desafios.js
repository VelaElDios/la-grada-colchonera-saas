// Desafíos diarios: cuatro objetivos que cambian cada día y dan fichas de contrato o puntos de entrenamiento.
// Es lógica PURA (sin DOM ni red), como club.js y logros.js: el servidor la usa para generar los desafíos del día,
// sumar el progreso al terminar una partida válida y entregar la recompensa; el cliente, para mostrarlos.
// El servidor es quien manda: el cliente nunca escribe el progreso, solo lo enseña.
import {
  ORDEN_JEFES, JEFES, PERSONAJES, MUNDO, PACK_BASE, packDe,
} from './config.js';

/** Los desafíos cambian a medianoche de España, para todos igual. */
export const ZONA_HORARIA = 'Europe/Madrid';

/** Jefes que pueden pedirse en un desafío: los que salen ya en los primeros minutos (`desde` 0 o 1). */
export const JEFES_DE_DESAFIO = ORDEN_JEFES.filter((k) => (JEFES[k].desde ?? 0) <= 1);

const TIEMPOS = [300, 420, 600]; // s que hay que aguantar en una sola partida
const BAJAS = [300, 600, 1000]; // rivales que hay que eliminar sumando las partidas del día
const OLEADAS = [6, 8, 10]; // oleada que hay que superar con un jugador concreto

const fechaMadrid = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONA_HORARIA, year: 'numeric', month: '2-digit', day: '2-digit',
});
const horaMadrid = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZONA_HORARIA, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

/** Día (AAAA-MM-DD) en España del instante `ms`. */
export const diaDe = (ms) => fechaMadrid.format(new Date(ms));

/** Segundos que faltan para la medianoche de España (cuando se renuevan los desafíos). */
export function segundosHastaManana(ms) {
  const [h, m, s] = horaMadrid.format(new Date(ms)).split(':').map(Number);
  return 86400 - (h * 3600 + m * 60 + s);
}

/** Hash FNV-1a de 32 bits: convierte el día y el usuario en una semilla. */
function semilla(texto) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i += 1) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** Generador mulberry32: el mismo día y el mismo usuario dan siempre los mismos desafíos. */
function generador(s) {
  let a = s;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Segundo de partida en el que puede salir por primera vez el jefe `clave`. Los jefes salen al empezar las oleadas
 * 4, 8, 12... (ver empezarOleada en oleadas.js) y cada jefe solo a partir de su hueco `desde`.
 */
export const tiempoMinimoJefe = (clave) => (4 * ((JEFES[clave]?.desde ?? 0) + 1) - 1) * MUNDO.duracionOleada;

/**
 * Los cuatro desafíos del `dia` para el usuario `userId`. `jugadores` son las claves de su plantilla: el de la oleada
 * pide a uno de sus jugadores del Atleti (los tiene siempre, desde el equipo inicial).
 */
export function generarDesafios(dia, userId, jugadores) {
  const azar = generador(semilla(`${dia}|${userId}`));
  const elegir = (lista) => lista[Math.floor(azar() * lista.length)];
  const propios = jugadores.filter((k) => PERSONAJES[k] && packDe(k) === PACK_BASE).sort();
  const tiempo = elegir(TIEMPOS);
  const bajas = elegir(BAJAS);
  const lista = [
    { id: 'sobrevivir', tipo: 'sobrevivir', objetivo: tiempo, recompensa: { fichas: tiempo >= 600 ? 2 : 1 } },
    { id: 'bajas', tipo: 'bajas', objetivo: bajas, recompensa: { fichas: bajas >= 1000 ? 2 : 1 } },
  ];
  const oleada = elegir(OLEADAS);
  if (propios.length) {
    lista.push({ id: 'oleada', tipo: 'oleada', objetivo: oleada, personaje: elegir(propios), recompensa: { puntos: 2 } });
  }
  lista.push({ id: 'jefe', tipo: 'jefe', objetivo: 1, jefe: elegir(JEFES_DE_DESAFIO), recompensa: { fichas: 1 } });
  return lista;
}

/**
 * Pone los desafíos del día en el perfil si los guardados son de otro día (o no hay): así se renuevan solos, sin
 * ninguna tarea programada. Devuelve si ha cambiado algo.
 */
export function renovar(perfil, dia, userId) {
  if (perfil.desafios?.dia === dia) return false;
  perfil.desafios = {
    dia, lista: generarDesafios(dia, userId, Object.keys(perfil.jugadores ?? {})), progreso: {}, reclamados: [],
  };
  return true;
}

/**
 * Jefes vencidos que el servidor puede creerse: claves que existen, sin repetir, no más de los `jefes` de la partida
 * y solo los que daba tiempo a ver con lo que duró. Lo demás se ignora.
 */
export function jefesCreibles(claves, { tiempo, jefes }) {
  if (!Array.isArray(claves)) return [];
  const validos = [...new Set(claves.filter((k) => typeof k === 'string' && Object.hasOwn(JEFES, k)))];
  return validos.filter((k) => tiempo >= tiempoMinimoJefe(k)).slice(0, Math.max(0, jefes));
}

/** Avance de un desafío con una partida `r` ({ tiempo, bajas, personaje, jefesVencidos }). */
function avance(d, previo, r) {
  switch (d.tipo) {
    case 'sobrevivir': return Math.max(previo, r.tiempo);
    case 'bajas': return previo + r.bajas;
    case 'oleada': return r.personaje === d.personaje ? Math.max(previo, Math.floor(r.tiempo / MUNDO.duracionOleada)) : previo;
    case 'jefe': return r.jefesVencidos.includes(d.jefe) ? 1 : previo;
    default: return previo;
  }
}

export const completado = (estado, d) => (estado.progreso[d.id] ?? 0) >= d.objetivo;

/**
 * Suma una partida válida (ya comprobada por el servidor) al progreso de los desafíos del día.
 * Devuelve los ids de los que se han completado con ella.
 */
export function aplicarPartida(estado, r) {
  const nuevos = [];
  estado.lista.forEach((d) => {
    if (completado(estado, d)) return;
    estado.progreso[d.id] = Math.min(d.objetivo, avance(d, estado.progreso[d.id] ?? 0, r));
    if (completado(estado, d)) nuevos.push(d.id);
  });
  return nuevos;
}

/** Texto del objetivo, para el menú y para el final de la partida. */
export function textoDesafio(d) {
  switch (d.tipo) {
    case 'sobrevivir': return `Aguanta ${d.objetivo / 60} minutos en una partida`;
    case 'bajas': return `Elimina a ${d.objetivo} rivales entre todas tus partidas de hoy`;
    case 'oleada': return `Supera la oleada ${d.objetivo} jugando con ${PERSONAJES[d.personaje]?.nombre ?? d.personaje}`;
    case 'jefe': return `Derrota a ${JEFES[d.jefe]?.nombre ?? d.jefe}`;
    default: return 'Desafío';
  }
}

/** Texto de la recompensa. */
export function textoRecompensa(d) {
  const { fichas = 0, puntos = 0 } = d.recompensa;
  if (fichas) return fichas === 1 ? '1 ficha de contrato' : `${fichas} fichas de contrato`;
  return `${puntos} puntos de entrenamiento para ${PERSONAJES[d.personaje]?.nombre ?? d.personaje}`;
}

/** Lo que ve el cliente: cada desafío con su texto, su progreso y si se puede reclamar. */
export function vistaDesafios(estado, ahora) {
  if (!estado) return null;
  return {
    dia: estado.dia,
    renuevanEn: segundosHastaManana(ahora),
    lista: estado.lista.map((d) => ({
      id: d.id,
      tipo: d.tipo,
      texto: textoDesafio(d),
      recompensa: { ...d.recompensa },
      textoRecompensa: textoRecompensa(d),
      objetivo: d.objetivo,
      progreso: estado.progreso[d.id] ?? 0,
      completado: completado(estado, d),
      reclamado: estado.reclamados.includes(d.id),
      ...(d.personaje ? { personaje: d.personaje } : {}),
      ...(d.jefe ? { jefe: d.jefe } : {}),
    })),
  };
}

/** Cuántos desafíos están completados y sin reclamar (el aviso del menú). */
export const porReclamar = (vista) => (vista?.lista ?? []).filter((d) => d.completado && !d.reclamado).length;
