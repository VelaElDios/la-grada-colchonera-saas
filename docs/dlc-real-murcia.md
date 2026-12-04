# DLC «Real Murcia — Orgullo grana»

Mod de aficionado para La Grada Colchonera. **No es un producto oficial** del Real Murcia ni de ningún jugador o entrenador: no se usan escudos, fotografías, equipaciones oficiales ni textos copiados. Los muñecos son pixel art propio y las fichas son descripciones generales escritas para el juego.

Seguimiento del trabajo: [issue #70](https://github.com/VelaElDios/la-grada-colchonera-saas/issues/70).

## Qué añade

- **14 jugadores** con su retrato, ficha, nacionalidad y rareza (4 comunes, 1 raro, 4 épicos y 5 leyendas). Hay un común por posición para el equipo inicial.
- **2 entrenadores**: Mario Simón (ulti de onda, «¡Vamos, Murcia!») y David Vidal (ulti de furia, «Empuje grana»).
- **4 equipaciones** contando la primera natural de cada jugador (los porteros llevan la suya): grana con ribete blanco, pantalón blanco y medias granas; blanca con detalles granas; negra con oro; y una interpretación verde/crema/oro inspirada en la especial de 2007/08.
- **4 logros** con contexto del club y sus equipaciones desbloqueables.
- **Tema visual completo** en grana, crema, verde y oro (`public/css/mod-real-murcia.css`), activo solo con el mod.

La primera equipación de campo es grana con detalles blancos, pantalón blanco y medias granas. Las tres equipaciones extra se desbloquean con logros y solo las pueden vestir los jugadores del pack `murcia`. Los rivales, los jefes, las armas y el equilibrio no cambian.

## Plantilla

| Posición | Jugadores |
|---|---|
| Porteros | Juanmi García (épico), Antonio Notario (común) |
| Defensas | Juanma Valero (común), Paco Peña (épico), Pepe Vidaña (leyenda), Alberto González (raro) |
| Medios | Pedro León (leyenda), José Luis Acciari (leyenda), Richi (común) |
| Delanteros | Iván Alonso (épico), Kike García (épico), Chando (común), Daniel «Toro» Aquino (leyenda), Roberto «Macho» Figueroa (leyenda) |

Nacionalidades: España, salvo Acciari y Aquino (Argentina), Figueroa (Honduras) e Iván Alonso (Uruguay). Honduras se añade en el pack del Murcia; el resto ya existían en el juego.

## Logros

1. **Pedro León vs. Mourinho** — vence al jefe Mourinho con Pedro León. El cliente exige la identidad real del jefe en `stats.jefes` (entrada con `clave === 'mourinho'`). El servidor no recibe esa lista, así que solo comprueba jugador correcto y `jefes >= 2` (Mourinho es el segundo en `ORDEN_JEFES`). **Es una comprobación plausible, no una validación antitrampas completa**; el issue 67 de resultados inventados queda fuera de este DLC.
2. **Orgullo grana** — aguanta 10 minutos con un jugador del Murcia. Cliente `>= 600` s; servidor `>= 598` s (tolerancia de 2 s). Desbloquea la segunda equipación.
3. **Nueva Condomina** — vence a 3 jefes con jugador y entrenador del Murcia. Desbloquea la tercera equipación.
4. **Memoria del centenario** — ten 8 jugadores del Murcia en la plantilla (los de otros clubes no cuentan). Desbloquea la equipación del centenario.

## Integración

- `public/js/game/pack-murcia.js`: datos del pack (jugadores, fichas, rarezas, entrenadores, lemas, equipaciones y logros).
- `public/js/game/config.js`: importa y mezcla el pack; `PACKS.murcia`, rarezas, fichas y entrenadores.
- `public/js/game/logros.js`: suma equipaciones y logros del Murcia.
- `public/js/game/menu-fx.js`: lemas y confeti del tema.
- `public/js/mods.js`: registro `realmurcia`.
- `public/index.html`: hoja de estilos del tema.
- `public/css/mod-real-murcia.css`: tema visual bajo `:root[data-mod-theme="realmurcia"]`.

### Identificadores y avatares

Los 14 jugadores y los 2 entrenadores usan claves en minúsculas (`murciajuanmi`, `murciapedroleon`, `murciamariosimon`…) para encajar con los validadores de avatar que ya existían (`[a-z0-9]+`). Los identificadores de logros y equipaciones conservan su nombre propio (`murciaPedroLeonMourinho`, `murciaSegunda`, `murciaTercera`, `murciaCentenario`). **No se ha cambiado ningún archivo del servidor ni la validación de avatares**: el avatar de un jugador del Murcia fichado responde `200`, el de uno sin fichar `400` y el de un entrenador del Murcia funciona como cualquier otro entrenador.

## Pruebas

- `tests/juego-pack-murcia.test.js`: plantilla (posiciones 2/4/3/5, nacionalidades, rarezas exactas y ausencia de IDs antiguos), fichas, primera grana, cabezas únicas, pintado de Honduras, simulación con los dos entrenadores, ultis, equipaciones, logros (incluidos los casos negativos de Pedro León), club por packs y avatares del pack.
- `tests/mods.test.js`: registro del mod, estado, tema, hoja CSS y confeti.
- `tests/api.juego.test.js`: activar el DLC, fichar, avatar (fichado `200`, sin fichar `400`, entrenador `200`), aislamiento sin pack y validación de logros en el servidor (incluido Pedro León).
- `tests/juego-sprites.test.js` y `tests/juego-personajes.test.js`: siguen pasando con los 14 jugadores y 2 entrenadores nuevos.

## Fuentes de contexto

Solo para documentar el contexto histórico y los colores; no se copia texto ni material gráfico:

- Historia del club: <https://www.realmurcia.es/club/historia/>
- Despedida de Pedro León: <https://www.realmurcia.es/el-real-murcia-despide-a-pedro-leon-una-leyenda-eterna-del-murcianismo/>
- Acciari como entrenador: <https://www.realmurcia.es/jose-luis-acciari-nuevo-entrenador-del-real-murcia-imperial/>
- Daniel «Toro» Aquino, padre de Dani «Torito» Aquino: <https://www.realmurcia.es/alvaro-aquino-firma-su-primer-contrato-con-el-real-murcia-cf/>
- Figueroa y Vidaña en la historia de los ochenta: <https://www.realmurcia.es/la-historia-de-la-decada-de-los-80-contada-a-traves-de-sus-camisetas/>
- Alberto González, central: <https://www.realmurcia.es/alberto-gonzalez-protagonista-de-la-primera-entrevista-inversus-de-la-temporada/>
- Mario Simón: <https://www.realmurcia.es/el-apunte-del-rival-a-d-merida-con-setcomur/>
- David Vidal: <https://www.realmurcia.es/wp-content/uploads/2026/04/Revista-oficial-20242025-N28.pdf#page=18>
- Football Kit Archive (equipación especial 2007/08): <https://www.footballkitarchive.com/es/camiseta-especial-2-real-murcia-2007-08-79092/>

Las rarezas, estadísticas y equipaciones son decisiones de diseño del mod. No se afirman récords ni fechas nuevas sin la fuente correspondiente.
