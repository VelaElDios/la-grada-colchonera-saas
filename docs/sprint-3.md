---
type: Sprint
title: Sprint 3
description: Participación en los proyectos de los compañeros y aportaciones recibidas: objetivo, backlog, historias de usuario, trazabilidad, evolución, participación, pendientes, métricas y retrospectiva.
timestamp: 2026-12-10
---

# Sprint 3

Del 19/11/2026 al 10/12/2026. El **Sprint 3 es la participación**: aportar en los proyectos de los 25 compañeros de la asignatura y atender lo que ellos aportan en este repositorio. El tablero está en [DoneTonic](https://app.donetonic.com): 12 PBIs (P49–P60) y 20 tareas (T83–T102), todos con la etiqueta **Sprint 3**. **Estado: hecho.**

## Objetivo

- Hacer al menos una aportación concreta y comprobable en el repositorio de cada compañero: issues de bug o de mejora, revisiones de PR, *suggested changes*, discusiones o PRs propios desde un *fork*.
- Responder a todo lo que llega a este repositorio: revisar y fusionar los PRs de los compañeros con el CI en verde, contestar las issues y decidir qué se hace y qué no.
- Mantener la calidad del proyecto mientras crece con código ajeno: las reglas compartidas cliente/servidor siguen validando todo y la suite de pruebas sube de 322 a 410.

## Etiquetas

Todos los PBIs del sprint llevan la etiqueta **Sprint 3**. Por su origen se agrupan así:

| Grupo | PBIs | Qué agrupa |
|---|---|---|
| Propios | P49–P51 | Documentación como bundle y contraseñas (repetir, recuperar y cambiar) con correos con diseño |
| Aportaciones recibidas | P52–P57 | PRs de compañeros fusionados: DLC del Albacete y sistema de mods, `PUBLIC_URL`, DLC del Real Murcia, filtro por rareza, desafíos diarios y DLC de la Selección Brasileña |
| Participación y gestión | P58–P60 | Atender issues y revisiones, aportaciones en los 25 proyectos y documentación del sprint |

## Backlog y estado del Sprint 3

«Hecho» es el día en que se fusionó en `main` el último PR del PBI.

| PBI | Título | Origen | Tareas | PRs | Hecho | Estado |
|---|---|---|---|---|---|---|
| P49 | Documentación reorganizada como bundle | Propio | T90 | [#60](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/60) | 19/11/2026 | Hecho |
| P50 | Repetir la contraseña al crear la cuenta | Issue #61 (Alberto) | T83 | [#66](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/66) | 30/11/2026 | Hecho |
| P51 | Recuperar y cambiar la contraseña, y correos con diseño | Propio | T91, T92 | [#66](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/66) | 30/11/2026 | Hecho |
| P52 | DLC del Albacete Balompié y sistema de mods | Issue #63 y PR de JoseJavierML | T93 | [#64](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/64) | 27/11/2026 | Hecho |
| P53 | `PUBLIC_URL` obligatoria en producción | Issue #68 (Rafa) | T94, T95 | [#69](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/69) · [ebea4f9](https://github.com/VelaElDios/la-grada-colchonera-saas/commit/ebea4f9) | 08/12/2026 | Hecho |
| P54 | DLC del Real Murcia | Issue #70 y PR de Chema | T96 | [#71](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/71) | 08/12/2026 | Hecho |
| P55 | Filtro por rareza en el Vestuario | Issue #74 y PR de Alejandro | T97 | [#75](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/75) | 08/12/2026 | Hecho |
| P56 | Desafíos diarios con recompensas | Issue #76 y PR de Israel | T98 | [#77](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/77) | 08/12/2026 | Hecho |
| P57 | DLC de la Selección Brasileña | PR de Patrik | T99 | [#79](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/79) | 10/12/2026 | Hecho |
| P58 | Atender las issues y revisiones recibidas | Issues #62, #67, #72, #73, #80, #81 y PR #78 | T100, T101, T102 | [#82](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/82) | 10/12/2026 | Hecho |
| P59 | Aportaciones en los proyectos de los compañeros | 25 repositorios | T87, T88, T89 | Ver [Participación](#participación-en-los-proyectos-de-los-compañeros) | 10/12/2026 | Hecho |
| P60 | Documentación y gestión del Sprint 3 | Propio | T84, T85, T86 | Este PR | 10/12/2026 | Hecho |

## Historias de usuario y criterios de aceptación

<details>
<summary>Ver las 12 historias de usuario con sus criterios</summary>

- **P49 · Documentación reorganizada como bundle.** Como autor de la memoria quiero la documentación organizada por temas, con un índice y una cronología, para encontrar cada cosa y alimentar cada capítulo.
  - `docs/index.md` de entrada, `docs/log.md` con la cronología y un documento por tema con cabecera (`type`, `title`, `description`, `timestamp`).
  - Decisiones con identificador (D-01 a D-23) y requisitos con estado.
  - Los enlaces del README y de la memoria siguen funcionando.
- **P50 · Repetir la contraseña al crear la cuenta.** Como usuario quiero escribir dos veces la contraseña al registrarme para no crear la cuenta con una contraseña mal tecleada.
  - El registro tiene el campo «Repite la contraseña».
  - Si no coinciden, se avisa en el formulario y no se envía.
- **P51 · Recuperar y cambiar la contraseña, y correos con diseño.** Como usuario quiero recuperar la contraseña si la olvido y cambiarla desde mi cuenta, con correos que se vean bien.
  - «¿Olvidaste tu contraseña?» envía un enlace firmado y de un solo uso que caduca a la hora.
  - En Mi cuenta se cambia la contraseña pidiendo la actual.
  - Los correos (confirmación y recuperación) usan una plantilla HTML con el diseño de la web y versión en texto plano.
- **P52 · DLC del Albacete Balompié y sistema de mods.** Como aficionado de otro equipo quiero jugar con sus jugadores y sus colores sin cambiar el juego original.
  - Ajustes → Mods: un mod activo como mucho, desactivado por defecto y guardado en el navegador.
  - Pack del Alba: 14 jugadores, entrenadores, 4 equipaciones, logros y tema visual propio.
  - El servidor valida fichajes y logros del pack con las reglas compartidas; rivales, jefes y equilibrio no cambian.
- **P53 · `PUBLIC_URL` obligatoria en producción.** Como responsable del despliegue quiero que los enlaces de los correos apunten siempre a la URL pública buena.
  - En producción, sin `PUBLIC_URL` el servidor no arranca y lo explica en el log.
  - Los enlaces de confirmación y recuperación usan `PUBLIC_URL`, no la cabecera `Host`.
  - En local sigue funcionando sin configurar nada; el despliegue a Cloud Run pasa la variable.
- **P54 · DLC del Real Murcia.** Como aficionado del Real Murcia quiero un pack con mis jugadores usando el sistema de mods.
  - El mod aparece en Ajustes → Mods y se activa como el del Albacete.
  - Jugadores, equipaciones y tema visual propios, validados por el servidor.
  - Documentado en [dlc-real-murcia.md](dlc-real-murcia.md).
- **P55 · Filtro por rareza en el Vestuario.** Como jugador con muchos cromos quiero filtrar el Vestuario por rareza.
  - Botones Todas, Común, Raro, Épico y Leyenda con el número de jugadores de cada una; «Todas» por defecto.
  - El filtro de rareza se combina con el de posición.
- **P56 · Desafíos diarios con recompensas.** Como jugador quiero retos nuevos cada día con premio para tener un motivo para volver.
  - Cuatro desafíos al día (aguantar, eliminar rivales, superar una oleada con un jugador concreto y derrotar a un jefe) que cambian a medianoche de España.
  - El servidor genera los desafíos, suma el progreso de cada partida válida y da el premio una sola vez.
  - Entrada «Desafíos» en el menú del juego.
- **P57 · DLC de la Selección Brasileña.** Como aficionado quiero un pack de Brasil que se vaya desbloqueando jugando.
  - Al activarlo el club recibe 4 jugadores comunes; los otros 14 se fichan con fichas de contrato y 3 equipaciones con los logros del DLC.
  - 2 seleccionadores, 4 logros y tema visual propio; documentado en [dlc-seleccion-brasil.md](dlc-seleccion-brasil.md).
- **P58 · Atender las issues y revisiones recibidas.** Como dueño del proyecto quiero responder a todo lo que abren los compañeros.
  - Todas las issues tienen respuesta: hechas, cerradas como *not planned* o con arreglo comprometido.
  - Los PRs se revisan con el CI en verde antes de fusionarlos; el #78 se devuelve con cambios pedidos.
- **P59 · Aportaciones en los proyectos de los compañeros.** Como alumno quiero aportar algo útil en el proyecto de cada compañero.
  - Al menos una aportación en cada uno de los 25 repositorios.
  - Cada aportación es concreta y comprobable.
- **P60 · Documentación y gestión del Sprint 3.** Como equipo quiero el sprint documentado y gestionado igual que los anteriores.
  - Sprint 3 en DoneTonic con sus PBIs, tareas y estados.
  - Este documento, la cronología, el índice y el README actualizados.

</details>

## Trazabilidad del Sprint 3: tarea → pull request

| PBI | Tarea | Descripción | Pull request | Estado |
|---|---|---|---|---|
| P49 | T90 | Reorganizar `docs/` como bundle con índice, cronología y cabeceras | [#60](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/60) | Hecho |
| P50 | T83 | Campo «Repite la contraseña» en el registro con validación en el cliente y en la API | [#66](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/66) | Hecho |
| P51 | T91 | Recuperar la contraseña por correo y cambiarla en Mi cuenta | [#66](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/66) | Hecho |
|  | T92 | Plantilla de correo con diseño (HTML y texto plano) | [#66](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/66) | Hecho |
| P52 | T93 | Revisar y fusionar el DLC del Albacete y el sistema de mods | [#64](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/64) | Hecho |
| P53 | T94 | `PUBLIC_URL` obligatoria en producción y pasada en el despliegue (con las sugerencias de Rafa) | [#69](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/69) | Hecho |
|  | T95 | Arreglar la continuación de línea de `--set-env-vars` en el despliegue | [ebea4f9](https://github.com/VelaElDios/la-grada-colchonera-saas/commit/ebea4f9) | Hecho |
| P54 | T96 | Revisar y fusionar el DLC del Real Murcia | [#71](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/71) | Hecho |
| P55 | T97 | Revisar y fusionar el filtro por rareza | [#75](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/75) | Hecho |
| P56 | T98 | Revisar y fusionar los desafíos diarios (conflicto del README resuelto) | [#77](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/77) | Hecho |
| P57 | T99 | Aprobar los *workflows*, revisar y fusionar el DLC de Brasil | [#79](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/79) | Hecho |
| P58 | T100 | Responder las issues #62, #67, #72, #73, #80 y #81 | — | Hecho |
|  | T101 | Pedir cambios en el PR #78 (agujero en `ensureAdmin`) | [#78](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/78) | Hecho |
|  | T102 | Arreglar #72 (baja propia en el panel), #80 (Toque dorado al portero) y el punto 3 de #81 (espacio en la pantalla de mejora) | [#82](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/82) | Hecho |
| P59 | T87 | Semana 1 (20–25/11): aportaciones en 9 proyectos | Repos de los compañeros | Hecho |
|  | T88 | Semana 2 (26/11–2/12): aportaciones en 8 proyectos | Repos de los compañeros | Hecho |
|  | T89 | Semana 3 (3–10/12): aportaciones en 8 proyectos | Repos de los compañeros | Hecho |
| P60 | T84 | Crear el Sprint 3 en DoneTonic con sus PBIs y tareas | — | Hecho |
|  | T85 | Escribir `docs/sprint-3.md` y actualizar cronología, índice y README | Este PR | Hecho |
|  | T86 | Indicaciones para el capítulo de la memoria del Sprint 3 | — | Hecho |

## Evolución del Sprint 3

PBIs pendientes según la fecha en que se fusionó el último PR de cada uno:

| Día | Qué se fusionó | PBIs hechos ese día | PBIs pendientes |
|---|---|---:|---:|
| Inicio (19/11/2026) | — | 0 | 12 |
| 19/11 | #60 | 1 | 11 |
| 27/11 | #64 | 1 | 10 |
| 30/11 | #66 | 2 | 8 |
| 08/12 | #69 (+ ebea4f9), #71, #75 y #77 | 4 | 4 |
| 10/12 | #79, #82 (arreglos de #72, #80 y #81), participación y documentación | 4 | 0 |

```mermaid
xychart-beta
    title "Burndown real del Sprint 3 (PBIs pendientes)"
    x-axis ["19/11", "27/11", "30/11", "08/12", "10/12"]
    y-axis "PBIs pendientes" 0 --> 12
    line [11, 10, 8, 4, 0]
    bar [11, 10, 8, 4, 0]
```

| Métrica | Sprint 1 | Sprint 2 | Sprint 3 |
|---|---:|---:|---:|
| Duración | 4 semanas | 1 semana | 3 semanas |
| PBIs comprometidos / hechos | 19 / 19 | 29 / 29 | 12 / 12 |
| Tareas | 32 | 50 | 20 |
| PRs fusionados en este repositorio | 39 | 14 | 9 (#60, #64, #66, #69, #71, #75, #77, #79, #82) |
| PRs de compañeros fusionados | — | — | 5 (#64, #71, #75, #77, #79) |
| Pruebas automáticas en `main` al cerrar | — | 276 | 410 |

> Los PBIs del Sprint 3 se registraron en DoneTonic al cerrar el sprint (10/12), así que sus gráficas marcan todo hecho ese día. La evolución real es la de la tabla, por fechas de los PRs.

## Participación en los proyectos de los compañeros

Una aportación como mínimo en cada uno de los 25 repositorios. Niveles: 1 discusión · 2 comentario · 3 issue de mejora · 4 issue de bug · 5 revisión de PR · 6 *suggested change* · 7 *fork* + PR.

| Semana | Compañero | Proyecto | Aportación | Nivel |
|---|---|---|---|---|
| 1 | Elena Organero | Kombina | Issue de bug: `.env` con la cadena de conexión, `node_modules` y `desktop.ini` subidos al repo · Issue de mejora: «Continuar con Google» también en el registro | 4 + 3 |
| 1 | Sandra García | Dasna | Issue de bug de seguridad: contraseña de la base de datos visible en el historial (sin pegar el secreto) | 4 |
| 1 | Rafa Martínez | Ecos de Aetheria | Issue #48: la racha de victorias nunca pasa de 5 + PR con el arreglo y una prueba | 4 + 7 |
| 1 | Patrik Lopes | HELLFALL | Issue #9: desafío diario con semilla + PR #10 (parte 1), integrado | 3 + 7 |
| 1 | Laura González | Agenda ESIIAB | Issue de bug: al arrancar el servidor se borran matrículas y notas de los demás | 4 |
| 1 | Samuel García | Forja | Issues de mejora: récords por 1RM estimado (Epley) y vídeo de cada ejercicio (#32) | 3 |
| 1 | José Javier Maestro | Querencia | Issue de mejora: El Velo elige pista del Archivo si no hay programada | 3 |
| 1 | Bilall Chalabi | SplitMate | Issue de mejora: poder eliminar un pago | 3 |
| 1 | Luis Lorenzo | POCKET ROL | Issue de mejora: «¿Olvidaste tu contraseña?» | 3 |
| 2 | Chema | CineMatch | Issue #31: tráiler en la ficha + PR #32 (248 pruebas), integrado; respuesta a la revisión de otro compañero | 3 + 7 |
| 2 | Daniel Pozo | Dado Mentiroso | Issue de mejora: tiempo límite por turno | 3 |
| 2 | Fernando García | Michis Explosivos | Issue de mejora: secciones «Cómo jugar» y «Cartas» | 3 |
| 2 | Alberto Parla | Procesos2627 | Discusión (modo *swipe*), issue de mejora («Tu resumen») y comentario en #28 que aplicó | 1 + 3 + 2 |
| 2 | Alejandro Jara | Turnado | Issue #17 (calendario iCal) + *fork* y PR con 11 pruebas | 3 + 7 |
| 2 | Israel Amador | Despensa Inteligente | Issue #39 (cabecera aplastada) + *fork* y PR · discusión · comentarios para resolver conflictos en #28 y #26 | 4 + 7 + 1 + 2 |
| 2 | María Martínez | Brote | *Fork* y PR #11 arreglando los hábitos diarios «Vencida» (104/104) | 7 |
| 2 | Miguel Requena | Transdrakkar | Issue de bug: «Continuar con Google» falla en el despliegue | 4 |
| 3 | Ana Rodríguez | Procesos2627 | Respuesta en la discusión #227 (Elo) y discusión #252 con una propuesta de rediseño, que Ana llevó a cabo en su PR #267 (nueva imagen TriElo); revisión con tres ajustes de CSS (peso de los botones, fuente Inter sin cargar y una regla repetida) | 1 + 1 + 2 |
| 3 | Jesús Sotos | Procesos2627 | *Fork* y PR #38 (email sin mayúsculas, 2 pruebas) + prueba del acceso con Google pedida en la revisión (78/78) | 7 |
| 3 | Sergio Díaz | procesos2627 | Issue de mejora visual (animaciones, alianzas, `prefers-reduced-motion`) | 3 |
| 3 | Adrián Mompó | macrolog | Revisión (Approve) del PR #22 probada con 516/516 pruebas | 5 |
| 3 | Antonio Ángel Gómez | mi-proyecto-sprint1 | Issue #19 de bug (XSS almacenado) + *fork* y PR #20 con `escapeHtml` y 4 pruebas (43/43) | 4 + 7 |
| 3 | José Manuel Ramos | ProcesosSW | Issue #31 de bug: partida contra el bot atascada en «programando» | 4 |
| 3 | Luis Cebrián | Procesos-2627 | Revisión (Approve) del PR #24 (150 → 152 pruebas) | 5 |
| 3 | Marta Tosca | Procesos_MartaTosca | Revisión (Approve) del PR #33 + *suggested change* en `docs/decisiones.md` | 5 + 6 |

Resumen: 25 proyectos, 8 PRs propios en repos ajenos (2 integrados al cierre: HELLFALL #10 y CineMatch #32), 3 revisiones de PR, 1 *suggested change*, 8 issues de bug y 15 de mejora.

## Lo recibido y lo que queda pendiente

| Issue / PR | Autor | Qué | Decisión |
|---|---|---|---|
| #61 → PR #66 | Alberto | Repetir la contraseña | Hecho junto con la recuperación (P50, P51) |
| #62 | Laura | Multijugador | Cerrada: no cabe en el alcance del curso (sigue en trabajo futuro) |
| #63 → PR #64 | José Javier | DLC del Albacete y mods | Fusionado (P52) |
| #67 | Laura | El ranking acepta resultados inventados | Cerrada *not planned*: el servidor ya valida cada resultado con las reglas compartidas; un sistema anti-trampas completo no cabe en el tiempo del curso |
| #68 → PR #69 | Rafa | `PUBLIC_URL` | Hecho con sus dos sugerencias (P53) |
| #70 → PR #71 | Chema | DLC del Real Murcia | Fusionado (P54) |
| #72 | Luis Lorenzo | El panel de administración cierra la sesión aunque falle borrar la propia cuenta | Arreglado en [#82](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/82): si falla la baja, se avisa y sigues en el panel con tu sesión |
| #73 | Elena | Menos rivales y más daño | Cerrada *not planned*: cambia el equilibrio calibrado con el bot |
| #74 → PR #75 | Alejandro | Filtro por rareza | Fusionado (P55) |
| #76 → PR #77 | Israel | Desafíos diarios | Fusionado (P56) |
| PR #78 | Daniel | `ensureAdmin` | **Cambios pedidos**: al promocionar una cuenta pendiente no se cambia la contraseña por la de `ADMIN_PASSWORD`, así que quien la registró podría entrar como administrador. No se fusiona tal cual |
| PR #79 | Patrik | DLC de la Selección Brasileña | Fusionado (P57) |
| #80 | Sergio | La mejora «Toque dorado» se ofrece al portero | Arreglado en [#82](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/82): las pasivas que solo mejoran el disparo no se ofrecen a quien no dispara |
| #81 | Sergio | Tres ideas | La tercera, arreglada en [#82](https://github.com/VelaElDios/la-grada-colchonera-saas/pull/82): en la pantalla de mejora el espacio no elige nada. Las otras dos (limitar mejoras y descripciones en la pausa) quedan para el futuro por tiempo |

## Verificación

- Cada PR de un compañero se probó en local y con el CI (PostgreSQL 17) antes de fusionarlo; los *workflows* de los *forks* se aprobaron a mano.
- Las reglas de los DLC (fichajes, logros, equipaciones) pasan por la misma validación del servidor que el juego base (pruebas en `api.juego.test.js`, `juego-pack-*.test.js` y `mods.test.js`).
- Tras #82 la suite tiene **410 pruebas** en verde; la aplicación está desplegada en Cloud Run y en Render.

## Retrospectiva

### Hechos

- Los 12 PBIs están hechos; 5 PRs de compañeros fusionados y 3 PBIs propios.
- Aportaciones en los 25 proyectos de la lista, repartidas en las tres semanas.
- 410 pruebas automáticas en `main` (322 al empezar el sprint).

### Qué funcionó

- Las reglas compartidas cliente/servidor: los DLC de terceros se validan en el servidor sin código nuevo de seguridad.
- El sistema de mods del primer DLC (#64) sirvió de plantilla a los otros dos (#71, #79): cada uno añadió su pack sin tocar el juego base.
- Esperar 48 h con la etiqueta de «se busca revisión» antes de fusionar dio tiempo a que otros compañeros revisaran.
- Comprobar cada bug antes de reportarlo y no pegar nunca un secreto en una issue pública.

### Problemas y cómo se resolvieron

| Problema | Causa | Solución |
|---|---|---|
| El despliegue falló tras fusionar #69 | Una barra invertida de continuación de línea mal puesta en `--set-env-vars` | *Hotfix* ebea4f9 el mismo día |
| Conflicto en el README al fusionar #77 | Tres PRs tocaban la misma tabla | Merge de `main` en la rama y conflicto resuelto a mano |
| El PR #78 abría un agujero de seguridad | Promocionaba a administrador una cuenta pendiente con la contraseña de quien la registró | Revisión con cambios pedidos y el código del arreglo propuesto |
| Issues que no cabían en el tiempo del curso | Propuestas grandes (multijugador, anti-trampas, rebalanceo) | Respuesta razonada y cierre como *not planned* |

### Qué cambiaría

- Registrar los PBIs en DoneTonic al empezar el sprint y no al cerrarlo, para que las gráficas reflejen la evolución real (igual que en el Sprint 2).
- Hacer los arreglos comprometidos (#72, #80, #81) en cuanto se responden, y no el último día del sprint.
- Pedir a los compañeros que abran primero una issue antes de un PR grande, para acordar el alcance.

## Métricas del proyecto

| Métrica | Valor |
|---|---|
| PBIs / tareas del Sprint 3 | 12 / 20 |
| PBIs / tareas totales | 60 / 102 |
| PRs de compañeros fusionados | 5 |
| Pruebas automáticas | 410 |
| DLC jugables | 3 (Albacete, Real Murcia y Selección Brasileña) |
| Proyectos de compañeros con aportación | 25 / 25 |

## Trabajo futuro

- Las otras dos ideas de #81: limitar las mejoras por partida (pide recalibrar el equilibrio) y ver qué hace cada habilidad desde la pausa.
- Fusionar #78 cuando Daniel aplique los cambios pedidos.
- Seguir con los arreglos pendientes en los proyectos de los compañeros (segundas aportaciones ya analizadas).
- Multijugador y un anti-trampas más completo, si hay tiempo después del curso.
