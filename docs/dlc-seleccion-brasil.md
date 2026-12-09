# DLC «Selección Brasileña — A Canarinha»

Mod de aficionado para La Grada Colchonera. **No es un producto oficial** de la CBF ni de ningún jugador o seleccionador: no se usan escudos, fotografías, equipaciones oficiales ni textos copiados. Los muñecos son pixel art propio y las fichas son descripciones generales escritas para el juego.

## Cómo se desbloquea y se juega

El DLC se activa de forma opcional desde **Ajustes → Mods** (desactivado por defecto para mantener intacto el juego original del Atlético de Madrid):

1. **Activación del DLC**: al activar el mod por primera vez, el club recibe gratis el equipo inicial de la Seleção (4 jugadores comunes, uno por posición: Marcos, Marquinhos, Lucas Paquetá y Raphinha).
2. **Jugadores desbloqueables**: los 14 internacionales restantes (4 raros, 5 épicos y 5 leyendas) aparecen bloqueados en el **Vestuario** y se desbloquean canjeando fichas de contrato en **Contratar** (ganadas cada 3 jefes vencidos o en desafíos diarios).
3. **Equipaciones desbloqueables**: además de la primera equipación canarinha (y las de portero), hay 3 equipaciones extra bloqueadas que se consiguen completando logros del DLC.

## Qué añade

- **18 jugadores jugables** de las distintas generaciones de las selecciones brasileñas (1958, 1962, 1970, 1982, 1994, 2002 y Selección actual), cada uno con su retrato pixel art único, ficha, nacionalidad (`Brasil`), rareza y repertorio propio de habilidades (4 comunes, 4 raros, 5 épicos y 5 leyendas).
- **2 seleccionadores**: Mário Zagallo (ulti de onda, «¡Joga Bonito!») y Luiz Felipe Scolari (ulti de furia, «¡Pentacampeones!»).
- **4 equipaciones** contando la primera canarinha de cada jugador de campo (los porteros llevan la suya): amarilla con cuello verde y pantalón azul; segunda azul de Estocolmo 1958; blanca clásica; y edición verde esmeralda con banda amarilla pentacampeona.
- **4 logros** con contexto histórico de la Seleção y sus 3 equipaciones desbloqueables.
- **Tema visual completo** en verde esmeralda, amarillo canarinha y azul cobalto (`public/css/mod-brasil.css`), activo solo con el mod, junto con confeti temático en el menú.

Los rivales, los jefes, las armas y el equilibrio del juego no cambian.

## Plantilla

| Posición | Jugadores |
|---|---|
| Porteros | Marcos (común), Alisson Becker (raro), Cláudio Taffarel (épico) |
| Defensas | Marquinhos (común), Lúcio (raro), Cafú (épico), Roberto Carlos (leyenda) |
| Medios | Lucas Paquetá (común), Casemiro (raro), Sócrates (épico), Kaká (épico), Ronaldinho Gaúcho (leyenda) |
| Delanteros | Raphinha (común), Rivaldo (raro), Romário (épico), Garrincha (leyenda), Ronaldo Nazário (leyenda), Pelé (leyenda) |

Todos los jugadores comparten la nacionalidad `Brasil`, ya disponible en `SELECCIONES` para el ambiente de la Final del Mundial.

## Logros

1. **Superclásico sudamericano** — vence al jefe Leo Messi en una partida con un jugador de la Selección Brasileña. El cliente comprueba la identidad real del jefe en `stats.jefes` (`clave === 'messi'`). Como el servidor no recibe esa lista para los logros, aplica una comprobación plausible: jugador de Brasil y `jefes >= 2` (Messi tiene `desde: 1`).
2. **Estocolmo 1958** — aguanta 10 minutos con un jugador de la Selección Brasileña (cliente `>= 600` s; servidor `>= 598` s). Desbloquea la **Segunda azul 1958**.
3. **Joga Bonito** — vence a 3 jefes en una partida con un jugador y un seleccionador de Brasil. Desbloquea la **Blanca clásica**.
4. **Selección Pentacampeona** — ten 10 jugadores de la Selección Brasileña en tu plantilla (los de otros clubes no cuentan). Desbloquea la **Edición Pentacampeona**.

## Integración

- `public/js/game/pack-brasil.js`: datos del pack (jugadores, fichas, rarezas, seleccionadores, lemas, equipaciones y logros).
- `public/js/game/config.js`: importa y mezcla el pack (`PACKS.brasil`, `PERSONAJES`, rarezas, fichas y `ENTRENADORES`).
- `public/js/game/logros.js`: suma equipaciones y logros de Brasil.
- `public/js/game/menu-fx.js`: lemas y confeti del tema `brasil`.
- `public/js/game/club-ui.js`: soporte de la preposición natural (`en la Seleção`) en Contratar.
- `public/js/mods.js`: registro `brasil`.
- `public/index.html`: carga `public/css/mod-brasil.css`.
- `public/css/mod-brasil.css`: tema visual bajo `:root[data-mod-theme="brasil"]`.
- `public/css/juego.css`: escudo CSS `.mod-escudo--brasil` en la tarjeta de Ajustes → Mods.

### Identificadores y avatares

Los 18 jugadores y los 2 seleccionadores usan claves en minúsculas y alfanuméricas (`brasilpele`, `brasilronaldo`, `brasilzagallo`…) para cumplir con la validación existente de avatares (`/^(p|e):([a-z0-9]+)$/`). No requiere cambios en el servidor ni migraciones de base de datos.

## Pruebas

- `tests/juego-pack-brasil.test.js`: plantilla completa (posiciones 3/4/5/6, nacionalidad, rarezas exactas, primera canarinha y porteros), cabezas únicas, simulación con ambos seleccionadores, ultis, equipaciones, logros (incluidos casos negativos del Superclásico), avatares en ranking, interfaz de contratos y club por packs.
- `tests/mods.test.js`: registro del mod `brasil`, exclusividad, tema `data-mod-theme="brasil"`, hoja `mod-brasil.css`, confeti y ocultación de logros sin mod activo.
- `tests/api.juego.test.js`: activación del DLC, contratos, avatares (fichado `200`, sin fichar `400`, seleccionador `200`), aislamiento entre cuentas y validación de logros en el servidor.
- `tests/juego-sprites.test.js`, `tests/juego-personajes.test.js` y `tests/juego-ultras.test.js`: verifican sprites, habilidades, ultras alcanzables y simulaciones con los nuevos jugadores y seleccionadores.
