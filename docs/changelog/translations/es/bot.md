# Arrakis Control Bot – Notas de versión (español)

<!-- Traducción de docs/changelog/bot.md. Mismas secciones y mismo número de puntos que el original; si no, la traducción no se usa. -->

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
