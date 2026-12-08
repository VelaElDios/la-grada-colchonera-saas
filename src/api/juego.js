// Rutas HTTP del juego. Solo traducen petición/respuesta: las reglas están en juegoService. Todas exigen sesión.
const express = require('express');

function createJuegoRouter({ juegoService }) {
  const router = express.Router();

  // Club del usuario: plantilla, estadísticas, fichas y puntos
  router.get('/perfil', async (req, res) => {
    res.json(await juegoService.obtenerPerfil(req.user));
  });

  // Empieza una partida con { personaje, entrenador }
  router.post('/partidas', async (req, res) => {
    res.status(201).json(await juegoService.iniciarPartida(req.user, req.body));
  });

  // Termina la partida con { tiempo, nivel, jefes, bajas, logros, jefesVencidos }
  router.post('/partidas/:id/fin', async (req, res) => {
    res.json(await juegoService.finalizarPartida(req.user, req.params.id, req.body));
  });

  // Desafíos diarios con su progreso
  router.get('/desafios', async (req, res) => {
    res.json(await juegoService.desafiosDelDia(req.user));
  });

  // Recoge la recompensa de un desafío completado hoy
  router.post('/desafios/:id/reclamar', async (req, res) => {
    const r = await juegoService.reclamarDesafio(req.user, req.params.id);
    req.log.info('juego.desafio', 'Recompensa de desafío reclamada', { userId: req.user.id, desafio: req.params.id });
    res.json(r);
  });

  // Gasta una ficha de contrato: { pack } opcional (atleti por defecto, o alba para el DLC)
  router.post('/contratar', async (req, res) => {
    res.json(await juegoService.contratar(req.user, req.body ?? {}));
  });

  // Activa un DLC (alba): el club recibe su equipo inicial
  router.post('/packs/:pack/activar', async (req, res) => {
    res.json(await juegoService.activarPack(req.user, req.params.pack));
  });

  // Gasta un punto de entrenamiento: { personaje, estadistica }
  router.post('/entrenar', async (req, res) => {
    res.json(await juegoService.entrenar(req.user, req.body));
  });

  // Modo pruebas (solo administradores): todos los jugadores y puntos de sobra
  router.post('/desbloquear', async (req, res) => {
    res.json(await juegoService.desbloquearTodo(req.user));
  });

  // Mote y avatar: { apodo, avatar } (cualquiera de los dos)
  router.put('/identidad', async (req, res) => {
    const usuario = await juegoService.ponerIdentidad(req.user, req.body ?? {});
    req.log.info('juego.identidad', 'Mote o avatar cambiado', { userId: req.user.id });
    res.json(usuario);
  });

  // Clasificación multijugador
  router.get('/ranking', async (req, res) => {
    res.json(await juegoService.ranking(req.user, Number(req.query.limite) || 20));
  });

  return router;
}

module.exports = { createJuegoRouter };
