# Arrakis Control Dashboard – Notas de versión (español)

<!-- Traducción de docs/changelog/dashboard.md. Mismas secciones y mismo número de puntos que el original; si no, la traducción no se usa. -->

## [3.0.4] - 2026-12-23

### Fixes

- **German release notes**: the 3.0.3 notes are now written in German. They showed the English text.
- **Economy overview**: space between the figures and the two tables below them.
- **Santa's sleigh**: redrawn with Santa, a sack of presents and three galloping reindeer.
- **Graphs**: hover, tap or use the arrow keys to pick a point and read its value.
- **Nieve**: los copos ahora parecen copos de verdad, con seis brazos.

## [3.0.3] - 2026-12-23

### New Features

- **Bounties on Discord**: the bot can keep a live board of active bounties, naming the target, the reward and who posted each one. The website still names posters only to themselves and staff.

### Improvements

- **Quieter logs**: successful calls from the Discord bot and routine chat message counts are no longer printed at the default log level. Warnings, errors and chat outages still are.
- **Live map sidebar**: it scrolls now, so the layer toggles stay reachable.
- **Status history**: the daily server restart no longer colours a day as degraded or down, including days already recorded.
- **Graphs**: the staff dashboards and the bot's last 24 hours use the same smooth chart as the portal.
- **Casino**: the tables use the same cards and rounded corners as the rest of the site.
- **Spacing and figures**: the season showcase no longer touches the cards below it, and service uptime on the admin dashboard reads 100% instead of 1.00%.

### Fixes

- **Status page**: outages of five minutes or less are no longer counted against uptime or listed, since they are often one slow check. This covers days already recorded too.
- **Layout**: space between the Plan and Compare buttons on the market, a footer that no longer presses against its edge on desktop, and an audit log that no longer scrolls sideways on phones.
- **Pterodactyl egg**: updates now refresh the panel's egg when its description has no release number or an older one.
- **Streaming now**: stream cards with a preview picture, title, channel description, viewers and time live, plus other Dune: Awakening streamers.
- **Countdown**: the Christmas countdown is now a flip clock.
- **Announcements**: attach up to 4 pictures, GIFs or videos (50 MB each), posted with the announcement. Needs bot 3.0.3.
- **Announcements form**: the Channel and Ping a role boxes no longer overlap.
- **Base backup converter**: what it learns from your bases is now kept. It was reading its saved library wrongly, so it stayed at the 61 placeables and 57 building pieces it shipped with. It relearns every base after the update.
- The Discord invite link was replaced with the current one.
- The translated release notes now include bot 3.0.2.

## [3.0.2] - 2026-12-22

### New Features

- **A clearer roadmap**: progress by status at a glance, grouping by quarter, status or app, simpler filters and a detail panel for every item with its description and linked items.
- **Every roadmap item explained**: all items now have a description and a stable eight-character ID. Votes and follows carry over, and work shipped in 3.0.1 shows as Released.
- **Christmas countdown**: from December 1 a banner counts down to midnight Eastern Time on December 25. It can be made smaller and links to the advent calendar.
- **A Christmas Day surprise**: on December 25 the banner offers a gift to unwrap, with a thank-you message and a keepsake card. It gives no in-game reward.
- **Santa takes new routes**: the sleigh now appears on phones too, comes in from different places on different paths, flies above everything without blocking clicks, and sometimes has an elf peeking out.
- **Lights that flicker one by one**: every light on the corner pines now flickers on its own.
- **Guild checklists**: the guild leader makes shared lists, and any member can tick items off.
- **Tickets on the dashboard**: staff read and answer support tickets under Moderation → Tickets, claim, release, close and reopen them, and see new messages without refreshing. Closed transcripts now look like a Discord conversation.
- **Failing-request alerts**: the owner gets a direct message and the status board shows a warning when the share of failing requests rises.
- **Snooze a kind of DM**: hold one kind of bot DM back for a week from `/notify`.
- **Group alerts**: the inbox can group related alerts by category.
- **Guild export**: download your guild's roster and records as a JSON file from My Guild.
- **Jobs board**: post contracts and crafting orders, or take one on, from the new Jobs page or `/job` in Discord.
- **Weekly owner report**: owners get a Monday message about the dashboard's health and resource use.
- **Records and anniversaries**: the hall of fame shows weekly records, and each anniversary is marked.
- **Announcements and community awards**: a news board, and member voting for end-of-year awards.
- **Spotlight, rivalries and practice cases**: highlight members, score friendly rivalries, and train new moderators on made-up reports.
- **Case evidence**: moderators can add evidence to an open case.
- **Guild dues and activity**: record who paid this month, and see operation sign-ups per member.
- **Builds, loans, tournaments and clips**: four new community pages, shared with Discord.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Base upkeep**: guild officers see which member bases are running low on power.
- **Task reminders**: opt in on the Tasks page to get due tasks and your goal progress as Discord messages.
- **Season ranking on the races**: each month's weekly top tens add up to a season table.
- **Your money records**: Personal data can now download your bank and casino records.
- **Translation coverage**: `npm run translations:coverage` lists page text that no language can translate yet.
- **Unread badge**: the installed app's icon shows that you have unread notifications.
- **New Year countdown**: from December 26 a countdown to midnight New York time sits under the top bar.
- **Savings goal**: set your own Solari goal on the Bank page and follow the progress.
- **What changed**: the Changelog page names the releases that came out since your last visit.
- **Players in town**: the Service status page shows how many players are in Arrakeen and Harko Village.
- **Journey progress**: the Journey tab shows how much of the story, contracts, codex and tutorials you have done.
- **PvP hot spots and explorers**: see where players fight most and who has discovered the most, when a read-only game database login is set.
- **Spice spawn estimate**: the spice panel shows about how often new Deep Desert fields have appeared, marked as an estimate.
- **Demo Mode**: `npm run demo` opens the dashboard with sample data, cut off from every real service.
- **Suggested goals**: the Achievements page shows the milestones you are closest to.
- **Your race records**: the Achievements page shows your best score, best place and weeks placed.
- **Casino statistics**: rounds, wins, amount staked and biggest win, per game, on the casino history page.
- **Solari price index**: the Market page charts how prices move as a whole.
- **Most wanted items**: the Market page shows which items the most members are watching.
- **Achievement badges** can be added to your player card.
- **Weekly guild wars report** in Discord on Mondays. Needs bot 3.0.2.
- **Export and import the bot's settings** on the Bot page.
- **Quicker on phones**: Market and Bank shortcuts for the installed app and larger map controls on touch screens.
- **New guides**: setting up a new community, an owner guide and a generated list of API routes.

## [3.0.1] - 2026-12-21

### Nuevas funciones

- **Unwrapped as a video**: your year plays as a video in your own browser, with your time played, vehicles, bank months, records and player type.
- **Unwrapped sound and sharing**: a soundtrack you can switch off, and a share link you can stop at any time.
- **Christmas scenery**: the lit trees stand in front of the page with the snow in front of them, and the Santa hat sits on the logo.
- Easier to read cards: Portal and base cards no longer cut text off, the journey card shows progress bars and the season showcase is compact.
- Fixed season rewards failing with "Discord adapter request failed": the claim now sends your Discord roles to the game server.
- Unwrapped is a story now: unwrap a sealed card, then cards play on their own with a pause button and tap to move, with new playtime, standing and summary cards.
- Processed Ice, builder and playtime leaderboards show the top ten as bars, and the bank page charts Solaris moved in the last 14 days.
- The floating Ko-fi button is gone (the top bar button replaces it), Plan and Compare are no longer cut off on the phone market, and the calendar works in New York days.
- The roadmap is now kept in a data file in the dashboard instead of GitHub issues.
- The desktop top bar is now a solid bar across the page that stays at the top while you scroll.
- Christmas: the snow that builds up along the bottom of the screen now lies in front of the cards.
- All times on the site are now New York time (ET), including daily economy, price and uptime totals, audit date filters and repeating events.
- **Historial bancario en Discord**: `/bank history` muestra tus depósitos y retiradas anteriores, diez por página. Requiere el bot 3.0.1.
- **Tus recompensas en Discord**: `/bounty mine` muestra las recompensas que publicaste y cómo terminó cada una. Requiere el bot 3.0.1.
- **Duelos en Discord**: `/duel` resuelve un cara o cruz o una tirada de dados entre dos miembros con apuestas iguales de su banco de jugador, sin comisión. Requiere el bot 3.0.1, el banco y el juego con Solaris.
- **Informe diario del mercado**: el bot puede publicar una vez al día las mayores subidas y bajadas de precio del mercado. Requiere el bot 3.0.1.
- **Más Navidad en el sitio**: pinos iluminados en la esquina, el trineo de Papá Noel de vez en cuando, un gorro en el nombre de la barra lateral y una cuenta atrás en el Portal.

### Correcciones

- **Pterodactyl egg updates**: the panel egg now updates to the installed release after an automatic update, like the bot's. Restart the server once after updating to 3.0.1.
- **Las notas traducidas de 3.0.0 indican la versión correcta del bot**: pedían una versión nunca publicada; ahora dicen bot 3.0.0.
- **Reclamar recompensa explica un servidor de juego mudo**: en vez de «Internal server error», espera más y dice que no se envió nada.
- **Página de temporada precisa**: el contador de reclamadas coincide con lo pendiente, el texto es correcto, las fechas se leen bien y el historial omite temporadas sin empezar.
- **Los reinicios siguen la hora de Nueva York**: límites diarios y semanales, carreras, rachas y plazos cambian ahora a las 0:00 de Nueva York en lugar de las 00:00 UTC.
- **Horas en tu zona**: las páginas que mostraban UTC ahora usan tu hora local, o la de Nueva York cuando la escribe el servidor.
- **Botón «Apoyar el proyecto»**: un botón morado en la barra superior abre la página de Ko-fi.

## [3.0.0] - 2026-12-21

### Nuevas funciones

- **Paga a miembros desde Discord**: `/bank pay` envía Solaris de tu banco a otro miembro vinculado, con una nota opcional; los pagos grandes piden confirmación. Requiere el bot 3.0.0.
- **Tormenta de Coriolis en el mapa**: mientras la tormenta se forma o está en su punto álgido, el mapa en vivo del Deep Desert muestra su fase y una cuenta atrás hasta el borrado.
- **Potenciadores de XP y roles de nivel**: los administradores programan XP doble y eligen roles por nivel en la página del bot de Discord. Requiere el bot 3.0.0.

## [2.1.1] - 2026-12-16

### Nuevas funciones

- **Permisos de gremio y controles del banco**: los líderes pueden delegar la gestión del banco, proyectos, reclutamiento y eventos en Oficiales o Miembros, fijar límites diarios de retiro con aprobación de otro responsable para las excepciones y establecer una meta común de ahorro en Solaris.
- **Herramientas del mapa en vivo**: busca y sigue a jugadores conectados, comparte tu posición con el gremio si quieres, controla el mapa con el teclado, mide rutas y distancias y comparte enlaces de ruta.
- **Más capas del mapa en vivo**: el staff puede añadir lugares con nombre; los mapas de calor muestran dónde se han visto recursos, y **Spice by sector** permite consultar el ciclo de borrado actual y los ocho anteriores.
- **Accesibilidad y navegación móvil**: un tema de alto contraste, la lectura de la ordenación de clasificaciones para lectores de pantalla, una barra de pestañas móvil y un recorrido inicial traducido de 15 pasos facilitan el uso.
- **Controles del casino y bote comunitario**: los límites diarios, los aumentos con demora y las pausas ayudan a controlar el juego; un bote semanal opcional recibe una parte configurable de las rondas.
- **Más opciones para eventos comunitarios**: las operaciones de gremio pueden aparecer en el calendario; los miembros pueden registrarse desde Discord. También hay encuestas, páginas de resultados, enlaces de calendario y eventos semanales o mensuales repetidos.
- **Más historial de banco, mercado y recompensas**: descarga como CSV la actividad del banco y del banco del gremio, consulta 30 días de precios y su promedio de siete días, compara costes de fabricación y revisa recompensas terminadas y reembolsos.
- **Mayor protección de la cuenta**: un inicio de sesión desde un navegador nuevo genera una alerta en la bandeja. El staff puede usar claves de acceso para la verificación adicional si tiene activada la verificación en dos pasos.
- **Controles de notificaciones**: las horas de silencio retienen notificaciones del dispositivo y mensajes opcionales de Discord que no sean urgentes hasta que termine el horario local. Las instrucciones y los iconos de la app facilitan configurar notificaciones en iPhone.
- **Más información de moderación**: el historial del miembro incluye advertencias de Discord y sus anulaciones; los moderadores pueden ver tendencias de reportes y los administradores revisar grupos de informes CSP en Health.
- **Más funciones del panel en Discord**: los comandos del bot pueden usar intercambios del panel, pagos de recompensas, rachas diarias, resúmenes de gremio, seguimientos del mercado, ubicación propia, idioma de la cuenta y progreso de temporada. Los transcriptores de tickets cerrados se consultan de forma privada en el panel.
- **Más idiomas y participación**: las páginas del staff siguen el idioma elegido y los miembros pueden proponer traducciones para que las revisen los administradores.
- **Subastas de objetos del banco**: pon un objeto del banco en subasta por tiempo limitado, puja contra otros miembros y deja que la puja más alta se liquide automáticamente al finalizar.
- **Clasificaciones de gremio**: los gremios ahora se clasifican por la suma de Solaris, tiempo de juego, bajas PvP y mazmorras de sus miembros, con tablas semanales y de siempre en una nueva pestaña de clasificación de gremios.
- **Feed de calendario personal**: suscríbete a un enlace privado con solo tus propios eventos confirmados y en espera desde cualquier app de calendario.
- **Incidencias del estado del servicio**: el staff puede publicar y actualizar incidencias activas del servicio, mostradas sobre las tarjetas de estado hasta resolverse.
- **Conjuntos guardados de capas del mapa**: guarda una combinación de capas del mapa con un nombre y restáurala con un clic.
- **Filtros del registro de auditoría y exportación a CSV**: los administradores pueden filtrar el registro de auditoría por fecha, actor y resultado, y descargar los resultados filtrados como CSV.
- **Anuncios de Discord programados**: el staff puede programar un anuncio del bot para publicarse automáticamente en un momento futuro en lugar de enviarlo de inmediato.
- **Resumen de economía**: los administradores pueden ver 30 días de Solaris añadidos, retirados y en circulación neta, desglosados por origen.
- **Historial de ajustes del bot con deshacer**: los cambios en las pausas de módulos del bot y en los ajustes de canal o rol ahora quedan registrados con su valor anterior y pueden deshacerse desde la pestaña Ajustes.

### Mejoras

- **Carga inicial más rápida**: el Portal aplaza el código que no necesita al principio y reduce aproximadamente un 44 % el JavaScript inicial.
- **Mapas más ligeros y lecturas más pausadas**: los navegadores compatibles reciben mapas AVIF/WebP más pequeños y las consultas de clasificaciones distribuyen las solicitudes a la Console en el tiempo.
- **Métricas del bot de Discord**: los administradores pueden consultar el uso de comandos de los últimos 30 días y sus tiempos de respuesta de la última hora.
- **Más pruebas en navegadores**: la suite principal de Playwright se ejecuta en Chromium, Firefox y WebKit; un límite de instalación evita que los shards de CI se queden bloqueados.
- **Pruebas más fiables de Console y de la API del bot**: cada ruta de Console tiene una respuesta de ejemplo y pruebas de cobertura; las pruebas de contrato de la API del bot validan la pull request correspondiente sin descargar su código.
- **El chat en vivo explica por qué faltan mensajes de Discord**: cuando el bot de Discord y el panel usan la misma personalidad de chat y `CHAT_DISCORD_BOT_FUNCOM_ID` no está configurado o indica otro ID, los mensajes de Discord llegaban al juego pero nunca aparecían en el chat en vivo. El registro de Chat Bridge los contaba como «ecos», igual que los mensajes propios del panel. Ahora se cuentan como **reenvíos de Discord no verificados** y Chat Bridge avisa una vez con el ajuste que los muestra. Como antes, solo se muestran los reenvíos de la identidad configurada del bot.
- **Solución de problemas del chat en vivo**: la guía del chat en vivo explica ahora que **Sent** significa que RabbitMQ aceptó el mensaje, aunque ningún jugador lo haya recibido, y remite a los pasos de la guía del bot para restaurar la personalidad de chat después de un borrado del servidor de juego.
- **Alertas de memoria de Redis**: la página de estado del servicio ahora avisa cuando cualquier nodo de Redis supera el 80 % de su límite de memoria, y el visor de base de datos muestra qué grupos de claves crecen más rápido.

### Correcciones

- **Ejemplos de almacenamiento de la Console**: las respuestas guardadas de la Console revelaron y ayudaron a corregir un indicador de almacenamiento que mostraba erróneamente 0 de 0.
- **Enlaces de calendario de Discord dentro del límite**: las descripciones largas de eventos ya no hacen que un enlace de calendario supere el límite de 512 caracteres de las URL de botones de Discord e impida publicar el evento.

### Notas de actualización

- El panel declara ahora Node.js 22 o superior en `package.json`, igual que el egg de Pterodactyl y la CI. El actualizador automático no instala una versión en un Node.js anterior; la imagen estándar Node.js 22 del egg no se ve afectada.
- Algunas funciones de Discord necesitan Arrakis Control Bot 2.1.1 o posterior. Los bots anteriores siguen funcionando, pero no ofrecen esos comandos ni informes.
- El bote semanal del casino está desactivado por defecto. Los administradores controlan los interruptores del casino, banco, recompensas y póker; desactivarlos no interrumpe las liquidaciones ya iniciadas.

## [2.1.0] - 2026-12-15

### Mejoras

- **El chat en vivo explica por qué faltan mensajes de Discord**: cuando el bot de Discord y el panel comparten una persona de chat y `CHAT_DISCORD_BOT_FUNCOM_ID` no está configurado (o indica otro ID), los mensajes de Discord llegaban al juego pero nunca aparecían en el chat en vivo, y el registro de Chat Bridge los contaba como «ecos», igual que los mensajes propios del panel. Ahora se cuentan como **unverified Discord relays**, y Chat Bridge avisa una vez con el ajuste que los muestra. Como antes, solo se muestran los reenvíos de la identidad de bot configurada.
- **Solución de problemas del chat en vivo**: la guía del chat en vivo ahora explica que **Sent** significa que RabbitMQ aceptó el mensaje, aunque ningún jugador lo haya recibido, y remite a los pasos de la guía del bot para restaurar la persona de chat tras un borrado del servidor de juego.

### Notas de actualización

- El panel ahora declara Node.js 22 o superior en `package.json`, igual que el egg de Pterodactyl y la CI. El actualizador automático no instala una versión en un Node.js más antiguo; la imagen estándar Node.js 22 del egg no se ve afectada.

## [2.0.40] - 2026-12-14

### Nuevas funciones

- **Controla el bot de Discord desde el portal**: los administradores tienen una nueva página **Discord bot** en Admin. Muestra si el bot está en línea, su versión, su conexión con Discord, la base de datos, el puente del chat del juego, el reproductor de música y la memoria, y tiene un interruptor para cada módulo (chatbot, asistente de tickets, XP de la comunidad, asistente de sugerencias, canal de peticiones de música y honeypot). Pausar un módulo lo detiene en 15 segundos sin reiniciar, conserva sus ajustes y datos, y el bot mantiene los interruptores aunque el panel se caiga. Cada cambio requiere la verificación de administrador y queda en el registro de auditoría.
- **Paneles, anuncios y ajustes de canales para el bot de Discord**: la página **Discord bot** tiene ahora las pestañas **Panels**, **Announcements** y **Settings**. Actualiza cualquier panel del bot (o todos) cuando uno esté desactualizado o se haya borrado, escribe un anuncio y elige el canal y, si quieres, un rol a mencionar, y elige dónde publica el bot y qué roles usa en listas de los canales y roles de tu servidor en lugar de copiar ids. El bot recoge cada tarea en 15 segundos, la ejecuta una vez y la lista **Recent jobs** muestra cómo fue. Los canales y roles elegidos se aplican la próxima vez que el bot arranca; la página indica cuándo hace falta reiniciar y los propietarios tienen un botón **Restart the bot**. **Default** vuelve al valor de los ajustes del propio bot. Los roles del staff siguen solo en los ajustes del bot, y un ajuste de rol nunca puede apuntar a un rol con permisos de moderación o administración. Requiere el bot de Discord 2.0.31.
- **Agradece a quienes te apoyan en Ko-fi desde Discord**: el panel recibe ahora el webhook de pagos de Ko-fi. Cada propina, membresía, encargo o pedido de la tienda en Ko-fi se pasa al bot de Discord, que agradece a la persona en un canal en aproximadamente un minuto, con su nombre y mensaje si hizo público el pago. Los pagos privados se agradecen de forma anónima, y el correo y la dirección de quien apoya nunca se guardan.
- **Términos de servicio y política de privacidad**: dos nuevas páginas públicas, **Terms of Service** en `/terms` y **Privacy Policy** en `/privacy-policy`, cubren el panel y el bot de Discord. Explican las normas de uso de Arrakis Control, qué guardan el panel y el bot y por qué, quién más recibe datos, cuánto tiempo se conservan y los controles que tienes (exportar y borrar datos personales, el centro de privacidad, Cerrar sesión en todas partes y `/chat optout` del bot). Las preguntas van a support@crimson-skies.org o a un ticket de soporte en Discord, y los términos se rigen por la ley de Virginia Occidental. Ambas se abren sin iniciar sesión, para que la ficha de la app de Discord del bot pueda enlazarlas, y el pie de cada página las enlaza ahora.

### Correcciones

- **El botón de Ko-fi ya no tapa el final de la barra lateral**: el botón flotante **Support me** quedaba encima de los últimos enlaces de la barra lateral, como **Owner** para el staff. La barra lateral deja ahora libre la esquina inferior, así que siempre puedes desplazar su último enlace por encima del botón, y en las páginas sin barra lateral el pie deja el mismo espacio.

### Notas de actualización

- Los interruptores de módulos requieren el bot 2.0.31 o posterior. Un bot anterior sigue ejecutando todos los módulos y la página indica que aún no lee los interruptores.
- Nuevo ajuste `KOFI_VERIFICATION_TOKEN` (vacío desactiva el webhook). En Ko-fi abre **More > API > Webhooks**, pon como Webhook URL `https://<your dashboard>/api/v2/support/kofi` y copia el token de verificación en este ajuste. El bot publica los agradecimientos desde el bot 2.0.31 (`DONATION_ANNOUNCE_CHANNEL_ID`). Vuelve a importar el egg 2.0.40 en Pterodactyl para ver el ajuste en la pestaña Startup. Consulta `docs/features/kofi-donations.md`.
- Para mostrar los enlaces en la ficha de la app de Discord del bot, abre el Discord Developer Portal, elige la aplicación del bot y en **General Information** pon **Terms of Service URL** en `<APP_URL>/terms` y **Privacy Policy URL** en `<APP_URL>/privacy-policy`.

## [2.0.39] - 2026-12-13

### Nuevas funciones

- **Apoya a la comunidad en Ko-fi**: ahora hay un botón flotante **Support me** en la esquina inferior de cada página. Abre un pequeño panel de Ko-fi donde puedes dejar una propina sin salir del panel. Nunca aparece dentro de la Activity de póker en Discord.
- **Importa una base desde Discord**: el nuevo panel **Import Base** del bot envía una descarga de base o una copia de seguridad de base directamente a tu personaje vinculado, igual que la página **Copias de seguridad de bases**. El panel la convierte con las mismas piezas aprendidas y las mismas reglas, los almacenes vuelven vacíos, y la web y Discord comparten tus tres importaciones al día.

### Notas de actualización

- Nuevo ajuste `KOFI_WIDGET` (por defecto `realxkenny`): la página de Ko-fi que abre el botón, u `off` para quitarlo. Mientras está activo, la política de seguridad del sitio también permite el script, las imágenes y el panel de donaciones de Ko-fi (`storage.ko-fi.com`, `ko-fi.com`); con `off` no se permiten en absoluto. Vuelve a importar el egg 2.0.39 en Pterodactyl para ver el ajuste en la pestaña Startup; sin él se aplica el valor por defecto.

## [2.0.38] - 2026-12-13

### Mejoras

- **El convertidor de copias de seguridad de bases descarga todas las bases**: el aprendizaje automático solo exportaba tres bases cada 30 minutos, así que en un servidor concurrido la mayoría nunca se leía. Ahora descarga todas las bases del servidor y aprende sus piezas, sigue cada pocos minutos hasta que no queda ninguna y vuelve a descargar cada base 6 horas después de leerla, para captar bases modificadas y actualizaciones del juego. Una base recién colocada se detecta en pocos minutos en lugar de esperar a la siguiente pasada. Cada base se aprende en cuanto llega su descarga, así que una pasada larga nunca pierde lo ya aprendido.

### Correcciones

- **Convertir una base ya no dice «inténtalo más tarde» por piezas ya aprendidas**: cuando una descarga de base tenía piezas que el convertidor aún no había cargado, iba a leer tu base del servidor, pero solo reintentaba la conversión si esa lectura le enseñaba algo nuevo. Si tu base se había leído momentos antes, por un intento anterior o por la programación, se saltaba la lectura y rechazaba la conversión aunque ya conocía todas las piezas. Ahora siempre lo reintenta con las últimas piezas aprendidas. Cuando de verdad faltan piezas, el mensaje dice si leyó tu base y las piezas no están en ella (la descarga es de otra base, o la base cambió desde entonces) o si no pudo leer tu base en ese momento.

## [2.0.37] - 2026-12-12

### Mejoras

- **Las notas de versión del bot aparecen sin actualizar el panel**: cuando sale una nueva versión del bot, sus notas se muestran ahora en la página **Changelog**, y el bot las anuncia en Discord, unos cinco minutos después de añadirse al repositorio del panel, en lugar de esperar a la siguiente versión del panel. Desde el bot 2.0.29 las notas se añaden automáticamente cuando pasan las comprobaciones del panel. El panel solo lee de GitHub el archivo de notas del bot, nunca muestra una copia más antigua que la que trae consigo y usa su propia copia cuando GitHub va lento o no responde.

### Notas de actualización

- Nuevo ajuste `BOT_CHANGELOG_LIVE` (por defecto `true`). Ponlo en `false` para mostrar solo las notas del bot incluidas en cada versión del panel. El panel lee el archivo público `docs/changelog/bot.md` de `main` de este repositorio en api.github.com como mucho cada cinco minutos, usando `ROADMAP_GITHUB_TOKEN` si está definido. Vuelve a importar el egg 2.0.37 en Pterodactyl para ver el ajuste en la pestaña Startup; sin él se aplica el valor por defecto.

## [2.0.36] - 2026-12-12

### Nuevas funciones

- **Nieve por Navidad**: mientras están puestas las luces de Navidad (del 1 al 30 de diciembre, hora del Este) cae una nieve suave por todas las páginas del panel, en dos capas que se desvían un poco al caer. Nunca estorba: puedes hacer clic a través de ella, queda bajo los menús y ventanas emergentes, y se detiene con las luces el 31 de diciembre cuando llega el aspecto de Año Nuevo. No hay nieve si tu dispositivo pide reducir el movimiento, ni al imprimir.
- **Rastros de gusanos de arena en el mapa en vivo**: cada gusano deja ahora un rastro de por dónde ha pasado en los últimos cinco minutos, que se desvanece con el tiempo, para que veas hacia dónde va. Un gusano que se sumerge conserva un rastro discontinuo hasta que se desvanece. Haz clic en un gusano para ver su velocidad actual y cuánto se ha seguido. El rastro empieza al abrir el mapa y se mantiene si sales del mapa y vuelves en la misma pestaña.
- **Los gusanos se deslizan en lugar de teletransportarse**: los gusanos se mueven ahora suavemente por el mapa entre actualizaciones en lugar de saltar cada dos segundos. Con movimiento reducido siguen moviéndose a saltos.
- **Especia por sector en el mapa del Desierto Profundo**: el mapa en vivo del Desierto Profundo tiene una nueva lista **Spice by sector** junto a las capas. Muestra cada sector con campos de especia activos ahora mismo y cuántos campos grandes, medianos y pequeños tiene, el más rico primero, y se actualiza con el mapa. Las posiciones vienen de los ids de campo decodificados de la Console y no siempre son exactas, por eso la lista va por sector. El bot puede mencionar un rol cuando florece un nuevo campo grande (bot 2.0.28, `SPICE_ALERT_ROLE_ID`); lee el nuevo feed `GET /api/v1/bot/spice` (solo ids de campos activos, sectores y tamaños, de la misma lectura del mundo cada 30 segundos que usa el portal).
- **Las páginas se actualizan solas**: las clasificaciones de PvP, Tiempo de juego, Hielo procesado, Mejores constructores y Salón de la fama, además de Bases, Vehículos, Personaje, Almacén, Historial del Landsraad y Expediciones, vuelven a leer sus datos cada minuto mientras están abiertas, y el Calendario y los Eventos de la comunidad cada dos minutos, como ya hacía el Portal. Los números nuevos aparecen sin recargar, y lo que estabas escribiendo o tenías abierto se queda igual. Una pestaña en segundo plano no hace peticiones y se pone al día en cuanto vuelves.
- **Banco de jugador**: una nueva página **Bank** en **Assets** donde puedes guardar Solaris y objetos de tu personaje y recuperarlos cuando quieras. Deposita Solaris u objetos de tu mochila (parte de una pila o la pila entera) y retíralos después; el equipo conserva su calidad, desgaste y aumentos. Tu personaje debe estar desconectado mientras lo usas, porque si no el juego sobrescribiría el cambio, y los objetos retirados aparecen la próxima vez que entres. Cada movimiento se comprueba con el servidor del juego, nunca se envía dos veces, y todo lo que el juego no confirma espera a un administrador en **Solaris transfers** en lugar de suponerse. El banco está desactivado hasta que un administrador lo active.
- **Banco en Discord**: `/bank balance` del bot muestra tus Solaris, objetos guardados y transferencias recientes, y `/bank withdraw` envía Solaris o un objeto a tu personaje mientras estás desconectado, con las mismas comprobaciones que la página Bank. Requiere el bot 2.0.28.
- **Reportes de jugadores desde Discord**: los miembros pueden reportar tramposos y griefers al staff en Discord (bot 2.0.28), desde el panel de tickets o haciendo clic derecho en un miembro. El staff revisa el reporte allí con el PvP registrado del personaje reportado, y el veredicto que anota (medida tomada, advertencia, ninguna norma incumplida, pruebas insuficientes o duplicado) llega al registro de auditoría como **Player report**. Cuando el reporte nombraba a un miembro de Discord, también aparece en el historial de ese miembro en la página Miembros con el resultado, la nota del staff y quién lo revisó. Anotar un veredicto nunca sanciona a nadie; baneos y aislamientos siguen siendo acciones aparte.
- **Comercia con otros jugadores**: la página **Bank** tiene un nuevo panel **Trade with another player**. Elige Solaris y objetos de tu banco y crea un intercambio, luego comparte su código de un solo uso con el otro jugador. Este introduce el código, ve exactamente lo que ofreces y elige qué da a cambio, y el intercambio solo se completa cuando aceptas su parte. Todo lo ofrecido queda retenido en cada banco hasta que el intercambio se completa, se cancela o caduca a las 24 horas, así que no se puede retirar ni ofrecer dos veces, y cualquiera de los dos puede echarse atrás hasta que aceptas. Los intercambios mueven cosas entre los dos bancos sin tocar el juego, así que nadie tiene que desconectarse, y nada puede enviarse dos veces ni perderse a medias. Los intercambios siguen el interruptor del banco.
- **Banco de clan**: una nueva pestaña **Bank** en **My Guild** da a cada clan una cámara compartida para Solaris y objetos. Cualquier miembro puede mover Solaris u objetos de su propio banco a ella, y el Líder y los Oficiales del clan pueden sacar de ella a su propio banco. Los miembros piden lo que necesitan con una solicitud, y un Líder u Oficial la aprueba (llega al banco del miembro al instante) o la rechaza con un motivo. Cada depósito, retirada y solicitud aprobada queda en un registro que indica quién movió qué, cuándo y por qué, para que todo el clan vea a dónde fue la cámara. El equipo conserva también en el banco de clan su calidad, desgaste y aumentos. Un clan no puede disolverse mientras su banco contenga algo. Se abre y se cierra con el banco de jugador.

### Mejoras

- **Cuenta atrás del borrado del martes**: el Desierto Profundo se borra dos veces por semana, así que la tarjeta **Field conditions** del Portal cuenta ahora también hasta el reinicio del servidor del martes a las 4:00 AM hora del Este, que lo borra por segunda vez, junto al borrado semanal del Desierto Profundo.
- **Cuenta atrás del reinicio en el mapa**: la fila de datos del mapa en vivo muestra ahora una cuenta atrás hasta el próximo reinicio diario del servidor a las 4:00 AM hora del Este, en la Cuenca de Hagga y el Desierto Profundo. En el reinicio del martes indica que también borra el Desierto Profundo. El bot también puede mencionar un rol antes de cada reinicio (bot 2.0.28).
- **Ajustes de sonido**: el panel de sonido es más ancho y fácil de leer. Los interruptores muestran claramente si están activados, los deslizadores se rellenan al subirlos, el mezclador de volumen y los ajustes del crupier están en dos columnas, y el selector de voz del crupier encaja con el resto del panel.
- **Quién gana el Landsraad**: la tarjeta del Landsraad muestra un banner con la casa que más casas ha ganado este mandato y por cuánto. Cambia sola cuando la otra casa toma la delantera e indica cuando están empatadas.
- **Save current settings as activity** está ahora en la fila **Your portal** con los demás botones de diseño, en lugar de sola encima.
- **Vehículos**: las imágenes de los vehículos son más grandes sobre un escenario iluminado, las tarjetas llenan toda la fila sin hueco tras un número impar de vehículos, el combustible aparece como porcentaje con la cantidad del depósito al lado, un vehículo con su nombre por defecto ya no lo repite debajo, y el propietario está junto a **Plan a task**. La cabecera resume la flota: vehículos, estado medio y cuántos van cortos de combustible.
- **Paleta de comandos**: la paleta Ctrl+K se abre cerca de la parte superior con un gran campo de búsqueda, y agrupa los destinos por su sección de menú (Assets, World, Community, etc.) con un icono, una línea de descripción y el submenú donde están. Navegación y Búsqueda de objetos están en un pequeño selector junto al título, y las teclas para moverse, abrir y cerrar aparecen abajo en lugar de un párrafo de ayuda.
- **Menús de notificaciones y cuenta**: cada fila empieza ahora con la misma casilla de icono y se alinea igual, **Character profile** gana una descripción como las demás filas, el menú de cuenta muestra arriba quién ha iniciado sesión y **Sign out** encaja con las filas de encima.
- **Appearance studio**: los temas se muestran como tarjetas con una franja de color completa, cinco por fila en pantallas anchas, el cambio entre biblioteca y colores propios es un control segmentado, el tema aplicado lleva una marca, y los paneles tienen las esquinas redondeadas más suaves del resto del panel.
- **Server config**: cada grupo de ajustes es su propia tarjeta, y las tarjetas llenan la página en dos columnas (tres en pantallas ultrapanorámicas). El valor de cada ajuste está justo junto a su nombre, los ajustes cambiados se destacan con su valor por defecto debajo, y la barra de búsqueda indica cuántos ajustes hay listados y cuántos difieren del valor por defecto.
- **Nueva escena de inicio de sesión**: la página de inicio de sesión tiene un nuevo fondo, un atardecer original en el desierto con dos lunas, agujas de roca ante el sol poniente y un ornitóptero en el resplandor, dibujado para Arrakis Control. Llena las pantallas ultrapanorámicas y mantiene las lunas a la vista en los móviles.
- **Los ejemplos compartidos de la API del bot se comprueban cada día**: el workflow Updater Sync compara ahora también los ejemplos de contrato de la API del bot de `tests/fixtures/bot-api/`, archivo por archivo, con la copia del repositorio del bot, junto al updater compartido. Se ejecuta a diario, en los pushes a `main` que cambian cualquiera de las carpetas y en las pull requests que las tocan, y falla cuando las copias difieren, para que el panel y el bot ya no puedan pasar cada uno sus pruebas de contrato contra un contrato distinto. Una pull request pasa mientras una pull request abierta del bot lleve la copia idéntica. `npm run updater:sync:check` ejecuta la misma comprobación en local (añade `-- <bot-checkout>` para comparar con un checkout).
- **Los datos desactualizados parpadean en amarillo**: cuando una clasificación muestra una lectura antigua mientras se obtiene otra más nueva, su indicador de estado se vuelve amarillo y parpadea (**Refreshing**, **Refresh delayed** o **Cached**) en lugar de quedarse en gris, para que los números viejos no pasen por actuales. Vuelve a un **Current** verde fijo en cuanto llega la nueva lectura. Con movimiento reducido el indicador se queda amarillo sin parpadear. Las clasificaciones de PvP, Tiempo de juego, Hielo procesado y Mejores constructores también muestran **Refreshing** en lugar de **Current** mientras su lectura está desactualizada.
- **Edades en horas y días**: «Updated 768 minutes ago» ahora es «Updated 12 hours 48 minutes ago».
- **Los récords de mazmorras se revisan antes**: mientras viene una lectura de mazmorras más nueva, la página comprueba cada minuto en lugar de cada cinco, para que los récords nuevos aparezcan poco después de llegar.

### Correcciones

- **Show all se queda abajo**: en la página Personaje, abrir **Show all** en Personalizaciones muestra ahora toda la lista de una vez con **Show less** debajo, en lugar de poner el botón entre la primera docena y el resto.
- **Sin nota de sectores en la Cuenca de Hagga**: la tarjeta **Field conditions** del Portal ya no dice «Sector coordinates were not reported» para la Cuenca de Hagga, que no tiene sectores. La nota sigue apareciendo en el Desierto Profundo cuando faltan sus sectores.
- **Nombres de Discord con dos puntos**: en el chat en vivo, un mensaje reenviado desde Discord por alguien cuyo nombre visible contiene dos puntos y un espacio (como `Shai: Hulud`) mostraba solo la parte anterior a los dos puntos como nombre y el resto al principio del mensaje. Con el bot 2.0.28 o posterior se muestra el nombre completo (`Shai:Hulud`) y el mensaje tal como se escribió. Los mensajes reenviados por bots anteriores se siguen cortando en los primeros dos puntos, porque la línea en sí no distingue un nombre de un mensaje.
- **Clasificación de Solaris atascada en «A refresh is on the way»**: un recorrido completo de Solaris lee tres o más rutas de la Console por personaje, así que en un servidor concurrido podía durar mucho más que su franja de tres minutos y la clasificación podía pasarse horas anunciando una actualización. Ahora un recorrido se detiene a los dos minutos y guarda lo leído; los personajes no alcanzados conservan su último saldo hasta que otro recorrido llegue a ellos (el orden se baraja cada vez, así que todos se alcanzan en pocos recorridos). Los personajes en el juego se siguen releyendo cada 30 segundos. Una actualización pendiente mucho más de lo habitual ahora dice **Refresh delayed** en lugar de prometer una.
- **Una actualización que nunca termina se abandona**: cualquier lectura compartida (clasificaciones, hoja de ruta, historial del Landsraad y otras) cuya actualización en segundo plano siga en marcha tras cuatro veces su límite de tiempo se abandona, para que la siguiente petición empiece una nueva en lugar de esperar para siempre.

### Notas de actualización

- **El banco de jugador está desactivado por defecto**: pon `BANK_ENABLED=true` (Pterodactyl: **Player Bank Enabled**) para abrirlo, después de probarlo en un servidor de pruebas. Lee antes `docs/features/bank.md`. El equipo cuya fila de inventario no informa de sus aumentos no se puede depositar.

## [2.0.35] - 2026-12-12

### Mejoras

- **La barra de direcciones muestra solo el nombre del sitio**: cada página del panel muestra ahora solo la dirección del sitio (`/`) en la barra de direcciones, en lugar de la dirección propia de la página como `/vehicles` o `/guild?tab=operations`. Recargar vuelve a abrir la página en la que estabas, y los botones Atrás y Adelante del navegador siguen recorriendo las páginas visitadas. Los enlaces y marcadores antiguos siguen abriendo esa página. Como ya no se muestra la dirección propia de la página, no puedes copiarla de la barra para compartirla; los botones de compartir de la página (como las tarjetas de jugador y de rescate) siguen dando un enlace completo.
- **Una página Personaje más ordenada**: los paneles se reparten ahora por igual en dos columnas (tres en pantallas ultrapanorámicas), así que una columna ya no baja mucho más que la otra. Las personalizaciones muestran la primera docena con **Show all** para el resto, y las etiquetas de Journey van con mayúscula (**Story**, **Codex**).
- **Escenario de avatar**: la página Personaje tiene un escenario de retrato para tu personaje, preparado para un modelo 3D de tu personaje con la ropa equipada en una actualización futura. Hasta entonces muestra una silueta con tu nombre, nivel y clan.
- **Cuadrículas de estadísticas más limpias**: bloques como **Vitals & progression**, **Survival** y **Combat & activity** están ahora en bandejas redondeadas con el borde de su tarjeta, sin la franja más clara que parecía una sombra suelta en su lado derecho.
- **Progresión, Tareas personales y vistas de actividad**: las tres tarjetas del resumen de progresión comparten fila en pantallas anchas, los filtros de tareas están juntos en una bandeja, y el editor de vistas de actividad pone la lista de widgets junto a la bandeja de entrada y los filtros de tareas. Opciones de menú como **All**, **Open** y **Task** van con mayúscula.
- **Historial del Landsraad**: el resumen de cada mandato llena su fila sin bloques grises de relleno, muestra una barra de progreso de casas decididas y lista las casas tras un claro interruptor **Houses**. El fondo de decretos muestra los nombres completos con insignias de estado de color, da a los decretos sin imagen un símbolo de pergamino en lugar de un recuadro vacío y se mantiene visible mientras recorres los mandatos.
- **Ayuda entre jugadores**: las tarjetas de voluntarios y de peticiones están alineadas, las peticiones de ayuda usan todo el ancho, las categorías van con mayúscula (**Getting started**) y los estados de las peticiones usan las insignias de color (ámbar mientras están abiertas, verde en curso o resueltas, rojo si se cancelan).
- **Selector de idioma**: el selector de idioma del pie tiene un poco más de espacio y una etiqueta más sencilla.

### Correcciones

- **Publicar una petición de ayuda**: tras publicar, el formulario **Request help** se vacía ahora, en lugar de conservar tu texto y mostrar un mensaje de error sobre las tarjetas.
- **Sonidos de navegación**: desde la 2.0.34 el detector de clics de los ajustes de sonido podía detenerse en los enlaces de navegación del panel, así que el sonido de navegación no sonaba.

### Notas de actualización

- Con suerte, el último push de esta noche ❤️

## [2.0.34] - 2026-12-12

### Mejoras

- **La navegación se queda en el panel**: la barra lateral, la barra superior, los menús, las pestañas de sección (como las del clan y el Portal) y los resultados de la paleta de comandos ya no ofrecen la opción **Abrir enlace en una pestaña nueva** del navegador, y el clic central o arrastrarlos no hace nada. Haz clic o pulsa Intro para moverte entre páginas como antes. Los enlaces dentro de las páginas, como la invitación de Discord o los enlaces de GitHub de la hoja de ruta, siguen siendo enlaces normales.
- **Bot 2.0.27 en la página Bot releases**: la copia de las notas de versión del bot en el panel incluye ahora el bot 2.0.27, así que sus notas aparecen en **Bot releases** y en el anuncio de versión del bot.

## [2.0.33] - 2026-12-12

### Mejoras

- **Los puntos de En vivo y En línea parpadean en verde**: el punto del marcador **Live** del Portal, la insignia **Online** de tu tarjeta de personaje, el indicador de jugadores **Online** del mapa en vivo y cualquier otra insignia de estado verde (como **Paid**, **Ready** o **All clear**) laten ahora suavemente para que veas de un vistazo que están al día. Las insignias rojas y ámbar se quedan quietas, y nada se mueve si tu dispositivo pide reducir el movimiento.
- **Estados vacíos y no disponibles más claros**: cuando una clasificación o lista aún no tiene nada que mostrar, o no se puede contactar con la consola del juego, el mensaje aparece ahora centrado en su tarjeta bajo una pequeña marca (roja cuando algo no está disponible), en lugar de una sola línea de texto en un recuadro vacío. Esto cubre las clasificaciones de Solaris, PvP, Tiempo de juego, Hielo procesado, Constructores y Salón de la fama y otras listas con el mismo mensaje.
- **El Portal es la dirección de inicio**: el Portal se abre ahora en la raíz del sitio (`/`) en lugar de `/portal`. Los enlaces `/portal` antiguos, los marcadores y las publicaciones de Discord siguen funcionando y llevan a la raíz. A los visitantes sin sesión se les pide iniciar sesión y volver al Portal, e iniciar sesión sin una página a la que volver abre ahora directamente el Portal en lugar de pasar por la dirección antigua.
- **Los enlaces se quedan en la misma pestaña**: los enlaces del panel, incluida la invitación de Discord, los enlaces del calendario, de las tarjetas de jugador y los de GitHub de la hoja de ruta, se abren ahora en la misma pestaña en lugar de una nueva.
- **Una página Estado del servicio más ordenada**: cada servicio está en su propia tarjeta, y los días sin comprobaciones son marcas cortas y tenues, para que destaquen los días realmente registrados. Los historiales de juego y vistas de calendario vacíos usan el mismo estado vacío centrado que las clasificaciones.
- **Más páginas se van rellenando al cargar**: **My guild**, **Community events**, **Progression** y la **Solaris Exchange** muestran su título enseguida con contornos donde irá el contenido, y se rellenan según llega cada lectura. En la Solaris Exchange las tablas aparecen al instante y tu cartera y las rondas recientes cargan por su cuenta.

### Correcciones

- **Una API de la Console lenta ya no aparece como degradada**: algunas consultas a la API de la Console tardan normalmente de 5 a 6 segundos, y la página **Service status** las contaba como degradadas y las coloreaba de ámbar. Una respuesta correcta aparece ahora como **Operational** con su tiempo al lado, y la comprobación espera hasta 20 segundos antes de dar la Console por inaccesible. Los días anteriores conservan los colores con que se registraron.
- **El punto del marcador Live vuelve a ser verde**: desde la 2.0.32 el punto del marcador **Live** del Portal salía gris en lugar de verde.

## [2.0.32] - 2026-12-12

### Mejoras

- **En línea o desconectado de un vistazo**: la tarjeta de personaje del Portal muestra tu estado como insignia, verde cuando estás en línea y roja cuando estás desconectado. La casilla **Character** en **De un vistazo** colorea su estado de la misma forma.

## [2.0.31] - 2026-12-12

### Mejoras

- **Un panel Field conditions más sencillo**: el panel **Field conditions** del Portal ya no muestra una hora **Last reading** aparte, ya que el marcador **Live** indica lo reciente que es la lectura. La cuenta atrás **Deep Desert wipe in** y su fecha están ahora centradas en su propio recuadro con una cuenta atrás más grande.

## [2.0.30] - 2026-12-12

### Mejoras

- **Las páginas usan toda la pantalla en monitores anchos y ultrapanorámicos**: la barra superior, las pestañas de sección y el contenido ocupan ahora todo el espacio junto a la barra lateral en cualquier anchura, con los mismos márgenes, en lugar de quedarse cortos y dejar una franja vacía a la derecha.
- **El mapa en vivo llena su marco en pantallas grandes**: el marco del mapa ocupa todo el ancho de la página y el mapa lo cubre de borde a borde. En pantallas ultrapanorámicas el marco se limita a la altura de la ventana para que ya no se salga por abajo; arrastra para ver el resto. La pantalla completa sigue mostrando todo el mapa.
- **Un nuevo banner del Portal**: la franja tras **Your world at a glance** es ahora una amplia escena de desierto al atardecer dibujada para ella, que se ve nítida en pantallas de 2560 y 3440 píxeles en lugar de estirar la imagen de inicio de sesión.
- **Un formulario de subida de bases más ordenado**: las etiquetas y el botón de archivo del formulario de subida de bases usan los mismos estilos que el resto del panel.
- **Bot 2.0.26 en la página Bot releases**: la copia de las notas de versión del bot en el panel incluye ahora el bot 2.0.26, así que sus notas aparecen en **Bot releases** y en el anuncio de versión del bot.

## [2.0.29] - 2026-12-11

### Nuevas funciones

- **El bot puede comprobar sus roles de staff con el panel**: un nuevo feed solo para el bot, `GET /api/v1/bot/staff-roles`, comparte los ids de rol de Discord de los niveles propietario, administrador y moderador (nunca ids de usuarios propietarios ni permisos del panel). El bot 2.0.26 lo lee al arrancar y avisa cuando uno de sus roles de staff no da acceso al panel.

### Mejoras

- **Una sola guía de roles de staff para el bot y el panel**: **Administración › Staff roles** muestra cómo se corresponden los seis roles de staff del bot con los tres niveles del panel, con un `.env` de ejemplo para ambos.

### Notas de actualización

- Para asignar tu staff, añade el `OWNER_ROLE_ID` del bot a `OWNER_DISCORD_ROLE_IDS`, sus roles de administrador jefe y administrador a `ADMINISTRATOR_DISCORD_ROLE_IDS`, y sus roles de moderador sénior y moderador a `MODERATOR_DISCORD_ROLE_IDS`. El staff en prueba queda fuera del panel salvo que lo añadas. Consulta `docs/administration/staff-roles.md`.

## [2.0.28] - 2026-12-11

### Nuevas funciones

- **Comprueba la clave de API de la Console desde la página de administración**: **Administración › Convertidor de copias de seguridad de bases** tiene un nuevo panel **Console API key** que enumera los tres permisos que necesitan las copias de seguridad de bases y un botón **Check the key**. Pregunta a la Console por cada permiso sin exportar ni importar nada y muestra cuáles están concedidos, cuáles faltan y si la Console es demasiado antigua para tener la ruta.

### Mejoras

- **Una página de inicio del Portal más ordenada**: el selector **Hagga Basin** / **Deep Desert** es un control claro de dos botones, y las tarjetas de **De un vistazo** quedan en una fila uniforme en pantallas anchas. La barra del **Landsraad** muestra una casilla por casa, así que un mandato sin casas decididas se ve como casillas vacías, y **Acciones rápidas** ahora tiene espacio encima y sus tres columnas alineadas.
- **Una página de mantenimiento de bases más clara**: **Info de bases › Mantenimiento de bases** se renueva. El gráfico de agua de cada base empieza ahora con el nivel actual, la tendencia de consumo y la hora estimada de alerta, tiene un eje de tiempo y una línea de alerta con etiqueta, y muestra la hora y el nivel de una lectura al pasar el cursor, tocar o usar las flechas. Las lecturas desconocidas son una banda discreta en lugar de filas de signos de interrogación, los huecos aparecen rayados, y una base sin lecturas utilizables lo indica en lugar de dibujar un gráfico vacío. La bandeja de cuidado cuenta los avisos por prioridad, y **Actualizar lecturas** está junto al ajuste de MD de Discord.

### Correcciones

- **Los rechazos nombran el permiso exacto que falta**: cuando la Console rechaza una lista de bases, una exportación de base o una importación con HTTP 403, la página de administración y el registro nombran ahora el permiso que falta (por ejemplo `HTTP 403 (missing bases:export-backup)`) y explican cómo configurar la clave. Los miembros siguen viendo solo que las importaciones aún no están permitidas.
- **Una Console antigua ya no se muestra como permiso que falta**: una Console que no conoce la ruta de exportación de copias de seguridad de bases también responde 403. Esa respuesta ahora dice «actualiza la Console» en lugar de pedirte que cambies la clave.
- **Actualización del egg en Pterodactyl 2.0**: el actualizador ya no intenta la importación de eggs de Pelican en un panel Pterodactyl 2.0, que respondía `405`. Ahora actualiza el egg mediante la Admin API de Pterodactyl 2.0 cuando `PTERODACTYL_CLIENT_KEY` pertenece a un administrador root (o con `PTERODACTYL_ADMIN_USER` y `PTERODACTYL_ADMIN_PASSWORD`), y si no, indica una vez por versión cómo importar el egg a mano.

### Notas de actualización

- La clave necesita `bases:read` además de `bases:export-backup` y `bases:import-backup`. Una lista **Custom** en **Bases** no añade `bases:read` por sí sola, así que comprueba que sigue marcado (al pasar de Read+write se mantiene marcado). **Read+write** por sí solo nunca basta. Después pulsa **Check the key** en **Administración › Convertidor de copias de seguridad de bases** para confirmarlo.

## [2.0.27] - 2026-12-09

### Correcciones

- **El convertidor de copias de seguridad de bases dice por qué no pudo aprender de una base**: el aprendizaje automático contaba como aprendida cada base que intentaba, aunque la Console se negara a exportarla, así que **Administración › Convertidor de copias de seguridad de bases** podía mostrar «3 de 37 bases aprendidas» sin haber aprendido nada. Ahora solo cuentan las bases que de verdad llegaron al convertidor, y cada base que no se pudo exportar aparece con su motivo (a la clave de API de la Console le falta el permiso, la base no tiene dueño, la exportación tardó demasiado o era demasiado grande, la Console no respondió). Una base fallida se vuelve a intentar tras 6 horas (un día si no tiene dueño) en lugar de bloquear a las demás, y **Aprender de una base activa** también indica el motivo.
- **Se puede aprender de bases grandes**: las exportaciones de bases grandes con el almacenamiento lleno se cortaban a 16 MiB y solo tenían 1 minuto. Ahora pueden ocupar hasta 256 MiB y tardar hasta 5 minutos.
- **La página de administración muestra lo que respondió la Console**: en **Administración › Conversor de copias de bases** aparece **Lo que respondió la Console**, con el estado HTTP, el código y el mensaje de la Console de las últimas exportaciones fallidas (también en el registro), para rastrear un rechazo aunque la clave ya tenga los permisos correctos.

### Notas de actualización

- La Console nunca permite que un nivel de Lectura o Escritura en **Bases** exporte o importe copias de seguridad de bases. En la Console, en **Settings › API keys**, edita la clave del panel, pon **Bases** en **Custom** (conserva lo que ya tiene) y marca `bases:export-backup` y `bases:import-backup`. El aprendizaje empieza de nuevo con el recuento nuevo en la siguiente ejecución.

## [2.0.26] - 2026-12-09

### Correcciones

- **Los nodos de recursos vuelven a verse en el mapa del Desierto Profundo**: en el mapa en vivo del Desierto Profundo, los nodos de recursos y otros marcadores se dibujaban detrás del terreno, así que no se podían ver ni pulsar. Ahora los marcadores quedan siempre por encima del terreno, la cuadrícula de sectores, las zonas PvP, las zonas de peligro y los contornos de regiones en todos los mapas en vivo, y la ventana emergente abierta de un marcador queda por encima de los marcadores cercanos.

## [2.0.25] - 2026-12-09

### Nuevas funciones

- **El convertidor de copias de seguridad de bases aprende solo**: ya nadie tiene que enseñarle a mano nuevas piezas de construcción. Cada 30 minutos el panel exporta algunas bases desde la Console, primero las que nunca ha aprendido y después las que aprendió hace más tiempo, y aprende los nuevos tipos de piezas y objetos y la versión actual del juego. Cuando conviertes una base con piezas que aún no conoce, las aprende al momento de tu propia base y lo vuelve a intentar, y cuando el juego se actualizó y el servidor rechaza una importación por la versión antigua, aprende la nueva versión de una base activa y envía la importación una vez más. **Administración › Convertidor de copias de seguridad de bases** muestra de cuántas bases ha aprendido y los últimos tipos añadidos; aprender de una base a mano sigue funcionando ahí.
- **Sube una copia de seguridad real de tu base y conserva tus cofres**: **Copias de seguridad de bases** ahora también acepta un archivo de copia de seguridad de base (`…_base-backup_….json`), no solo una descarga de base. La base se reconstruye con las piezas y posiciones de la copia, con los cofres de almacenamiento, cisternas y demás contenedores colocados de nuevo pero vacíos, así que nunca se copia ningún objeto. Como la copia los registra, el tótem mira hacia el lado correcto y la reclamación de terreno conserva su centro original. Solo se envía la distribución al panel, así que incluso una copia llena de objetos se sube rápido.
- **Bases más grandes**: se aceptan descargas y copias de seguridad de bases de hasta 64 MiB (antes 8 MiB), y una base puede tener hasta 50.000 piezas de construcción y 10.000 objetos colocados. Una copia reconstruida que supere el límite de importación de 32 MiB del servidor se puede seguir descargando.

### Notas de actualización

- `BASE_BACKUP_AUTO_LEARN_MINUTES` (por defecto `30`, `0` desactiva la programación) fija cada cuánto aprende el convertidor. Para aprender, la clave de API de la Console necesita `bases:export-backup`, igual que al aprender a mano.

## [2.0.24] - 2026-12-08

### Nuevas funciones

- **Arrakeen y Harko Village se parecen a los demás mapas en vivo**: los mapas de los Social Hubs ahora usan el mismo diseño que la Cuenca de Hagga, el Desierto Profundo y Polar Sink. Se abren con la fila de título **Live map**, el interruptor **Auto-refresh** y **Refresh**, los botones **Map view** para cada mapa y una fila **Overview** con cuántos marcadores se ven, cuántos puntos de interés tiene el hub, el zoom y si tu personaje está en el hub. Junto al mapa, **Search map** busca vendedores, entrenadores, lugares y contratos por nombre, y **Layers** lista tu personaje y las **Locations**, **Services and trainers** y **Contracts** del hub, cada uno con un recuento, su icono y una casilla (tus elecciones se guardan por mapa). Los contratos empiezan ocultos para que el hub sea legible; márcalos en **Layers** para mostrarlos. Sobre el mapa están los botones **Zoom in**, **Zoom out** y **Fit map** y el control deslizante de zoom; arrastra para desplazarte y usa la rueda del ratón para hacer zoom. Vendedores, el Banco del Gremio, la Bolsa de CHOAM, el Consulado Imperial, el Dojo de Duncan, el taxi y los representantes de las casas usan ahora los iconos de mapa de la RedBlink Console, tu personaje el mismo icono de jugador que en los otros mapas, y pasar por encima o hacer clic en un marcador abre la misma ventana emergente que en los mapas en vivo.
- **Imágenes de objetos más ligeras de la última RedBlink Console**: todas las imágenes de objetos (2.504) se actualizaron desde RedBlink Console v1.4.76, que las incluye como imágenes de 256 colores. Se ven igual, pero ahora ocupan unos 32 MB en lugar de 112 MB, así que las páginas de almacén, mercado y personaje cargan sus imágenes más rápido y la descarga del panel es unos 80 MB más pequeña.
- **Paneles de moderador, administrador y propietario**: el staff tiene ahora tres niveles, propietario, administrador y moderador, y un nivel superior tiene todas las herramientas de los inferiores. El staff ve una nueva sección **Staff** al final de la barra lateral (y en el menú del móvil) con **Moderation**, **Administration** y **Owner**, cada una con sus páginas como pestañas. El acceso se sigue comprobando con Discord en cada página y acción, y todo lo que cambia el acceso de alguien te pide primero confirmar que eres tú (un inicio de sesión reciente o un código de tu app de autenticación). Cada acción del staff se escribe en el registro de auditoría.
- **Panel de moderación**: los moderadores tienen un panel con los miembros aislados o baneados, la actividad reciente del staff y la configuración en dos pasos, junto a Moderator cases y Marketplace moderation. La nueva página **Members** busca a un miembro por su ID de usuario de Discord y muestra su nombre en el servidor, su nivel de staff, si tiene cuenta en el panel y su acceso. Los moderadores pueden llevar notas privadas de staff sobre un miembro, **aislarlo del panel** de 1 hora a 7 días con un motivo, retirarlo o **cerrar su sesión en todas partes**. Un aislamiento cierra la sesión del miembro al instante y le impide entrar hasta que termine; nunca toca Discord ni el juego. El staff solo puede actuar sobre miembros por debajo de su nivel.
- **Un panel de administración más completo**: los administradores tienen todo lo de los moderadores, más **Site controls**: un banner de anuncio en la parte superior de cada página (información o advertencia, visible hasta quitarlo o de 1 hora a 1 semana) y un **modo de mantenimiento**, que muestra tu mensaje a los miembros en lugar de las páginas con sesión mientras el staff sigue trabajando. Una página **Audit log** con búsqueda filtra inicios de sesión, rechazos y acciones del staff por evento, miembro y resultado, y los administradores pueden **banear** a un miembro del panel sin fecha de fin. Health, transferencias de Solaris, premios semanales, el conversor de copias de bases y las copias de Redis son ahora pestañas de la misma sección.
- **Panel de propietario**: los propietarios tienen todo lo de los administradores, más un panel de quién es staff con una puntuación de seguridad, una página **Staff** para dar o quitar acceso de moderador y administrador del panel a un miembro sin rol de Discord, y una página **Security** para exigir una app de autenticación en cada acción del staff, poner las herramientas del staff en **bloqueo de emergencia** (solo los propietarios conservan el acceso hasta desbloquear), cerrar la sesión de todo el staff concedido por el panel y descargar el registro de auditoría.
- **Paneles del staff**: las páginas Moderation, Administration y Owner se abren con un panel completo al estilo de la Console. El **panel de Moderador** muestra casos abiertos, sin asignar y los más antiguos, casos nuevos de esta semana, miembros restringidos, anuncios ocultos, la cola de casos (los más antiguos primero), casos abiertos por tipo, un gráfico de 14 días de casos nuevos y actividad del staff, y las acciones recientes del staff. El **panel de Admin** añade los jugadores conectados ahora con los picos de hoy y de esta semana y un gráfico de 24 horas, cada comprobación del estado de servicios con su disponibilidad en 30 días, los cambios de estado recientes, si el bot está informando, inicios de sesión y rechazos por hora, la mezcla de eventos de auditoría, la memoria del panel, el retraso del bucle de eventos, los errores externos y los procesos en segundo plano, los Solaris en circulación con los personajes más ricos, y cuántas transferencias y premios semanales esperan a un administrador. El **panel de Propietario** añade una puntuación de seguridad sobre 100 con una lista de lo que corregir, la plantilla del staff (y si cada persona sigue en el servidor de Discord), los roles de staff por nivel, la actividad del staff por día y por persona, las acciones del staff rechazadas y qué funciones opcionales están activadas (nunca sus valores). Cada panel termina con un lanzador de cada herramienta de tu nivel, y su pestaña en la barra lateral se llama ahora **Dashboard**. Una fuente lenta o no disponible muestra una nota en lugar de retrasar la página.
- **Cifras del bot en los paneles del staff**: con el bot 2.0.24, el **panel de Moderador** muestra los tickets de Discord abiertos y sin reclamar, los tickets por día y por categoría, el tiempo mediano para cerrar uno, las capturas del honeypot y las solicitudes de staff en espera. El **panel de Admin** muestra los miembros de Discord y cuántos están conectados, mensajes archivados por día, tickets abiertos, sugerencias, sorteos en curso, miembros con niveles, recordatorios pendientes y salas de voz privadas. El bot solo envía números, cada 5 minutos, a la nueva ruta de API del bot `POST /api/v1/bot/stats` (el mismo `BOT_API_TOKEN` que su aviso de estado). Un panel indica cuándo el bot aún no los ha enviado o ha dejado de hacerlo.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **El cuidado de las bases se revisa solo**: ya no tienes que abrir **Base upkeep** para mantenerlo al día. El panel revisa por su cuenta el agua y la autonomía del generador de las bases de cada miembro con sesión iniciada cada 30 minutos aproximadamente, así que la bandeja de cuidados está lista en cuanto la abres (pulsa **Refresh readings** para una lectura inmediata), y el gráfico del historial de agua también se completa entre visitas. Si el agua o la autonomía del generador de una base baja a tu nivel de alerta (10 % de agua y 24 horas de generador, o tus propios niveles de **Base plans**), el bot de Discord te envía un MD diciendo qué base necesita agua o combustible y cuándo se espera que se agote el generador, y otro más si se vuelve crítico. Nada se repite hasta que la base se haya rellenado. Desmarca **Send me a Discord DM when water or generator runtime gets low** en la bandeja de cuidados para desactivar los MD.
- **Alertas de precio del mercado por MD de Discord**: las alertas de precio de la lista de seguimiento del **Market planner** ya no esperan a que revises los anuncios. El panel revisa cada 10 minutos aproximadamente el precio de venta más bajo de cada objeto seguido, y cuando baja a tu alerta baja o sube a tu alerta alta, el bot de Discord te envía un MD con el objeto, el precio y tu alerta. Cada cruce envía un MD (el precio tiene que volver a tu rango antes del siguiente) y el tiempo de espera del seguimiento sigue aplicándose. Desmarca **Send me a Discord DM when a watched price crosses my alert** en la lista de seguimiento para desactivarlas.
- **Game achievements**: the bot can show a member their dungeon runs and specialization levels.
- **Your week**: one page with what you finished and what is coming up.
- **Guild roster posts**: the bot can keep each guild’s member list posted in a Discord channel.
- **Resource report**: the bot can record its memory, processor and disk use to plan hosting.
- **Season recap**: your level, points and rewards once a season ends.
- **`/unwrapped`**: the bot can show a member their own year.
- **Streaming now**: see which community members are live on Twitch.
- **Base ratings**: members rate shared bases from one to five stars.
- **Event gallery**: approved event pictures in one place.
- **Tus bases en Discord con `/base`**: el nuevo comando `/base` del bot muestra el agua de cada una de tus bases, cuándo se espera que se acabe y cuándo se agota el combustible del generador, con las mismas lecturas que **Base upkeep**.
- **Una barra superior más ordenada**: en escritorio, la barra sobre cada página es ahora un panel de la Console propio, con el mismo borde, esquinas y relleno que el panel de la página debajo y un breve acento ámbar en su borde superior. Muestra el icono de la página en un recuadro, nombra la sección de la barra lateral y la página en la que estás (por ejemplo **World / Base Marketplace**) con la descripción de una línea propia de esa página, en lugar de la misma línea en todas, y el panel de la página ya no repite el nombre de la sección. Las luces festivas cuelgan del borde inferior de la barra. Los botones de sonido, colores, ⌘K, notificaciones y cuenta son ahora una fila de botones a juego con el borde y el brillo violeta al pasar el ratón de la barra lateral. En el Portal, los enlaces de Quick actions son botones simples de la Console en lugar de enlaces subrayados, las etiquetas pequeñas usan el mismo estilo de encabezado que el resto de la página y **Save current settings as activity** tiene más espacio sobre la barra de diseño. El fondo y el borde de la barra lateral también recorren toda la página en las páginas largas.
- **Ambiente de Año Nuevo**: cuando se retiran las luces de Navidad, el panel pone por sí solo un ambiente de Año Nuevo del 31 de diciembre al 2 de enero (hora del Este): una guirnalda dorada con bolas doradas y champán a lo largo de la barra superior, confeti brillante plateado, dorado y violeta debajo, un cálido brillo dorado en la barra y una etiqueta de versión dorada en la barra lateral. Como las luces, es CSS puro y solo centellea si tu dispositivo permite animaciones.
- **Ajustes del servidor para el bot de Discord**: el panel de información del servidor del bot de Discord ahora puede seguir los ajustes reales del servidor. Un nuevo feed para el bot, `GET /api/v1/bot/server-config` (token del bot, 30 por minuto), le entrega la misma lectura que la página **Server config**: los ajustes del servidor y las líneas de `Game.ini` / `Engine.ini` que necesitan los jugadores, sin contraseñas, tokens, direcciones ni puertos. Nada cambia en el propio panel.
- **Eventos de la comunidad en Discord y en tu calendario**: la publicación de Discord de un evento publicado ahora tiene los botones **Join**, **Leave** y **My status**, para que los miembros se apunten directamente en Discord. Pulsar Join ocupa la misma plaza que **Register for event** en el panel (las mismas 100 plazas y lista de espera), y la publicación muestra cuántos van y esperan, actualizándose en menos de un minuto. Los botones desaparecen cuando empieza el evento. La publicación y cada evento de **Community events** también tienen enlaces **Google Calendar** y **Apple / Outlook (.ics)**, y **Community events** y **Community calendar** tienen una fila **Subscribe**: añade el feed del calendario una vez en Google Calendar, Apple Calendar u Outlook y cada evento publicado aparecerá allí y se mantendrá al día. El feed solo lista eventos publicados con fecha, nunca quién se apuntó. Los miembros apuntados siguen recibiendo los MD de recordatorio del bot antes del inicio (`EVENT_REMINDER_MINUTES`), y el bot ahora también puede mencionarlos en un canal.
- **Encuentra a un miembro por nombre o personaje, con un único historial**: la página **Members** de Moderation ahora busca por nombre de Discord, nombre del personaje en el juego o ID de usuario de Discord, y lista cada coincidencia con su personaje y cuándo lo vio el panel por última vez. Al abrir un miembro se muestra un único historial, del más reciente al más antiguo, que reúne la moderación de Discord (baneos, desbaneos, expulsiones, aislamientos y bloqueos de AutoMod, enviados por el bot 2.0.24 los haya hecho quien los haya hecho), las acciones del staff del panel sobre él, las notas del staff y cuándo se creó su cuenta, con un filtro por fuente. Los moderadores ven las mismas entradas que ya pueden leer en el registro de auditoría. La moderación de Discord llega al panel por la nueva ruta de API del bot `POST /api/v1/bot/moderation-events` (el mismo `BOT_API_TOKEN` que las demás rutas del bot) y se conserva un año, hasta 100 entradas por miembro.
- **Tarjetas públicas de jugador**: en **Privacy** ahora puedes activar una tarjeta pública para tu personaje vinculado con tus puestos en Solaris, PvP, tiempo de juego, Processed Ice y construcción de bases, y tus victorias y podios en el Hall of fame. Tú eliges qué partes muestra (Processed Ice y construcción de bases empiezan ocultos) y obtienes un enlace difícil de adivinar, que puedes copiar, cambiar por uno nuevo (el antiguo deja de funcionar) o desactivar en cualquier momento. Pegado en Discord u otro sitio, el enlace muestra una imagen de vista previa de la tarjeta. La tarjeta nunca muestra tu nombre de Discord, tus bases ni dónde estás, está oculta a los buscadores y solo muestra cifras que las clasificaciones ya han leído, así que abrirla nunca ralentiza el servidor del juego.
- **MD del bot en tu idioma**: los MD de recordatorio, mantenimiento y alertas de mercado del bot ahora usan el idioma que elegiste en el panel, así que llegan en tu idioma aunque Discord no le diga al bot tu idioma en un MD.
- **Últimos datos en lugar de cuadros vacíos**: cuando el servidor del juego va lento o no responde, las páginas Portal, Personaje, Almacén, Base Info, Progreso, Gremio, Mercado y Flota siguen mostrando los últimos datos que vio el panel, con **Showing the last data we saw · as of** y la hora, en lugar de un cuadro vacío de «no disponible». Cada página que aun así no puede cargar muestra qué falló con un botón **Retry** que recarga solo esa página.
- **Más fácil en el móvil**: las filas de pestañas (Base Info, Clasificaciones, Map view y las demás) ocupan ahora una sola línea que se desliza de lado, con la pestaña abierta a la vista y un suave degradado donde hay más pestañas ocultas. El menú del móvil ahora lista primero las páginas, con **Search** y **Themes** debajo.
- **El mercado como tabla con tendencias de precio**: el Mercado es ahora una tabla de verdad con la imagen, el nombre y el grado de cada objeto, el precio de venta más bajo, una línea de tendencia de 7 días con el cambio en porcentaje, unidades y pedidos, y un botón **Plan**. El panel registra los precios cada 10 minutos, así que las tendencias se completan durante los primeros días; hasta entonces una fila dice **Not enough readings yet**.
- **El Portal empieza por lo importante**: el Portal ahora comienza con una fila **At a glance**: tu personaje y nivel, tus Solari, la base cuya agua o generador se agota antes, una cuenta atrás hasta la próxima tormenta de Coriolis y cuántos jugadores hay conectados. Los objetivos fijados, tus widgets y Quick actions siguen debajo.
- **Títulos en la barra superior en todas partes**: la **Actionable inbox**, la **Landsraad history**, los juegos del casino y cada página de Moderation, Administration y Owner muestran ahora su sección, el nombre de la página y su descripción de una línea en la barra superior (por ejemplo **Moderation / Cases**) como el resto del panel.
- **Páginas de herramientas más cortas con formularios emergentes**: en **Expeditions** (marcadores, rutas, diario y tarjetas de rescate) y en el **Market planner** (seguir un objeto, cesta, proyectos y filtros guardados), los formularios para añadir se abren ahora en una ventana emergente desde un botón y se cierran al guardar, para que las listas vayan primero. **Storage**, **Privacy** y **Personal data** tienen introducciones más cortas, y la explicación de Personal data se pliega. Un enlace **Plan** desde el Mercado sigue abriendo directamente el formulario de seguimiento.
- **Aviso claro del terreno del Desierto Profundo**: mientras carga el terreno sombreado del Desierto Profundo, el mapa ahora dice **Loading Deep Desert terrain…**, y si tu navegador no puede dibujarlo (sin WebGL2) dice **Showing the flat map: terrain unavailable**, en lugar de mostrar en silencio la imagen plana de arena.

### Notas de actualización

- Para usar el panel de propietario, configura `OWNER_DISCORD_USER_IDS` con tu ID de usuario de Discord (separa varios propietarios con comas) y/o `OWNER_DISCORD_ROLE_IDS` con un rol de propietario. `MODERATOR_DISCORD_ROLE_IDS` y `ADMINISTRATOR_DISCORD_ROLE_IDS` siguen funcionando como antes; los administradores ahora también tienen las herramientas de moderador. Vuelve a importar el egg 2.0.24 en Pterodactyl para ver las dos nuevas variables de propietario. Todo queda desactivado hasta que configures al menos una.
- `HOLIDAY_THEME` ahora elige entre dos ambientes: `auto` (por defecto) muestra las luces de Navidad del 1 al 30 de diciembre y el ambiente de Año Nuevo del 31 de diciembre al 2 de enero, hora del Este. `christmas` o `new-year` fuerzan un ambiente todo el año, `on` muestra el que toque (Navidad fuera de temporada) y `off` desactiva ambos. Vuelve a importar el egg 2.0.24 en Pterodactyl para elegir los nuevos valores de la lista.
- Las inscripciones a eventos en Discord necesitan el bot 2.0.24, `DISCORD_BOT_TOKEN` y `COMMUNITY_EVENTS_CHANNEL_ID` en el panel (la publicación se envía con el token del bot, para que el bot responda a sus botones) y `BOT_API_TOKEN` en el panel con el `DASHBOARD_API_TOKEN` correspondiente en el bot. Para mencionar también a los miembros apuntados en un canal antes de un evento, configura `EVENT_REMINDER_CHANNEL_ID` con ese canal (vuelve a importar el egg 2.0.24 en Pterodactyl para verla). El feed del calendario está en `https://<your dashboard>/api/v2/events/calendar.ics` y no necesita iniciar sesión.
- Para la moderación de Discord en los historiales de miembros, usa el bot 2.0.24 y dale el permiso **View Audit Log**. Sin él, los historiales de miembros solo muestran las acciones y notas del panel.

## [2.0.23] - 2026-12-08

### Nuevas funciones

- **Un nuevo aspecto a juego con la Consola de RedBlink**: todas las páginas usan ahora el mismo estilo tranquilo y plano que la Consola del servidor de RedBlink. Las tarjetas y paneles son planos con bordes finos y esquinas pequeñas, los títulos de página y de sección son más limpios, los botones son de color naranja especia sólido con texto claro, y el fondo tiene un suave brillo cálido en la esquina superior. Tus colores elegidos, los temas de color personalizados y las luces navideñas se siguen aplicando.
- **Navegación en una barra lateral**: en pantallas de escritorio (a partir de 1280 píxeles de ancho) el panel se organiza como la Consola. Una barra lateral de altura completa a la izquierda muestra arriba el nombre Arrakis Control y la versión, y luego cada página como un botón con borde bajo un encabezado en mayúsculas para su categoría (Assets, World, Community, Leaderboards, Casino y Personal), con la página actual resaltada. La barra sobre la página nombra la página actual y mantiene las notificaciones y el menú de tu cuenta, y cada página va en un gran panel. Los móviles y pantallas pequeñas mantienen el cajón de menú.
- **Mapa en vivo organizado como el de la Consola**: los mapas de la Cuenca de Hagga, el Desierto Profundo y Polar Sink se abren ahora con la fila de título **Live map** de la Consola y un interruptor **Auto-refresh** (activado por defecto; desactívalo para que el mapa no cambie hasta que pulses **Refresh**). Un cuadro **Map view** tiene botones para cambiar entre los tres mapas, un selector **Partition** cuando los datos en tiempo real tienen más de una instancia, y una fila **Overview** que muestra cuántos marcadores son visibles, cuántos están dentro del mapa, el zoom, si el tiempo real está activo, la distribución del Desierto Profundo y la cuenta atrás de Coriolis. Junto al mapa, un cuadro **Search map** encuentra jugadores, bases y vehículos por nombre o dueño, y la lista **Layers** agrupa las capas en **Spice & Resources** y **World**, cada una con un recuento, su icono del mapa, una casilla y un **+** para mostrar sus subtipos. Marcar la casilla de un grupo muestra u oculta todo el grupo a la vez. Encima del mapa hay botones **Zoom in**, **Zoom out** y **Fit map**, un control deslizante de zoom y un recordatorio de que se arrastra para desplazarse y se usa la rueda del ratón para hacer zoom. Tus elecciones de capas se guardan por mapa.
- **Marcadores y ventanas del mapa como los de la Consola**: cada marcador de los mapas en vivo usa ahora los iconos y señales propios de la Consola: las mismas insignias de campos de especia, iconos de recursos y puntos de interés, iconos de vendedores y representantes de las casas, puntos de jugadores y etiquetas LIVE para los marcadores en tiempo real. Pasa el ratón sobre un marcador para ver su ventana, o haz clic para dejarla abierta. La ventana muestra el nombre y el tipo, una lista **Found here** con la imagen de cada objeto para lugares como cuevas, naufragios y puestos comerciales, el dueño de bases y vehículos, el mapa y la instancia, el sector y la posición, con un enlace a Holdings o Vehicles para tus propias bases y vehículos. Haz clic en el mapa o en la **×** para cerrarla.
- **Regiones y zonas de peligro en la Cuenca de Hagga**: la capa **Regions** dibuja ahora las regiones con nombre de la Cuenca de Hagga (como ya hacía en Polar Sink) con los bordes discontinuos y las etiquetas de la Consola, y las zonas de peligro del juego (radiación baja y alta, arena de tambor y arenas movedizas) se dibujan como áreas sombreadas que puedes activar y desactivar en **Layers**, en lugar de chinchetas sueltas.
- **Nueva imagen del mapa de la Cuenca de Hagga**: la Cuenca de Hagga usa la imagen de mapa más nueva y nítida que usa la Consola de RedBlink, con todo el detalle al acercar el zoom.
- **Una sola entrada Live map y sin página de inicio**: la barra lateral tiene una única entrada **Live map** en lugar de cinco enlaces de mapas; usa los botones **Map view** del mapa para cambiar entre la Cuenca de Hagga, el Desierto Profundo, Polar Sink, Arrakeen y Harko Village. **Base Marketplace** y **Share a base** también son ahora una sola entrada, con las pestañas **Browse bases** y **Share a base** en la parte superior de la página. La página de inicio ya no existe: al abrir el panel se te pide iniciar sesión si aún no lo has hecho y luego vas directamente al Portal. El nombre Arrakis Control en la barra lateral y en la barra superior también lleva al Portal.
- **Nuestra propia página de estado del servicio**: el informe de alojamiento de HetrixTools ya no está. **Service status** muestra ahora un tablero en vivo que el propio panel comprueba una vez por minuto: el servidor del juego, cada servidor de mapa, la base de datos del juego, RabbitMQ, el enrutador de chat del juego, el Director, la pasarela del servidor, la lista de servidores de Funcom, la API de la Consola y el feed del mapa en vivo, además del panel, Redis, el bot de Discord, la base de datos del bot, el puente de chat de Discord y el reproductor de música. Cada fila dice si funciona, si está degradado, caído o sin configurar, con un motivo breve, y tiene una barra por cada uno de los últimos 90 días (30 en el móvil) y su disponibilidad. Un banner arriba lo resume todo, y una lista **Recent status changes** muestra cuándo algo se cayó o volvió. La página se actualiza cada minuto mientras está abierta.
- **Las actualizaciones de Dune Docker se instalan solas**: apunta el webhook **Generic JSON** de la Consola de RedBlink (Updates: Game update available y Console update available) al panel, y cuando la Consola encuentre una nueva build del juego o una nueva versión de Dune Docker, el panel le dirá a la Consola que la instale enseguida en lugar de esperar a que alguien pulse Update. Cada mensaje debe llevar la firma de la Consola, los mensajes antiguos o repetidos se ignoran y cada versión se instala una sola vez. Una actualización del juego sigue la cola de reinicio de la Consola, así que los jugadores conectados reciben su cuenta atrás cuando la cola está activada.
- **Página Server config**: una nueva sección **Server** en la barra lateral tiene una página **Server config** que muestra cómo está configurado el servidor, leído en vivo del servidor cada pocos minutos: ajustes del servidor como gusanos de arena, tormentas, vehículos por jugador y multiplicadores de minería, y ajustes de juego como durabilidad, construcción y almacenamiento, cada uno con su valor por defecto y una etiqueta **Changed** cuando el servidor es distinto. Puedes buscar en los ajustes o mostrar solo los cambiados. Debajo, **Your game files** muestra las líneas exactas que necesitan tus propios Game.ini y Engine.ini, con un botón **Copy**. Las contraseñas, puertos y otros valores privados nunca se muestran. Changelog, Roadmap y Service status se han trasladado a la misma sección.
- **Una barra lateral más corta con pestañas**: las páginas relacionadas son ahora una sola entrada de la barra lateral, con las páginas como pestañas en la parte superior: **Base Info** (Holdings, Base upkeep, Base Storage), **Fleet** (Vehicles, Expeditions), **Rankings** (todas las clasificaciones), **Guilds**, **Chat & help**, **Events & seasons**, **News & status**, **Profile** y **Privacy**.
- **Zonas JcJ del Desierto Profundo**: una nueva capa **PvP zones** en el Desierto Profundo sombrea las filas JcJ (C a I) en rojo claro y las filas JcE (A y B) en verde claro, cada una con una etiqueta, y puedes desactivarla en **Layers**.
- **Página de inicio de sesión con el nuevo aspecto**: la página de inicio de sesión coincide ahora con el resto del panel, con un panel centrado sobre un fondo oscurecido de la Cuenca de Hagga, pestañas Sign in y Sign up, y los mismos campos y botones que cualquier otra página.
- **Copias de seguridad de base a partir de una descarga de base**: una nueva pestaña **Base backups** en **Base Info** convierte una descarga de base (el archivo `…_base_<number>.json` de Download base en la Consola) en una copia de seguridad de base real. Sube el archivo, mira cuántas piezas de construcción y objetos colocables tiene y pulsa **Send to my base backups** para añadirla a tu personaje vinculado, o descarga el archivo de copia. En el juego, abre la herramienta de copia de seguridad de bases y coloca la base igual que una base que hayas recogido, en lugar de usar la herramienta Solido. El contenido de los almacenes, los nombres de los contenedores, los daños, el agua y el combustible no forman parte de una descarga de base, así que la base vuelve vacía. Hasta 3 importaciones al día. Los administradores pueden enseñar al conversor nuevos tipos de piezas a partir de cualquier base en vivo en **Administration → Base backup converter**, y deberían hacerlo una vez después de cada actualización del juego.
- **Fases de la tormenta de Coriolis**: el panel Field conditions del Portal hace ahora la cuenta atrás hasta el borrado del Desierto Profundo y muestra las fases de la tormenta (un aviso de Communinet de 6 horas, unas 9 horas de formación, alrededor de una hora en su punto álgido y luego el borrado y reinicio) con cada hora en tu propia zona horaria y la fase actual marcada, además de lo que borra la tormenta y lo que queda a salvo. La casilla de Coriolis del mapa en vivo nombra la fase actual, y la comprobación de salida de las expediciones cuenta ahora la formación de la tormenta y te pide salir al menos 1–2 horas antes del borrado. Los horarios vienen de la Consola del servidor; cuando no informa de ningún ciclo, el reinicio semanal (martes 10:00 UTC, Norteamérica oficial) lo sustituye y el panel lo indica.

### Correcciones

- **Las páginas del Portal vuelven a abrirse rápido**: hacer clic en una página del Portal (Holdings, Upkeep, Storage, Character, Progression y otras) podía tardar de 30 segundos a un minuto mientras el panel volvía a leer todo tu personaje desde la Consola. Ahora las páginas muestran un esquema de carga en cuanto haces clic, tu personaje se conserva y se actualiza en segundo plano (solo tu primera visita espera), tu clan se encuentra en una lista de clanes compartida en lugar de revisar cada clan para cada miembro, y una respuesta lenta de la Consola ya no puede retener una página más de unos 10 segundos.
- **La vista 3D del mapa ya no está**: la vista 3D del terreno se veía rara y la Consola de RedBlink no tiene una, así que todos los mapas se abren ahora en la vista 2D, más clara, que además carga más rápido.
- **Vista previa 3D de bases eliminada**: la vista previa 3D de tus bases ya no está, junto con su página, su botón en la página Bases y todos los archivos de modelos 3D que usaba, al igual que los antiguos archivos de terreno 3D de la Cuenca de Hagga. La descarga del panel es unos 200 MB más pequeña. Las descargas de planos desde la página Bases siguen funcionando.

### Notas de actualización

- No hay nada que cambiar en tu servidor. Las elecciones de capas que guardaste en un mapa se mantienen.
- Para ver el bot en Service status, el bot necesita `DASHBOARD_URL` y `DASHBOARD_API_TOKEN` (el `BOT_API_TOKEN` del panel), que ya usa para recordatorios y clasificaciones. El historial empieza a llenarse desde el primer minuto tras la actualización.
- Para que Dune Docker se actualice solo: configura `DUNE_WEBHOOK_SECRET` (16 o más caracteres) y `DUNE_ADMIN_PASSWORD` (la contraseña de administrador de la Consola; las claves API de la Consola no pueden iniciar actualizaciones) en el panel y luego, en la Consola, añade un webhook **Generic JSON** con la URL `https://<your dashboard>/api/v2/updates/dune-docker`, el mismo secreto de firma y los dos eventos de **Updates**. `DUNE_AUTO_UPDATE` elige qué se instala: `game,console` (por defecto), `game`, `console` u `off`. `DUNE_API_URL` debe ser HTTPS (o una dirección privada) para que se envíe la contraseña.
- Copias de seguridad de base: la clave API de la Consola que usa el panel necesita el permiso **bases: import-backup** para enviar bases convertidas a los jugadores, y **bases: export-backup** para **Learn from live base** en la página de administración.
- Si las páginas siguen lentas, revisa la clave API de la Consola que usa el panel (`DUNE_API_KEY`): la Consola permite a cada clave 60 solicitudes por minuto salvo que eligieras más al crearla, y el panel necesita muchas más. Crea una clave nueva en la Consola en **Settings → API keys** con **Requests per Minute** en al menos 3000 y ponla en `DUNE_API_KEY`.

## [2.0.22] - 2026-12-07

### Nuevas funciones

- **Más arte del juego**: 19 imágenes de objetos nuevas y 457 renovadas de la última actualización del juego, y los objetos que el juego dibuja con un icono compartido (variantes de conjunto, muestrarios, contratos) ahora muestran ese icono en lugar de un recuadro vacío. Las imágenes vienen de la consola de RedBlink.
- **Piedras angulares de especialización**: la página Personaje muestra cada rama de especialización con su icono del juego y su nivel, y una lista desplegable de sus piedras angulares con las tuyas marcadas.
- **Personalizaciones, investigación y congelación en tu página Personaje**: nuevos paneles muestran los cosméticos que tu personaje ha desbloqueado, con sus imágenes, y tu progreso de investigación, con la pestaña Disciplina del agua dibujada como las cartas del propio juego. Supervivencia ahora también muestra tus acumulaciones de congelación.
- **Vehículos guardados**: tus propios vehículos en copia de seguridad o guardados para recuperación no aparecían porque el juego vacía su lista de acceso. Ahora se muestran en la página Flota con una insignia que indica cuál de los dos, y en la página Personaje con cuándo se guardaron. Los vehículos sin imagen propia, como el Battle Tank, reciben el icono del juego.
- **Capacidad de combustible de los generadores**: las tarjetas de posesiones muestran el combustible de generador de una base frente a lo que pueden contener sus generadores, por ejemplo «250 / 998 cells». Un «+» indica un tipo de generador sin capacidad conocida, como el generador de isótopos, así que la capacidad real es mayor.
- **Historial del Landsraad**: una nueva página **Landsraad history**, enlazada bajo el panel del Landsraad del portal, muestra los últimos 12 mandatos con el ganador, quién ocupó el escaño, el decreto en vigor y el elegido, y el resultado de cada casa con su símbolo, además de la reserva de decretos indicando cuál está en vigor, elegido, en rotación o desactivado. El panel del Landsraad del portal también muestra los símbolos de las casas y las imágenes de los decretos.
- **Puertas del calendario de Adviento que se abren de verdad**: cada puerta parece ahora una pequeña puerta de madera con una corona alrededor de su número y un pomo de latón, y las puertas de hoy brillan hasta que las abres. Toca una puerta y gira sobre sus bisagras con un destello dorado para mostrar el regalo, así lo que hay detrás sigue siendo una sorpresa hasta que la abres. Las puertas que aún no se abren están escarchadas e indican el día en que se abren, la cuenta atrás aparece en tarjetas de reloj de paletas y una barra de bastón de caramelo muestra cuántos regalos has reclamado. Si prefieres reducir el movimiento, verás un fundido suave en lugar del giro.

### Correcciones

- **Los regalos de Adviento que llegaron ya no dicen «En revisión»**: regalos que ya estaban en tu inventario podían seguir mostrando «En revisión», porque la respuesta del servidor del juego no probaba la entrega exactamente como el panel esperaba. Ahora el panel también acepta la propia comprobación del servidor del juego cuando entrega el objeto mientras estás en el juego, y cuando una respuesta sigue sin probarlo, vuelve a contar el objeto en tu inventario y marca el regalo como entregado si está ahí. Un regalo que aún no se puede confirmar muestra **Aún sin confirmar** con un botón **Lo recibí**, para que marques tú mismo un regalo que sí llegó (nunca se envía nada dos veces en ningún caso). Además, los regalos esperan a que el juego indique que estás totalmente desconectado antes de enviarse, no solo a que desaparezcas de la lista en línea al salir o cambiar de mapa.

### Notas de actualización

- Los nuevos datos necesitan una consola de RedBlink de diciembre de 2026 (v1.4.75 o posterior). Con una consola más antigua esos paneles indican que los datos no están disponibles y todo lo demás funciona como antes. El historial del Landsraad usa el alcance `landsraad:read` que ya tiene la clave API de la consola.

## [2.0.21] - 2026-12-07

### Nuevas funciones

- **Un aspecto más fresco y moderno en cada página**: todo el panel recibió una revisión de diseño para que cada página se sienta como una sola aplicación. Las tarjetas y paneles tienen esquinas redondeadas más suaves, bordes más ligeros y profundidad en capas, los títulos de página son más grandes con una línea ámbar que se desvanece debajo, y los botones, cuadros de texto, desplegables y pestañas comparten una misma forma redondeada con un suave brillo al hacer clic en ellos. Las clasificaciones y otras tablas tienen encabezados de columna más discretos, columnas de números uniformes y un resaltado en la fila bajo el puntero, las barras de progreso son redondeadas, las insignias de estado tienen un tono de color y los avisos tienen una barra de color fina en lugar de un borde pesado. Los botones de menú y desplegables de la barra superior se redondearon a juego. En los teléfonos, las páginas usan un poco más del ancho de pantalla y las tarjetas mantienen el mismo estilo redondeado. Los cálidos colores de arena y oscuros de Arrakis y las luces navideñas siguen como estaban.

### Correcciones

- **El portal muestra el mundo de hoy, no el de la última visita**: tras un rato tranquilo, la primera carga del portal mostraba la lectura de la última vez que alguien lo abrió, a veces de hace horas, así que el mapa de calor de actividad decía «(desactualizado)», las cuentas atrás estaban mal y la barra **Lealtad de los jugadores** decía que no estaba disponible hasta que cambiabas de mapa. Ahora nunca se muestra una lectura de más de dos minutos: la página espera unos segundos a una nueva. El recuento de lealtad se lee al servir la página, así que la barra aparece en cuanto llega el primer recuento, y las cuentas atrás de Coriolis y Landsraad siguen corriendo mientras la página está abierta. Si el primer recuento de lealtad falla, se reintenta a los cinco minutos en lugar de en cada visita, y el registro del panel dice por qué.
- **Un panel del Landsraad más limpio**: el panel del Landsraad del portal está rehecho para combinar con el resto del portal y se lee mejor en teléfonos. Muestra la cuenta atrás del mandato junto al título, las casas que ha ganado cada bando con una barra fina para casas ganadas e indecisas, qué Casa ocupa el escaño, el decreto vigente y el siguiente, cuándo termina el mandato en tu hora local y una lista desplegable de todas las casas del tablero con su ganador o lo ajustada que está. Los colores Atreides, neutral y Harkonnen están suavizados para encajar con los colores de arena y especia del portal, el recuento, el nombre y la proporción de cada bando van en sus propias líneas para que nada se corte mal, y la barra indica cuántos personajes se contaron y cuándo. Pequeñas correcciones en otras partes del portal: «1 base» y «1 vehículo» en lugar de «1 bases», y la tarjeta del Exchange ya no muestra un guion cuando no se informa el número de artículos.
- **Los premios semanales ya no se quedan en «Esperando a un administrador»**: cuando el servidor del juego no confirmaba el pago de un premio semanal de Solaris o de recorridos de mazmorras, el premio aparecía esperando a un administrador, pero no había ninguna pantalla donde un administrador pudiera hacer algo, así que se quedaba atascado. Los administradores tienen ahora **Pagos de premios semanales** en Administración (`/admin/prizes`), que lista cada premio sin confirmar con el ganador, la semana, el saldo de Solaris justo antes del pago y el saldo actual, e indica si el saldo creció en el importe del premio. Tras comprobar la Consola, marca el premio como **pagado** (no se envía nada de nuevo y el premio sigue sin contar para la ganancia semanal de Solaris del ganador) o **no pagado** (se vuelve a pagar automáticamente la próxima vez que el ganador esté desconectado). Cada decisión necesita la confirmación habitual de administrador y un motivo, y queda en el registro de auditoría. Los pagos a partir de esta versión recuerdan el saldo anterior al envío; los más antiguos muestran «No registrado».
- **Los premios pagados se reconocen como pagados**: cuando la respuesta del servidor del juego a un pago de Solaris no se puede leer o no muestra el nuevo saldo (o nunca llega), el panel vuelve a leer el saldo del ganador antes de rendirse. Si es exactamente el saldo esperado tras el pago, el pago cuenta como hecho, así que un premio que de verdad llegó se marca como pagado solo en lugar de esperar a un administrador. Esto también se aplica a depósitos y retiros del casino. Nunca se envía nada dos veces, un jugador que el juego indica como conectado sigue quedando para un administrador, y el registro de la consola ahora indica qué no coincidió.
- **Los premios esperan a que el ganador esté realmente desconectado**: el servidor del juego conoce tres estados, Offline, Logging out y Online, y la lista de jugadores conectados solo muestra Online. Un ganador que estaba cerrando sesión o viajando entre mapas no aparecía en ella y se le pagaba en ese momento, y la respuesta del servidor del juego decía entonces que no estaba desconectado, así que el premio quedaba para un administrador aunque había llegado. Antes de pagar, el panel pregunta ahora directamente al servidor del juego por el ganador y solo paga cuando está Offline.

## [2.0.20] - 2026-12-06

### Nuevas funciones

- **El egg de Pterodactyl se actualiza solo**: con `PTERODACTYL_URL` y una clave de API de aplicación (`PTERODACTYL_APPLICATION_KEY`), cada nueva versión ahora también actualiza el egg del panel web, no solo el comando de inicio y la imagen de Docker del servidor. Los ajustes nuevos aparecen en la pestaña Startup con sus valores por defecto, se renuevan las descripciones, valores por defecto y reglas que cambiaron, se quitan los ajustes que ya no existen, y el script de instalación y las imágenes siguen a la versión; la descripción del egg muestra la versión con la que coincide, y los valores ya configurados nunca se cambian. En paneles Pelican lo hace la API directamente (dale a la clave lectura y escritura de Eggs). La API de Pterodactyl no puede editar eggs, así que allí la actualización inicia sesión en el área de administración como `PTERODACTYL_ADMIN_USER` con `PTERODACTYL_ADMIN_PASSWORD` (más `PTERODACTYL_ADMIN_TOTP_SECRET` si la cuenta usa doble factor), importa el egg nuevo, lo comprueba y cierra la sesión; el reCAPTCHA del panel debe estar desactivado. Sin el inicio de sesión de administrador, el egg nuevo se guarda como `.arrakis/pterodactyl-egg.json` y la consola indica una vez por versión qué es distinto. Solo se cambia el egg del propio panel web, un inicio de sesión fallido se reintenta como pronto a las 6 horas, y `PTERODACTYL_EGG_SYNC=false` deja el egg en paz.
- **Todos los ajustes en el panel**: todas las variables del egg se pueden ver y editar ahora en la pestaña Startup del servidor, incluidos los secretos que antes solo veía un administrador del panel, y el egg ofrece además `PTERODACTYL_SYNC`, `AUTO_UPDATE_SIGNAL_URL`, `AUTO_UPDATE_WEBHOOK_PORT`, `OWNER_KEY_PREVIOUS_SECRET` y `ARRAKIS_ENV_MIGRATE`. Cualquiera con acceso a Startup en el servidor puede leer los secretos, así que da ese acceso solo a personas de confianza.
- **Clasificación de hielo procesado**: una nueva página **Hielo procesado** en Clasificaciones ordena a los personajes por hielo procesado, contando lo que llevan encima más lo guardado en las bases que poseen, con el reparto en cada fila y un buscador. Una base compartida cuenta solo para su propietario, y la consola del juego se lee como mucho cada diez minutos para todos.
- **Mejores constructores de bases**: una nueva página **Constructores** en Clasificaciones ordena a los personajes por las piezas de construcción de las bases que poseen, luego por objetos colocados, con cuántas bases tiene cada uno y un buscador. Comparte una misma lectura de la consola del juego con la página de hielo procesado.
- **Barra Atreides contra Harkonnen**: el panel del Landsraad del portal ahora muestra en una barra cómo se reparten los jugadores del servidor entre las Casas, Atreides en verde a la izquierda, los neutrales en blanco en el centro y Harkonnen en rojo a la derecha, con el número y la proporción de cada uno. La lista de jugadores de la Console no dice a qué Casa se unió cada uno, así que cada personaje cuenta para la Casa con la que tiene más reputación de facción; sin reputación, o con la misma en ambas, es neutral. Un solo recuento sirve a todos y se actualiza como mucho cada 15 minutos. El nuevo `/factions` del bot lee los mismos números de `GET /api/v1/bot/factions`.

### Notas de actualización

- En Pterodactyl, importa una vez a mano el egg de la 2.0.20 (Admin → Nests → el egg → Update Egg) para que existan los nuevos ajustes de inicio de sesión de administrador, y luego rellénalos. A partir de ahí el egg sigue cada versión por sí solo, desde el siguiente reinicio del servidor tras la actualización.

## [2.0.19] - 2026-12-06

### Nuevas funciones

- **Barra de navegación más limpia**: la barra superior pasa de once entradas a ocho: **Inicio**, **Portal**, **Bienes**, **Mundo**, **Comunidad**, **Clasificaciones**, **Casino** y **Personal**. **Bienes** reúne tus bases (propiedades, mantenimiento, almacén, vista previa 3D) y tu flota; **Mundo** reúne todos los mapas en vivo, incluido Polar Sink, junto al Mercado y el Mercado de bases; **Comunidad** se organiza en Gremios, Chat y ayuda, Eventos y temporadas, y Noticias y estado; las clasificaciones de Solaris, mazmorras, PvP y tiempo de juego y el Salón de la fama tienen su propio menú **Clasificaciones**; **Personal** ahora empieza con tu personaje y tu progresión. Cada página sigue a un clic de la barra, cada menú es solo tan ancho como sus grupos y las páginas tienen sus propios iconos para distinguirlas mejor. En el móvil, el menú pliega cada sección en una fila que se abre con un toque, y la sección de la página en la que estás aparece abierta. Traducido a todos los idiomas del panel.

## [2.0.18] - 2026-12-05

### Nuevas funciones

- **Clasificación PvP**: una nueva página **PvP** en Comunidad ordena a los jugadores por bajas PvP y luego por menos muertes, con las muertes y la relación K/D de cada uno, según el historial de combate registrado por la consola del juego (los mismos números que la página del Personaje). Solo cuentan los combates entre jugadores, así que las muertes por tormentas, gusanos de arena o caídas nunca cuentan, y los jugadores que no han estado en un combate PvP no aparecen. También muestra las bajas de jugadores más recientes y desde cuándo registra la consola. Una sola lectura compartida por minuto sirve a todos los visitantes. El nuevo `/leaderboard pvp` del bot y su publicación PvP en vivo usan la misma clasificación. Traducida a todos los idiomas del panel.
- **Salón de la fama**: una nueva página **Salón de la fama** en Comunidad muestra el podio de cada carrera semanal de Solaris y de mazmorras de las últimas ocho semanas, y los personajes con más victorias semanales. Lee los resultados semanales guardados, así que no le cuesta nada al servidor del juego. El nuevo `/leaderboard halloffame` del bot usa los mismos resultados.
- **Busca un jugador en las clasificaciones**: las páginas **JcJ** y **Tiempo de juego** tienen un cuadro de búsqueda. Escribe parte del nombre de un personaje para ver solo las filas que coinciden, con su puesto real; mayúsculas y acentos no importan, y el resultado es un enlace que puedes compartir.
- **Notas de versión por RSS**: el registro de cambios tiene ahora un enlace **Feed RSS**, con un feed para el panel y otro para el bot (`/changelog/feed.xml` y `/changelog/feed.xml?project=bot`), para que los lectores de feeds y los bots de feeds de Discord sigan las nuevas versiones.
- **Depósitos de Solaris más fáciles para el casino**: el cuadro **Depositar y retirar** de la cartera ahora lo comprueba todo antes de empezar. Muestra si tu personaje del juego está vinculado y si has cerrado sesión en el juego (con un botón **Comprobar de nuevo**), y cuántos Solaris tienen tu personaje y tu cartera del casino. Depositar y Retirar son dos botones grandes, los importes rápidos (1.000, 10.000, 100.000 y **Todo**) rellenan la casilla con un toque, y un importe mayor del que tienes se detecta antes de confirmar. El vestíbulo del casino tiene un botón **Depositar Solaris** que te lleva directamente allí.

## [2.0.17] - 2026-12-04

### Nuevas funciones

- **Clasificación de tiempo de juego**: una nueva página **Tiempo de juego** en Comunidad ordena a todos los personajes por tiempo total de juego, el mismo dato que muestra la página del Personaje, cincuenta por página, junto a las clasificaciones de Solaris y mazmorras. Se actualiza desde la Console cada cinco minutos y la comparten todos los visitantes, así que abrirla no le cuesta nada extra al servidor de juego. El nuevo `/leaderboard playtime` del bot y su publicación en vivo de tiempo de juego usan la misma clasificación. Traducida a todos los idiomas del panel.

## [2.0.16] - 2026-12-04

### Nuevas funciones

- **La carrera semanal de Solaris comprueba a los jugadores cada 30 segundos**: a todos los que están en el juego se les vuelven a leer los Solaris cada 30 segundos, entre las actualizaciones completas de 10 minutos, para que la clasificación **Esta semana** y la clasificación de Solaris sigan lo que ganan los jugadores conectados. Los Solaris del banco cuentan igual que las monedas que llevas encima o guardas en tus bases, y la tabla semanal muestra ahora, junto a la ganancia, lo que cada personaje tiene en el banco, encima y en el almacén de sus bases. Un personaje que no se pudo leer por un momento ahora conserva su puesto en vez de desaparecer de la semana. `SOLARIS_LIVE_SECONDS` cambia la frecuencia (30 como mínimo) y `0` lo desactiva; solo se leen los personajes conectados, así que el coste depende de cuánta gente esté jugando.
- **Más estadísticas del personaje**: la página del Personaje tiene un nuevo panel **Supervivencia** con salud, hidratación, adicción a la especia, agotamiento por calor (con una etiqueta de **Insolación**) y, cuando el juego lo guarde, la barra de frío de la actualización 1.6.0 del juego con su fase de congelación. Un nuevo panel **Combate y actividad** muestra tus bajas PvP, tus muertes PvP y tu relación K/D según el historial de combate registrado por la Console, tus incursiones en mazmorras, tu tiempo total de juego y el Hielo procesado que llevas.
- **El Desierto Profundo se abre en 2D y recuerda su terreno**: el mapa del Desierto Profundo ahora se abre en el mapa plano, que aparece mucho antes que la escena 3D (el botón **Mapa 3D** sigue a un clic). Cuando el terreno se ha dibujado una vez, tu navegador guarda una imagen de él para la disposición de Coriolis actual y la muestra al instante en tu próxima visita mientras el terreno en vivo se carga debajo. Los archivos del terreno los conserva ahora tu navegador hasta que una versión los cambie, en vez de descargarlos de nuevo cada hora.
- **Terreno del Desierto Profundo en móviles**: el terreno plano del Desierto Profundo ahora se dibuja en móviles y tabletas cuyos chips gráficos no tienen los formatos de textura de escritorio, en vez de fallar con «EXT_texture_compression_bptc is not available». Esos dispositivos descargan las mismas texturas sin comprimir (unos 3 MB más, una sola vez).

### Correcciones

- **Errores del chat del gremio más claros**: cuando el broker rechaza un mensaje del chat del gremio, normalmente porque el usuario del broker del panel aún no puede escribir en `chat.guild.*`, el registro ahora lo dice y nombra el canal del gremio, como `RabbitMQ refused a publish to chat.guild.16 … Give the broker user write permission on chat.guild.*`. Antes culpaba a «checking chat.map», que no tenía nada que ver. El mensaje también se muestra al momento como **fallido** en vez de «desconocido», y ya no se envía tres veces seguidas a un broker que ya dijo que no.
- **El chat del gremio explica por qué un mensaje no llegó a nadie**: RabbitMQ devuelve un mensaje del chat del gremio cuando ningún miembro del gremio está conectado en el juego, porque nadie escucha el canal de ese gremio. El panel ahora te dice «Nadie del gremio está conectado en el juego para recibirlo» en vez de un simple «no se pudo enviar», lo registra, y el primer mensaje del gremio tras un reinicio espera un momento a la conexión en vez de fallar.
- **Consola más tranquila**: el supervisor de actualizaciones ya no registra «Up to date» en cada comprobación. Lo dice una vez al arrancar el panel y otra solo cuando cambia la versión; las actualizaciones encontradas, las instalaciones y las comprobaciones fallidas se siguen mostrando. El feed de recordatorios del bot, que el bot lee cada minuto, tampoco imprime ya una línea `GET /api/v1/bot/reminders → 200` cada cinco minutos; aparece con `LOG_LEVEL=DEBUG`, y las peticiones fallidas siguen registrando un aviso.
- **Páginas más rápidas en todas partes**: abrir un mapa en vivo hacía que el servidor del panel convirtiera cada imagen de mapa y cada archivo de terreno en texto para calcular una etiqueta de caché, lo que congelaba todo el servidor alrededor de un cuarto de segundo por archivo. Una sola persona abriendo el Desierto Profundo retrasaba todas las demás páginas varios segundos. Ahora los archivos se envían tal cual, y un navegador que ya tiene uno recibe una respuesta rápida de «sin cambios» en vez del archivo entero.
- **Mapas mucho más ligeros**: un mapa ajustado de Hagga Basin o del Desierto Profundo carga ahora una sola imagen de 0,5 MB en vez de cuatro teselas que sumaban 23 MB; las teselas a máxima resolución solo se cargan cuando haces zoom lo bastante como para necesitarlas, y nunca detrás del terreno dibujado del Desierto Profundo. La escena 3D también usa la imagen pequeña. Una primera visita al Desierto Profundo pasó de unos 33 MB a unos 10 MB, y las siguientes salen de la caché de tu navegador.
- **Fuentes más ligeras**: las dos fuentes del sitio se envían ahora comprimidas (WOFF2), 260 KB en vez de 830 KB en una primera visita.
- **Sin esperar a Discord**: cada 30 minutos se vuelve a comprobar tu inicio de sesión con Discord. Mientras tu sesión siga holgadamente dentro de su periodo de gracia, una página espera como mucho 1,5 segundos esa respuesta y luego continúa, en vez de esperar lo que tarde Discord. El resumen del mundo del portal también se muestra con la última lectura mientras se carga una nueva, en vez de hacer esperar a un visitante cada 30 segundos.

## [2.0.15] - 2026-12-04

### Nuevas funciones

- **Chat del gremio en el chat en vivo**: los miembros con un personaje vinculado tienen ahora el chat de su gremio en el selector del chat en vivo, llamado **Chat del gremio · <nombre del gremio>**. Ves lo que dice tu gremio en el juego, con historial, búsqueda y silencio como en el chat del mapa, y puedes responder: tu mensaje llega a todo el gremio en el juego. El chat de gremio y el de grupo son el mismo canal en el juego, así que esto cubre ambos. Solo los miembros de un gremio ven su chat: el panel comprueba tu personaje en la lista del gremio en la Console, lo vuelve a comprobar cada minuto mientras el chat está abierto y no muestra nada si no puede comprobarlo. Desactivado por defecto: define `CHAT_GUILD_ENABLED=true`. El usuario del broker necesita lectura en `chat.intercept` y escritura en `chat.guild.*` (consulta la guía del chat en vivo). Con esto se completa el punto #27 de la hoja de ruta.
- **Versión en la cabecera**: la pequeña insignia junto al logotipo de Arrakis Control muestra ahora la versión del panel que estás usando, como **v2.0.15**, en lugar de solo «V2», para que veas de un vistazo si ha llegado una actualización. Pasa el puntero por encima para leer «Versión del panel» y el número.
- **Notas de versión traducidas para Discord**: la API del changelog acepta `?lang=` (cualquier idioma del panel) y devuelve las notas traducidas de cada versión junto a las inglesas, para que el botón **Traducir** del bot en las publicaciones del changelog muestre a los miembros las notas en su idioma. Las traducciones están en `docs/changelog/translations/<language>/bot.md` y `dashboard.md`, con el mismo formato que las notas en inglés. Una traducción que ya no coincide punto por punto con las notas en inglés se omite hasta que se actualice, y sin `?lang=` la API responde exactamente igual que antes.
- **Únete a nuestro Discord**: la página de inicio y la de inicio de sesión enlazan ahora el Discord de la comunidad, [discord.gg/crimsonskies](https://discord.gg/crimsonskies), y cuando el inicio de sesión te rechaza porque aún no estás en el servidor, el mensaje enlaza directamente a la invitación. `DISCORD_INVITE_URL` cambia el enlace (una dirección `discord.gg` o `discord.com/invite`) y `off` lo oculta.

## [2.0.14] - 2026-12-03

### Nuevas funciones

- **Calendario de Adviento**: una nueva página **Calendario de Adviento** en Comunidad tiene 25 casillas, una por cada día del 1 de diciembre a Navidad, y un objeto gratis en el juego detrás de cada una, desde vasos de agua y botiquines al principio hasta lingotes de plastanio, licor de especia en Nochebuena y **The Emperor's Wings Mk6** el día de Navidad. Cada día a las 12:00 a. m., hora del Este, se abre una casilla nueva, con una cuenta atrás hasta la siguiente, y las casillas que te perdiste siguen abiertas hasta final de diciembre. Pulsa **Reclamar regalo** cuando quieras, incluso mientras juegas: el objeto se añade a tu personaje vinculado uno o dos minutos después de cerrar sesión. Un regalo por casilla para cada jugador.
- **Aspecto navideño**: del 1 de diciembre a Año Nuevo cuelga una guirnalda de luces parpadeantes a lo largo de la barra superior, que se tiñe de algo de rojo y verde. Las luces se quedan quietas cuando tu dispositivo pide menos movimiento.
- **10 idiomas más**: además de inglés, alemán y francés, ahora puedes elegir chino (simplificado o tradicional), italiano, japonés, coreano, polaco, portugués (Brasil), ruso, español o turco en el menú de idiomas del pie de página. Todas las páginas, los menús y la página de inicio de sesión están traducidos, y las fechas y números siguen tu idioma. En tu primera visita, el panel elige el idioma de tu navegador si es uno de estos. Más idiomas de Discord llegarán en próximas versiones.
- **Mapa de Polar Sink**: el sur helado de la actualización 1.6.0 tiene su propio mapa en vivo en Mapas, con la imagen del mapa del nivel, la capa **Plataforma de hielo** (desactívala para ver lo que hay bajo el hielo) y las **Regiones** Casquete polar, Tundra polar y Concesión de Shakkad. Las cuevas polares, la mazmorra Facility, las fuentes de calor y los nuevos recursos Hielo glaciar, Plástico recuperado y Piezas irradiadas aparecen con sus iconos del juego. Es un mapa plano; la vista 3D sigue en Hagga Basin y el Desierto Profundo.
- **Imágenes de objetos de la 1.6.0**: 408 imágenes nuevas de objetos de la actualización 1.6.0 y 49 existentes cuyo arte cambió en ella, para que el almacén, los vehículos y el mercado muestren el equipo nuevo.
- **Terreno del Desierto Profundo más nítido**: el mapa plano del Desierto Profundo se dibuja con un renderizador más nuevo. La roca se pinta con las texturas del juego y se ilumina con sus propias normales, las rendijas de los acantilados están cerradas, se dibujan los muros de escudo y la arena más allá del borde del mapa, y las piezas pequeñas cargan más rápido. Una nueva capa **Curvas de nivel** marca los cambios de altura, que el sombreado por sí solo no puede mostrar visto desde arriba.
- **Actualizaciones automáticas más rápidas**: el supervisor de actualizaciones ahora consulta GitHub cada 2 minutos (`AUTO_UPDATE_INTERVAL_MINUTES`, que sustituye a `AUTO_UPDATE_INTERVAL_HOURS`; el ajuste antiguo sigue funcionando mientras el nuevo no esté definido). Sin `AUTO_UPDATE_GITHUB_TOKEN` consulta como mucho cada 5 minutos, porque GitHub solo permite 60 solicitudes anónimas por hora y servidor; con un token, una respuesta sin cambios no cuesta nada. Cuando se alcanza el límite de GitHub, espera hasta la hora de reinicio de GitHub en vez de volver a preguntar. Con el webhook de versiones en `/api/v2/updates/github`, una versión nueva se instala ahora en unos 10 segundos en lugar de 30.
- **Soporte del panel Pterodactyl para actualizaciones**: con `PTERODACTYL_URL` y una clave API de aplicación (`PTERODACTYL_APPLICATION_KEY`, Servers de lectura y escritura), el supervisor mantiene el comando de inicio y la imagen Docker del servidor acordes con el egg de cada versión que instala, sin tocar ningún ajuste. Con una clave API de cliente (`PTERODACTYL_CLIENT_KEY`) también reinicia el servidor una vez para que el cambio surta efecto. Las variables que añade un egg más nuevo se nombran en la consola, porque Pterodactyl no puede editar eggs mediante su API. El panel nunca ve estas claves.

### Correcciones

- **Sectores correctos en el Desierto Profundo**: la cuadrícula de sectores y cada etiqueta de sector usan ahora las celdas que dibuja el propio juego (unas 269.650 por 269.217 unidades). Los antiguos cuadrados de 250.000 unidades ponían en el sector equivocado todo lo que estuviera un poco lejos del centro, en el mapa, en las expediciones y en los enlaces de puntos de ruta.
- **Los vehículos se quedan en su mapa**: cada mapa muestra ahora solo los vehículos cuya fila nombra ese mapa, así que un vehículo del Desierto Profundo ya no aparece en Hagga Basin.
- **Los nuevos tipos de marcador tienen su propia fila en la leyenda**: la leyenda del mapa lista cada tipo de marcador de la lectura actual, incluidos los que el juego añada más adelante, en lugar de solo los que ya conocía.

### Notas de actualización

- El calendario de Adviento entrega los objetos a través de la Console, como las recompensas de temporada, así que necesita `DUNE_API_KEY` con acceso de escritura a jugadores. Sin ella, los reclamos se guardan y los objetos llegan cuando la entrega esté configurada. `ADVENT_CALENDAR=false` desactiva el calendario, y `HOLIDAY_THEME` (`auto`, `on` u `off`) controla el aspecto navideño.
- Polar Sink necesita una Console que conozca la actualización 1.6.0. Una Console más antigua muestra «Polar Sink needs a Console updated for game update 1.6.0» en esa página y nada más cambia. Las posiciones vienen del cliente de prueba de la 1.6.0 y aún deben confirmarse en un servidor 1.6.0 real.
- El nuevo terreno necesita, como antes, un navegador con WebGL2 y soporte de texturas BC7; si no, se muestra la imagen plana del mapa. Descarga unos 12 MB una vez y los guarda en caché, y un reinicio de Coriolis solo vuelve a descargar unos 0,25 MB.
- El egg del panel usa ahora la imagen `ghcr.io/ptero-eggs/yolks:nodejs_22` (Node.js 22, del proyecto mantenido de eggs de Pterodactyl) en lugar de `ghcr.io/pterodactyl/yolks:nodejs_22`. Importa el nuevo egg; los servidores con la imagen antigua siguen funcionando y, con la integración del panel configurada, el supervisor los cambia y reinicia una vez. Si no, cambia la imagen en la pestaña Startup del servidor.
- Para comprobaciones cada 2 minutos, importa el nuevo egg de ambas aplicaciones (sustituye `AUTO_UPDATE_INTERVAL_HOURS` por `AUTO_UPDATE_INTERVAL_MINUTES`) y define `AUTO_UPDATE_GITHUB_TOKEN` (basta un token fine-grained sin permisos). El nuevo supervisor arranca tras el siguiente reinicio después de esta actualización.

## [2.0.13] - 2026-12-02

### Nuevas funciones

- **Carrera semanal de mazmorras con premios**: la clasificación de mazmorras tiene una nueva pestaña **Esta semana**. Cada mazmorra que completas durante la semana (de lunes a lunes, UTC) cuenta como un run para cada personaje del grupo, en cualquier dificultad. Gana quien tenga más runs y, a igualdad, queda por delante quien llegó primero. Los ganadores de la semana pasada aparecen con su premio, y los premios se pagan en Solaris. Define las cantidades con `DUNGEON_WEEKLY_PRIZES`, por ejemplo `500000,250000,100000`.
- **Las monedas de tu base cuentan**: la clasificación de Solaris suma ahora a tu total las monedas Solaris guardadas en las bases que posees, en una nueva columna **En bases**. Mover monedas entre tus bolsillos y tu base ya no cuenta como ganancia o pérdida semanal. Las bases compartidas solo cuentan para su dueño, así que nada se cuenta dos veces.

### Correcciones

- **Los premios semanales se pagan automáticamente**: los ganadores ya no tienen que buscar un botón **Cobrar premio**. Cuando termina una semana, el premio completo de cada ganador se añade a su banco la próxima vez que esté desconectado del juego, normalmente en uno o dos minutos. Los ganadores de la semana pasada muestran ahora si cada premio está **Pagado**, **Se paga sin conexión** o **En revisión**. El número junto a un ganador, como +1.624, es lo que ganó esa semana, no lo que se le pagó.

### Notas de actualización

- Los premios de semanas anteriores que nunca se cobraron (hasta ocho semanas atrás) se pagan automáticamente tras la actualización, en cuanto cada ganador esté desconectado. Los pagos necesitan `DUNE_API_KEY` con acceso de escritura a jugadores, como antes.
- `DUNGEON_WEEKLY_PRIZES` es nuevo y está vacío por defecto (solo clasificación). La primera lectura de mazmorras tras la actualización solo marca dónde empieza el conteo, así que los runs anteriores a la actualización no cuentan.
- La clasificación de Solaris lee ahora las bases de cada personaje, así que su primera actualización tras el cambio tarda un poco más. Que el almacén de las bases empiece a contar no cambia la ganancia semanal de nadie.
