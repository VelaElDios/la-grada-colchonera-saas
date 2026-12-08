// Pruebas de los desafíos diarios: reglas puras (desafios.js), recompensas en el club, la pantalla del menú
// y el servicio del juego con el repositorio en memoria (progreso, renovación diaria y reclamar una sola vez).
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const { createJuegoService } = require('../src/services/juegoService');
const { createMemoryJuegoRepository } = require('../src/repositories/memoryJuegoRepository');
const { ConflictError, NotFoundError, ValidationError } = require('../src/services/errors');

const JUEGO = path.join(__dirname, '..', 'public', 'js', 'game');
const cargar = (nombre) => import(pathToFileURL(path.join(JUEGO, nombre)).href);

// 7 de diciembre de 2026 a las 11:00 en Madrid (10:00 UTC)
const MANANA_DEL_7 = Date.UTC(2026, 11, 7, 10, 0, 0);
const PLANTILLA = ['koke', 'oblak', 'godin', 'griezmann'];

// --- Reglas puras ---------------------------------------------------------------------------

describe('desafios.js: fechas', () => {
  test('el día es el de España, no el del servidor (UTC)', async () => {
    const { diaDe } = await cargar('desafios.js');
    assert.equal(diaDe(Date.UTC(2026, 11, 7, 22, 59)), '2026-12-07'); // 23:59 en Madrid
    assert.equal(diaDe(Date.UTC(2026, 11, 7, 23, 0)), '2026-12-08'); // medianoche en Madrid
    assert.equal(diaDe(Date.UTC(2026, 6, 7, 21, 59)), '2026-07-07'); // en verano Madrid va 2 h por delante
    assert.equal(diaDe(Date.UTC(2026, 6, 7, 22, 0)), '2026-07-08');
  });

  test('cuenta los segundos que faltan para la medianoche de España', async () => {
    const { segundosHastaManana } = await cargar('desafios.js');
    assert.equal(segundosHastaManana(Date.UTC(2026, 11, 7, 22, 59, 0)), 60);
    assert.equal(segundosHastaManana(MANANA_DEL_7), 13 * 3600);
    assert.equal(segundosHastaManana(Date.UTC(2026, 11, 7, 23, 0, 0)), 86400);
  });
});

describe('desafios.js: generar', () => {
  test('cuatro desafíos, uno de cada tipo, con objetivo y premio', async () => {
    const { generarDesafios, JEFES_DE_DESAFIO } = await cargar('desafios.js');
    const { JEFES } = await cargar('config.js');
    const lista = generarDesafios('2026-12-07', 'u1', PLANTILLA);
    assert.deepEqual(lista.map((d) => d.tipo), ['sobrevivir', 'bajas', 'oleada', 'jefe']);
    assert.deepEqual(lista.map((d) => d.id), ['sobrevivir', 'bajas', 'oleada', 'jefe']);
    lista.forEach((d) => {
      assert.ok(Number.isInteger(d.objetivo) && d.objetivo > 0, d.id);
      assert.ok((d.recompensa.fichas ?? 0) + (d.recompensa.puntos ?? 0) > 0, `${d.id} tiene premio`);
    });
    const oleada = lista.find((d) => d.tipo === 'oleada');
    assert.ok(PLANTILLA.includes(oleada.personaje), 'pide un jugador que tienes');
    assert.equal(oleada.recompensa.puntos, 2);
    const jefe = lista.find((d) => d.tipo === 'jefe');
    assert.ok(JEFES_DE_DESAFIO.includes(jefe.jefe));
    assert.ok((JEFES[jefe.jefe].desde ?? 0) <= 1, 'un jefe que sale en los primeros minutos');
  });

  test('el mismo día y el mismo usuario dan siempre los mismos; cambian de un día a otro', async () => {
    const { generarDesafios } = await cargar('desafios.js');
    assert.deepEqual(generarDesafios('2026-12-07', 'u1', PLANTILLA), generarDesafios('2026-12-07', 'u1', [...PLANTILLA].reverse()));
    const dias = Array.from({ length: 30 }, (_, i) => JSON.stringify(generarDesafios(`2026-11-${String(i + 1).padStart(2, '0')}`, 'u1', PLANTILLA)));
    assert.ok(new Set(dias).size > 10, 'en un mes salen muchos desafíos distintos');
  });

  test('el jugador del desafío de la oleada es siempre uno del Atleti que tienes', async () => {
    const { generarDesafios } = await cargar('desafios.js');
    const { packDe } = await cargar('config.js');
    const conAlba = [...PLANTILLA, ...['alba1', 'alba2']];
    for (let i = 1; i <= 28; i += 1) {
      const d = generarDesafios(`2026-02-${String(i).padStart(2, '0')}`, 'u9', conAlba).find((x) => x.tipo === 'oleada');
      assert.ok(PLANTILLA.includes(d.personaje));
      assert.equal(packDe(d.personaje), 'atleti');
    }
  });

  test('renovar: el mismo día no toca nada; otro día pone desafíos nuevos con el progreso a cero', async () => {
    const { renovar } = await cargar('desafios.js');
    const perfil = { jugadores: Object.fromEntries(PLANTILLA.map((k) => [k, {}])) };
    assert.equal(renovar(perfil, '2026-12-07', 'u1'), true);
    perfil.desafios.progreso.bajas = 50;
    perfil.desafios.reclamados.push('jefe');
    assert.equal(renovar(perfil, '2026-12-07', 'u1'), false);
    assert.equal(perfil.desafios.progreso.bajas, 50);
    assert.equal(renovar(perfil, '2026-12-08', 'u1'), true);
    assert.equal(perfil.desafios.dia, '2026-12-08');
    assert.deepEqual(perfil.desafios.progreso, {});
    assert.deepEqual(perfil.desafios.reclamados, []);
  });
});

describe('desafios.js: progreso', () => {
  const estado = async (lista) => ({ dia: '2026-12-07', lista, progreso: {}, reclamados: [] });
  const partida = (extra) => ({
    tiempo: 60, bajas: 0, personaje: 'koke', jefesVencidos: [], ...extra,
  });

  test('sobrevivir cuenta la mejor partida (no suma); bajas suma todas las del día', async () => {
    const { aplicarPartida } = await cargar('desafios.js');
    const e = await estado([
      { id: 'sobrevivir', tipo: 'sobrevivir', objetivo: 300, recompensa: { fichas: 1 } },
      { id: 'bajas', tipo: 'bajas', objetivo: 300, recompensa: { fichas: 1 } },
    ]);
    assert.deepEqual(aplicarPartida(e, partida({ tiempo: 200, bajas: 120 })), []);
    assert.deepEqual(aplicarPartida(e, partida({ tiempo: 250, bajas: 120 })), []);
    assert.equal(e.progreso.sobrevivir, 250, 'no 450');
    assert.equal(e.progreso.bajas, 240);
    assert.deepEqual(aplicarPartida(e, partida({ tiempo: 310, bajas: 500 })), ['sobrevivir', 'bajas']);
    assert.equal(e.progreso.bajas, 300, 'el progreso no pasa del objetivo');
    assert.deepEqual(aplicarPartida(e, partida({ tiempo: 900, bajas: 900 })), [], 'un desafío se completa una sola vez');
  });

  test('la oleada solo cuenta con el jugador pedido y se supera al terminarla (30 s cada una)', async () => {
    const { aplicarPartida } = await cargar('desafios.js');
    const e = await estado([{ id: 'oleada', tipo: 'oleada', objetivo: 6, personaje: 'oblak', recompensa: { puntos: 2 } }]);
    aplicarPartida(e, partida({ tiempo: 900, personaje: 'koke' }));
    assert.equal(e.progreso.oleada, 0, 'con otro jugador no cuenta');
    aplicarPartida(e, partida({ tiempo: 179, personaje: 'oblak' }));
    assert.equal(e.progreso.oleada, 5, 'a los 2:59 aún se está jugando la sexta');
    assert.deepEqual(aplicarPartida(e, partida({ tiempo: 180, personaje: 'oblak' })), ['oleada']);
  });

  test('el jefe solo cuenta si está entre los vencidos', async () => {
    const { aplicarPartida } = await cargar('desafios.js');
    const e = await estado([{ id: 'jefe', tipo: 'jefe', objetivo: 1, jefe: 'mourinho', recompensa: { fichas: 1 } }]);
    assert.deepEqual(aplicarPartida(e, partida({ jefesVencidos: ['guardiola'] })), []);
    assert.deepEqual(aplicarPartida(e, partida({ jefesVencidos: ['guardiola', 'mourinho'] })), ['jefe']);
  });

  test('jefesCreibles: ignora claves inventadas, repetidas, de más o que no daba tiempo a ver', async () => {
    const { jefesCreibles, tiempoMinimoJefe } = await cargar('desafios.js');
    assert.deepEqual(jefesCreibles(['guardiola', 'guardiola', 'inventado', 42], { tiempo: 100, jefes: 3 }), ['guardiola']);
    assert.deepEqual(jefesCreibles(['guardiola'], { tiempo: 89, jefes: 1 }), [], 'el primer jefe sale a la 1:30');
    assert.deepEqual(jefesCreibles(['cristiano'], { tiempo: tiempoMinimoJefe('cristiano') - 1, jefes: 2 }), []);
    assert.deepEqual(jefesCreibles(['cristiano'], { tiempo: tiempoMinimoJefe('cristiano'), jefes: 2 }), ['cristiano']);
    assert.deepEqual(jefesCreibles(['guardiola', 'mourinho'], { tiempo: 600, jefes: 1 }), ['guardiola'], 'no más que los jefes de la partida');
    assert.deepEqual(jefesCreibles('guardiola', { tiempo: 600, jefes: 1 }), []);
    assert.deepEqual(jefesCreibles(undefined, { tiempo: 600, jefes: 1 }), []);
  });

  test('tiempoMinimoJefe coincide con las oleadas en las que salen los jefes', async () => {
    const { tiempoMinimoJefe } = await cargar('desafios.js');
    const { oleadaEn } = await cargar('oleadas.js');
    const { JEFES } = await cargar('config.js');
    for (const clave of Object.keys(JEFES)) {
      const t = tiempoMinimoJefe(clave);
      const oleada = oleadaEn(t);
      assert.equal(oleada % 4, 0, `${clave}: a los ${t} s empieza una oleada de jefe`);
      assert.equal(oleada / 4 - 1, JEFES[clave].desde ?? 0, `${clave}: es el primer hueco en el que puede salir`);
      assert.equal(oleadaEn(t - 1), oleada - 1, 'justo antes, todavía no');
    }
  });
});

describe('desafios.js: textos y vista', () => {
  test('los textos dicen qué hay que hacer y qué se gana', async () => {
    const { textoDesafio, textoRecompensa } = await cargar('desafios.js');
    assert.equal(textoDesafio({ tipo: 'sobrevivir', objetivo: 420 }), 'Aguanta 7 minutos en una partida');
    assert.match(textoDesafio({ tipo: 'bajas', objetivo: 600 }), /600 rivales/);
    assert.match(textoDesafio({ tipo: 'oleada', objetivo: 8, personaje: 'koke' }), /oleada 8 .*Koke/);
    assert.match(textoDesafio({ tipo: 'jefe', jefe: 'mourinho' }), /Mourinho/);
    assert.equal(textoRecompensa({ recompensa: { fichas: 1 } }), '1 ficha de contrato');
    assert.equal(textoRecompensa({ recompensa: { fichas: 2 } }), '2 fichas de contrato');
    assert.match(textoRecompensa({ recompensa: { puntos: 2 }, personaje: 'koke' }), /2 puntos de entrenamiento para Koke/);
  });

  test('la vista marca los completados y porReclamar cuenta los que esperan su premio', async () => {
    const { generarDesafios, vistaDesafios, porReclamar } = await cargar('desafios.js');
    const lista = generarDesafios('2026-12-07', 'u1', PLANTILLA);
    const estado = { dia: '2026-12-07', lista, progreso: { jefe: 1, bajas: lista[1].objetivo }, reclamados: ['jefe'] };
    const v = vistaDesafios(estado, MANANA_DEL_7);
    assert.equal(v.dia, '2026-12-07');
    assert.equal(v.renuevanEn, 13 * 3600);
    assert.deepEqual(v.lista.map((d) => [d.id, d.completado, d.reclamado]), [
      ['sobrevivir', false, false], ['bajas', true, false], ['oleada', false, false], ['jefe', true, true],
    ]);
    assert.equal(porReclamar(v), 1);
    assert.equal(porReclamar(null), 0);
    assert.equal(vistaDesafios(undefined, MANANA_DEL_7), null);
  });
});

// --- Recompensas en el club ----------------------------------------------------------------

test('club.js: las fichas y los puntos de los desafíos se suman a los ganados jugando', async () => {
  const club = await cargar('club.js');
  const perfil = { jefesTotal: 7, fichasUsadas: 1, jugadores: {} };
  assert.equal(club.fichasDisponibles(perfil), 1);
  assert.equal(club.fichasDisponibles({ ...perfil, fichasExtra: 3 }), 4);
  const ficha = club.fichaNueva();
  ficha.jefes = 3;
  assert.equal(club.puntosLibres(ficha), 1);
  assert.equal(club.puntosLibres({ ...ficha, puntosExtra: 2 }), 3);
});

// --- Pantalla del menú ---------------------------------------------------------------------

test('desafios-ui.js: barra de progreso, botón de reclamar solo en los completados y aviso de renovación', async () => {
  const { htmlDesafios, textoRenovacion, textoProgreso } = await cargar('desafios-ui.js');
  const vista = {
    dia: '2026-12-07',
    renuevanEn: 5 * 3600 + 12 * 60,
    lista: [
      { id: 'sobrevivir', tipo: 'sobrevivir', texto: 'Aguanta 5 minutos', textoRecompensa: '1 ficha', objetivo: 300, progreso: 150, completado: false, reclamado: false, recompensa: { fichas: 1 } },
      { id: 'bajas', tipo: 'bajas', texto: 'Elimina a <300>', textoRecompensa: '1 ficha', objetivo: 300, progreso: 300, completado: true, reclamado: false, recompensa: { fichas: 1 } },
      { id: 'jefe', tipo: 'jefe', texto: 'Derrota a Mourinho', textoRecompensa: '1 ficha', objetivo: 1, progreso: 1, completado: true, reclamado: true, recompensa: { fichas: 1 } },
    ],
  };
  const { cuenta, html } = htmlDesafios(vista);
  assert.equal(cuenta, '2 de 3 · Se renuevan en 5 h 12 min');
  assert.equal((html.match(/data-reclamar=/g) ?? []).length, 1);
  assert.match(html, /data-reclamar="bajas"/);
  assert.match(html, /Premio recogido/);
  assert.match(html, /style="width:50%"/);
  assert.match(html, /role="progressbar"[^>]*aria-valuenow="150"/);
  assert.match(html, /Elimina a &lt;300&gt;/, 'escapa el texto');
  assert.equal(textoProgreso(vista.lista[0]), '2:30 de 5:00');
  assert.equal(textoRenovacion(59), 'Se renuevan en 1 min');
  assert.equal(textoRenovacion(2 * 3600), 'Se renuevan en 2 h');
  assert.match(htmlDesafios(null).html, /panel__vacio/);
});

test('el menú principal tiene la entrada de Desafíos con su aviso y su pantalla', () => {
  const juego = fs.readFileSync(path.join(JUEGO, 'juego.js'), 'utf8');
  assert.match(juego, /data-accion="desafios"[\s\S]*?data-campo="aviso-desafios"/);
  assert.match(juego, /data-pantalla="desafios"/);
  assert.match(juego, /const PANTALLAS = \[[^\]]*'desafios'/);
  assert.match(juego, /desafios: \(\) => irAlHub\('desafios'\)/);
  assert.match(juego, /jefesVencidos:/, 'el final de la partida manda los jefes vencidos');
  const jugar = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'ui', 'vistas', 'jugar.js'), 'utf8');
  assert.match(jugar, /reclamarDesafio: \(id\) => api\.reclamarDesafio\(id\)/);
});

// --- Servicio del juego (repositorio en memoria) ----------------------------------------------

describe('juegoService: desafíos diarios', () => {
  function montar() {
    const reloj = { ahora: MANANA_DEL_7 };
    const repo = createMemoryJuegoRepository();
    let s = 0.42;
    const azar = () => { s = (s * 9301 + 0.49297) % 1; return s; };
    const servicio = createJuegoService({ juegoRepository: repo, azar, ahora: () => reloj.ahora });
    return { servicio, repo, reloj };
  }
  const user = { id: 'u-desafios', email: 'fan@grada.es' };

  /** Juega una partida válida de `tiempo` s con el jugador `personaje` (sin él, el primero de la plantilla). */
  async function jugar({ servicio, reloj }, personaje, resultado) {
    const quien = personaje ?? Object.keys((await servicio.obtenerPerfil(user)).jugadores)[0];
    const { partidaId } = await servicio.iniciarPartida(user, { personaje: quien, entrenador: 'cholo' });
    reloj.ahora += (resultado.tiempo + 1) * 1000;
    return servicio.finalizarPartida(user, partidaId, { nivel: 10, jefes: 0, bajas: 0, ...resultado });
  }

  test('el perfil trae los desafíos de hoy, sin progreso; consultarlos no escribe nada', async () => {
    const m = montar();
    const perfil = await m.servicio.obtenerPerfil(user);
    assert.equal(perfil.desafios.dia, '2026-12-07');
    assert.equal(perfil.desafios.lista.length, 4);
    assert.ok(perfil.desafios.lista.every((d) => d.progreso === 0 && !d.completado && !d.reclamado));
    const version = (await m.repo.getPerfil(user.id)).version;
    const otra = await m.servicio.desafiosDelDia(user);
    assert.deepEqual(otra, perfil.desafios, 'los mismos desafíos al pedirlos otra vez');
    assert.equal((await m.repo.getPerfil(user.id)).version, version, 'consultar no guarda nada');
  });

  test('una partida válida suma progreso, se guarda y se ve en el final de la partida', async () => {
    const m = montar();
    const { lista } = await m.servicio.desafiosDelDia(user);
    const bajas = lista.find((d) => d.tipo === 'bajas');
    const fin = await jugar(m, null, { tiempo: 420, bajas: bajas.objetivo });
    assert.ok(fin.recompensas.desafiosCompletados.some((d) => d.id === 'bajas' && /rivales/.test(d.texto)));
    const guardado = (await m.repo.getPerfil(user.id)).datos.desafios;
    assert.equal(guardado.progreso.bajas, bajas.objetivo, 'el progreso queda en el servidor (se mantiene al cerrar sesión)');
    assert.equal(fin.perfil.desafios.lista.find((d) => d.id === 'bajas').completado, true);
  });

  test('una partida rechazada por el servidor no suma nada', async () => {
    const m = montar();
    const propio = Object.keys((await m.servicio.obtenerPerfil(user)).jugadores)[0];
    const { partidaId } = await m.servicio.iniciarPartida(user, { personaje: propio, entrenador: 'cholo' });
    m.reloj.ahora += 10_000;
    await assert.rejects(m.servicio.finalizarPartida(user, partidaId, {
      tiempo: 900, nivel: 10, jefes: 0, bajas: 5000,
    }), ValidationError);
    const { lista } = await m.servicio.desafiosDelDia(user);
    assert.ok(lista.every((d) => d.progreso === 0));
  });

  test('el jefe del día cuenta si el cliente lo manda y es creíble', async () => {
    const m = montar();
    const { lista } = await m.servicio.desafiosDelDia(user);
    const { jefe } = lista.find((d) => d.tipo === 'jefe');
    await jugar(m, null, { tiempo: 60, jefes: 1, jefesVencidos: [jefe] });
    assert.equal((await m.servicio.desafiosDelDia(user)).lista.find((d) => d.id === 'jefe').progreso, 0, 'en 1 min no da tiempo a ver un jefe');
    const fin = await jugar(m, null, { tiempo: 600, jefes: 3, jefesVencidos: [jefe] });
    assert.ok(fin.recompensas.desafiosCompletados.some((d) => d.id === 'jefe'));
  });

  test('reclamar da la recompensa una sola vez y solo si está completado', async () => {
    const m = montar();
    const { lista } = await m.servicio.desafiosDelDia(user);
    const sobrevivir = lista.find((d) => d.tipo === 'sobrevivir');
    await assert.rejects(m.servicio.reclamarDesafio(user, 'sobrevivir'), (e) => e instanceof ConflictError && /Todavía no/.test(e.message));
    await assert.rejects(m.servicio.reclamarDesafio(user, 'inventado'), NotFoundError);
    await jugar(m, null, { tiempo: sobrevivir.objetivo });
    const antes = (await m.servicio.obtenerPerfil(user)).fichas;
    const r = await m.servicio.reclamarDesafio(user, 'sobrevivir');
    assert.deepEqual(r.recompensa, sobrevivir.recompensa);
    assert.equal(r.perfil.fichas, antes + sobrevivir.recompensa.fichas);
    assert.equal(r.perfil.desafios.lista.find((d) => d.id === 'sobrevivir').reclamado, true);
    await assert.rejects(m.servicio.reclamarDesafio(user, 'sobrevivir'), (e) => e instanceof ConflictError && /Ya has reclamado/.test(e.message));
    assert.equal((await m.servicio.obtenerPerfil(user)).fichas, antes + sobrevivir.recompensa.fichas);
  });

  test('dos peticiones a la vez para reclamar el mismo premio: solo una cobra', async () => {
    const m = montar();
    const { lista } = await m.servicio.desafiosDelDia(user);
    await jugar(m, null, { tiempo: 420, bajas: lista.find((d) => d.tipo === 'bajas').objetivo });
    const antes = (await m.servicio.obtenerPerfil(user)).fichas;
    const resultados = await Promise.allSettled([m.servicio.reclamarDesafio(user, 'bajas'), m.servicio.reclamarDesafio(user, 'bajas')]);
    assert.equal(resultados.filter((r) => r.status === 'fulfilled').length, 1);
    assert.ok(resultados.find((r) => r.status === 'rejected').reason instanceof ConflictError);
    const premio = lista.find((d) => d.tipo === 'bajas').recompensa.fichas;
    assert.equal((await m.servicio.obtenerPerfil(user)).fichas, antes + premio);
  });

  test('el desafío de la oleada da puntos de entrenamiento a su jugador', async () => {
    const m = montar();
    const { lista } = await m.servicio.desafiosDelDia(user);
    const oleada = lista.find((d) => d.tipo === 'oleada');
    await jugar(m, oleada.personaje, { tiempo: oleada.objetivo * 30 });
    const antes = (await m.servicio.obtenerPerfil(user)).jugadores[oleada.personaje].puntosLibres;
    const r = await m.servicio.reclamarDesafio(user, 'oleada');
    assert.equal(r.recompensa.personaje, oleada.personaje);
    assert.equal(r.perfil.jugadores[oleada.personaje].puntosLibres, antes + 2);
    await m.servicio.entrenar(user, { personaje: oleada.personaje, estadistica: 'vida' }); // se pueden gastar
  });

  test('al día siguiente hay desafíos nuevos y el progreso de ayer no pasa', async () => {
    const m = montar();
    const { lista } = await m.servicio.desafiosDelDia(user);
    await jugar(m, null, { tiempo: 420, bajas: lista.find((d) => d.tipo === 'bajas').objetivo });
    m.reloj.ahora = Date.UTC(2026, 11, 7, 23, 0, 30); // pasada la medianoche en Madrid
    const hoy = await m.servicio.desafiosDelDia(user);
    assert.equal(hoy.dia, '2026-12-08');
    assert.ok(hoy.lista.every((d) => d.progreso === 0 && !d.reclamado));
    await assert.rejects(m.servicio.reclamarDesafio(user, 'bajas'), ConflictError, 'el de ayer ya no se puede cobrar');
  });

  test('cada usuario tiene sus desafíos y su progreso', async () => {
    const m = montar();
    const otro = { id: 'u-otro', email: 'otra@grada.es' };
    const { lista } = await m.servicio.desafiosDelDia(user);
    await jugar(m, null, { tiempo: 420, bajas: lista.find((d) => d.tipo === 'bajas').objetivo });
    const suyos = await m.servicio.desafiosDelDia(otro);
    assert.ok(suyos.lista.every((d) => d.progreso === 0));
  });
});
