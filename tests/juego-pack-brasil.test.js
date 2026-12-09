// Pruebas del DLC «Selección Brasileña — A Canarinha»: jugadores, seleccionadores (y sus ultis), equipaciones,
// logros, el club por packs (activar el DLC y fichar en él) y que el Atleti, Alba, Murcia, rivales y jefes siguen igual.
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

const BRASIL = {
  portero: ['brasilmarcos', 'brasilalisson', 'brasiltaffarel'],
  defensa: ['brasilmarquinhos', 'brasillucio', 'brasilcafu', 'brasilrobertocarlos'],
  medio: ['brasilpaqueta', 'brasilcasemiro', 'brasilsocrates', 'brasilkaka', 'brasilronaldinho'],
  delantero: ['brasilraphinha', 'brasilrivaldo', 'brasilromario', 'brasilgarrincha', 'brasilronaldo', 'brasilpele'],
};

test('el DLC de Brasil trae sus 18 jugadores, cada uno en su posición, con ficha, rareza y primera canarinha', async () => {
  const {
    PERSONAJES, PACKS, SELECCIONES, RAREZAS, jugadoresDePack, packDe,
  } = await cargar('config.js');
  assert.equal(PACKS.brasil.nombre, 'Selección Brasileña');
  assert.ok(PACKS.brasil.dlc && !PACKS.atleti.dlc);
  const claves = jugadoresDePack('brasil');
  assert.deepEqual([...claves].sort(), Object.values(BRASIL).flat().sort());
  Object.entries(BRASIL).forEach(([pos, ks]) => ks.forEach((k) => assert.equal(PERSONAJES[k].posicion, pos, k)));
  const rango = { comun: [8, 9], raro: [10, 11], epico: [12, 13], leyenda: [14, 16] };
  for (const k of claves) {
    const p = PERSONAJES[k];
    assert.equal(packDe(k), 'brasil');
    assert.match(k, /^[a-z0-9]+$/, `${k}: clave válida para avatares`);
    assert.ok(RAREZAS[p.rareza], `${k}: rareza`);
    const [a, b] = rango[p.rareza];
    assert.ok(p.habilidades.length >= a && p.habilidades.length <= b, `${k}: ${p.habilidades.length} habilidades para ${p.rareza}`);
    assert.ok(p.habilidades.includes(p.armaInicial), `${k}: el arma inicial está entre sus habilidades`);
    assert.equal(p.nacionalidad, 'Brasil', `${k}: nacionalidad brasileña`);
    assert.ok(SELECCIONES[p.nacionalidad], `${k}: falta la selección ${p.nacionalidad}`);
    assert.ok(p.epoca && p.descripcion.length > 40, `${k}: ficha`);
    if (p.posicion === 'portero') {
      assert.ok(p.aspecto.guantes, `${k}: guantes de portero`);
      assert.notEqual(p.aspecto.camiseta.c, '#ffd800', `${k}: el portero no viste la amarilla de campo`);
    } else {
      assert.equal(p.aspecto.camiseta.c, '#ffd800', `${k}: la primera de Brasil es amarilla`);
      assert.equal(p.aspecto.camiseta.c2, '#009c3b', `${k}: cuello verde`);
      assert.equal(p.aspecto.pantalon, '#002776', `${k}: pantalón azul`);
      assert.equal(p.aspecto.medias, '#ffffff', `${k}: medias blancas`);
    }
  }
  assert.equal(claves.length, 18);
  assert.deepEqual(Object.values(BRASIL).map((ks) => ks.length), [3, 4, 5, 6]);
  const rareza = {
    leyenda: ['brasilpele', 'brasilronaldo', 'brasilronaldinho', 'brasilgarrincha', 'brasilrobertocarlos'],
    epico: ['brasiltaffarel', 'brasilcafu', 'brasilsocrates', 'brasilkaka', 'brasilromario'],
    raro: ['brasilalisson', 'brasillucio', 'brasilcasemiro', 'brasilrivaldo'],
    comun: ['brasilmarcos', 'brasilmarquinhos', 'brasilpaqueta', 'brasilraphinha'],
  };
  Object.entries(rareza).forEach(([r, esperadas]) => {
    assert.deepEqual(claves.filter((k) => PERSONAJES[k].rareza === r).sort(), [...esperadas].sort(), r);
  });
  // Hay un común por posición para el equipo inicial al activar el DLC
  Object.keys(BRASIL).forEach((pos) => assert.ok(claves.some((k) => PERSONAJES[k].posicion === pos && PERSONAJES[k].rareza === 'comun'), pos));
});

test('los packs existentes (Atleti, Alba y Murcia), rivales y jefes no cambian', async () => {
  const {
    PERSONAJES, ENTRENADORES, EQUIPOS, JEFES, ORDEN_JEFES, jugadoresDePack,
  } = await cargar('config.js');
  assert.equal(jugadoresDePack('atleti').length, 36);
  assert.equal(jugadoresDePack('alba').length, 14);
  assert.equal(jugadoresDePack('murcia').length, 14);
  assert.equal(jugadoresDePack('brasil').length, 18);
  ['koke', 'griezmann', 'oblak', 'torres', 'aragones'].forEach((k) => assert.equal(PERSONAJES[k].pack, 'atleti', k));
  ['zalazar', 'catali', 'morientes'].forEach((k) => assert.equal(PERSONAJES[k].pack, 'alba', k));
  ['murciapedroleon', 'murciaacciari'].forEach((k) => assert.equal(PERSONAJES[k].pack, 'murcia', k));
  assert.equal(ENTRENADORES.cholo.pack, 'atleti');
  assert.equal(ENTRENADORES.floro.pack, 'alba');
  assert.equal(ENTRENADORES.murciamariosimon.pack, 'murcia');
  assert.equal(Object.keys(EQUIPOS).length, 16);
  assert.equal(Object.keys(JEFES).length, 10);
  assert.deepEqual(ORDEN_JEFES, ['guardiola', 'mourinho', 'cristiano', 'messi', 'vinicius', 'yamal', 'neymar', 'bale', 'benzema', 'suarez']);
  Object.values(EQUIPOS).forEach((e) => assert.equal(e.pack, undefined));
});

test('cada jugador de Brasil se pinta con cabeza única y juega sin valores inválidos con ambos seleccionadores', async () => {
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
  for (const personaje of jugadoresDePack('brasil')) {
    comprobarCabeza('personaje', personaje);
    for (const entrenador of ['brasilzagallo', 'brasilscolari']) {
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
  for (const k of ['brasilzagallo', 'brasilscolari']) comprobarCabeza('entrenador', k);
});

test('seleccionadores de Brasil: Zagallo lanza una onda con bonus de daño y Scolari una furia con velocidad', async () => {
  const { ENTRENADORES } = await cargar('config.js');
  const { LEMAS, consejo } = await cargar('menu-fx.js');
  const m = await cargar('mundo.js');
  const { crearEnemigo } = await cargar('oleadas.js');
  assert.equal(ENTRENADORES.brasilzagallo.ulti.tipo, 'onda');
  assert.equal(ENTRENADORES.brasilscolari.ulti.tipo, 'furia');
  assert.equal(ENTRENADORES.brasilzagallo.nombre, 'Mário Zagallo');
  assert.equal(ENTRENADORES.brasilscolari.nombre, 'Luiz Felipe Scolari');
  for (const k of ['brasilzagallo', 'brasilscolari']) {
    assert.equal(ENTRENADORES[k].pack, 'brasil');
    assert.ok(ENTRENADORES[k].resumen && ENTRENADORES[k].ulti.nombre && ENTRENADORES[k].ulti.descripcion);
    assert.equal(consejo(4, k), LEMAS[k], `${k} tiene lema`);
  }

  const zagallo = m.crearMundo({ semilla: 6, personaje: 'brasilpele', entrenador: 'brasilzagallo' });
  assert.equal(zagallo.jugador.bonoAnimo, ENTRENADORES.brasilzagallo.ulti.bonoDano);
  for (let i = 0; i < 20; i++) zagallo.enemigos.push(crearEnemigo('madrid', 100 + i * 5, 50, 1));
  zagallo.jugador.ulti.carga = zagallo.jugador.ulti.max;
  assert.equal(m.usarUlti(zagallo), true);
  assert.ok(zagallo.enemigos.some((e) => e.muerto), 'la onda elimina rivales');
  assert.ok(zagallo.jugador.animo > 0 && zagallo.jugador.furia === 0);

  const scolari = m.crearMundo({ semilla: 6, personaje: 'brasilronaldo', entrenador: 'brasilscolari' });
  scolari.jugador.ulti.carga = scolari.jugador.ulti.max;
  assert.equal(m.usarUlti(scolari), true);
  assert.equal(scolari.jugador.furia, ENTRENADORES.brasilscolari.ulti.duracion);
  assert.equal(scolari.jugador.animo, 0);
  const quieto = m.crearMundo({ semilla: 6, personaje: 'brasilronaldo', entrenador: 'brasilscolari' });
  const correr = (mundo) => { const x0 = mundo.jugador.x; m.avanzar(mundo, PASO, { x: 1, y: 0 }); return mundo.jugador.x - x0; };
  for (let i = 0; i < 60; i++) { correr(quieto); correr(scolari); scolari.jugador.furia = 5; }
  const conFuria = correr(scolari);
  const sinFuria = correr(quieto);
  if (sinFuria > 0) assert.ok(conFuria / sinFuria > 1.12 && conFuria / sinFuria < 1.32, `proporción ${conFuria / sinFuria}`);
});

test('equipaciones y logros de Brasil: cada equipación la da un logro y solo la visten los de Brasil', async () => {
  const {
    EQUIPACIONES, LOGROS, equipacionesDe, equipacionDePack, logroDeEquipacion, logrosDeClub,
  } = await cargar('logros.js');
  const { PERSONAJES } = await cargar('config.js');
  const deBrasil = Object.keys(EQUIPACIONES).filter((k) => EQUIPACIONES[k].pack === 'brasil');
  assert.deepEqual(deBrasil.sort(), ['brasilAzul58', 'brasilBlanca50', 'brasilPenta']);
  deBrasil.forEach((k) => {
    assert.ok(logroDeEquipacion(k), `${k} se desbloquea con un logro`);
    assert.ok(equipacionDePack(k, 'brasil') && !equipacionDePack(k, 'atleti') && !equipacionDePack(k, 'alba') && !equipacionDePack(k, 'murcia'), k);
  });
  assert.ok(equipacionDePack('primera', 'brasil') && equipacionDePack('primera', 'atleti'), 'la primera vale para todos');
  assert.ok(equipacionDePack('segunda', 'atleti') && !equipacionDePack('segunda', 'brasil'));
  assert.ok(equipacionDePack('murciaSegunda', 'murcia') && !equipacionDePack('murciaSegunda', 'brasil'));
  ['brasilSuperclasico', 'brasilEstocolmo58', 'brasilJogaBonito', 'brasilPentacampeona']
    .forEach((k) => assert.ok(LOGROS[k]?.dato.length > 40, k));
  assert.ok(equipacionesDe(['brasilEstocolmo58']).includes('brasilAzul58'));
  assert.ok(equipacionesDe(['brasilJogaBonito']).includes('brasilBlanca50'));
  assert.ok(equipacionesDe(['brasilPentacampeona']).includes('brasilPenta'));

  // De club: 10 de Brasil en la plantilla; otros clubes no cuentan
  const diez = Object.fromEntries(Object.values(BRASIL).flat().slice(0, 10).map((k) => [k, { partidas: 0 }]));
  assert.ok(logrosDeClub({ jugadores: diez }, PERSONAJES).includes('brasilPentacampeona'));
  const nueve = Object.fromEntries(Object.keys(diez).slice(0, 9).map((k) => [k, { partidas: 0 }]));
  assert.ok(!logrosDeClub({ jugadores: nueve }, PERSONAJES).includes('brasilPentacampeona'));
  const mixto = { ...nueve, koke: { partidas: 0 }, zalazar: { partidas: 0 } };
  assert.ok(!logrosDeClub({ jugadores: mixto }, PERSONAJES).includes('brasilPentacampeona'), 'otros packs no cuentan');
});

test('«Superclásico sudamericano»: el cliente exige a Messi en stats.jefes y el servidor aplica una comprobación plausible', async () => {
  const { LOGROS, logrosDePartida, logrosCreibles } = await cargar('logros.js');
  const base = {
    tiempo: 700, nivel: 30, jefes: 3, bajas: 900, personaje: 'brasilpele', entrenador: 'brasilzagallo',
    stats: { jefes: [{ clave: 'guardiola' }, { clave: 'messi' }] },
  };
  assert.ok(logrosDePartida(base).includes('brasilSuperclasico'), 'Brasil tras vencer a Messi');
  assert.ok(!logrosDePartida({ ...base, personaje: 'koke' }).includes('brasilSuperclasico'), 'con jugador del Atleti no');
  assert.ok(!logrosDePartida({ ...base, stats: { jefes: [{ clave: 'guardiola' }] } }).includes('brasilSuperclasico'), 'con otro jefe no');
  assert.ok(!logrosDePartida({ ...base, stats: { jefes: [] } }).includes('brasilSuperclasico'), 'sin jefes no');
  assert.ok(!logrosDePartida({ ...base, stats: undefined }).includes('brasilSuperclasico'), 'sin stats no');
  assert.ok(!logrosDePartida({ ...base, stats: { jefes: [{ nombre: 'Leo Messi' }] } }).includes('brasilSuperclasico'), 'hace falta la clave');

  assert.deepEqual(logrosCreibles(['brasilSuperclasico'], { personaje: 'brasilpele', jefes: 2 }), ['brasilSuperclasico']);
  assert.deepEqual(logrosCreibles(['brasilSuperclasico'], { personaje: 'brasilpele', jefes: 1 }), [], 'con menos de 2 jefes no');
  assert.deepEqual(logrosCreibles(['brasilSuperclasico'], { personaje: 'koke', jefes: 5 }), [], 'con otro pack no');
  assert.equal(typeof LOGROS.brasilSuperclasico.servidor, 'function');
});

test('«Estocolmo 1958» y «Joga Bonito»: umbrales del cliente y del servidor', async () => {
  const { logrosDePartida, logrosCreibles } = await cargar('logros.js');
  const base = { tiempo: 700, nivel: 30, jefes: 3, bajas: 900, personaje: 'brasilronaldo', entrenador: 'brasilscolari' };

  assert.ok(logrosDePartida({ ...base, tiempo: 600 }).includes('brasilEstocolmo58'));
  assert.ok(!logrosDePartida({ ...base, tiempo: 599 }).includes('brasilEstocolmo58'));
  assert.deepEqual(logrosCreibles(['brasilEstocolmo58'], { ...base, tiempo: 598 }), ['brasilEstocolmo58']);
  assert.deepEqual(logrosCreibles(['brasilEstocolmo58'], { ...base, tiempo: 597 }), []);

  assert.ok(logrosDePartida(base).includes('brasilJogaBonito'));
  assert.ok(!logrosDePartida({ ...base, jefes: 2 }).includes('brasilJogaBonito'));
  assert.ok(!logrosDePartida({ ...base, entrenador: 'cholo' }).includes('brasilJogaBonito'));
  assert.deepEqual(logrosCreibles(['brasilJogaBonito'], { ...base, entrenador: 'cholo' }), []);
  assert.deepEqual(logrosCreibles(['brasilJogaBonito'], base), ['brasilJogaBonito']);
});

test('el ranking acepta avatares de jugadores de Brasil y Contratar muestra el texto natural de la Seleção', async () => {
  const { htmlRankingGrada, htmlContratar } = await cargar('club-ui.js');
  const datos = {
    filas: [{ posicion: 1, alias: 'Canarinha', personaje: 'brasilpele', nivel: 12, jefes: 4, tiempo: 720, avatar: 'p:brasilpele', esTuyo: true }],
    tuMejor: null,
  };
  const html = htmlRankingGrada(datos, (a) => `/avatar/${a}.png`);
  assert.match(html, /src="\/avatar\/p:brasilpele\.png"/);

  const club = {
    jugadores: { brasilmarcos: {}, brasilmarquinhos: {}, brasilpaqueta: {}, brasilraphinha: {}, koke: {} },
    jefesTotal: 3, fichas: 1, packs: { brasil: { activo: true } },
  };
  const contrato = htmlContratar(club, () => '', 'brasil');
  assert.ok(contrato.includes('Tienes <strong>4</strong> de <strong>18</strong> jugadores.'));
  assert.ok(contrato.includes('lo que cada jugador fue <b>en la Seleção</b>'));
  assert.doesNotMatch(contrato, /Griezmann/, 'en el contrato de Brasil solo salen los de Brasil');
});

test('club por packs: activar el DLC de Brasil da sus 4 iniciales una sola vez y sus contratos son solo de Brasil', async () => {
  const club = await cargar('club.js');
  const { PERSONAJES } = await cargar('config.js');
  for (let s = 1; s <= 30; s++) {
    const perfil = club.perfilNuevo(azarSemilla(s));
    assert.ok(Object.keys(perfil.jugadores).every((k) => PERSONAJES[k].pack === 'atleti'), 'se empieza solo con el Atleti');
    assert.equal(club.tienePack(perfil, 'brasil'), false);
    const nuevos = club.activarPack(perfil, 'brasil', azarSemilla(s + 100));
    assert.equal(nuevos.length, 4);
    assert.deepEqual(nuevos.map((k) => PERSONAJES[k].posicion).sort(), ['defensa', 'delantero', 'medio', 'portero']);
    nuevos.forEach((k) => assert.equal(club.rareza(k).id, 'comun', k));
    assert.equal(club.tienePack(perfil, 'brasil'), true);
    assert.deepEqual(club.activarPack(perfil, 'brasil', azarSemilla(s)), [], 'no se activa dos veces');
    assert.equal(Object.keys(perfil.jugadores).length, 8);
  }

  const perfil = club.perfilNuevo(azarSemilla(4));
  club.activarPack(perfil, 'brasil', azarSemilla(5));
  const azar = azarSemilla(9);
  for (let i = 0; i < 14; i++) {
    const k = club.sortearContrato(perfil, azar, 'brasil');
    assert.equal(PERSONAJES[k].pack, 'brasil', k);
    perfil.jugadores[k] = club.fichaNueva();
  }
  assert.equal(club.sortearContrato(perfil, azar, 'brasil'), null, 'ya están los 18');
  assert.ok(club.sortearContrato(perfil, azar), 'sin pack se sigue fichando en el Atleti');
  const suma = club.probabilidadesContrato({ jugadores: {} }, 'brasil').reduce((s, x) => s + x.probabilidad, 0);
  assert.ok(Math.abs(suma - 1) < 1e-9);
  assert.deepEqual(club.resumenPacks(perfil).brasil, { tengo: 18, total: 18, activo: true });
  assert.deepEqual(club.resumenPacks(perfil).alba, { tengo: 0, total: 14, activo: false });
  assert.deepEqual(club.resumenPacks(perfil).murcia, { tengo: 0, total: 14, activo: false });
});
