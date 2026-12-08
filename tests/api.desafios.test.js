// Pruebas de /api/juego/desafios: consultar los desafíos del día y reclamar sus premios (HTTP real, datos en memoria).
const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createTestServer } = require('./helpers');

describe('API /api/juego/desafios', () => {
  let srv;
  let reloj = Date.UTC(2026, 11, 7, 10, 0, 0); // 7 de diciembre, 11:00 en Madrid

  before(async () => {
    srv = await createTestServer({ juegoOpciones: { ahora: () => reloj } });
  });
  after(() => srv.close());

  let contador = 0;
  async function nuevoUsuario() {
    contador += 1;
    const email = `retador${contador}@grada.es`;
    await srv.seedUser({ email, password: 'aupa-atleti' });
    return (await srv.request('POST', '/auth/login', { body: { email, password: 'aupa-atleti' } })).cookie;
  }
  const get = (c, ruta) => srv.request('GET', `/juego${ruta}`, { cookie: c });
  const post = (c, ruta, body = {}) => srv.request('POST', `/juego${ruta}`, { cookie: c, body });

  async function jugar(c, resultado) {
    const personaje = Object.keys((await get(c, '/perfil')).body.jugadores)[0];
    const ini = await post(c, '/partidas', { personaje, entrenador: 'cholo' });
    assert.equal(ini.status, 201, JSON.stringify(ini.body));
    reloj += (resultado.tiempo + 1) * 1000;
    return post(c, `/partidas/${ini.body.partidaId}/fin`, { nivel: 10, jefes: 0, bajas: 0, ...resultado });
  }

  test('exigen sesión (401)', async () => {
    assert.equal((await srv.request('GET', '/juego/desafios')).status, 401);
    assert.equal((await srv.request('POST', '/juego/desafios/bajas/reclamar', { body: {} })).status, 401);
  });

  test('GET /juego/desafios devuelve los cuatro de hoy, y el perfil también los trae', async () => {
    const cookie = await nuevoUsuario();
    const res = await get(cookie, '/desafios');
    assert.equal(res.status, 200);
    assert.equal(res.body.dia, '2026-12-07');
    assert.deepEqual(res.body.lista.map((d) => d.tipo), ['sobrevivir', 'bajas', 'oleada', 'jefe']);
    assert.ok(res.body.lista.every((d) => typeof d.texto === 'string' && d.progreso === 0));
    assert.deepEqual((await get(cookie, '/perfil')).body.desafios, res.body);
  });

  test('jugar, completar y reclamar: el premio llega una vez; repetir da 409 y un id inventado 404', async () => {
    const cookie = await nuevoUsuario();
    const { lista } = (await get(cookie, '/desafios')).body;
    const bajas = lista.find((d) => d.id === 'bajas');
    assert.equal((await post(cookie, '/desafios/bajas/reclamar')).status, 409, 'aún no está completado');

    const fin = await jugar(cookie, { tiempo: 420, bajas: bajas.objetivo });
    assert.equal(fin.status, 200, JSON.stringify(fin.body));
    assert.ok(fin.body.recompensas.desafiosCompletados.some((d) => d.id === 'bajas'));

    const fichas = fin.body.perfil.fichas;
    const r = await post(cookie, '/desafios/bajas/reclamar');
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.deepEqual(r.body.recompensa, bajas.recompensa);
    assert.equal(r.body.perfil.fichas, fichas + bajas.recompensa.fichas);

    const otra = await post(cookie, '/desafios/bajas/reclamar');
    assert.equal(otra.status, 409);
    assert.match(otra.body.error.message, /Ya has reclamado/);
    assert.equal((await post(cookie, '/desafios/inventado/reclamar')).status, 404);
  });

  test('los jefes vencidos que manda el cliente cuentan para el desafío del jefe', async () => {
    const cookie = await nuevoUsuario();
    const { jefe } = (await get(cookie, '/desafios')).body.lista.find((d) => d.tipo === 'jefe');
    const fin = await jugar(cookie, { tiempo: 600, jefes: 3, jefesVencidos: [jefe, 'inventado'] });
    assert.equal(fin.status, 200, JSON.stringify(fin.body));
    assert.equal(fin.body.perfil.desafios.lista.find((d) => d.id === 'jefe').completado, true);
  });
});
