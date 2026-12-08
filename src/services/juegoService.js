// Lógica del juego ligada a la cuenta: club (plantilla), contratos, entrenamiento, partidas y ranking.
// Las reglas viven en public/js/game/club.js (código puro que comparten cliente y servidor);
// aquí se aplican con autoridad: el cliente solo pide y el servidor decide, reparte el azar y valida.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { randomInt, randomUUID } = require('node:crypto');

const {
  ValidationError, NotFoundError, ConflictError, ForbiddenError,
} = require('./errors');

const RUTA_JUEGO = path.join(__dirname, '..', '..', 'public', 'js', 'game');
const MAX_REINTENTOS = 4;
const TIEMPO_MAXIMO = 4 * 3600; // s: ninguna partida razonable dura más
const MARGEN_RELOJ = 15; // s de margen entre el reloj del juego y el del servidor
// Partidas empezadas y aún sin resultado que se guardan a la vez. Antes solo había una: si empezabas otra (otra
// pestaña, o «jugar otra vez» con la red lenta y el resultado de la anterior todavía en camino), la anterior dejaba
// de estar en curso y su resultado se rechazaba (404): ni bajas, ni jefes, ni ranking.
const MAX_EN_CURSO = 3;
const MAX_JUGADAS = 6; // intervalos de las últimas partidas terminadas, para no cobrar dos partidas a la vez

// El juego es un módulo ES del frontend: el servidor lo carga una vez, bajo demanda
let reglasPromesa;
function cargarReglas() {
  if (!reglasPromesa) {
    reglasPromesa = Promise.all([
      import(pathToFileURL(path.join(RUTA_JUEGO, 'club.js')).href),
      import(pathToFileURL(path.join(RUTA_JUEGO, 'config.js')).href),
      import(pathToFileURL(path.join(RUTA_JUEGO, 'logros.js')).href),
      import(pathToFileURL(path.join(RUTA_JUEGO, 'desafios.js')).href),
    ]).then(([club, config, logros, desafios]) => ({
      club, config, logros, desafios,
    }));
  }
  return reglasPromesa;
}

/** Partidas en curso del perfil (las antiguas guardaban una sola en `partidaActual`): pasa a la lista nueva. */
function enCurso(d) {
  const lista = Array.isArray(d.partidasEnCurso) ? d.partidasEnCurso : [];
  if (d.partidaActual) lista.push(d.partidaActual);
  delete d.partidaActual;
  d.partidasEnCurso = lista;
  return lista;
}

const azarSeguro = () => randomInt(0, 1_000_000) / 1_000_000;
const entero = (v) => Number.isInteger(v);

/** Alias público: el mote si tiene; si no, la parte del correo anterior a la @ (nunca la dirección completa). */
function aliasDe(user) {
  if (user.apodo) return user.apodo;
  const local = String(user.email || 'jugador').split('@')[0].replace(/[^\p{L}\p{N}._-]/gu, '');
  return (local || 'jugador').slice(0, 20);
}

const APODO_VALIDO = /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,14}[\p{L}\p{N}._-]$/u;
/** Mote normalizado para compararlo: sin tildes, en minúsculas y sin espacios repetidos. */
const claveApodo = (apodo) => apodo.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ');

function createJuegoService({
  juegoRepository, userRepository = null, azar = azarSeguro, ahora = () => Date.now(),
}) {
  /** Lee el perfil (lo crea con el equipo inicial la primera vez), lo transforma y lo guarda con control de versión. */
  async function conPerfil(user, transformar) {
    const reglasJuego = await cargarReglas();
    const { club, desafios } = reglasJuego;
    for (let intento = 0; intento < MAX_REINTENTOS; intento += 1) {
      let actual = await juegoRepository.getPerfil(user.id);
      if (!actual) {
        await juegoRepository.crearPerfil(user.id, club.perfilNuevo(azar));
        actual = await juegoRepository.getPerfil(user.id);
      }
      const datos = structuredClone(actual.datos);
      // Los desafíos se renuevan solos al leer el perfil de otro día. Leer no guarda nada: se guarda con la
      // siguiente escritura (y entretanto se generan igual, porque solo dependen del día, del usuario y de la plantilla)
      desafios.renovar(datos, desafios.diaDe(ahora()), user.id);
      const resultado = await transformar(datos, reglasJuego);
      if (resultado?.sinCambios || await juegoRepository.guardarPerfil(user.id, datos, actual.version)) {
        return { datos, resultado };
      }
    }
    throw new ConflictError('Hay demasiadas peticiones a la vez. Inténtalo de nuevo.');
  }

  /** Apunta en el perfil los logros nuevos (con su fecha). Devuelve las claves de los que no tenía. */
  function anotarLogros(d, claves) {
    d.logros = d.logros ?? {};
    const nuevos = claves.filter((k) => !d.logros[k]);
    const fecha = new Date(ahora()).toISOString();
    nuevos.forEach((k) => { d.logros[k] = fecha; });
    return nuevos;
  }

  /** Lo que ve el cliente (sin datos internos como la partida en curso). */
  function vista(datos, club, config, logros, desafios) {
    const jugadores = {};
    Object.entries(datos.jugadores).forEach(([clave, ficha]) => {
      jugadores[clave] = {
        jefes: ficha.jefes,
        bajas: ficha.bajas || 0,
        siguientePunto: club.proximoPuntoPorBajas(ficha.bajas || 0),
        partidas: ficha.partidas || 0,
        stats: ficha.stats,
        puntosLibres: club.puntosLibres(ficha),
      };
    });
    return {
      jugadores,
      jefesTotal: datos.jefesTotal,
      partidas: datos.partidas,
      fichas: club.fichasDisponibles(datos),
      fichasGanadas: club.fichasGanadas(datos),
      siguienteFichaEn: club.JEFES_POR_FICHA - (datos.jefesTotal % club.JEFES_POR_FICHA),
      totalJugadores: Object.keys(config.PERSONAJES).length,
      packs: club.resumenPacks(datos), // jugadores que tienes de cada pack (Atleti y DLC del Alba) y si está activado
      logros: datos.logros ?? {},
      equipaciones: logros.equipacionesDe(Object.keys(datos.logros ?? {})),
      desafios: desafios.vistaDesafios(datos.desafios, ahora()),
    };
  }

  const reglas = async (datos) => {
    const r = await cargarReglas();
    return vista(datos, r.club, r.config, r.logros, r.desafios);
  };

  return {
    /** Club del usuario. */
    async obtenerPerfil(user) {
      const { datos } = await conPerfil(user, () => ({ sinCambios: true }));
      return reglas(datos);
    },

    /** Empieza una partida: anota cuándo y con quién, para validar el resultado al terminar. */
    async iniciarPartida(user, { personaje, entrenador } = {}) {
      const { config } = await cargarReglas();
      if (!config.ENTRENADORES[entrenador]) throw new ValidationError('Entrenador no válido');
      const { datos, resultado } = await conPerfil(user, (d) => {
        if (typeof personaje !== 'string' || !d.jugadores[personaje]) throw new ValidationError('Ese jugador no está en tu plantilla');
        const partidaId = randomUUID();
        // Las que llevan más de TIEMPO_MAXIMO abiertas ya no van a llegar; de las demás se quedan las más recientes
        const vivas = enCurso(d).filter((p) => ahora() - p.inicio < TIEMPO_MAXIMO * 1000);
        vivas.push({ id: partidaId, personaje, entrenador, inicio: ahora() });
        d.partidasEnCurso = vivas.slice(-MAX_EN_CURSO);
        return { partidaId, stats: d.jugadores[personaje].stats };
      });
      return { partidaId: resultado.partidaId, stats: resultado.stats, perfil: await reglas(datos) };
    },

    /** Termina la partida: valida el resultado, reparte progreso (jefes → puntos y fichas) y actualiza el ranking. */
    async finalizarPartida(user, partidaId, {
      tiempo, nivel, jefes, bajas, logros: logrosPedidos = [], jefesVencidos = [],
    } = {}) {
      if (![tiempo, nivel, jefes, bajas].every(entero) || tiempo < 0 || nivel < 1 || jefes < 0 || bajas < 0) {
        throw new ValidationError('Resultado de la partida no válido');
      }
      let record = false;
      let partida;
      const { datos, resultado } = await conPerfil(user, (d, {
        club, config, logros, desafios,
      }) => {
        const lista = enCurso(d);
        const actual = lista.find((p) => p.id === partidaId);
        if (!actual) throw new NotFoundError('No hay una partida en curso con ese identificador');
        const transcurrido = (ahora() - actual.inicio) / 1000;
        if (tiempo > TIEMPO_MAXIMO || tiempo > transcurrido + MARGEN_RELOJ) throw new ValidationError('El tiempo no coincide con la partida');
        if (jefes > 3 + tiempo / 50 || nivel > 8 + tiempo / 3 || bajas > config.bajasPosibles(tiempo)) {
          throw new ValidationError('El resultado no es creíble');
        }
        // Con varias en curso, dos partidas no pueden haberse jugado a la vez: lo jugado en cada una cabe, como
        // mucho, entre su inicio y su inicio + tiempo, y una partida de verdad empieza cuando acaba la anterior.
        const desde = actual.inicio;
        const hasta = actual.inicio + tiempo * 1000;
        const jugadas = Array.isArray(d.jugadas) ? d.jugadas : [];
        if (jugadas.some(([a, b]) => Math.min(b, hasta) - Math.max(a, desde) > MARGEN_RELOJ * 1000)) {
          throw new ValidationError('Esa partida coincide en el tiempo con otra que ya has terminado');
        }
        d.jugadas = [...jugadas, [desde, hasta]].slice(-MAX_JUGADAS);
        const ficha = d.jugadores[actual.personaje];
        const puntosAntes = club.puntosLibres(ficha);
        const fichasAntes = club.fichasDisponibles(d);
        ficha.jefes += jefes;
        ficha.bajas = (ficha.bajas || 0) + bajas;
        ficha.partidas = (ficha.partidas || 0) + 1;
        d.jefesTotal += jefes;
        d.partidas += 1;
        d.partidasEnCurso = lista.filter((p) => p !== actual);
        partida = actual;
        // Logros: los de la partida que se pueden creer con lo que sabe el servidor, y los del club
        const r = { tiempo, nivel, jefes, bajas, personaje: actual.personaje, entrenador: actual.entrenador };
        const logrosNuevos = anotarLogros(d, [...logros.logrosCreibles(logrosPedidos, r), ...logros.logrosDeClub(d, config.PERSONAJES)]);
        // Desafíos del día: solo cuentan los datos que el servidor ya ha dado por buenos (y los jefes que puede creerse)
        const hechos = desafios.aplicarPartida(d.desafios, {
          tiempo, bajas, personaje: actual.personaje, jefesVencidos: desafios.jefesCreibles(jefesVencidos, { tiempo, jefes }),
        });
        return {
          logrosNuevos,
          desafiosCompletados: d.desafios.lista.filter((x) => hechos.includes(x.id)).map((x) => ({ id: x.id, texto: desafios.textoDesafio(x) })),
          jefes,
          bajas, // lo que se ha sumado al jugador: el final de la partida lo enseña para que se vea que ha contado
          personaje: actual.personaje,
          puntosNuevos: club.puntosLibres(ficha) - puntosAntes,
          fichasNuevas: club.fichasDisponibles(d) - fichasAntes,
        };
      });

      const previo = await juegoRepository.getRecord(user.id);
      if (!previo || tiempo > previo.tiempo || (tiempo === previo.tiempo && nivel > previo.nivel)) {
        await juegoRepository.guardarRecord(user.id, {
          alias: aliasDe(user), avatar: user.avatar ?? null, personaje: partida.personaje, entrenador: partida.entrenador, tiempo, nivel, jefes, bajas,
        });
        record = true;
      }
      return { recompensas: resultado, record, perfil: await reglas(datos) };
    },

    /** Desafíos del día con su progreso (se renuevan solos cada día a medianoche de España). */
    async desafiosDelDia(user) {
      const { datos } = await conPerfil(user, () => ({ sinCambios: true }));
      const { desafios } = await cargarReglas();
      return desafios.vistaDesafios(datos.desafios, ahora());
    },

    /**
     * Entrega la recompensa de un desafío completado hoy: fichas de contrato o puntos de entrenamiento para el jugador
     * del desafío. Se guarda en la misma escritura que lo marca como reclamado (con control de versión), así que no se
     * puede cobrar dos veces aunque lleguen dos peticiones a la vez.
     */
    async reclamarDesafio(user, id) {
      const { datos, resultado } = await conPerfil(user, (d, { desafios }) => {
        const desafio = d.desafios.lista.find((x) => x.id === id);
        if (!desafio) throw new NotFoundError('Ese desafío no está entre los de hoy');
        if (d.desafios.reclamados.includes(id)) throw new ConflictError('Ya has reclamado la recompensa de este desafío');
        if (!desafios.completado(d.desafios, desafio)) throw new ConflictError('Todavía no has completado este desafío');
        const { fichas = 0, puntos = 0 } = desafio.recompensa;
        if (fichas) d.fichasExtra = (d.fichasExtra || 0) + fichas;
        if (puntos) {
          const ficha = d.jugadores[desafio.personaje];
          if (!ficha) throw new ConflictError('Ese jugador ya no está en tu plantilla');
          ficha.puntosExtra = (ficha.puntosExtra || 0) + puntos;
        }
        d.desafios.reclamados.push(id);
        return { recompensa: { ...desafio.recompensa, ...(desafio.personaje ? { personaje: desafio.personaje } : {}) } };
      });
      return { recompensa: resultado.recompensa, perfil: await reglas(datos) };
    },

    /**
     * Gasta una ficha de contrato: un jugador nuevo al azar del pack elegido (nunca repetido; los de rareza
     * común salen más). Sin pack, del Atleti. Para fichar en un DLC hay que tenerlo activado.
     */
    async contratar(user, { pack } = {}) {
      const { club: reglasClub } = await cargarReglas();
      const elegido = pack ?? 'atleti';
      if (!reglasClub.packValido(elegido)) throw new ValidationError('Ese pack no existe');
      const { datos, resultado } = await conPerfil(user, (d, { club, config, logros }) => {
        if (!club.tienePack(d, elegido)) throw new ConflictError('Activa primero el DLC en el Vestuario para fichar en ese club');
        if (club.fichasDisponibles(d) < 1) throw new ConflictError('No tienes fichas de contrato (una por cada 3 jefes vencidos)');
        const clave = club.sortearContrato(d, azar, elegido);
        if (!clave) throw new ConflictError('Ya tienes a todos los jugadores de este club');
        d.fichasUsadas += 1;
        d.jugadores[clave] = club.fichaNueva();
        return { fichado: clave, logrosNuevos: anotarLogros(d, logros.logrosDeClub(d, config.PERSONAJES)) };
      });
      return { fichado: resultado.fichado, logrosNuevos: resultado.logrosNuevos, perfil: await reglas(datos) };
    },

    /**
     * Activa un DLC (por ahora, el del Albacete Balompié): el club recibe gratis el equipo inicial de ese pack
     * (un común por posición). Solo una vez: si ya estaba activado, no cambia nada.
     */
    async activarPack(user, pack) {
      const { club: reglasClub, config: reglasConfig } = await cargarReglas();
      if (!reglasClub.packValido(pack) || !reglasConfig.PACKS[pack].dlc) throw new ValidationError('Ese DLC no existe');
      const { datos, resultado } = await conPerfil(user, (d, { club }) => {
        const nuevos = club.activarPack(d, pack, azar);
        return nuevos.length ? { nuevos } : { sinCambios: true, nuevos: [] };
      });
      return { nuevos: resultado.nuevos, perfil: await reglas(datos) };
    },

    /** Sube una estadística de un jugador con un punto de entrenamiento. */
    async entrenar(user, { personaje, estadistica } = {}) {
      const { datos } = await conPerfil(user, (d, { club }) => {
        if (!club.ESTADISTICAS.includes(estadistica)) throw new ValidationError('Estadística no válida');
        const ficha = typeof personaje === 'string' ? d.jugadores[personaje] : null;
        if (!ficha) throw new ValidationError('Ese jugador no está en tu plantilla');
        if (club.puntosLibres(ficha) < 1) throw new ConflictError('No tienes puntos de entrenamiento con ese jugador (se ganan con rivales eliminados y con jefes vencidos)');
        if (ficha.stats[estadistica] >= club.NIVEL_ESTADISTICA_MAX) throw new ConflictError('Esa estadística ya está al máximo');
        ficha.stats[estadistica] += 1;
        return {};
      });
      return reglas(datos);
    },

    /**
     * Modo pruebas: ficha a todos los jugadores y puntos de sobra. Solo para administradores
     * (o, con `forzar`, desde el script de la terminal). No toca el ranking.
     */
    async desbloquearTodo(user, { forzar = false } = {}) {
      if (!forzar && user.role !== 'admin') throw new ForbiddenError('Solo un administrador puede usar el modo pruebas');
      const { datos } = await conPerfil(user, (d, { club, config }) => {
        Object.keys(config.PERSONAJES).forEach((clave) => {
          const ficha = d.jugadores[clave] ?? club.fichaNueva();
          ficha.jefes = Math.max(ficha.jefes, 60);
          ficha.bajas = Math.max(ficha.bajas || 0, 60000);
          d.jugadores[clave] = ficha;
        });
        d.jefesTotal = Math.max(d.jefesTotal, 150);
        return {};
      });
      return reglas(datos);
    },

    /**
     * Mote y avatar del aficionado. El mote es único (sin distinguir mayúsculas ni tildes) y es lo que sale
     * en el ranking y en la cabecera; el avatar es la cara de un jugador que tengas fichado o de un entrenador.
     */
    async ponerIdentidad(user, { apodo, avatar } = {}) {
      if (!userRepository) throw new Error('ponerIdentidad necesita el repositorio de usuarios');
      const { config } = await cargarReglas();
      const cambios = {};
      if (apodo !== undefined) {
        const limpio = typeof apodo === 'string' ? apodo.trim().replace(/\s+/g, ' ') : '';
        if (!APODO_VALIDO.test(limpio)) {
          throw new ValidationError('El mote debe tener entre 3 y 16 caracteres: letras, números, espacios, puntos, guiones o guiones bajos');
        }
        const clave = claveApodo(limpio);
        const otro = await userRepository.findByApodo(clave);
        if (otro && otro.id !== user.id) throw new ConflictError('Ese mote ya lo lleva otro aficionado. Prueba con otro.');
        cambios.apodo = limpio;
        cambios.apodoClave = clave;
      }
      if (avatar !== undefined) {
        const m = typeof avatar === 'string' ? /^(p|e):([a-z0-9]+)$/.exec(avatar) : null;
        if (!m) throw new ValidationError('Avatar no válido');
        if (m[1] === 'e' && !config.ENTRENADORES[m[2]]) throw new ValidationError('Ese entrenador no existe');
        if (m[1] === 'p') {
          const perfil = await juegoRepository.getPerfil(user.id);
          if (!config.PERSONAJES[m[2]] || !perfil?.datos.jugadores[m[2]]) throw new ValidationError('Solo puedes ponerte la cara de un jugador que tengas fichado');
        }
        cambios.avatar = avatar;
      }
      if (!Object.keys(cambios).length) throw new ValidationError('No hay nada que cambiar');
      let actualizado;
      try {
        actualizado = await userRepository.update(user.id, cambios);
      } catch (error) {
        if (error.code === '23505') throw new ConflictError('Ese mote ya lo lleva otro aficionado. Prueba con otro.');
        throw error;
      }
      await juegoRepository.actualizarIdentidad(user.id, { alias: aliasDe(actualizado), avatar: actualizado.avatar ?? null });
      const { passwordHash, apodoClave, ...publico } = actualizado;
      return publico;
    },

    /** Al eliminar una cuenta, su mejor partida sale del ranking (el resto de su progreso se queda con la cuenta eliminada). */
    async olvidarCuenta(userId) {
      await juegoRepository.borrarRecord(userId);
    },

    /** Clasificación: las mejores partidas (una por usuario), con quién y a qué nivel. */
    async ranking(user, limite = 20) {
      const lista = await juegoRepository.mejoresRecords(Math.min(Math.max(limite, 1), 100));
      const filas = lista.map((r, i) => ({
        posicion: i + 1,
        alias: r.alias,
        personaje: r.personaje,
        entrenador: r.entrenador,
        tiempo: r.tiempo,
        nivel: r.nivel,
        jefes: r.jefes,
        fecha: r.createdAt,
        avatar: r.avatar ?? null,
        esTuyo: r.userId === user.id,
      }));
      const mio = await juegoRepository.getRecord(user.id);
      return { filas, tuMejor: mio ? { tiempo: mio.tiempo, nivel: mio.nivel, personaje: mio.personaje } : null };
    },
  };
}

module.exports = { createJuegoService, aliasDe, claveApodo };
