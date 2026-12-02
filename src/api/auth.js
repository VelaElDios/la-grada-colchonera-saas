// Rutas HTTP de autenticación: registro, confirmación del correo, inicio y cierre de sesión,
// y usuario actual.
const crypto = require('node:crypto');
const express = require('express');
const { requireAuth } = require('./currentUser');
const { STATUS } = require('../models/user');
const { AppError, ValidationError, ServiceUnavailableError } = require('../services/errors');

// express-session usa callbacks: se envuelven en promesas para usarlas con async/await
const regenerate = (session) => new Promise((resolve, reject) => {
  session.regenerate((error) => (error ? reject(error) : resolve()));
});
const destroy = (session) => new Promise((resolve, reject) => {
  session.destroy((error) => (error ? reject(error) : resolve()));
});

/**
 * URL pública de la aplicación: la configurada (PUBLIC_URL) o la de la propia petición.
 * En producción PUBLIC_URL es obligatoria (loadConfig), así que la cabecera Host solo se usa en local.
 * Detrás del proxy HTTPS de Cloud Run, req.protocol es "https" gracias a "trust proxy".
 */
function publicBaseUrl(req, publicUrl) {
  return publicUrl || `${req.protocol}://${req.get('host')}`;
}

// «¿Olvidaste tu contraseña?» tarda siempre lo mismo exista o no la cuenta: si no, midiendo el tiempo
// (enviar un correo por SMTP tarda cientos de milisegundos) se podría saber qué emails están registrados.
// No se responde antes de TIEMPO_MINIMO y, si el correo tarda más de TIEMPO_MAXIMO, se responde igualmente
// y el envío termina por su cuenta. (No se lanza sin esperar: en Cloud Run la CPU solo está asignada mientras
// se atiende la petición, así que un envío "en segundo plano" podría quedarse a medias.)
const TIEMPO_MINIMO_RECUPERAR_MS = 1500;
const TIEMPO_MAXIMO_RECUPERAR_MS = 4000;
const esperar = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

function createAuthRouter({
  userService, accountConfirmation, passwordReset, oauthClients = {}, sessionCookieName, publicUrl,
  tiemposRecuperar = { minimo: TIEMPO_MINIMO_RECUPERAR_MS, maximo: TIEMPO_MAXIMO_RECUPERAR_MS },
}) {
  const router = express.Router();

  router.post('/register', async (req, res) => {
    const user = await userService.registerUser({
      email: req.body?.email,
      password: req.body?.password,
    });
    req.log.info('user.registered', 'Nuevo usuario registrado', { userId: user.id, email: user.email, status: user.status });

    // Correo de confirmación. Si falla el envío, la cuenta ya está creada: se avisa al usuario
    // para que pida otro correo más tarde (no se le obliga a registrarse de nuevo).
    let confirmationEmailSent = false;
    if (user.status === STATUS.PENDING) {
      try {
        confirmationEmailSent = await accountConfirmation.sendConfirmation(user, { baseUrl: publicBaseUrl(req, publicUrl) });
        req.log.info('mail.confirmation_sent', 'Correo de confirmación enviado', { userId: user.id });
      } catch (error) {
        req.log.error('mail.failed', 'No se ha podido enviar el correo de confirmación', { userId: user.id, error });
      }
    }
    res.status(201).json({ ...user, confirmationEmailSent });
  });

  // Enlace del correo de confirmación. Lo abre el navegador, así que responde con una
  // redirección a la interfaz, que muestra el resultado (y no con JSON).
  router.get('/confirm', async (req, res) => {
    try {
      const user = await accountConfirmation.confirm(req.query.token);
      req.log.info('user.confirmed', 'Cuenta confirmada por correo', { userId: user.id });
      res.redirect(303, '/?aviso=cuenta-confirmada#/entrar');
    } catch (error) {
      if (error instanceof AppError) {
        req.log.warn('user.confirm_failed', 'Enlace de confirmación rechazado', { reason: error.code });
        res.redirect(303, '/?aviso=enlace-no-valido#/entrar');
      } else {
        req.log.error('http.error', 'Error interno al confirmar la cuenta', { error });
        res.redirect(303, '/?aviso=error-servidor#/entrar');
      }
    }
  });

  // Reenvío del correo de confirmación. La respuesta es la misma exista o no la cuenta.
  router.post('/resend-confirmation', async (req, res) => {
    const email = req.body?.email;
    if (typeof email !== 'string' || !email.trim()) {
      throw new ValidationError('Indica el email con el que te registraste');
    }
    let sent;
    try {
      sent = await accountConfirmation.resendConfirmation(email, { baseUrl: publicBaseUrl(req, publicUrl) });
    } catch (error) {
      req.log.error('mail.failed', 'No se ha podido reenviar el correo de confirmación', { error });
      throw new ServiceUnavailableError('No se ha podido enviar el correo. Inténtalo de nuevo en unos minutos.');
    }
    if (sent) req.log.info('mail.confirmation_sent', 'Correo de confirmación reenviado', { email: email.trim().toLowerCase() });
    res.status(202).json({
      message: 'Si hay una cuenta pendiente con ese email, te hemos enviado un nuevo enlace de confirmación.',
    });
  });

  // «¿Olvidaste tu contraseña?»: envía un enlace para poner otra. La respuesta es la misma
  // exista o no la cuenta (y aunque falle el correo), para no revelar qué emails están registrados.
  router.post('/forgot-password', async (req, res) => {
    const email = req.body?.email;
    if (typeof email !== 'string' || !email.trim()) {
      throw new ValidationError('Escribe el email de tu cuenta');
    }
    const envio = passwordReset.requestReset(email, { baseUrl: publicBaseUrl(req, publicUrl) })
      .then((sent) => {
        if (sent) req.log.info('mail.password_reset_sent', 'Correo para cambiar la contraseña enviado', { email: email.trim().toLowerCase() });
      })
      .catch((error) => {
        req.log.error('mail.failed', 'No se ha podido enviar el correo para cambiar la contraseña', { error });
      });
    await Promise.race([
      Promise.all([envio, esperar(tiemposRecuperar.minimo)]),
      esperar(tiemposRecuperar.maximo),
    ]);
    res.status(202).json({
      message: 'Si hay una cuenta con ese email, te hemos enviado un enlace para cambiar la contraseña. Mira también en spam.',
    });
  });

  // Contraseña nueva con el token del enlace: { token, password }
  router.post('/reset-password', async (req, res) => {
    const user = await passwordReset.resetPassword(req.body?.token, req.body?.password);
    req.log.info('auth.password_reset', 'Contraseña cambiada con el enlace del correo', { userId: user.id });
    res.json({ message: 'Contraseña cambiada. Ya puedes entrar con la nueva.' });
  });

  router.post('/login', async (req, res) => {
    let user;
    try {
      user = await userService.authenticate({
        email: req.body?.email,
        password: req.body?.password,
      });
    } catch (error) {
      // Intento fallido: se registra el email (no la contraseña) para detectar abusos
      req.log.warn('auth.login_failed', 'Inicio de sesión rechazado', {
        email: typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : null,
        reason: error.code,
        ip: req.ip,
      });
      throw error;
    }
    // Nueva sesión al iniciar sesión (evita la fijación de sesión)
    await regenerate(req.session);
    req.session.userId = user.id;
    req.session.huella = await userService.getCredentialStamp(user.id);
    req.log.info('auth.login', 'Inicio de sesión', { userId: user.id, role: user.role });
    res.json(user);
  });

  // --- Inicio de sesión con un proveedor externo (Google) -------------------------------------

  // Qué proveedores hay configurados: la interfaz solo muestra los botones que funcionan
  router.get('/providers', (req, res) => {
    res.json({ google: Boolean(oauthClients.google) });
  });

  // Paso 1: se manda al usuario a Google con un "state" aleatorio guardado en su sesión
  router.get('/google', (req, res) => {
    const client = oauthClients.google;
    if (!client) return res.redirect(303, '/?aviso=google-no-disponible#/entrar');
    const state = crypto.randomBytes(24).toString('hex');
    req.session.oauthState = state;
    const redirectUri = `${publicBaseUrl(req, publicUrl)}/api/auth/google/callback`;
    return req.session.save(() => res.redirect(303, client.getAuthorizationUrl({ redirectUri, state })));
  });

  // Paso 2: Google vuelve aquí con un código. Se comprueba el "state" (anti-CSRF), se cambia el
  // código por el email verificado y se inicia sesión. Cualquier fallo vuelve a la interfaz con un aviso.
  router.get('/google/callback', async (req, res) => {
    const client = oauthClients.google;
    const volver = (aviso) => res.redirect(303, `/?aviso=${aviso}#/entrar`);
    if (!client) return volver('google-no-disponible');

    const expected = req.session?.oauthState;
    if (req.session) delete req.session.oauthState;
    if (req.query.error) {
      req.log.info('auth.oauth_denied', 'El usuario ha cancelado el acceso con Google', { reason: String(req.query.error) });
      return volver('google-cancelado');
    }
    const received = typeof req.query.state === 'string' ? req.query.state : '';
    const validState = Boolean(expected) && received.length === expected.length
      && crypto.timingSafeEqual(Buffer.from(received), Buffer.from(expected));
    if (!validState || typeof req.query.code !== 'string') {
      req.log.warn('auth.oauth_failed', 'Respuesta de Google con state no válido', { ip: req.ip });
      return volver('google-error');
    }

    try {
      const redirectUri = `${publicBaseUrl(req, publicUrl)}/api/auth/google/callback`;
      const profile = await client.getProfile({ code: req.query.code, redirectUri });
      const { user, created } = await userService.loginWithOAuth({
        provider: client.provider,
        email: profile.email,
        emailVerified: profile.emailVerified,
      });
      await regenerate(req.session);
      req.session.userId = user.id;
      req.session.huella = await userService.getCredentialStamp(user.id);
      req.log.info('auth.login', 'Inicio de sesión con Google', { userId: user.id, role: user.role, created });
      return res.redirect(303, `/?aviso=${created ? 'google-cuenta-creada' : 'google-ok'}#/jugar`);
    } catch (error) {
      req.log.warn('auth.oauth_failed', 'No se ha podido iniciar sesión con Google', { reason: error.code || error.message });
      return volver(error instanceof AppError ? 'google-rechazado' : 'google-error');
    }
  });

  // Cierra la sesión invalidándola en el servidor, no solo borrando la cookie del navegador
  router.post('/logout', async (req, res) => {
    if (req.user) req.log.info('auth.logout', 'Cierre de sesión', { userId: req.user.id });
    await destroy(req.session);
    res.clearCookie(sessionCookieName);
    res.status(204).end();
  });

  // Usuario de la sesión actual: permite recuperar la sesión al recargar la página
  router.get('/me', requireAuth, (req, res) => {
    res.json(req.user);
  });

  return router;
}

module.exports = { createAuthRouter, publicBaseUrl };
