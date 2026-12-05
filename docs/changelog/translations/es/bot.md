# Arrakis Control Bot – Notas de versión (español)

<!-- Traducción de docs/changelog/bot.md. Mismas secciones y mismo número de puntos que el original; si no, la traducción no se usa. -->

## [2.0.18] - 2026-12-05

### Novedades

- Una clasificación PvP. `/leaderboard pvp` ordena a los jugadores por bajas PvP, con sus muertes y su relación K/D, según el historial de combate registrado por la consola del juego (los mismos números que muestra `/profile`). Solo cuentan los combates entre jugadores: las muertes por tormentas, gusanos de arena o errores propios no, y los jugadores que no han estado en un combate PvP no aparecen. Configura `LEADERBOARD_PVP_CHANNEL_ID` y el bot también mantiene una publicación PvP en vivo en ese canal, editada en el sitio cada vez que cambia la clasificación, como las demás clasificaciones en vivo. Traducida como el resto del bot.
- El bot conoce Dune: Awakening de serie. Las respuestas integradas cubren los vehículos (Sandbike, Treadwheel, Buggy, Sandcrawler y los ornitópteros Scout, Assault y Carrier), las regiones (Hagga Basin, Desierto Profundo, Polar Sink, Arrakeen, Harko Village), la tormenta Coriolis, los gusanos de arena, la especia, el agua y los destiltrajes, el calor, los escudos, los Solari, las facciones, el Landsraad y las cinco disciplinas, en Discord y en el chat del juego.
- Las búsquedas web consultan primero la wiki de Dune: Awakening (awakening.wiki), antes que la wiki del universo de Dune y Wikipedia, para que las preguntas sobre el juego reciban la respuesta del juego. `CHATBOT_GAME_WIKI_URL` lo cambia, o `none` lo desactiva.
- `/dune` es una referencia rápida de Dune: Awakening. Empieza a escribir un tema (vehículos, regiones, la tormenta de Coriolis, gusanos de arena, especia, agua, escudos, facciones, clases y más) y el bot responde con los mismos datos integrados que usa su IA. Añade `private` para ver la respuesta solo tú.
- Sorteos. El equipo inicia uno con `/giveaway start`, indicando el premio, cuánto dura (hasta 60 días) y cuántos ganadores hay. Los miembros pulsan **Participar** para entrar, o de nuevo para salir. Al terminar, el bot elige a los ganadores al azar, marca la publicación como terminada y los menciona. `/giveaway end` termina uno antes, `/giveaway reroll` elige un ganador más y `/giveaway list` muestra los que están en curso.
- Una cuenta atrás de la tormenta en tu lista de canales. Configura `STORM_COUNTDOWN_CHANNEL_ID` y el bot cambia el nombre de ese canal cada 10 minutos al tiempo que falta para la próxima tormenta de Coriolis, como «🌪️ Tormenta en 2d 4h», en el idioma del servidor. El bot necesita Gestionar canales allí.
- Resultados de las carreras semanales. Configura `WEEKLY_RECAP_CHANNEL_ID` y, cuando cierre una semana de la carrera de Solaris o de la carrera de mazmorras, el bot publicará allí una vez los ganadores y premios de esa semana. `WEEKLY_RECAP_ROLE_ID` puede mencionar un rol en cada publicación.
- Encuéntrate en una clasificación. `/leaderboard solaris`, `playtime` y `pvp` aceptan un nombre en `player` y se abren en la página de ese personaje, con una línea que dice su puesto. Basta con parte del nombre.
- `/leaderboard halloffame` muestra los personajes con más victorias semanales y los ganadores de las últimas cuatro semanas, desde el nuevo Salón de la fama del panel.

### Correcciones

- La IA ya no se inventa respuestas de otros juegos y películas. Al preguntarle «¿qué es un ornitóptero Scout?» en el chat del juego, lo había llamado moto deslizadora de Star Wars. El chatbot, la IA **Arrakis** del juego y el asistente de tickets ahora tratan cada pregunta como si fuera sobre Dune: Awakening salvo que trate claramente de otra cosa, y cuando no tienen en qué basarse dicen que no lo saben en vez de adivinar.
- Los comandos de barra dejaron de actualizarse en la 2.0.17: Discord rechazaba toda la lista de comandos con «Command exceeds maximum size (8000)» porque `/player`, con sus descripciones traducidas, había superado el límite de 8000 caracteres por comando de Discord. Algunas de sus descripciones de opciones repetidas son ahora más cortas («Dune player ID.», «Confirm this action.», «Console confirmation phrase.»), lo que lo devuelve por debajo del límite, y una prueba comprueba ahora el tamaño de cada comando en cada idioma para que esto no vuelva a publicarse.

## [2.0.17] - 2026-12-04

### Novedades

- Clasificaciones en vivo en Discord, cada una en su propio canal. Configura `LEADERBOARD_SOLARIS_CHANNEL_ID`, `LEADERBOARD_DUNGEONS_CHANNEL_ID` y `LEADERBOARD_PLAYTIME_CHANNEL_ID` y el bot publica cada clasificación en su canal y la mantiene al día editando la misma publicación, para que los miembros vean quién va primero sin usar un comando. La publicación de Solari muestra la carrera de esta semana (premios y ganadores de la semana pasada) y el top 10 histórico con el reparto entre banco, encima y almacén de bases; la de mazmorras muestra la carrera semanal de incursiones y las incursiones más rápidas; la de tiempo de juego muestra los diez personajes con más tiempo jugado. El bot comprueba cada 2 minutos (`LEADERBOARD_REFRESH_MINUTES`, de 1 a 60) y solo edita una publicación cuando la clasificación ha cambiado. Una clasificación sin canal está desactivada. Las publicaciones tienen el botón Translate, y una publicación borrada vuelve en la siguiente comprobación.
- `/leaderboard playtime` ordena a todos los personajes por tiempo total de juego, diez por página, traducido como el resto del bot.

### Cambios

- Las respuestas de la IA ya no muestran sus fuentes. El chatbot, la IA **Arrakis** del juego y el asistente de tickets siguen buscando en internet para dar respuestas actuales, pero ya no terminan con una línea de «Fuentes» o «Fuente» ni con enlaces a los sitios de donde salieron. Las respuestas de tiempo, diccionario, Steam y divisas también quitan su línea de fuente, y las respuestas que el bot aprendió del chat ya no enlazan al mensaje original. Los titulares de noticias siguen enlazando a sus artículos.
- Las respuestas de la IA en el juego ya no ponen una **@** delante del nombre del jugador, porque el chat del juego no puede mencionar a nadie. Una respuesta ahora dice «[Arrakis AI] NombreDelJugador …», en el juego y en el canal puente de Discord del mapa.

### Correcciones

- Vincular tu personaje ya no se queda colgado cuando el bot no puede llegar al juego. **Vincular**, **Verificar** y **Desvincular** ahora responden con un mensaje breve diciendo que el servicio de vinculación del servidor de juego no está disponible ahora mismo, en vez del error genérico «Esta interacción ha fallado», ya sea porque el token del adaptador es incorrecto, el adaptador está apagado o el servidor está caído. `ADAPTER_TOKEN` además se limpia antes de enviarse (se quitan espacios, comillas sueltas y un prefijo `Bearer ` pegado), y al arrancar el bot comprueba el token una vez y registra un aviso claro que nombra `DUNE_DISCORD_ADAPTER_TOKEN` si la Console lo rechaza. Los mensajes nuevos se traducen como el resto del bot.

## [2.0.16] - 2026-12-04

### Novedades

- `/profile` muestra más de tu personaje. Una nueva sección **Combate y actividad** indica tus bajas PvP, tus muertes PvP y tu relación K/D según el historial de combate registrado por la Console, tus incursiones en mazmorras y tu tiempo total de juego. **Moneda** añade el Hielo procesado que llevas (actualización 1.6.0 del juego), y **Constantes vitales** añade el agotamiento por calor con una etiqueta de **Insolación** y, cuando el juego lo guarde, la barra de frío y la fase de congelación. Las líneas nuevas se traducen como el resto del bot.
- La carrera semanal de Solaris de `/leaderboard solaris` ahora indica que cuentan los Solaris del banco, los que llevas encima y los guardados en bases, y que los jugadores en partida se comprueban cada 30 segundos. El panel vuelve a leer cada 30 segundos a todos los que están conectados, para que la clasificación semanal siga lo que los jugadores ganan entre sus actualizaciones completas.

### Correcciones

- El supervisor de actualizaciones ya no llena la consola de «Up to date» cada pocos minutos. Dice «Up to date» una vez al arrancar el bot y otra solo cuando cambia la versión; las comprobaciones que no encuentran nada nuevo no dicen nada. Las actualizaciones encontradas, las instalaciones y las comprobaciones fallidas se siguen registrando como antes.

## [2.0.15] - 2026-12-04

### Novedades

- Pregunta a la IA desde el juego. Empieza un mensaje del chat del mapa con **Arrakis** y una pregunta, como «Arrakis ¿cuándo es la próxima tormenta?», y el chatbot del bot responde poco después en el mismo chat del mapa, marcado como **[Arrakis AI]** y dirigido a ti. Sabe todo lo que sabe el chatbot de Discord: la FAQ, las respuestas enseñadas por el equipo y aprendidas, la lista de comandos, las tormentas, el estado del servidor, la clasificación de Solari, las búsquedas web y, cuando `CHATBOT_AI` está activo, el modelo de IA del bot. La pregunta y la respuesta también aparecen en el canal puente de Discord del mapa. Funciona en los mapas de `CHAT_BRIDGE_ROUTES` y está activo siempre que el puente de chat y el chatbot lo estén; define `GAME_CHAT_AI=off` para detenerlo. Cada jugador puede preguntar una vez cada 15 segundos (`GAME_CHAT_AI_COOLDOWN_SECONDS`) y cada mapa recibe como mucho 6 respuestas por minuto (`GAME_CHAT_AI_PER_MAP_PER_MINUTE`). `GAME_CHAT_AI_TRIGGER`, `GAME_CHAT_AI_TAG` y `GAME_CHAT_AI_MAX_LENGTH` (400 caracteres) cambian la palabra, la etiqueta y la longitud de la respuesta. Con `GAME_CHAT_AI_GUILD_CHAT=on` también responde en el chat del gremio (el chat de gremio y el de grupo son el mismo en el juego), solo en el chat de ese gremio, y nunca publica el chat del gremio en Discord; necesita escritura en `chat.guild.*` y lectura en `chat.intercept`. Nunca responde en el chat de proximidad ni en susurros.
- Un botón **Translate · Übersetzen · Traduire** en cada publicación del changelog. Las publicaciones de versión del foro del changelog, cada parte de sus notas y `/changelog` llevan ahora el botón, y al pulsarlo ves una copia privada de toda la versión en tu idioma de Discord. Las notas vienen de las notas de versión traducidas del panel; una versión que el panel aún no ha traducido la traduce el modelo de IA del bot cuando `CHATBOT_AI` está activo (la primera pulsación en una versión puede tardar unos minutos en la CPU, las siguientes son instantáneas), y si no, se muestra en inglés con una línea que lo indica. Las publicaciones de versión existentes reciben el botón la próxima vez que arranca el bot, editándolas en su sitio, así que no se vuelve a publicar nada.
- El README del bot enlaza ahora nuestro Discord de la comunidad, [discord.gg/UaFvK5ebGU](https://discord.gg/UaFvK5ebGU).

### Correcciones

- El botón **Traducir** de las publicaciones automáticas termina ahora su copia privada con una nota en tu propio idioma. Antes, los miembros en español, japonés y los demás idiomas nuevos veían esa nota en francés.

## [2.0.14] - 2026-12-03

### Novedades

- `/advent` muestra en Discord el calendario de Adviento del panel: la casilla de hoy y su regalo gratis en el juego, cuándo se abre la siguiente (cada día a las 12:00 a. m., hora del Este, del 1 al 25 de diciembre), los regalos de casillas anteriores que siguen abiertas y un botón para reclamarlos en el panel. Los regalos llegan al juego uno o dos minutos después de cerrar sesión. Necesita `DASHBOARD_URL`, como `/roadmap`.
- El bot habla 10 idiomas más. Además de inglés, alemán y francés, ahora responde en chino (simplificado y tradicional), italiano, japonés, coreano, polaco, portugués (Brasil), ruso, español (España y Latinoamérica) y turco. Más idiomas de Discord llegarán en próximas versiones. Cada miembro recibe respuestas a comandos, botones, menús, formularios y sugerencias de autocompletado en el idioma de su configuración de Discord, y las descripciones de los comandos de barra se muestran en ese idioma en el selector de comandos de Discord. El botón **Traducir** de las publicaciones automáticas también funciona en todos ellos. Los miembros cuyo idioma de Discord no está en la lista reciben el idioma del servidor y, si no, inglés. `BOT_TRANSLATIONS=false` sigue dejando todas las respuestas en inglés.
- Actualizaciones automáticas más rápidas. El supervisor de actualizaciones ahora consulta GitHub cada 2 minutos (`AUTO_UPDATE_INTERVAL_MINUTES`, que sustituye a `AUTO_UPDATE_INTERVAL_HOURS`; el ajuste antiguo sigue funcionando mientras el nuevo no esté definido). Sin `AUTO_UPDATE_GITHUB_TOKEN` consulta como mucho cada 5 minutos, porque GitHub solo permite 60 solicitudes anónimas por hora y servidor; con un token, una respuesta sin cambios no cuesta nada. Cuando se alcanza el límite de GitHub, espera hasta la hora de reinicio de GitHub en vez de volver a preguntar. La señal de versión del panel se lee cada 10 segundos en lugar de 30.
- El bot puede recibir él mismo el webhook de versiones de GitHub. Dale al servidor del bot un segundo puerto en el panel, define `AUTO_UPDATE_WEBHOOK_PORT` y `UPDATE_WEBHOOK_SECRET` y apunta el webhook de versiones del repositorio del bot hacia él: el bot se actualiza segundos después de una versión, sin pasar por el panel. Solo las entregas firmadas de versiones del propio repositorio del bot inician una comprobación, y la versión se verifica como siempre.
- Soporte del panel Pterodactyl para actualizaciones. Con `PTERODACTYL_URL` y una clave API de aplicación (`PTERODACTYL_APPLICATION_KEY`, Servers de lectura y escritura), el supervisor mantiene el comando de inicio y la imagen Docker del servidor acordes con el egg de cada versión que instala, sin tocar ningún ajuste. Con una clave API de cliente (`PTERODACTYL_CLIENT_KEY`) también reinicia el servidor una vez para que el cambio surta efecto. Las variables que añade un egg más nuevo se nombran en la consola, porque Pterodactyl no puede editar eggs mediante su API. El bot nunca ve estas claves.

### Correcciones

- El formulario de valoración de tickets acepta «sí» y «no» en el idioma del miembro («Ja», «Nein», «Oui», «Sí», «はい», etc.). Antes solo aceptaba las palabras en inglés, y un «Nein» alemán no cabía en la casilla.

### Actualización

- Importa el nuevo egg del bot para comprobaciones cada 2 minutos (sustituye `AUTO_UPDATE_INTERVAL_HOURS` por `AUTO_UPDATE_INTERVAL_MINUTES`) y define `AUTO_UPDATE_GITHUB_TOKEN`. El nuevo supervisor arranca tras el siguiente reinicio después de esta actualización.

## [2.0.13] - 2026-12-02

### Novedades

- El bot habla alemán y francés. Responde a cada miembro en el idioma de su configuración de Discord: las respuestas a comandos, botones, menús, formularios y sugerencias de autocompletado llegan en inglés, alemán o francés. Los miembros con otro idioma de Discord reciben el idioma del servidor si es alemán o francés y, si no, inglés. Las descripciones de los comandos de barra también se muestran en alemán y francés en el selector de comandos de Discord, mientras que los nombres de los comandos son iguales para todos. Las publicaciones que el bot hace por su cuenta siguen en inglés (ver el botón Traducir más abajo), igual que las publicaciones de versiones y las tarjetas con imagen. Define `BOT_TRANSLATIONS=false` para dejar todas las respuestas en inglés.
- Un botón **Traducir** en las publicaciones automáticas del bot. Los paneles (reglas, FAQ, roles, tickets, música, voz y más), las alertas de tormenta y los mensajes de bienvenida tienen ahora un botón **Translate · Übersetzen · Traduire** que te muestra una copia privada de la publicación en tu idioma de Discord. Los paneles existentes reciben el botón la próxima vez que arranca el bot.
- `/leaderboard dungeons` y `/leaderboard solaris` muestran arriba la carrera de esta semana: los tres personajes con más runs de mazmorra (o más Solaris ganados) esta semana, el premio de cada puesto y los ganadores de la semana pasada con los Solaris que ganaron y si ya se pagaron. Necesita `DASHBOARD_URL` y `DASHBOARD_API_TOKEN`, como los recordatorios de Discord.
- Un **ayudante de tickets** con IA responde primero a los miembros en sus tickets de soporte. Lee el formulario del ticket y responde al momento con la FAQ, las respuestas enseñadas por el equipo, la lista de comandos y búsquedas web, usando el modelo de IA del chatbot cuando `CHATBOT_AI` está activo. Cada respuesta tiene un botón **Hablar con el equipo** y un botón **Resuelto, cerrar ticket**. Cuando no puede ayudar, cuando el miembro pide una persona (en inglés, alemán o francés), tras su última respuesta (`TICKET_ASSISTANT_MAX_REPLIES`, 4 por defecto) o en cuanto el equipo responde o reclama el ticket, pasa el ticket al equipo: menciona una vez los roles del equipo, marca la tarjeta del ticket como **Esperando al equipo** y no vuelve a responder en ese ticket, ni siquiera tras un reinicio. Los reportes de jugadores van directos al equipo (`TICKET_ASSISTANT_SKIP_CATEGORIES`). Desactivado por defecto: define `TICKET_ASSISTANT=true`. Mientras el ayudante está activo, el chatbot ya no responde a menciones en los canales de tickets.

### Cambios

- `/leaderboard solaris` cuenta las monedas Solaris guardadas en las bases de un jugador, mostradas como «en bases» junto a los Solaris en el banco y los que lleva encima. Las bases compartidas solo cuentan para su dueño, así que nada se cuenta dos veces.
