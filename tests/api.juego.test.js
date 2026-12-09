// Pruebas de /api/juego: club, contratos, entrenamiento, partidas y ranking (peticiones HTTP reales, datos en memoria).
const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createTestServer } = require('./helpers');

describe('API /api/juego', () => {
  let srv;
  let reloj = 1_000_000;
  let semilla = 0.123;
  const azar = () => { semilla = (semilla * 9301 + 0.49297) % 1; return semilla; };

  before(async () => {
    srv = await createTestServer({ juegoOpciones: { ahora: () => reloj, azar } });
  });
  after(() => srv.close());

  let contador = 0;
  /** Crea un usuario y devuelve su cookie de sesión. */
  async function nuevoUsuario(alias = `fan${contador += 1}`) {
    const email = `${alias}@grada.es`;
    await srv.seedUser({ email, password: 'aupa-atleti' });
    const cookie = (await srv.request('POST', '/auth/login', { body: { email, password: 'aupa-atleti' } })).cookie;
    return { cookie, email };
  }
  const get = (c, ruta) => srv.request('GET', `/juego${ruta}`, { cookie: c });
  const post = (c, ruta, body = {}) => srv.request('POST', `/juego${ruta}`, { cookie: c, body });

  /** Juega una partida completa que dura `tiempo` s y vence a `jefes` jefes. */
  async function jugar(c, personaje, { jefes = 0, tiempo = 300, nivel = 20, bajas = 0 } = {}) {
    const ini = await post(c, '/partidas', { personaje, entrenador: 'cholo' });
    assert.equal(ini.status, 201, JSON.stringify(ini.body));
    reloj += tiempo * 1000;
    return post(c, `/partidas/${ini.body.partidaId}/fin`, { tiempo, nivel, jefes, bajas });
  }

  test('todas las rutas exigen sesión (401)', async () => {
    assert.equal((await srv.request('GET', '/juego/perfil')).status, 401);
    assert.equal((await srv.request('POST', '/juego/contratar', { body: {} })).status, 401);
    assert.equal((await srv.request('GET', '/juego/ranking')).status, 401);
  });

  test('el primer perfil trae 1 portero, 1 defensa, 1 medio y 1 delantero de los de pocas habilidades', async () => {
    const { cookie } = await nuevoUsuario();
    const res = await get(cookie, '/perfil');
    assert.equal(res.status, 200);
    const claves = Object.keys(res.body.jugadores);
    assert.equal(claves.length, 4);
    assert.equal(res.body.fichas, 0);
    const { PERSONAJES } = await import('../public/js/game/config.js');
    assert.deepEqual(claves.map((k) => PERSONAJES[k].posicion).sort(), ['defensa', 'delantero', 'medio', 'portero']);
    claves.forEach((k) => assert.ok(PERSONAJES[k].habilidades.length <= 10, `${k} es demasiado bueno para empezar`));
  });

  test('el perfil se conserva entre peticiones (y entre sesiones)', async () => {
    const { cookie, email } = await nuevoUsuario();
    const a = (await get(cookie, '/perfil')).body;
    const cookie2 = (await srv.request('POST', '/auth/login', { body: { email, password: 'aupa-atleti' } })).cookie;
    const b = (await get(cookie2, '/perfil')).body;
    assert.deepEqual(Object.keys(a.jugadores), Object.keys(b.jugadores));
  });

  test('no se puede jugar con alguien que no se tiene ni con un entrenador inventado', async () => {
    const { cookie } = await nuevoUsuario();
    assert.equal((await post(cookie, '/partidas', { personaje: 'griezmann', entrenador: 'cholo' })).status, 400);
    const propio = Object.keys((await get(cookie, '/perfil')).body.jugadores)[0];
    assert.equal((await post(cookie, '/partidas', { personaje: propio, entrenador: 'nadie' })).status, 400);
  });

  test('los jefes dan puntos (1 por cada 3 con ese jugador) y fichas (1 por cada 3 en total)', async () => {
    const { cookie } = await nuevoUsuario();
    const [a, b] = Object.keys((await get(cookie, '/perfil')).body.jugadores);

    let r = await jugar(cookie, a, { jefes: 2 });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(r.body.recompensas.puntosNuevos, 0);
    assert.equal(r.body.perfil.fichas, 0);

    r = await jugar(cookie, b, { jefes: 3 }); // otro jugador: 3 jefes → 1 punto para él; en total 5 → 1 ficha (cada 3)
    assert.equal(r.body.recompensas.puntosNuevos, 1);
    assert.equal(r.body.recompensas.fichasNuevas, 1);
    assert.equal(r.body.perfil.fichas, 1);
    assert.equal(r.body.perfil.jugadores[b].puntosLibres, 1);
    assert.equal(r.body.perfil.jugadores[a].puntosLibres, 0);
  });

  test('entrenar gasta puntos y solo se puede con puntos libres', async () => {
    const { cookie } = await nuevoUsuario();
    const [a] = Object.keys((await get(cookie, '/perfil')).body.jugadores);
    assert.equal((await post(cookie, '/entrenar', { personaje: a, estadistica: 'vida' })).status, 409);

    await jugar(cookie, a, { jefes: 6, tiempo: 600 }); // 2 puntos
    let res = await post(cookie, '/entrenar', { personaje: a, estadistica: 'vida' });
    assert.equal(res.status, 200);
    assert.equal(res.body.jugadores[a].stats.vida, 1);
    res = await post(cookie, '/entrenar', { personaje: a, estadistica: 'suerte' });
    assert.equal(res.body.jugadores[a].puntosLibres, 0);
    assert.equal((await post(cookie, '/entrenar', { personaje: a, estadistica: 'suerte' })).status, 409);
    assert.equal((await post(cookie, '/entrenar', { personaje: a, estadistica: 'magia' })).status, 400);
    assert.equal((await post(cookie, '/entrenar', { personaje: 'noexiste', estadistica: 'vida' })).status, 400);
  });

  test('contratar sin ficha falla; con ficha da un jugador nuevo, sin repetir nunca', async () => {
    const { cookie } = await nuevoUsuario();
    const [a] = Object.keys((await get(cookie, '/perfil')).body.jugadores);
    assert.equal((await post(cookie, '/contratar')).status, 409);

    const { jugadoresDePack } = await import('../public/js/game/config.js');
    const total = jugadoresDePack('atleti').length; // un contrato sin pack es del Atleti
    const vistos = new Set(Object.keys((await get(cookie, '/perfil')).body.jugadores));
    // Una partida de 600 s con 100 jefes sería increíble: se reparten en varias partidas largas
    for (let i = 0; i < total - 4; i += 1) {
      await jugar(cookie, a, { jefes: 5, tiempo: 600 });
      const res = await post(cookie, '/contratar');
      assert.equal(res.status, 200, JSON.stringify(res.body));
      assert.ok(!vistos.has(res.body.fichado), `${res.body.fichado} salió repetido`);
      vistos.add(res.body.fichado);
    }
    assert.equal(vistos.size, total);
    await jugar(cookie, a, { jefes: 5, tiempo: 600 });
    assert.equal((await post(cookie, '/contratar')).status, 409); // ya están todos
  });

  test('un resultado inventado se rechaza: sin partida, tiempo imposible o jefes increíbles', async () => {
    const { cookie } = await nuevoUsuario();
    const [a] = Object.keys((await get(cookie, '/perfil')).body.jugadores);
    assert.equal((await post(cookie, '/partidas/inventada/fin', { tiempo: 10, nivel: 2, jefes: 0, bajas: 1 })).status, 404);

    let ini = await post(cookie, '/partidas', { personaje: a, entrenador: 'cholo' });
    reloj += 60_000;
    let res = await post(cookie, `/partidas/${ini.body.partidaId}/fin`, { tiempo: 3000, nivel: 5, jefes: 0, bajas: 1 });
    assert.equal(res.status, 400); // dice haber jugado 50 min en 1
    res = await post(cookie, `/partidas/${ini.body.partidaId}/fin`, { tiempo: 60, nivel: 5, jefes: 40, bajas: 1 });
    assert.equal(res.status, 400); // 40 jefes en un minuto
    res = await post(cookie, `/partidas/${ini.body.partidaId}/fin`, { tiempo: 'mucho', nivel: 5, jefes: 0, bajas: 1 });
    assert.equal(res.status, 400);
    res = await post(cookie, `/partidas/${ini.body.partidaId}/fin`, { tiempo: 60, nivel: 5, jefes: 0, bajas: 10 });
    assert.equal(res.status, 200);
    // y no se puede cobrar dos veces la misma partida
    res = await post(cookie, `/partidas/${ini.body.partidaId}/fin`, { tiempo: 60, nivel: 5, jefes: 0, bajas: 10 });
    assert.equal(res.status, 404);
  });

  test('empezar otra partida no tira la anterior (otra pestaña o «jugar otra vez» con el resultado en camino)', async () => {
    const { cookie } = await nuevoUsuario();
    const [a, b] = Object.keys((await get(cookie, '/perfil')).body.jugadores);
    // Antes: la segunda partida sustituía a la primera y el resultado de la primera daba 404 (ni bajas ni ranking)
    const p1 = await post(cookie, '/partidas', { personaje: a, entrenador: 'cholo' });
    reloj += 300_000;
    const p2 = await post(cookie, '/partidas', { personaje: b, entrenador: 'cholo' }); // la primera aún no ha llegado
    let res = await post(cookie, `/partidas/${p1.body.partidaId}/fin`, { tiempo: 295, nivel: 20, jefes: 2, bajas: 300 });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.perfil.jugadores[a].bajas, 300);
    assert.deepEqual([res.body.recompensas.bajas, res.body.recompensas.jefes, res.body.recompensas.personaje], [300, 2, a], 'lo guardado vuelve para enseñarlo');
    reloj += 200_000;
    res = await post(cookie, `/partidas/${p2.body.partidaId}/fin`, { tiempo: 198, nivel: 15, jefes: 1, bajas: 100 });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.perfil.jugadores[b].bajas, 100);
    assert.equal(res.body.perfil.partidas, 2);
  });

  test('dos partidas jugadas a la vez no se cobran las dos, y solo se guardan unas pocas en curso', async () => {
    const { cookie } = await nuevoUsuario();
    const [a] = Object.keys((await get(cookie, '/perfil')).body.jugadores);
    const p1 = await post(cookie, '/partidas', { personaje: a, entrenador: 'cholo' });
    const p2 = await post(cookie, '/partidas', { personaje: a, entrenador: 'cholo' });
    reloj += 600_000;
    assert.equal((await post(cookie, `/partidas/${p1.body.partidaId}/fin`, { tiempo: 600, nivel: 20, jefes: 5, bajas: 10 })).status, 200);
    const res = await post(cookie, `/partidas/${p2.body.partidaId}/fin`, { tiempo: 600, nivel: 20, jefes: 5, bajas: 10 });
    assert.equal(res.status, 400, 'los mismos 10 minutos no valen para dos partidas');
    assert.match(res.body.error.message, /coincide/);
    // Se guardan como mucho tres en curso: la cuarta empezada deja fuera a la más antigua
    const ids = [];
    for (let i = 0; i < 4; i += 1) ids.push((await post(cookie, '/partidas', { personaje: a, entrenador: 'cholo' })).body.partidaId);
    reloj += 60_000;
    assert.equal((await post(cookie, `/partidas/${ids[0]}/fin`, { tiempo: 10, nivel: 2, jefes: 0, bajas: 1 })).status, 404);
    assert.equal((await post(cookie, `/partidas/${ids[3]}/fin`, { tiempo: 50, nivel: 5, jefes: 0, bajas: 20 })).status, 200);
  });

  test('logros: el servidor guarda solo los creíbles, una vez, y desbloquea su equipación', async () => {
    const { cookie } = await nuevoUsuario();
    const perfil = (await get(cookie, '/perfil')).body;
    assert.deepEqual(perfil.equipaciones, ['primera']);
    assert.deepEqual(perfil.logros, {});
    const [a] = Object.keys(perfil.jugadores);
    const ini = await post(cookie, '/partidas', { personaje: a, entrenador: 'cholo' });
    reloj += 320_000;
    const res = await post(cookie, `/partidas/${ini.body.partidaId}/fin`, {
      tiempo: 320, nivel: 20, jefes: 1, bajas: 200, logros: ['primerJefe', 'copa', 'mundial', 'inventado'],
    });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.deepEqual(res.body.recompensas.logrosNuevos.sort(), ['copa', 'primerJefe']); // el Mundial en 5 minutos no cuela
    assert.ok(res.body.perfil.logros.primerJefe);
    assert.ok(res.body.perfil.equipaciones.includes('segunda'));
    // Repetirlos no los vuelve a dar como nuevos
    const otra = await jugar(cookie, a, { jefes: 1, tiempo: 300 });
    assert.deepEqual(otra.body.recompensas.logrosNuevos, []);
  });

  test('al eliminar la cuenta sale del ranking y su mote queda libre', async () => {
    const { cookie } = await nuevoUsuario();
    const [a] = Object.keys((await get(cookie, '/perfil')).body.jugadores);
    assert.equal((await srv.request('PUT', '/juego/identidad', { cookie, body: { apodo: 'Se Va Del Club' } })).status, 200);
    await jugar(cookie, a, { tiempo: 3000, nivel: 40 });
    const enRanking = (c) => get(c, '/ranking').then((r) => r.body.filas.some((f) => f.alias === 'Se Va Del Club'));
    assert.ok(await enRanking(cookie));

    const yo = (await srv.request('GET', '/auth/me', { cookie })).body;
    assert.equal((await srv.request('DELETE', `/users/${yo.id}`, { cookie })).status, 204);

    const otro = await nuevoUsuario();
    assert.equal(await enRanking(otro.cookie), false);
    assert.equal((await srv.request('PUT', '/juego/identidad', { cookie: otro.cookie, body: { apodo: 'Se Va Del Club' } })).status, 200);
  });

  test('el ranking ordena por tiempo, guarda quién y a qué nivel, y solo cuenta la mejor partida de cada uno', async () => {
    const ana = await nuevoUsuario('ana');
    const luis = await nuevoUsuario('luis');
    const [pa] = Object.keys((await get(ana.cookie, '/perfil')).body.jugadores);
    const [pl] = Object.keys((await get(luis.cookie, '/perfil')).body.jugadores);

    await jugar(ana.cookie, pa, { tiempo: 400, nivel: 30 });
    await jugar(luis.cookie, pl, { tiempo: 900, nivel: 60 });
    await jugar(ana.cookie, pa, { tiempo: 200, nivel: 12 }); // peor: no cambia su récord

    const res = await get(ana.cookie, '/ranking');
    assert.equal(res.status, 200);
    const filas = res.body.filas.filter((f) => ['ana', 'luis'].includes(f.alias));
    assert.deepEqual(filas.map((f) => [f.alias, f.tiempo, f.nivel]), [['luis', 900, 60], ['ana', 400, 30]]);
    assert.equal(filas[1].esTuyo, true);
    assert.equal(filas[1].personaje, pa);
    assert.equal(res.body.tuMejor.tiempo, 400);
    assert.ok(!JSON.stringify(res.body).includes('@'), 'el ranking no debe publicar correos');
  });

  test('dos contratos a la vez con una sola ficha: solo uno se concede', async () => {
    const { cookie } = await nuevoUsuario();
    const [a] = Object.keys((await get(cookie, '/perfil')).body.jugadores);
    await jugar(cookie, a, { jefes: 5, tiempo: 600 });
    const [r1, r2] = await Promise.all([post(cookie, '/contratar'), post(cookie, '/contratar')]);
    assert.deepEqual([r1.status, r2.status].sort(), [200, 409]);
  });
  test('las bajas dan puntos de entrenamiento al jugador (cada vez más caros)', async () => {
    const { cookie } = await nuevoUsuario();
    const [a] = Object.keys((await get(cookie, '/perfil')).body.jugadores);
    let r = await jugar(cookie, a, { tiempo: 600, bajas: 100 });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(r.body.perfil.jugadores[a].puntosLibres, 0); // aún no llega al primer punto
    r = await jugar(cookie, a, { tiempo: 600, bajas: 100 });
    assert.equal(r.body.perfil.jugadores[a].puntosLibres, 1);
    assert.equal(r.body.perfil.jugadores[a].bajas, 200);
  });

  test('el modo pruebas (/desbloquear) es solo para administradores', async () => {
    const normal = await nuevoUsuario();
    assert.equal((await post(normal.cookie, '/desbloquear')).status, 403);

    await srv.seedUser({ email: 'jefa@grada.es', password: 'aupa-atleti', role: 'admin' });
    const cookie = (await srv.request('POST', '/auth/login', { body: { email: 'jefa@grada.es', password: 'aupa-atleti' } })).cookie;
    const r = await post(cookie, '/desbloquear');
    assert.equal(r.status, 200, JSON.stringify(r.body));
    const perfil = (await get(cookie, '/perfil')).body;
    assert.ok(Object.keys(perfil.jugadores).length >= 30, 'tiene a casi todos los jugadores');
    assert.ok(Object.values(perfil.jugadores).every((j) => j.puntosLibres > 10));
  });

  test('mote y avatar: se validan, no se repiten y salen en /auth/me y en el ranking', async () => {
    const put = (c, body) => srv.request('PUT', '/juego/identidad', { cookie: c, body });
    const { cookie } = await nuevoUsuario('mote1');
    const otro = await nuevoUsuario('mote2');
    const [mio] = Object.keys((await get(cookie, '/perfil')).body.jugadores);

    assert.equal((await put(cookie, { apodo: 'x' })).status, 400, 'muy corto');
    assert.equal((await put(cookie, { apodo: 'yo@correo.es' })).status, 400, 'nada de correos');
    assert.equal((await put(cookie, { avatar: 'p:messi' })).status, 400, 'jugador que no existe o no tienes');
    assert.equal((await put(cookie, { avatar: 'e:mourinho' })).status, 400);

    let r = await put(cookie, { apodo: '  El   Niño ', avatar: `p:${mio}` });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(r.body.apodo, 'El Niño');
    assert.equal(r.body.avatar, `p:${mio}`);
    assert.equal(r.body.apodoClave, undefined, 'no se publica la clave interna');
    const yo = await srv.request('GET', '/auth/me', { cookie });
    assert.equal(yo.body.apodo, 'El Niño');

    assert.equal((await put(otro.cookie, { apodo: 'el nino' })).status, 409, 'el mismo mote sin tildes ni mayúsculas');
    assert.equal((await put(otro.cookie, { avatar: 'e:cholo' })).status, 200, 'los entrenadores valen para todos');

    // El ranking usa el mote y el avatar (también si se cambian después del récord)
    await jugar(cookie, mio, { tiempo: 5000 });
    r = await put(cookie, { apodo: 'Niño Torres' });
    assert.equal(r.status, 200);
    const fila = (await get(cookie, '/ranking')).body.filas.find((f) => f.esTuyo);
    assert.equal(fila.alias, 'Niño Torres');
    assert.equal(fila.avatar, `p:${mio}`);
  });

  test('DLC del Murcia: activar, fichar, avatar y logros del servidor (incluido Pedro León vs. Mourinho)', async () => {
    assert.equal((await srv.request('POST', '/juego/packs/murcia/activar', { body: {} })).status, 401);
    const { cookie } = await nuevoUsuario('murcia');
    const antes = (await get(cookie, '/perfil')).body;
    assert.deepEqual(antes.packs.murcia, { tengo: 0, total: 14, activo: false });
    assert.equal(antes.packs.atleti.activo, true);
    assert.equal((await post(cookie, '/packs/inventado/activar')).status, 400);
    assert.equal((await post(cookie, '/packs/atleti/activar')).status, 400, 'el Atleti no es un DLC');
    // Fichar en el Murcia sin activarlo no se puede
    assert.equal((await post(cookie, '/contratar', { pack: 'murcia' })).status, 409);

    const res = await post(cookie, '/packs/murcia/activar');
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.nuevos.length, 4);
    assert.deepEqual(res.body.perfil.packs.murcia, { tengo: 4, total: 14, activo: true });
    assert.equal(Object.keys(res.body.perfil.jugadores).length, 8);
    const otraVez = await post(cookie, '/packs/murcia/activar');
    assert.deepEqual(otraVez.body.nuevos, []);
    assert.equal(Object.keys(otraVez.body.perfil.jugadores).length, 8);

    // Partida con un jugador y un entrenador del Murcia: dos logros y sus dos equipaciones
    const ini = await post(cookie, '/partidas', { personaje: res.body.nuevos[0], entrenador: 'murciavidal' });
    assert.equal(ini.status, 201, JSON.stringify(ini.body));
    reloj += 600 * 1000;
    const fin = await post(cookie, `/partidas/${ini.body.partidaId}/fin`, { tiempo: 600, nivel: 30, jefes: 6, bajas: 400, logros: ['murciaOrgulloGrana', 'murciaNuevaCondomina'] });
    assert.equal(fin.status, 200, JSON.stringify(fin.body));
    assert.deepEqual(fin.body.recompensas.logrosNuevos.sort(), ['murciaNuevaCondomina', 'murciaOrgulloGrana']);
    assert.ok(fin.body.perfil.logros.murciaOrgulloGrana && fin.body.perfil.logros.murciaNuevaCondomina);
    assert.ok(fin.body.perfil.equipaciones.includes('murciaSegunda') && fin.body.perfil.equipaciones.includes('murciaTercera'));

    // Con las fichas ganadas se ficha en el Murcia (y sale uno del Murcia)
    const contrato = await post(cookie, '/contratar', { pack: 'murcia' });
    assert.equal(contrato.status, 200, JSON.stringify(contrato.body));
    const { PERSONAJES } = await import(require('node:url').pathToFileURL(require('node:path').join(__dirname, '..', 'public', 'js', 'game', 'config.js')).href);
    assert.equal(PERSONAJES[contrato.body.fichado].pack, 'murcia');
    assert.equal(contrato.body.perfil.packs.murcia.tengo, 5);
    assert.equal((await post(cookie, '/contratar', { pack: 'inventado' })).status, 400);

    // Avatar: un jugador del Murcia fichado vale (200), uno sin fichar no (400) y un entrenador del Murcia sí
    const put = (c, body) => srv.request('PUT', '/juego/identidad', { cookie: c, body });
    assert.equal((await put(cookie, { avatar: `p:${contrato.body.fichado}` })).status, 200);
    assert.equal((await put(cookie, { avatar: 'e:murciamariosimon' })).status, 200);
    const sinFichar = Object.keys(PERSONAJES).find((k) => PERSONAJES[k].pack === 'murcia' && !contrato.body.perfil.jugadores[k]);
    assert.ok(sinFichar, 'queda algún jugador del Murcia sin fichar');
    assert.equal((await put(cookie, { avatar: `p:${sinFichar}` })).status, 400);

    // Aislamiento: otra cuenta sin el pack no puede fichar en el Murcia
    const otra = await nuevoUsuario('sinmurcia');
    assert.equal((await post(otra.cookie, '/contratar', { pack: 'murcia' })).status, 409);
    assert.deepEqual((await get(otra.cookie, '/perfil')).body.packs.murcia, { tengo: 0, total: 14, activo: false });

    // Servidor y Pedro León: acepta jugador correcto + 2 jefes y rechaza a otro jugador
    const adminEmail = 'adminmurcia@grada.es';
    await srv.seedUser({ email: adminEmail, password: 'aupa-atleti', role: 'admin' });
    const admin = (await srv.request('POST', '/auth/login', { body: { email: adminEmail, password: 'aupa-atleti' } })).cookie;
    await post(admin, '/desbloquear');
    const pIni = await post(admin, '/partidas', { personaje: 'murciapedroleon', entrenador: 'murciamariosimon' });
    assert.equal(pIni.status, 201, JSON.stringify(pIni.body));
    reloj += 600 * 1000;
    const pFin = await post(admin, `/partidas/${pIni.body.partidaId}/fin`, { tiempo: 600, nivel: 30, jefes: 2, bajas: 400, logros: ['murciaPedroLeonMourinho'] });
    assert.equal(pFin.status, 200, JSON.stringify(pFin.body));
    assert.ok(pFin.body.recompensas.logrosNuevos.includes('murciaPedroLeonMourinho'));
    const otroIni = await post(admin, '/partidas', { personaje: 'murciaacciari', entrenador: 'murciamariosimon' });
    assert.equal(otroIni.status, 201, JSON.stringify(otroIni.body));
    reloj += 600 * 1000;
    const otroFin = await post(admin, `/partidas/${otroIni.body.partidaId}/fin`, { tiempo: 600, nivel: 30, jefes: 2, bajas: 400, logros: ['murciaPedroLeonMourinho'] });
    assert.equal(otroFin.status, 200, JSON.stringify(otroFin.body));
    assert.ok(!otroFin.body.recompensas.logrosNuevos.includes('murciaPedroLeonMourinho'), 'con otro jugador no se acepta');
  });

  test('DLC de la Selección Brasileña: activar, fichar, avatar y logros del servidor (incluido Superclásico)', async () => {
    assert.equal((await srv.request('POST', '/juego/packs/brasil/activar', { body: {} })).status, 401);
    const { cookie } = await nuevoUsuario('brasil');
    const antes = (await get(cookie, '/perfil')).body;
    assert.deepEqual(antes.packs.brasil, { tengo: 0, total: 18, activo: false });
    assert.equal(antes.packs.atleti.activo, true);
    // Fichar en Brasil sin activarlo no se puede
    assert.equal((await post(cookie, '/contratar', { pack: 'brasil' })).status, 409);

    const res = await post(cookie, '/packs/brasil/activar');
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.nuevos.length, 4);
    assert.deepEqual(res.body.perfil.packs.brasil, { tengo: 4, total: 18, activo: true });
    assert.equal(Object.keys(res.body.perfil.jugadores).length, 8);
    const otraVez = await post(cookie, '/packs/brasil/activar');
    assert.deepEqual(otraVez.body.nuevos, []);
    assert.equal(Object.keys(otraVez.body.perfil.jugadores).length, 8);

    // Partida con un jugador y un seleccionador de Brasil: logros y equipaciones desbloqueadas
    const ini = await post(cookie, '/partidas', { personaje: res.body.nuevos[0], entrenador: 'brasilscolari' });
    assert.equal(ini.status, 201, JSON.stringify(ini.body));
    reloj += 600 * 1000;
    const fin = await post(cookie, `/partidas/${ini.body.partidaId}/fin`, {
      tiempo: 600, nivel: 30, jefes: 6, bajas: 400, logros: ['brasilEstocolmo58', 'brasilJogaBonito', 'brasilSuperclasico'],
    });
    assert.equal(fin.status, 200, JSON.stringify(fin.body));
    assert.deepEqual(fin.body.recompensas.logrosNuevos.sort(), ['brasilEstocolmo58', 'brasilJogaBonito', 'brasilSuperclasico']);
    assert.ok(fin.body.perfil.equipaciones.includes('brasilAzul58') && fin.body.perfil.equipaciones.includes('brasilBlanca50'));

    // Con las fichas ganadas se ficha en el pack de Brasil
    const contrato = await post(cookie, '/contratar', { pack: 'brasil' });
    assert.equal(contrato.status, 200, JSON.stringify(contrato.body));
    const { PERSONAJES } = await import(require('node:url').pathToFileURL(require('node:path').join(__dirname, '..', 'public', 'js', 'game', 'config.js')).href);
    assert.equal(PERSONAJES[contrato.body.fichado].pack, 'brasil');
    assert.equal(contrato.body.perfil.packs.brasil.tengo, 5);

    // Avatar: jugador fichado de Brasil (200), sin fichar (400) y seleccionador (200)
    const put = (c, body) => srv.request('PUT', '/juego/identidad', { cookie: c, body });
    assert.equal((await put(cookie, { avatar: `p:${contrato.body.fichado}` })).status, 200);
    assert.equal((await put(cookie, { avatar: 'e:brasilzagallo' })).status, 200);
    const sinFichar = Object.keys(PERSONAJES).find((k) => PERSONAJES[k].pack === 'brasil' && !contrato.body.perfil.jugadores[k]);
    assert.ok(sinFichar, 'queda algún jugador de Brasil sin fichar');
    assert.equal((await put(cookie, { avatar: `p:${sinFichar}` })).status, 400);

    // Aislamiento: otra cuenta sin el pack no puede fichar en Brasil y tampoco logra Superclásico con jugador del Atleti
    const otra = await nuevoUsuario('sinbrasil');
    assert.equal((await post(otra.cookie, '/contratar', { pack: 'brasil' })).status, 409);
    assert.deepEqual((await get(otra.cookie, '/perfil')).body.packs.brasil, { tengo: 0, total: 18, activo: false });
    const [atletiJugador] = Object.keys((await get(otra.cookie, '/perfil')).body.jugadores);
    const atIni = await post(otra.cookie, '/partidas', { personaje: atletiJugador, entrenador: 'cholo' });
    reloj += 600 * 1000;
    const atFin = await post(otra.cookie, `/partidas/${atIni.body.partidaId}/fin`, {
      tiempo: 600, nivel: 30, jefes: 3, bajas: 400, logros: ['brasilSuperclasico'],
    });
    assert.equal(atFin.status, 200, JSON.stringify(atFin.body));
    assert.ok(!atFin.body.recompensas.logrosNuevos.includes('brasilSuperclasico'), 'con jugador del Atleti no se acepta');
  });
});

test('bajasPosibles: una partida larga real (unos 50 rivales por segundo pasado el minuto 20) entra en el tope', async () => {
  const C = await import(require('node:url').pathToFileURL(require('node:path').join(__dirname, '..', 'public', 'js', 'game', 'config.js')).href);
  // Medido con una partida simulada a tope de armas: 24.500 bajas a los 21 min y 42.000 a los 26 min
  assert.ok(C.bajasPosibles(21 * 60) > 24500 * 1.2);
  assert.ok(C.bajasPosibles(26 * 60 + 20) > 42200 * 1.2);
  // y sigue cortando lo imposible
  assert.ok(C.bajasPosibles(60) < 500);
  assert.ok(C.bajasPosibles(10 * 60) < 20000);
});
