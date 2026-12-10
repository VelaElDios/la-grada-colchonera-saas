// Pruebas de las issues que se cerraron al final del Sprint 3:
//  #72 el panel de administración te sacaba aunque fallara borrar tu propia cuenta,
//  #80 «Toque dorado» se le ofrecía al portero (que no dispara),
//  #81 (punto 3) la barra espaciadora elegía una mejora sin querer.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const PUBLIC = path.join(__dirname, '..', 'public');
const cargar = (nombre) => import(pathToFileURL(path.join(PUBLIC, 'js', 'game', nombre)).href);
const leer = (...partes) => fs.readFileSync(path.join(PUBLIC, 'js', ...partes), 'utf8');

/** Claves de las pasivas que se ofrecerían al jugador en el minuto 20 (ya han salido todos los poderes). */
async function pasivasOfrecidas(personaje) {
  const { crearMundo } = await cargar('mundo.js');
  const { mejorasDisponibles } = await cargar('mejoras.js');
  const mundo = crearMundo({ semilla: 80, personaje });
  mundo.tiempo = 20 * 60;
  return mejorasDisponibles(mundo).filter((o) => o.tipo === 'pasiva').map((o) => o.clave);
}

test('#80: al portero no se le ofrece «Toque dorado» (solo mejora el disparo) y a un delantero sí', async () => {
  const { PASIVAS } = await cargar('config.js');
  assert.equal(PASIVAS.balonOro.soloDisparo, true);

  const portero = await pasivasOfrecidas('oblak');
  assert.ok(!portero.includes('balonOro'), 'el portero no ve «Toque dorado»');
  assert.ok(portero.includes('guanteOro'), 'las demás pasivas y poderes siguen saliendo');

  const delantero = await pasivasOfrecidas('griezmann');
  assert.ok(delantero.includes('balonOro'), 'quien dispara sí puede elegirlo');
});

test('#81: en la pantalla de mejora el espacio no elige nada (se anula al pulsarlo y al soltarlo)', () => {
  const juego = leer('game', 'juego.js');
  assert.match(juego, /if \(fase === 'mejora' && ev\.code === 'Space'\) \{\s*ev\.preventDefault\(\);\s*return;\s*\}/);
  assert.match(juego, /function alSoltarTecla\(ev\) \{\s*if \(fase === 'mejora' && ev\.code === 'Space'\) ev\.preventDefault\(\);/);
  assert.match(juego, /window\.addEventListener\('keyup', alSoltarTecla\)/);
  assert.match(juego, /window\.removeEventListener\('keyup', alSoltarTecla\)/, 'se quita al salir del juego');
  // Con 1, 2 y 3 se sigue eligiendo, y durante la partida el espacio sigue lanzando la ulti
  assert.match(juego, /fase === 'mejora' && \/\^Digit\[1-3\]\$\/\.test\(ev\.code\)/);
  assert.match(juego, /fase === 'jugando' && \(ev\.code === 'Space' \|\| ev\.code === 'KeyE'\)/);
});

test('#72: si falla borrar tu propia cuenta desde el panel, se avisa y no se cierra la sesión en el cliente', () => {
  const admin = leer('ui', 'vistas', 'admin.js');
  assert.doesNotMatch(admin, /deleteUser\(u\.id\)\.catch\([^)]*\)[^;]*;\s*ponerUsuario\(null\)/, 'ya no se sigue adelante tras el error');
  const bloque = admin.slice(admin.indexOf('if (esYo) {'), admin.indexOf("navegar('/');") + 20);
  assert.match(bloque, /try \{\s*await api\.deleteUser\(u\.id\);\s*\} catch \(e\) \{\s*avisar\(mensajeDeError\(e\), 'error'\);\s*return;\s*\}/);
  assert.ok(bloque.indexOf('return;') < bloque.indexOf('ponerUsuario(null)'), 'si falla, se sale antes de limpiar el usuario');
});
