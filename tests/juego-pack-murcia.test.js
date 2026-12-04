// Pruebas del DLC «Real Murcia — Orgullo grana»: jugadores, entrenadores (y sus ultis), equipaciones, logros,
// el club por packs (activar el DLC y fichar en él) y que el pack del Atleti, los rivales y los jefes siguen igual.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const JUEGO = path.join(__dirname, '..', 'public', 'js', 'game');
const cargar = (nombre) => import(pathToFileURL(path.join(JUEGO, nombre)).href);
const PASO = 1 / 60;

function azarSemilla(s) {
  let a = s;
  return () => { a = (a * 16807) % 2147483647; return (a - 1) / 2147483646; };
}

const huella = (d, ancho, y0, y1) => Buffer.from(d.subarray(y0 * ancho * 4, y1 * ancho * 4)).toString('base64');

const MURCIA = {
  portero: ['murciajuanmi', 'murcianotario'],
  defensa: ['murciajuanma', 'murciapacopena', 'murciavidana', 'murciaalberto'],
  medio: ['murciapedroleon', 'murciaacciari', 'murciarichi'],
  delantero: ['murciaivanalonso', 'murciakike', 'murciachando', 'murciaaquino', 'murciafigueroa'],
};

test('el DLC del Murcia trae sus 14 jugadores, cada uno en su posición, con ficha y rareza', async () => {
  const {
    PERSONAJES, PACKS, SELECCIONES, RAREZAS, jugadoresDePack, packDe,
  } = await cargar('config.js');
  assert.equal(PACKS.murcia.nombre, 'Real Murcia');
  assert.ok(PACKS.murcia.dlc && !PACKS.atleti.dlc);
  const claves = jugadoresDePack('murcia');
  assert.deepEqual([...claves].sort(), Object.values(MURCIA).flat().sort());
  Object.entries(MURCIA).forEach(([pos, ks]) => ks.forEach((k) => assert.equal(PERSONAJES[k].posicion, pos, k)));
  const rango = { comun: [8, 9], raro: [10, 11], epico: [12, 13], leyenda: [14, 16] };
  for (const k of claves) {
    const p = PERSONAJES[k];
    assert.equal(packDe(k), 'murcia');
    assert.ok(RAREZAS[p.rareza], `${k}: rareza`);
    const [a, b] = rango[p.rareza];
    assert.ok(p.habilidades.length >= a && p.habilidades.length <= b, `${k}: ${p.habilidades.length} habilidades para ${p.rareza}`);
    assert.ok(p.habilidades.includes(p.armaInicial), `${k}: el arma inicial está entre sus habilidades`);
    assert.ok(SELECCIONES[p.nacionalidad], `${k}: falta la selección ${p.nacionalidad}`);
    assert.ok(p.epoca && p.descripcion.length > 40, `${k}: ficha`);
    // La primera del Murcia es grana con ribete blanco, pantalón blanco y medias granas; los porteros llevan su propia equipación.
    if (p.posicion === 'portero') {
      assert.ok(p.aspecto.guantes, `${k}: guantes de portero`);
      assert.notEqual(p.aspecto.camiseta.c, '#a6192e', `${k}: el portero no viste la grana de campo`);
    } else {
      assert.equal(p.aspecto.camiseta.c, '#a6192e', `${k}: la primera del Murcia es grana`);
      assert.equal(p.aspecto.camiseta.c2, '#ffffff', `${k}: ribete blanco`);
      assert.equal(p.aspecto.pantalon, '#ffffff', `${k}: pantalón blanco`);
      assert.equal(p.aspecto.medias, '#a6192e', `${k}: medias granas`);
    }
  }
  assert.equal(claves.length, 14);
  assert.deepEqual(Object.values(MURCIA).map((ks) => ks.length), [2, 4, 3, 5]);
  const rareza = {
    leyenda: ['murciapedroleon', 'murciaacciari', 'murciaaquino', 'murciafigueroa', 'murciavidana'],
    epico: ['murciajuanmi', 'murciapacopena', 'murciaivanalonso', 'murciakike'],
    raro: ['murciaalberto'],
    comun: ['murcianotario', 'murciajuanma', 'murciarichi', 'murciachando'],
  };
  Object.entries(rareza).forEach(([r, esperadas]) => {
    assert.deepEqual(claves.filter((k) => PERSONAJES[k].rareza === r).sort(), [...esperadas].sort(), r);
  });
  ['murciacuadrado', 'murciajofre', 'murciaescudero', 'murciatoche']
    .forEach((k) => assert.equal(PERSONAJES[k], undefined, `${k} ya no está en el DLC`));
  assert.equal(PERSONAJES.murciaaquino.nacionalidad, 'Argentina');
  assert.equal(PERSONAJES.murciafigueroa.nacionalidad, 'Honduras');
  assert.equal(PERSONAJES.murciavidana.nacionalidad, 'España');
  assert.equal(PERSONAJES.murciaalberto.nacionalidad, 'España');
  assert.ok(SELECCIONES.Honduras, 'Honduras está en SELECCIONES');
  // Hay un común por posición para el equipo inicial del DLC
  Object.keys(MURCIA).forEach((pos) => assert.ok(claves.some((k) => PERSONAJES[k].posicion === pos && PERSONAJES[k].rareza === 'comun'), pos));
});

test('el pack del Atleti y el del Alba no pierden nada y los rivales y los jefes no cambian', async () => {
  const {
    PERSONAJES, ENTRENADORES, EQUIPOS, JEFES, ORDEN_JEFES, jugadoresDePack,
  } = await cargar('config.js');
  assert.equal(jugadoresDePack('atleti').length, 36);
  assert.equal(jugadoresDePack('alba').length, 14);
  ['koke', 'griezmann', 'oblak', 'torres', 'aragones'].forEach((k) => assert.equal(PERSONAJES[k].pack, 'atleti', k));
  ['zalazar', 'catali', 'morientes'].forEach((k) => assert.equal(PERSONAJES[k].pack, 'alba', k));
  assert.equal(ENTRENADORES.cholo.pack, 'atleti');
  assert.equal(ENTRENADORES.floro.pack, 'alba');
  assert.equal(Object.keys(EQUIPOS).length, 16);
  assert.equal(Object.keys(JEFES).length, 10);
  assert.deepEqual(ORDEN_JEFES, ['guardiola', 'mourinho', 'cristiano', 'messi', 'vinicius', 'yamal', 'neymar', 'bale', 'benzema', 'suarez']);
  Object.values(EQUIPOS).forEach((e) => assert.equal(e.pack, undefined));
});

test('cada jugador del Murcia se pinta y juega sin valores inválidos, con cada entrenador del DLC', async () => {
  const S = await cargar('sprites.js');
  const m = await cargar('mundo.js');
  const { jugadoresDePack } = await cargar('config.js');
  const vistas = new Map();
  const comprobarCabeza = (tipo, k) => {
    const a = S.aspectoDe(tipo, k);
    const d = S.pixelesMuneco(a, 0);
    assert.equal(d.length, S.ANCHO * S.ALTO * 4, k);
    const h = huella(d, S.ANCHO, 0, S.filaCabeza(a) + 18);
    assert.ok(!vistas.has(h), `${tipo} ${k} comparte cabeza con ${vistas.get(h)}`);
    vistas.set(h, `${tipo} ${k}`);
  };
  for (const personaje of jugadoresDePack('murcia')) {
    comprobarCabeza('personaje', personaje);
    for (const entrenador of ['murciamariosimon', 'murciavidal']) {
      const mundo = m.crearMundo({ semilla: 5, personaje, entrenador });
      assert.equal(mundo.jugador.personaje, personaje);
      assert.equal(mundo.jugador.entrenador, entrenador);
      mundo.jugador.vida = mundo.jugador.vidaMax = 1e9;
      for (let i = 0; i < 20 * 60; i++) {
        if (mundo.estado === 'mejora') m.elegirMejora(mundo, mundo.opciones[0].id);
        m.avanzar(mundo, PASO, { x: Math.cos(i / 300), y: Math.sin(i / 300) });
        mundo.eventos.length = 0;
        if (i % 60 === 0 && mundo.jugador.ulti.carga >= mundo.jugador.ulti.max) m.usarUlti(mundo);
      }
      const j = mundo.jugador;
      assert.ok(Number.isFinite(j.x) && Number.isFinite(j.mult.dano) && Number.isFinite(j.vidaMax), `${personaje} con ${entrenador}`);
    }
  }
  for (const k of ['murciamariosimon', 'murciavidal']) comprobarCabeza('entrenador', k);

  // Honduras se pinta con el kit blanco/azul sobre el muñeco de Figueroa.
  const honduras = S.conSeleccion(S.aspectoDe('personaje', 'murciafigueroa'), 'Honduras');
  assert.equal(honduras.camiseta.c, '#ffffff');
  assert.equal(honduras.camiseta.c2, '#0073cf');
  assert.equal(honduras.pantalon, '#0073cf');
  assert.equal(S.pixelesMuneco(honduras, 0).length, S.ANCHO * S.ALTO * 4);
});

test('entrenadores del Murcia: Mario Simón lanza una onda con bonus de daño y David Vidal una furia con su velocidad', async () => {
  const { ENTRENADORES } = await cargar('config.js');
  const { LEMAS, consejo } = await cargar('menu-fx.js');
  const m = await cargar('mundo.js');
  const { crearEnemigo } = await cargar('oleadas.js');
  assert.equal(ENTRENADORES.murciamariosimon.ulti.tipo, 'onda');
  assert.equal(ENTRENADORES.murciavidal.ulti.tipo, 'furia');
  assert.equal(ENTRENADORES.murciamariosimon.nombre, 'Mario Simón');
  assert.equal(ENTRENADORES.murciavidal.nombre, 'David Vidal');
  ['murciaalcaraz', 'murciaclemente'].forEach((k) => assert.equal(ENTRENADORES[k], undefined, `${k} ya no está en el DLC`));
  for (const k of ['murciamariosimon', 'murciavidal']) {
    assert.equal(ENTRENADORES[k].pack, 'murcia');
    assert.ok(ENTRENADORES[k].resumen && ENTRENADORES[k].ulti.nombre && ENTRENADORES[k].ulti.descripcion);
    assert.equal(consejo(4, k), LEMAS[k], `${k} tiene lema`);
  }

  const mario = m.crearMundo({ semilla: 6, entrenador: 'murciamariosimon' });
  assert.equal(mario.jugador.bonoAnimo, ENTRENADORES.murciamariosimon.ulti.bonoDano, 'el bonus de daño es el de Mario Simón');
  for (let i = 0; i < 20; i++) mario.enemigos.push(crearEnemigo('madrid', 100 + i * 5, 50, 1));
  mario.jugador.ulti.carga = mario.jugador.ulti.max;
  assert.equal(m.usarUlti(mario), true);
  assert.ok(mario.enemigos.some((e) => e.muerto), 'la onda elimina rivales');
  assert.ok(mario.jugador.animo > 0 && mario.jugador.furia === 0);

  const vidal = m.crearMundo({ semilla: 6, entrenador: 'murciavidal' });
  vidal.jugador.ulti.carga = vidal.jugador.ulti.max;
  assert.equal(m.usarUlti(vidal), true);
  assert.equal(vidal.jugador.furia, ENTRENADORES.murciavidal.ulti.duracion);
  assert.equal(vidal.jugador.animo, 0);
  // Con la furia de David Vidal se corre un 20 % más (no el 25 % de Luis)
  const quieto = m.crearMundo({ semilla: 6, entrenador: 'murciavidal' });
  const correr = (mundo) => { const x0 = mundo.jugador.x; m.avanzar(mundo, PASO, { x: 1, y: 0 }); return mundo.jugador.x - x0; };
  for (let i = 0; i < 60; i++) { correr(quieto); correr(vidal); vidal.jugador.furia = 5; }
  const conFuria = correr(vidal);
  const sinFuria = correr(quieto);
  if (sinFuria > 0) assert.ok(conFuria / sinFuria > 1.1 && conFuria / sinFuria < 1.3, `proporción ${conFuria / sinFuria}`);
});

test('equipaciones y logros del Murcia: cada equipación la da un logro y solo la visten los del Murcia', async () => {
  const {
    EQUIPACIONES, LOGROS, equipacionesDe, equipacionDePack, logroDeEquipacion, logrosCreibles, logrosDeClub,
  } = await cargar('logros.js');
  const { PERSONAJES } = await cargar('config.js');
  const delMurcia = Object.keys(EQUIPACIONES).filter((k) => EQUIPACIONES[k].pack === 'murcia');
  assert.deepEqual(delMurcia.sort(), ['murciaCentenario', 'murciaSegunda', 'murciaTercera']);
  delMurcia.forEach((k) => {
    assert.ok(logroDeEquipacion(k), `${k} se desbloquea con un logro`);
    assert.ok(equipacionDePack(k, 'murcia') && !equipacionDePack(k, 'atleti') && !equipacionDePack(k, 'alba'), k);
  });
  assert.ok(equipacionDePack('primera', 'murcia') && equipacionDePack('primera', 'atleti'), 'la primera vale para todos');
  assert.ok(equipacionDePack('segunda', 'atleti') && !equipacionDePack('segunda', 'murcia'));
  assert.ok(equipacionDePack('albaSegunda', 'alba') && !equipacionDePack('albaSegunda', 'murcia'));
  ['murciaPedroLeonMourinho', 'murciaOrgulloGrana', 'murciaNuevaCondomina', 'murciaMemoriaCentenario']
    .forEach((k) => assert.ok(LOGROS[k]?.dato.length > 40, k));
  assert.ok(equipacionesDe(['murciaOrgulloGrana']).includes('murciaSegunda'));
  assert.ok(equipacionesDe(['murciaNuevaCondomina']).includes('murciaTercera'));
  assert.ok(equipacionesDe(['murciaMemoriaCentenario']).includes('murciaCentenario'));

  // De club: 8 del Murcia en la plantilla; otros clubes no cuentan
  const ocho = Object.fromEntries(['murciajuanmi', 'murcianotario', 'murciajuanma', 'murciapacopena', 'murciavidana', 'murciaalberto', 'murciapedroleon', 'murciaacciari'].map((k) => [k, { partidas: 0 }]));
  assert.ok(logrosDeClub({ jugadores: ocho }, PERSONAJES).includes('murciaMemoriaCentenario'));
  const siete = Object.fromEntries(Object.keys(ocho).slice(0, 7).map((k) => [k, { partidas: 0 }]));
  assert.ok(!logrosDeClub({ jugadores: siete }, PERSONAJES).includes('murciaMemoriaCentenario'));
  const mixto = { ...siete, koke: { partidas: 0 } };
  assert.ok(Object.hasOwn(mixto, 'koke'), 'el fixture mixto incluye de verdad a Koke');
  assert.ok(!logrosDeClub({ jugadores: mixto }, PERSONAJES).includes('murciaMemoriaCentenario'), 'los del Atleti no cuentan');
});

test('«Pedro León vs. Mourinho»: el cliente exige el jefe real y el servidor usa una comprobación plausible', async () => {
  const { LOGROS, logrosDePartida, logrosCreibles } = await cargar('logros.js');
  const base = {
    tiempo: 700, nivel: 30, jefes: 3, bajas: 900, personaje: 'murciapedroleon', entrenador: 'murciamariosimon',
    stats: { jefes: [{ clave: 'guardiola' }, { clave: 'mourinho' }] },
  };
  assert.ok(logrosDePartida(base).includes('murciaPedroLeonMourinho'), 'Pedro León tras vencer a Mourinho');
  assert.ok(!logrosDePartida({ ...base, personaje: 'murciaacciari' }).includes('murciaPedroLeonMourinho'), 'con otro jugador no');
  assert.ok(!logrosDePartida({ ...base, stats: { jefes: [{ clave: 'guardiola' }] } }).includes('murciaPedroLeonMourinho'), 'con otro jefe no');
  assert.ok(!logrosDePartida({ ...base, stats: { jefes: [] } }).includes('murciaPedroLeonMourinho'), 'sin jefes no');
  assert.ok(!logrosDePartida({ ...base, stats: undefined }).includes('murciaPedroLeonMourinho'), 'sin stats no');
  assert.ok(!logrosDePartida({ ...base, stats: { jefes: [{ nombre: 'José Mourinho' }] } }).includes('murciaPedroLeonMourinho'), 'no basta el nombre: hace falta la clave');

  // El servidor no recibe la identidad del jefe: solo puede comprobar jugador correcto y jefes >= 2.
  assert.deepEqual(logrosCreibles(['murciaPedroLeonMourinho'], { personaje: 'murciapedroleon', jefes: 2 }), ['murciaPedroLeonMourinho']);
  assert.deepEqual(logrosCreibles(['murciaPedroLeonMourinho'], { personaje: 'murciapedroleon', jefes: 1 }), [], 'con menos de 2 jefes no');
  assert.deepEqual(logrosCreibles(['murciaPedroLeonMourinho'], { personaje: 'murciaacciari', jefes: 5 }), [], 'con otro jugador no');
  assert.equal(typeof LOGROS.murciaPedroLeonMourinho.servidor, 'function');
});

test('«Orgullo grana», «Nueva Condomina» y «Memoria del centenario»: umbrales del cliente y del servidor', async () => {
  const { logrosDePartida, logrosCreibles } = await cargar('logros.js');
  const base = { tiempo: 700, nivel: 30, jefes: 3, bajas: 900, personaje: 'murciapedroleon', entrenador: 'murciamariosimon' };

  assert.ok(logrosDePartida({ ...base, tiempo: 600 }).includes('murciaOrgulloGrana'));
  assert.ok(!logrosDePartida({ ...base, tiempo: 599 }).includes('murciaOrgulloGrana'));
  assert.deepEqual(logrosCreibles(['murciaOrgulloGrana'], { ...base, tiempo: 598 }), ['murciaOrgulloGrana']);
  assert.deepEqual(logrosCreibles(['murciaOrgulloGrana'], { ...base, tiempo: 597 }), []);

  assert.ok(logrosDePartida(base).includes('murciaNuevaCondomina'));
  assert.ok(!logrosDePartida({ ...base, jefes: 2 }).includes('murciaNuevaCondomina'));
  assert.ok(!logrosDePartida({ ...base, entrenador: 'cholo' }).includes('murciaNuevaCondomina'));
  assert.deepEqual(logrosCreibles(['murciaNuevaCondomina'], { ...base, entrenador: 'cholo' }), []);
  assert.deepEqual(logrosCreibles(['murciaNuevaCondomina'], base), ['murciaNuevaCondomina']);
});

test('el ranking acepta avatares de jugadores del Murcia con sus claves en minúsculas', async () => {
  const { htmlRankingGrada } = await cargar('club-ui.js');
  const datos = {
    filas: [{ posicion: 1, alias: 'Grana', personaje: 'murciapedroleon', nivel: 10, jefes: 3, tiempo: 600, avatar: 'p:murciapedroleon', esTuyo: true }],
    tuMejor: null,
  };
  const html = htmlRankingGrada(datos, (a) => `/avatar/${a}.png`);
  assert.match(html, /src="\/avatar\/p:murciapedroleon\.png"/);
});

test('club por packs: activar el DLC del Murcia da su equipo inicial una sola vez y sus contratos son solo del Murcia', async () => {
  const club = await cargar('club.js');
  const { PERSONAJES } = await cargar('config.js');
  for (let s = 1; s <= 30; s++) {
    const perfil = club.perfilNuevo(azarSemilla(s));
    assert.ok(Object.keys(perfil.jugadores).every((k) => PERSONAJES[k].pack === 'atleti'), 'se empieza solo con el Atleti');
    assert.equal(club.tienePack(perfil, 'murcia'), false);
    const nuevos = club.activarPack(perfil, 'murcia', azarSemilla(s + 100));
    assert.equal(nuevos.length, 4);
    assert.deepEqual(nuevos.map((k) => PERSONAJES[k].posicion).sort(), ['defensa', 'delantero', 'medio', 'portero']);
    nuevos.forEach((k) => assert.equal(club.rareza(k).id, 'comun', k));
    assert.equal(club.tienePack(perfil, 'murcia'), true);
    assert.deepEqual(club.activarPack(perfil, 'murcia', azarSemilla(s)), [], 'no se activa dos veces');
    assert.equal(Object.keys(perfil.jugadores).length, 8);
  }

  const perfil = club.perfilNuevo(azarSemilla(4));
  club.activarPack(perfil, 'murcia', azarSemilla(5));
  const azar = azarSemilla(9);
  for (let i = 0; i < 10; i++) {
    const k = club.sortearContrato(perfil, azar, 'murcia');
    assert.equal(PERSONAJES[k].pack, 'murcia', k);
    perfil.jugadores[k] = club.fichaNueva();
  }
  assert.equal(club.sortearContrato(perfil, azar, 'murcia'), null, 'ya están los 14');
  assert.ok(club.sortearContrato(perfil, azar), 'sin pack se sigue fichando en el Atleti');
  const suma = club.probabilidadesContrato({ jugadores: {} }, 'murcia').reduce((s, x) => s + x.probabilidad, 0);
  assert.ok(Math.abs(suma - 1) < 1e-9);
  assert.deepEqual(club.resumenPacks(perfil).murcia, { tengo: 14, total: 14, activo: true });
  assert.deepEqual(club.resumenPacks(perfil).alba, { tengo: 0, total: 14, activo: false });
});
