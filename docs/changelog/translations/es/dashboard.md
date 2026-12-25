# Arrakis Control Dashboard – Notas de versión (español)

<!-- Traducción de docs/changelog/dashboard.md. Mismas secciones y mismo número de puntos que el original; si no, la traducción no se usa. -->

## [3.0.6] - 2026-12-25

### Mejoras

- **Emojis propios en las publicaciones de Discord**: los anuncios de eventos, informes y alertas enviados por el panel usan los emojis desérticos del bot.

## [3.0.5] - 2026-12-24

### Mejoras

- **Árboles de Navidad**: redibujados como abetos más frondosos asentados sobre la nieve.
- **Registro de la base de datos del juego**: el panel ahora indica en su registro cuándo se conecta a la base de datos de Dune.

### Correcciones

- **Posición de los árboles**: los árboles de Navidad vuelven a la esquina inferior derecha.

## [3.0.4] - 2026-12-23

### Fixes

- **Notas de versión en alemán**: las notas de la 3.0.3 ahora están escritas en alemán. Mostraban el texto en inglés.
- **Resumen de la economía**: espacio entre las cifras y las dos tablas que hay debajo.
- **El trineo de Papá Noel**: redibujado con Papá Noel, un saco de regalos y tres renos al galope.
- **Gráficos**: pasa el cursor, toca o usa las flechas del teclado para elegir un punto y leer su valor.
- **Nieve**: los copos ahora parecen copos de verdad, con seis brazos.
- **Páginas de directos**: se pueden ver todas las emisiones de Dune: Awakening, 12 por página.
- **Directos de la comunidad**: un canal de la lista solo aparece mientras juega a Dune: Awakening.
- **Logotipos de gremio**: si un logotipo no carga, ahora también en Safari aparecen las iniciales del gremio.
- **Árboles de Navidad**: ahora están arriba a la derecha en lugar de tapar mensajes abajo.
- **Notificaciones emergentes**: los avisos nuevos de la bandeja entran desde un lado, con un enlace a la bandeja.
- **Avisos de territorios de gremio**: la consola explica ahora por qué los territorios no están listos, como máximo cada diez minutos, y no avisa mientras se prepara la primera lectura.
- **Términos y privacidad**: actualizados para las valoraciones del chatbot, las preguntas en el chat del juego, los directos de Twitch, los archivos de anuncios y las notificaciones emergentes.
- **Nieve acumulada**: la nieve de la parte inferior parece ahora ventisqueros reales, con crestas irregulares, sombras y destellos.

## [3.0.3] - 2026-12-23

### New Features

- **Recompensas en Discord**: el bot puede mantener un tablón en directo de las recompensas activas, con el objetivo, el premio y quién publicó cada una. La web sigue mostrando quién las publicó solo a ellos mismos y al staff.

### Improvements

- **Registros más silenciosos**: las llamadas correctas del bot de Discord y los recuentos rutinarios de mensajes de chat ya no se muestran con el nivel de registro predeterminado. Las advertencias, errores y caídas del chat sí.
- **Barra lateral del mapa en directo**: ahora tiene desplazamiento, así que los interruptores de capas siguen accesibles.
- **Historial de estado**: el reinicio diario del servidor ya no marca un día como degradado o caído, incluidos los días ya registrados.
- **Gráficos**: los paneles del staff y las últimas 24 horas del bot usan el mismo gráfico suave que el portal.
- **Casino**: las mesas usan las mismas tarjetas y esquinas redondeadas que el resto del sitio.
- **Espaciado y cifras**: el escaparate de temporada ya no toca las tarjetas de debajo, y la disponibilidad del servicio en el panel de administración muestra 100 % en lugar de 1,00 %.

### Fixes

- **Página de estado**: las caídas de cinco minutos o menos ya no cuentan contra la disponibilidad ni se listan, porque a menudo son una sola comprobación lenta. Esto incluye también los días ya registrados.
- **Diseño**: espacio entre los botones Planificar y Comparar del mercado, un pie de página que ya no se pega al borde en escritorio y un registro de auditoría que ya no se desplaza en horizontal en móviles.
- **Egg de Pterodactyl**: las actualizaciones ahora renuevan el egg del panel cuando su descripción no tiene número de versión o tiene uno anterior.
- **En directo ahora**: tarjetas de directos con imagen de vista previa, título, descripción del canal, espectadores y tiempo en directo, además de otros streamers de Dune: Awakening.
- **Cuenta atrás**: la cuenta atrás de Navidad es ahora un reloj de fichas giratorias.
- **Anuncios**: adjunta hasta 4 imágenes, GIF o vídeos (50 MB cada uno), que se publican con el anuncio. Requiere el bot 3.0.3.
- **Formulario de anuncios**: las casillas Canal y Mencionar un rol ya no se superponen.
- **Conversor de copias de bases**: ahora se conserva lo que aprende de tus bases. Leía mal su biblioteca guardada, así que se quedaba en los 61 objetos colocables y 57 piezas de construcción con los que venía. Tras la actualización vuelve a aprender de todas las bases.
- El enlace de invitación de Discord se ha sustituido por el actual.
- Las notas de versión traducidas ahora incluyen el bot 3.0.2.

## [3.0.2] - 2026-12-22

### New Features

- **Una hoja de ruta más clara**: el progreso por estado de un vistazo, agrupación por trimestre, estado o aplicación, filtros más sencillos y un panel de detalles para cada elemento con su descripción y elementos relacionados.
- **Cada elemento de la hoja de ruta explicado**: ahora todos tienen una descripción y un ID estable de ocho caracteres. Los votos y seguimientos se conservan, y el trabajo publicado en la 3.0.1 aparece como Publicado.
- **Cuenta atrás de Navidad**: desde el 1 de diciembre un banner cuenta atrás hasta la medianoche, hora del Este, del 25 de diciembre. Se puede reducir y enlaza al calendario de adviento.
- **Una sorpresa el día de Navidad**: el 25 de diciembre el banner ofrece un regalo para desenvolver, con un mensaje de agradecimiento y una tarjeta de recuerdo. No da ninguna recompensa en el juego.
- **Papá Noel toma nuevas rutas**: el trineo ahora aparece también en móviles, llega desde distintos sitios por distintos recorridos, vuela por encima de todo sin bloquear los clics y a veces lleva un elfo asomado.
- **Luces que parpadean una a una**: cada luz de los pinos de las esquinas parpadea ahora por su cuenta.
- **Listas de tareas del gremio**: el líder del gremio crea listas compartidas y cualquier miembro puede marcar elementos.
- **Tickets en el panel web**: el staff lee y responde los tickets de soporte en Moderación → Tickets, los asigna, libera, cierra y reabre, y ve los mensajes nuevos sin recargar. Las transcripciones cerradas ahora parecen una conversación de Discord.
- **Alertas de solicitudes fallidas**: el propietario recibe un mensaje directo y el panel de estado muestra una advertencia cuando aumenta la proporción de solicitudes fallidas.
- **Posponer un tipo de MD**: retén un tipo de MD del bot durante una semana desde `/notify`.
- **Alertas agrupadas**: la bandeja de entrada puede agrupar las alertas relacionadas por categoría.
- **Exportación del gremio**: descarga la lista de miembros y los registros de tu gremio como archivo JSON desde Mi gremio.
- **Tablón de trabajos**: publica contratos y encargos de fabricación, o acepta uno, desde la nueva página Trabajos o con `/job` en Discord.
- **Informe semanal para el propietario**: los propietarios reciben cada lunes un mensaje sobre el estado del panel web y el uso de recursos.
- **Récords y aniversarios**: el salón de la fama muestra récords semanales y se señala cada aniversario.
- **Anuncios y premios de la comunidad**: un tablón de noticias y votación de los miembros para los premios de fin de año.
- **Destacados, rivalidades y casos de práctica**: destaca a miembros, puntúa rivalidades amistosas y entrena a nuevos moderadores con denuncias inventadas.
- **Pruebas de casos**: los moderadores pueden añadir pruebas a un caso abierto.
- **Cuotas y actividad del gremio**: registra quién ha pagado este mes y consulta las inscripciones a operaciones por miembro.
- **Construcciones, préstamos, torneos y clips**: cuatro nuevas páginas de la comunidad, compartidas con Discord.
- **Logros del juego**: el bot puede mostrar a un miembro sus incursiones en mazmorras y niveles de especialización.
- **Tu semana**: una página con lo que has terminado y lo que viene.
- **Publicaciones de la lista del gremio**: el bot puede mantener publicada la lista de miembros de cada gremio en un canal de Discord.
- **Informe de recursos**: el bot puede registrar su uso de memoria, procesador y disco para planificar el alojamiento.
- **Resumen de temporada**: tu nivel, puntos y recompensas cuando termina una temporada.
- **`/unwrapped`**: el bot puede mostrar a un miembro su propio año.
- **En directo ahora**: mira qué miembros de la comunidad están emitiendo en Twitch.
- **Valoraciones de bases**: los miembros puntúan las bases compartidas de una a cinco estrellas.
- **Galería de eventos**: las imágenes aprobadas de los eventos en un solo sitio.
- **Mantenimiento de bases**: los oficiales del gremio ven qué bases de miembros se están quedando sin energía.
- **Recordatorios de tareas**: actívalos en la página Tareas para recibir por Discord las tareas pendientes y el progreso de tus objetivos.
- **Clasificación de temporada en las carreras**: los diez primeros de cada semana del mes suman en una tabla de temporada.
- **Tus registros de dinero**: Datos personales ahora permite descargar tus registros del banco y del casino.
- **Cobertura de traducción**: `npm run translations:coverage` lista el texto de las páginas que aún no puede traducir ningún idioma.
- **Indicador de no leídas**: el icono de la aplicación instalada muestra que tienes notificaciones sin leer.
- **Cuenta atrás de Año Nuevo**: desde el 26 de diciembre, una cuenta atrás hasta la medianoche, hora de Nueva York, aparece bajo la barra superior.
- **Objetivo de ahorro**: fija tu propio objetivo de Solari en la página del Banco y sigue el progreso.
- **Qué ha cambiado**: la página del registro de cambios nombra las versiones publicadas desde tu última visita.
- **Jugadores en la ciudad**: la página de estado del servicio muestra cuántos jugadores hay en Arrakeen y Harko Village.
- **Progreso del viaje**: la pestaña Viaje muestra cuánto has completado de la historia, los contratos, el códice y los tutoriales.
- **Puntos calientes de PvP y exploradores**: mira dónde luchan más los jugadores y quién ha descubierto más, cuando hay configurado un acceso de solo lectura a la base de datos del juego.
- **Estimación de aparición de especia**: el panel de especia muestra aproximadamente cada cuánto han aparecido nuevos campos en el Desierto Profundo, marcado como estimación.
- **Modo de demostración**: `npm run demo` abre el panel web con datos de ejemplo, aislado de todos los servicios reales.
- **Objetivos sugeridos**: la página de Logros muestra los hitos que tienes más cerca.
- **Tus récords de carreras**: la página de Logros muestra tu mejor puntuación, mejor puesto y semanas clasificadas.
- **Estadísticas del casino**: partidas, victorias, cantidad apostada y mayor premio, por juego, en la página de historial del casino.
- **Índice de precios en Solari**: la página del Mercado representa cómo se mueven los precios en conjunto.
- **Objetos más buscados**: la página del Mercado muestra qué objetos vigilan más miembros.
- **Las insignias de logros** se pueden añadir a tu tarjeta de jugador.
- **Informe semanal de guerras de gremios** en Discord los lunes. Requiere el bot 3.0.2.
- **Exporta e importa los ajustes del bot** en la página Bot.
- **Más rápido en móviles**: accesos directos a Mercado y Banco para la aplicación instalada y controles de mapa más grandes en pantallas táctiles.
- **Nuevas guías**: cómo montar una comunidad nueva, una guía para propietarios y una lista generada de rutas de la API.

## [3.0.1] - 2026-12-21

### Nuevas funciones

- **Unwrapped en vídeo**: tu año se reproduce como vídeo en tu propio navegador, con tu tiempo de juego, vehículos, meses del banco, récords y tipo de jugador.
- **Unwrapped con sonido y para compartir**: una banda sonora que puedes apagar y un enlace para compartir que puedes desactivar cuando quieras.
- **Decorado navideño**: los árboles iluminados están delante de la página con la nieve delante de ellos, y el gorro de Papá Noel se posa sobre el logotipo.
- Tarjetas más fáciles de leer: las tarjetas del portal y de las bases ya no cortan el texto, la tarjeta del viaje muestra barras de progreso y el escaparate de temporada es compacto.
- Corregido el fallo de las recompensas de temporada con "Discord adapter request failed": al reclamar ahora se envían tus roles de Discord al servidor de juego.
- Unwrapped es ahora una historia: desenvuelve una tarjeta sellada y las tarjetas se reproducen solas, con botón de pausa y toque para avanzar, con nuevas tarjetas de tiempo de juego, posición y resumen.
- Las clasificaciones de Hielo procesado, construcción y tiempo de juego muestran los diez primeros en barras, y la página del banco representa los Solaris movidos en los últimos 14 días.
- El botón flotante de Ko-fi ha desaparecido (lo sustituye el botón de la barra superior), Planificar y Comparar ya no se cortan en el mercado en móvil y el calendario funciona con días de Nueva York.
- La hoja de ruta se guarda ahora en un archivo de datos del panel web en lugar de issues de GitHub.
- La barra superior de escritorio es ahora una barra sólida de lado a lado que se queda arriba mientras te desplazas.
- Navidad: la nieve que se acumula en la parte inferior de la pantalla ahora queda delante de las tarjetas.
- Todas las horas del sitio son ahora hora de Nueva York (ET), incluidos los totales diarios de economía, precios y disponibilidad, los filtros de fecha de la auditoría y los eventos recurrentes.
- **Historial bancario en Discord**: `/bank history` muestra tus depósitos y retiradas anteriores, diez por página. Requiere el bot 3.0.1.
- **Tus recompensas en Discord**: `/bounty mine` muestra las recompensas que publicaste y cómo terminó cada una. Requiere el bot 3.0.1.
- **Duelos en Discord**: `/duel` resuelve un cara o cruz o una tirada de dados entre dos miembros con apuestas iguales de su banco de jugador, sin comisión. Requiere el bot 3.0.1, el banco y el juego con Solaris.
- **Informe diario del mercado**: el bot puede publicar una vez al día las mayores subidas y bajadas de precio del mercado. Requiere el bot 3.0.1.
- **Más Navidad en el sitio**: pinos iluminados en la esquina, el trineo de Papá Noel de vez en cuando, un gorro en el nombre de la barra lateral y una cuenta atrás en el Portal.

### Correcciones

- **Actualizaciones del egg de Pterodactyl**: el egg del panel ahora se actualiza a la versión instalada tras una actualización automática, como el del bot. Reinicia el servidor una vez después de actualizar a la 3.0.1.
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

## [2.0.46] - 2026-12-15

### Improvements

- **Pase de temporada rediseñado como pase de batalla**: la página **Pase de temporada** ahora se lee como un auténtico recorrido de recompensas. Junto al banner de temporada hay una insignia de nivel, una barra de XP más gruesa y una vista previa de tu próxima recompensa. El recorrido tiene una barra de progreso con un nodo numerado por cada nivel, rellena hasta donde estás, y se abre en la primera recompensa que te espera (o en tu nivel actual), con un botón **Ir a tu nivel** para volver. Las tarjetas de recompensa son más grandes, con estados claros de reclamada (marca verde), lista para reclamar (brillo dorado) y bloqueada (candado, imagen atenuada), y cada décimo nivel es una tarjeta más ancha de **Recompensa de hito**. Los capítulos de niveles (Niveles 1–10, etc.) muestran cuánto llevas de cada uno. **Reclamar todo lo disponible** está ahora en el propio recorrido en lugar de en una barra ancha más abajo, la nota de progreso automático es una franja fina, y una temporada con una sola categoría de objetivos la muestra como una tarjeta ancha en lugar de una casilla suelta en una fila vacía. Las páginas de temporada mantienen su aspecto oscuro en todos los temas.

### Fixes

- **Reclamar todo ya no sigue diciendo que hay recompensas listas**: después de que **Reclamar todo lo disponible** lo entregara todo, el pase de temporada podía seguir diciendo "1 recompensa lista para reclamar". La página se abre en la lista de temporadas, que omitía el estado de entrega de cada recompensa, así que toda recompensa desbloqueada con objetos del juego contaba como sin reclamar para siempre. Ahora la lista lo incluye, de modo que el recuento baja en cuanto se entregan las recompensas, y una tarjeta solo muestra **Reclamada** cuando se confirma la entrega en el juego. Cuando Reclamar todo se detiene antes de tiempo (por ejemplo, porque sigues conectado al juego o el servidor de juego no respondió), ahora muestra ese motivo en lugar de "Reclamar todo ha terminado".

## [2.0.45] - 2026-12-15

### Fixes

- **La sincronización del progreso de temporada ya no se pausa por una página de proxy**: detrás de Cloudflare o Nginx, la sincronización automática podía detenerse con "El panel web respondió con una página web en lugar de datos de temporada (HTTP 502)". El panel web cerraba las conexiones inactivas a los 5 segundos mientras Cloudflare las reutiliza hasta 15 minutos, así que una solicitud de sincronización podía caer en una conexión que se estaba cerrando, y Cloudflare no reintenta ese tipo de solicitud. Ahora el panel web mantiene abiertas las conexiones inactivas más tiempo del que Cloudflare y Nginx las reutilizan, y la página de temporada reintenta una sincronización fallida una vez a los 3 segundos antes de mostrar un mensaje de pausa.
- **La sincronización del progreso de temporada funciona con personajes veteranos**: guardaba cada nodo del viaje que un personaje hubiera visto, así que un personaje con miles de entradas completadas de códice, contratos o historia hacía que el registro de seguimiento de temporada superara su límite de tamaño y fallaran todas las sincronizaciones. Ahora solo se guardan los nodos que aún pueden contar (recién completados y sin terminar). Un grupo del viaje que el juego no notifique, o un nodo que el panel web no pueda leer, se omite en lugar de hacer fallar toda la sincronización.
- **Los errores de temporada muestran su motivo real**: los problemas de datos del juego se respondían con HTTP 502, que Cloudflare sustituye por su propia página de error, así que la página de temporada solo podía decir que había recibido "una página web en lugar de datos de temporada". Ahora usan estados que Cloudflare deja pasar (422 y 424), así que se muestra el motivo real y la página sigue reintentando según su calendario habitual.
- **Motivo claro cuando la actualización del egg no puede iniciar sesión en Pterodactyl**: la actualización automática del egg a través del área de administración del panel registraba "the panel refused the admin sign-in (500); check the admin user and password" fuera cual fuera el fallo. Un 500 es un fallo del panel, no una contraseña incorrecta: Pterodactyl 1.x responde así cuando su reCAPTCHA está activado, que lo está de forma predeterminada. El actualizador ahora lee la página de inicio de sesión y, cuando el reCAPTCHA está activado, se detiene antes de enviar la contraseña e indica que lo desactives en **Admin → Settings → Advanced**. Los demás fallos se nombran por lo que son: usuario o contraseña incorrectos, sesión rechazada, límite de frecuencia o un error de servidor del panel (con el tipo de error del panel), que no dice nada sobre la contraseña.

## [2.0.44] - 2026-12-15

### Improvements

- **Barras de progreso redondeadas**: todas las barras de progreso del panel web tienen ahora los extremos totalmente redondeados, tanto la barra como su relleno. Esto incluye las barras de Supervivencia de la página Personaje (Salud, Hidratación, Adicción a la especia, Agotamiento por calor y Frío), el progreso de logros, las fases de la tormenta de Coriolis, las barras de nivel y objetivos de temporada, las piezas de construcción de la página de una base y la barra de historia de Unwrapped. Una barra cuya lectura supere su máximo, como Salud 260 / 205, sigue parando en el tope, y las cifras se muestran tal como las notifica el juego.
- **Controles redondeados en el mapa en directo**: los botones, controles de zoom, panel lateral, leyenda, buscador, detalles de marcadores y superposiciones del mapa en directo tienen ahora las mismas esquinas suaves que el resto del panel web. La vista de mapa a pantalla completa sigue de borde a borde.
- **Siluetas de carga en lugar de texto de carga**: las pestañas del gremio (tablón de anuncios, flota, proyectos, encuestas, solicitudes de ingreso, disponibilidad, operaciones, plantillas, peticiones de recursos, incorporación, directorio de bases y campaña del Landsraad), el banco del gremio, los ajustes de la tarjeta de jugador y las páginas de administración y propietario muestran ahora tarjetas provisionales mientras cargan, en lugar de una sola línea "Cargando…", así la página mantiene su forma. Los lectores de pantalla siguen oyendo el mismo mensaje de carga. Las pantallas de carga del chat en directo, las bases y el mercado usan el mismo brillo.
- **Sin huecos vacíos en las rejillas de estadísticas**: cuando la página Personaje o la de una base tiene un número impar de estadísticas, la última ocupa ahora toda la fila en lugar de dejar una celda gris vacía.
- **Pequeñas correcciones de esquinas**: la línea de acento de las tarjetas de jugador queda ahora dentro de las esquinas redondeadas de la tarjeta, y las celdas y la leyenda del mapa de actividad usan esquinas más suaves.
- **Profundidad más suave en tarjetas, botones y menús**: las tarjetas y paneles tienen una sombra en capas con un leve borde superior iluminado, los botones y pestañas quedan ligeramente elevados, los menús y formularios emergentes flotan un escalón más arriba y las barras de progreso y campos de texto se ven ligeramente hundidos. Las sombras toman el tono de tu tema, así los temas claros tienen sombras cálidas y suaves en lugar de grises. El pie del sitio también sigue ahora tu tema, así que su logotipo y enlaces se leen bien en temas claros.
- **Documentación al día**: todas las capturas de la galería de documentación y del README se han vuelto a hacer con esta versión, con imágenes nuevas de las páginas del banco y de logros, y el salón de la fama, las tarjetas públicas de jugador y las páginas de configuración del servidor tienen ahora sus propias páginas de documentación.
- **Los elementos terminados de la hoja de ruta aparecen como publicados**: un elemento cerrado como completado en GitHub ahora siempre aparece como **Publicado** en la página de la hoja de ruta, aunque conserve su antigua etiqueta **Planificado** o **En pruebas**.
- **Registro de la puesta en marcha del banco de jugadores**: la lista de comprobación del banco registra ahora cuándo se abrió en el servidor real, y se mantiene como lista para cualquier servidor nuevo.

## [2.0.43] - 2026-12-14

### New Features

- **Edita las reglas de la comunidad en el panel web**: los administradores tienen una nueva página **Reglamento** en Administración. Contiene la introducción, cada sección y regla numerada, los pasos de aplicación, las infracciones que conllevan directamente un baneo permanente y las palabras finales, y parte de las reglas que el bot de Discord publica hoy. Al guardar se muestra qué cambia en términos de números de regla (como **Regla 3.2 cambiada** o **Regla 8.6 añadida**), se pide confirmación antes de que una regla reciba un número nuevo, requiere la verificación adicional de administrador y queda en el registro de auditoría. El bot de Discord reconstruye su publicación de reglas a partir de cada versión guardada, normalmente en 15 segundos. Requiere el bot de Discord 2.0.32.
- **Historial del reglamento**: cada guardado conserva una versión con quién la guardó, cuándo y qué reglas cambiaron. La página lista las 30 más recientes, y cualquiera puede volver a cargarse en el editor.
- **Avisos de cambios en las reglas**: marca **Publicar un aviso de cambios en el canal de reglas de Discord** y escribe lo que los miembros deben saber. El bot publica el aviso una vez bajo las reglas, con los números de las reglas cambiadas, y elimina el aviso anterior.
- **Botones de enlace en los anuncios del bot**: la pestaña **Anuncios** de la página **Bot de Discord** tiene una nueva sección **Botones de enlace**. Añade hasta cinco botones, cada uno con su propio texto y un enlace `https://`, y el bot los publica como botones en una fila bajo el anuncio, así que ya no hace falta pegar un enlace sin formato en el texto. Los anuncios sin botones se ven como antes. Requiere el bot de Discord 2.0.32; un bot más antiguo publica el anuncio sin los botones.
- **Botón Traducir en los anuncios del bot**: los anuncios enviados desde la pestaña **Anuncios** terminan ahora con un botón **Traducir**. Cualquier miembro que lo pulse recibe una copia privada del anuncio en su idioma de Discord, traducida por el modelo de IA del bot de Discord, y cada idioma se traduce una vez por muchos miembros que lo pulsen. Desmarca **Añadir un botón Traducir** en el formulario para omitirlo. Su etiqueta ocupa 33 de los 3.500 caracteres del mensaje mientras está activado. Requiere el bot de Discord 2.0.32.

### Improvements

- **El contrato de la API del bot se comprueba en cada pull request**: un nuevo flujo de trabajo Bot API Contract ejecuta la prueba de contrato de la API del bot del panel web y la propia prueba de contrato del bot de Discord contra los ejemplos compartidos de `tests/fixtures/bot-api/` en cada pull request y en los push a `main`. El bot se prueba en su rama `main`, o en la cabecera de una pull request abierta del bot que contenga los mismos ejemplos, así que un cambio en la petición o la respuesta de una ruta del bot que el bot no pueda gestionar ahora falla tanto en el panel web como en el bot. Ambas pruebas terminan en aproximadamente un minuto, y la comprobación queda fuera del requisito obligatorio de fusión para que un cambio pendiente en el repositorio del bot nunca bloquee pull requests no relacionadas.

### Upgrade Notes

- No cambia nada en Discord hasta que un administrador guarde el reglamento por primera vez; hasta entonces el bot sigue publicando sus reglas integradas. Un bot más antiguo también conserva sus reglas integradas. No hay ajustes nuevos en ninguno de los dos lados.

## [2.0.42] - 2026-12-14

### New Features

- **Planes de la hoja de ruta por mes**: los elementos de la hoja de ruta pueden llevar ahora un mes previsto, mostrado en cada tarjeta (como **ene 2027**). Un nuevo filtro **Mes objetivo** muestra un mes o un trimestre completo, y los elementos planificados se listan por orden de mes, así que el plan del Q1 2027 empieza por enero. Un mes previsto es un plan, no una promesa.
- **Rediseño de la página de la hoja de ruta**: la hoja de ruta está ahora pensada para un año de planes. Las casillas superiores muestran cada trimestre (y el trabajo publicado antes de planificar por trimestres) con su número de elementos y una barra de progreso; haz clic en una para abrir ese trimestre, agrupado por mes. Cada trimestre es una sección plegable que muestra sus primeros elementos con **Mostrar más**, así la página ya no se convierte en un largo muro de tarjetas. La vista compacta **Lista** es la predeterminada, con la vista **Tarjetas** a un clic. Los nuevos filtros de aplicación, área y tipo se suman al de estado (ahora botones rápidos con recuentos), prioridad y mes objetivo, con ordenación por orden del plan, más votados o actualizados recientemente, y un botón **Borrar filtros**. Los filtros se guardan en el enlace de la página, así que **Copiar enlace a esta vista** comparte exactamente lo que ves. Texto más grande y con más contraste y un diseño para móvil que ya no comprime tres columnas. Seguir y votar funcionan como antes.
- **Hojas de ruta más grandes**: la hoja de ruta lee ahora hasta 500 elementos por repositorio en lugar de los 100 actualizados más recientemente, así los elementos antiguos ya no desaparecen de un plan largo.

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
- **Logros del juego**: el bot puede mostrar a un miembro sus incursiones en mazmorras y niveles de especialización.
- **Tu semana**: una página con lo que has terminado y lo que viene.
- **Publicaciones de la lista del gremio**: el bot puede mantener publicada la lista de miembros de cada gremio en un canal de Discord.
- **Informe de recursos**: el bot puede registrar su uso de memoria, procesador y disco para planificar el alojamiento.
- **Resumen de temporada**: tu nivel, puntos y recompensas cuando termina una temporada.
- **`/unwrapped`**: el bot puede mostrar a un miembro su propio año.
- **En directo ahora**: mira qué miembros de la comunidad están emitiendo en Twitch.
- **Valoraciones de bases**: los miembros puntúan las bases compartidas de una a cinco estrellas.
- **Galería de eventos**: las imágenes aprobadas de los eventos en un solo sitio.
- **El cuidado de las bases se revisa solo**: ya no tienes que abrir **Base upkeep** para mantenerlo al día. El panel revisa por su cuenta el agua y la autonomía del generador de las bases de cada miembro con sesión iniciada cada 30 minutos aproximadamente, así que la bandeja de cuidados está lista en cuanto la abres (pulsa **Refresh readings** para una lectura inmediata), y el gráfico del historial de agua también se completa entre visitas. Si el agua o la autonomía del generador de una base baja a tu nivel de alerta (10 % de agua y 24 horas de generador, o tus propios niveles de **Base plans**), el bot de Discord te envía un MD diciendo qué base necesita agua o combustible y cuándo se espera que se agote el generador, y otro más si se vuelve crítico. Nada se repite hasta que la base se haya rellenado. Desmarca **Send me a Discord DM when water or generator runtime gets low** en la bandeja de cuidados para desactivar los MD.
- **Alertas de precio del mercado por MD de Discord**: las alertas de precio de la lista de seguimiento del **Market planner** ya no esperan a que revises los anuncios. El panel revisa cada 10 minutos aproximadamente el precio de venta más bajo de cada objeto seguido, y cuando baja a tu alerta baja o sube a tu alerta alta, el bot de Discord te envía un MD con el objeto, el precio y tu alerta. Cada cruce envía un MD (el precio tiene que volver a tu rango antes del siguiente) y el tiempo de espera del seguimiento sigue aplicándose. Desmarca **Send me a Discord DM when a watched price crosses my alert** en la lista de seguimiento para desactivarlas.
- **Logros del juego**: el bot puede mostrar a un miembro sus incursiones en mazmorras y niveles de especialización.
- **Tu semana**: una página con lo que has terminado y lo que viene.
- **Publicaciones de la lista del gremio**: el bot puede mantener publicada la lista de miembros de cada gremio en un canal de Discord.
- **Informe de recursos**: el bot puede registrar su uso de memoria, procesador y disco para planificar el alojamiento.
- **Resumen de temporada**: tu nivel, puntos y recompensas cuando termina una temporada.
- **`/unwrapped`**: el bot puede mostrar a un miembro su propio año.
- **En directo ahora**: mira qué miembros de la comunidad están emitiendo en Twitch.
- **Valoraciones de bases**: los miembros puntúan las bases compartidas de una a cinco estrellas.
- **Galería de eventos**: las imágenes aprobadas de los eventos en un solo sitio.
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

## [2.0.12] - 2026-12-02

### New Features

- **Todo el panel web en alemán y francés**: el texto dentro de cada página de funciones (tablas, formularios, tarjetas, filtros, botones y mensajes) sigue ahora el idioma que elijas en el pie de página, no solo los títulos. Tu navegador solo descarga el idioma que estás leyendo.
- **Etiquetas en la hoja de ruta**: cada entrada muestra ahora si es una función, una mejora o una corrección de errores, y su prioridad (alta, media o baja) hasta que se publica. Un nuevo filtro **Prioridad** está junto a los de estado y categoría, y el trabajo en curso se etiqueta como **En curso**.

### Fixes

- **Gráfico de actividad de jugadores más suave**: la línea Ritmo del servidor del Resumen ya no se rompe en picos y cortes cuando falta una lectura durante unos minutos. Los huecos cortos se cubren y la línea se suaviza ligeramente, y el pie sigue mostrando el pico real.
- **Actividad por día y hora**: las casillas de "Actividad por hora" son ahora una cuadrícula semanal con la media de jugadores conectados según tu día y hora locales, sombreada de tranquilo a concurrido, destacando las horas de más y menos actividad. Las horas sin lecturas se marcan en lugar de mostrar "Sin datos, 0 muestras".
- **Página de estado del servicio más corta**: los reinicios aparecen en una línea cada uno con una duración simple como "4 min 11 s", un resumen de reinicios, fallos y duración típica, y los reinicios antiguos plegados. La cronología de estado y reinicios también es compacta, diez entradas cada vez con **Mostrar más**.

### Upgrade Notes

- No hay que configurar nada. Las nuevas etiquetas de la hoja de ruta proceden de las etiquetas de GitHub `priority: high|medium|low` y `type: feature|improvement|bug`, y aparecen justo después de la actualización.

## [2.0.11] - 2026-12-02

### Security

- **Nuestro propio inicio de sesión**: el panel web ya no depende de la beta de Auth.js. Iniciar sesión con Discord usa ahora el código propio del panel web, con un state de un solo uso ligado al navegador y PKCE, así que un enlace de inicio de sesión no se puede reutilizar ni iniciar desde otro navegador. Cada inicio crea una sesión totalmente nueva, y el cierre de sesión solo funciona desde el propio panel web. Sigues con la sesión iniciada tras la actualización: las sesiones existentes siguen funcionando.

### Upgrade Notes

- No hay que cambiar nada: la dirección de redirección de Discord sigue siendo `<APP_URL>/api/auth/callback/discord`, y `AUTH_SECRET` se usa como antes. Un inicio de sesión que estuviera a medias en la pantalla de Discord durante la actualización hay que empezarlo de nuevo.

## [2.0.10] - 2026-12-02

### New Features

- **Más partes del panel web en alemán y francés**: el título y la introducción de cada página, la página de inicio, la de inicio de sesión, las de error y "página no encontrada", y los mensajes comunes como **Reintentar** siguen ahora el idioma que elijas en el pie. El texto dentro de las páginas de funciones (tablas, formularios y tarjetas) sigue en inglés por ahora.
- **Sigue a tu personaje en directo en el mapa**: con `CONSOLE_REALTIME_STREAM=true`, el mapa sigue a tu propio personaje desde el flujo en tiempo real de la Consola, unas cinco veces por segundo, en lugar de comprobar cada tres segundos. El panel web mantiene un único flujo con la Consola para todos, envía a cada miembro solo su propia posición, vuelve a comprobar tu sesión y vinculación de personaje cada 30 segundos y vuelve a las actualizaciones normales cada tres segundos cuando el flujo no está disponible. Necesita una clave de Consola con lectura de Realtime Data y Players.
- **Objetivos de temporada de reputación de facción**: con `SEASON_REPUTATION_OBJECTIVES=true`, los planes automáticos de temporada pueden incluir "Gana nueva reputación de facción", en la categoría Facción. Solo se ofrece cuando la Consola confirma que la reputación pertenece a tu personaje vinculado, y solo cuenta la reputación ganada desde que empieza el seguimiento.
- **Sondeo del chat de gremio y grupo**: `npm run chat:survey` escucha el flujo de chat del juego durante unos minutos e informa de cómo se enrutan y estructuran los mensajes de gremio y grupo, sin registrar textos, nombres ni ID. Compartir ese informe es el siguiente paso para mostrar el chat de gremio y grupo en el Chat en directo.

### Upgrade Notes

- Todo lo nuevo está desactivado hasta que lo actives: `CONSOLE_REALTIME_STREAM` y `SEASON_REPUTATION_OBJECTIVES` son `false` de forma predeterminada. Los cambios de idioma no requieren configuración.

## [2.0.9] - 2026-12-01

### New Features

- **Un área de administración**: da acceso de administrador a uno o más roles de Discord con `ADMINISTRATOR_DISCORD_ROLE_IDS` y esos miembros podrán abrir `/admin` (por su dirección; no está en el menú). El acceso se vuelve a comprobar con Discord en cada página y acción, así que quitar el rol lo retira al momento. Cualquier cosa que cambie datos requiere antes un inicio de sesión reciente o, cuando un administrador lo active, un código de una app de autenticación (con diez códigos de recuperación de un solo uso). Define `ADMIN_REQUIRE_TWO_STEP=true` para que el código de la app sea obligatorio. Cada paso queda en el registro de auditoría.
- **Arregla transferencias de Solaris atascadas**: los administradores ven todos los depósitos y retiradas del casino sin terminar en `/admin/transfers` y pueden cerrar uno de resultado desconocido como **completado** o **fallido** tras comprobar los Solaris del jugador en la Consola, con un motivo obligatorio. Los Solaris de una retirada fallida vuelven a la cartera. No se envía nada al juego y una transferencia nunca se puede cerrar dos veces.
- **Un resumen de estado y métricas más completas**: `/admin/health` muestra de un vistazo las tasas de solicitudes y errores por página, los tiempos de respuesta de la Consola y Redis, las tareas en segundo plano y las cachés. `/api/metrics` informa además de las solicitudes y latencia por ruta, las llamadas a la Consola, los tiempos de comandos de Redis y las ejecuciones de tareas.
- **Copias de seguridad programadas de Redis**: define `REDIS_BACKUP_DIR` y el panel web escribirá cada día una copia comprimida y con suma de verificación de su Redis (`REDIS_BACKUP_INTERVAL_HOURS`, conservando `REDIS_BACKUP_RETENTION`, 14 de forma predeterminada). Se excluyen las sesiones, cachés y otros datos de vida corta. `npm run redis:backup` crea, lista, verifica y restaura copias (primero un simulacro; solo añade las claves que faltan salvo que indiques `--replace`). El estado y los archivos están en `/admin/backups`.
- **Los anuncios de bases pueden caducar, denunciarse y moderarse**: define `MARKETPLACE_LISTING_DAYS` y los anuncios salen del catálogo esos días después de publicarse o renovarse; los propietarios reciben un recordatorio en la bandeja una semana antes y **Renovar anuncio** lo recupera. Cualquier miembro puede **Denunciar anuncio**, lo que abre un caso de moderación, y los moderadores y administradores pueden **Ocultar**, **Quitar** o **Restaurar** un anuncio en `/moderation/marketplace` con un motivo que ve el propietario.
- **Sigue entradas de la hoja de ruta**: **Sigue** una entrada en `/roadmap` y recibirás una alerta en la bandeja cuando cambie su estado, por ejemplo a En pruebas o Publicado.
- **La cartera de Solaris se actualiza en directo en todos los dispositivos**: una apuesta, premio, transferencia o recarga actualiza en un momento el saldo de todas las pestañas del casino abiertas, en cualquier dispositivo en el que hayas iniciado sesión. Solo se envía una señal de "algo ha cambiado"; cada pestaña recarga su propio saldo.
- **Notificaciones en el dispositivo**: activa **Notificaciones del dispositivo** en los ajustes de la bandeja y las nuevas alertas aparecerán como notificaciones del sistema en ese móvil u ordenador, incluso con el panel web cerrado. Respeta tus categorías silenciadas, tiempos de espera y horas de silencio, solo dice qué categoría tiene novedades (nunca los detalles) y se detiene cuando ese dispositivo cierra sesión. El operador del servidor lo activa una vez con `npm run push:keys`.
- **Busca en todo el Chat en directo y silencia en todos los navegadores**: **Buscar en todo el historial** encuentra mensajes por nombre o texto en todo lo que el panel web aún guarda de ese mapa, de 50 en 50 hacia atrás. Los remitentes silenciados se guardan ahora en tu cuenta, así la lista te sigue a cualquier navegador, y el servidor los excluye del historial, la búsqueda y la transmisión en directo.
- **Recordatorios de Discord para operaciones, encuestas y eventos del gremio**: los líderes de gremio los activan en **Operaciones → Recordatorios de Discord**: hasta tres recordatorios antes de cada operación (por MD a todos los inscritos o publicados en un canal mencionándolos), avisos cuando cambia la hora o el punto de encuentro o se cancela, y apertura y cierre de encuestas. Los miembros inscritos en un evento de la comunidad reciben un MD antes de que empiece (`EVENT_REMINDER_MINUTES`, de forma predeterminada 60 y 10 minutos). Los envía el bot de Arrakis; el panel web nunca contacta con Discord por sí mismo.
- **Planes de temporada más variados**: los objetivos automáticos recuerdan ahora tus tres últimas temporadas, así los mismos tipos salen menos, y las metas suben un poco cuando completaste la mayor parte del plan anterior o bajan cuando completaste poco.
- **Tu marcador del mapa se desliza**: el marcador de tu personaje en el mapa en directo se mueve ahora suavemente entre lecturas de posición en lugar de saltar, y sigue saltando directamente tras un teletransporte, un cambio de mundo o si prefieres movimiento reducido.
- **Las versiones se comprueban antes de instalarse**: el instalador y el actualizador automático confirman ahora, a partir del registro firmado de procedencia de compilación de GitHub, que el archivo de la versión fue compilado por el flujo de publicación de este repositorio en `main` antes de instalarlo, además de la comprobación de la suma de verificación. Una versión sin un registro firmado coincidente se rechaza. Define `AUTO_UPDATE_ATTESTATION=off` solo si tu servidor no puede acceder a la API de GitHub.
- **Alemán y francés**: elige **Deutsch** o **Français** en el nuevo menú **Idioma** del pie de página. La navegación, los menús y el pie están traducidos, y el panel web recuerda la elección en tu cuenta. Sin elección, sigue el idioma de tu navegador. Las páginas de funciones siguen en inglés por ahora.

### Fixes

- **El gráfico de actividad de jugadores ahora es suave**: el gráfico "Ritmo del servidor" del portal ya no parece un código de barras puntiagudo. Las lecturas se promedian en tramos de 15 minutos y se dibujan como una curva suave con un relleno ligero y líneas guía tenues. La curva nunca pasa por encima ni por debajo de las lecturas que atraviesa, los huecos en la recogida siguen viéndose como cortes y **Pico** sigue mostrando la lectura individual más alta.

### Upgrade Notes

- Todo lo nuevo está desactivado o es inofensivo hasta que lo configures. Ajustes opcionales: `ADMINISTRATOR_DISCORD_ROLE_IDS` y `ADMIN_REQUIRE_TWO_STEP` para el área de administración, `REDIS_BACKUP_DIR` (más `REDIS_BACKUP_INTERVAL_HOURS` y `REDIS_BACKUP_RETENTION`) para las copias, `MARKETPLACE_LISTING_DAYS` para la caducidad de anuncios y `EVENT_REMINDER_MINUTES` para los recordatorios de eventos (`0` los desactiva).
- Notificaciones en el dispositivo: ejecuta `npm run push:keys` una vez y define los valores mostrados `WEB_PUSH_PUBLIC_KEY`, `WEB_PUSH_PRIVATE_KEY` (mantenlo en secreto) y `WEB_PUSH_SUBJECT` (un contacto `mailto:` o `https:`). `APP_URL` debe ser la dirección HTTPS pública.
- Los recordatorios de Discord necesitan el bot 2.0.9 o posterior con `DASHBOARD_URL` y `DASHBOARD_API_TOKEN` (el `BOT_API_TOKEN` del panel web) definidos.
- La procedencia de compilación se comprueba a partir de esta versión (`AUTO_UPDATE_ATTESTATION=check`, el valor predeterminado). El actualizador y el instalador necesitan acceder a `api.github.com`, cosa que ya hacen para encontrar versiones.

## [2.0.7] - 2026-11-28

### New Features

- **Los enlaces al panel web se ven mejor en Discord**: publicar un enlace al panel web en Discord muestra ahora una tarjeta en condiciones en lugar de la vista previa simple: el título y logotipo de Arrakis Control, una breve descripción, lo que puedes hacer (mapas 3D en directo, tus bases, un solo espacio de trabajo) y botones **Iniciar sesión**, **Abrir el mapa** y **Novedades**. Usa las nuevas vistas previas de enlaces con componentes de Discord, y lo que no pueda mostrarlas sigue recibiendo la vista previa normal.
- **Métricas para operadores de servidores**: define `METRICS_TOKEN` y apunta Prometheus (o cualquier recolector) a `/api/metrics` para seguir la memoria, el tiempo activo, el retardo del bucle de eventos y el rendimiento de la caché compartida del panel web. Está desactivado hasta que definas el token, exige ese token en cada solicitud y nunca incluye datos de miembros. Consulta `docs/administration/monitoring.md`.
- **Vota en la hoja de ruta**: los miembros con sesión iniciada pueden votar entradas planificadas y en curso en `/roadmap` (un voto cada uno, haz clic de nuevo para retirarlo), y todos ven cuántos votos tiene cada entrada, así queda claro qué quiere más la comunidad. Nunca se muestra quién votó.
- **Instala el panel web como aplicación**: Chrome, Edge y Android pueden instalar ahora Arrakis Control desde la barra de direcciones o el menú (**Instalar aplicación** / **Añadir a pantalla de inicio**), y Safari en iPhone con **Compartir → Añadir a pantalla de inicio**. Se abre en su propia ventana con el icono de Arrakis y tiene accesos directos al mapa en directo, tu bandeja y las novedades. No se guarda nada para usar sin conexión, así que necesita conexión como la web.
- **Buscar y silenciar en el Chat en directo**: busca en los mensajes cargados por nombre o texto, y silencia a un remitente para ocultar sus mensajes en este navegador (quita el silencio cuando quieras desde **Silenciados**). Silenciar solo cambia lo que tú ves: no se borra nada y los demás miembros siguen viéndolo todo.
- **Tu cartera de Solaris se sincroniza entre pestañas**: una apuesta, premio, transferencia o recarga en una pestaña actualiza al momento el saldo de tus otras pestañas abiertas del mismo navegador, en lugar de esperar a que vuelvas a ellas. Entre pestañas solo pasa una señal de "algo ha cambiado"; cada una recarga su saldo desde el servidor. Otros dispositivos se siguen actualizando al abrirlos.
- **Versiones firmadas que puedes comprobar**: cada versión a partir de la 2.0.7 lleva una atestación firmada de procedencia de compilación para su archivo, manifiesto y egg, así puedes confirmar que una descarga vino del flujo de publicación de este repositorio con `gh attestation verify <file> --repo RealXKenny/Arrakis-Control-Dashboard`. El instalador y el actualizador automático siguen usando la suma de verificación por ahora.
- **Redis Cluster se prueba en cada cambio**: el conjunto completo de pruebas de integración de Redis se ejecuta ahora también contra un Redis Cluster de seis nodos en cada pull request y debe pasar antes de publicar, con la imagen de Redis fijada a una versión exacta. Los despliegues en clúster tienen la misma cobertura que un único servidor Redis.

### Fixes

- **La consola vuelve a limpiarse al arrancar y se lee como la del bot**: el panel web limpia ahora la consola y muestra primero la cabecera de Arrakis Control, igual que el bot, así que un reinicio empieza en una pantalla limpia. Cada línea tiene una marca de tiempo, nivel y categoría en color: las líneas del panel web ya no llevan un segundo prefijo `NEXT` (que duplicaba la marca de tiempo y separaba las líneas de detalle), y la cabecera de inicio de Next.js se reduce a una línea `STARTUP` ("Next.js 16.4.6 ready in 312ms"). Cualquier otra cosa que muestre Next.js sigue apareciendo, en su propia categoría `NEXT`.

### Upgrade Notes

- La tarjeta de Discord necesita `APP_URL` con la dirección pública del panel web (ya lo está si funciona el inicio de sesión); sin ello Discord muestra la vista previa normal. Discord conserva una vista previa unos 30 minutos, así que un enlace publicado antes de la actualización puede mostrar la antigua hasta entonces.
- Opcional: define `METRICS_TOKEN` (al menos 32 caracteres aleatorios) para activar `/api/metrics`.
- No hay que configurar nada. Como en el bot, la consola solo se limpia en un terminal o contenedor de Pterodactyl, nunca cuando la salida está redirigida o se define `NO_COLOR` / `LOG_COLOR=never`. Las líneas de actualización mostradas antes del reinicio se limpian con ella.

## [2.0.6] - 2026-11-28

### New Features

- **Mira dónde tienes la sesión iniciada**: una nueva página **Dispositivos conectados** (Personal → Privacidad, y en el menú de la cuenta) lista cada navegador y aplicación con sesión en tu cuenta, con un nombre aproximado como "Firefox on Windows", cuándo inició sesión y cuándo se usó por última vez. **Cerrar sesión** termina un dispositivo que no reconozcas, y **Cerrar sesión en todas partes** (escribe `SIGN OUT EVERYWHERE` para confirmar) termina todas las sesiones a la vez, incluida la actual. Solo se guardan ese nombre aproximado y las fechas: ni dirección IP ni ubicación.
- **La progresión en tus datos personales**: la página **Datos personales** incluye ahora tu planificador de progresión (objetivos, listas de investigación y recetas, configuraciones de habilidades, marcas del viaje, lista de tareas y cuaderno) y tu diario de observaciones, para que puedas exportarlos con el resto de tus datos o borrarlos. Ambos pertenecen a tu personaje vinculado actualmente; si no hay personaje vinculado, o no se puede confirmar la vinculación, aparecen como no disponibles y no se lee ni cambia nada.

### Upgrade Notes

- No hay que configurar nada. Las sesiones iniciadas antes de la 2.0.6 aparecen en la lista de dispositivos cuando se vuelven a usar; **Cerrar sesión en todas partes** también las termina.

## [2.0.5] - 2026-11-27

### New Features

- **Clasificación semanal de Solaris con premios**: una nueva pestaña **Esta semana** en `/solaris` clasifica a los personajes por cuántos Solaris han ganado desde el lunes a las 00:00 UTC, así todos tienen una nueva oportunidad cada semana. Funciona sola: la tabla se registra cada pocos minutos, la semana se cierra automáticamente y se muestran los ganadores de la anterior. Define `SOLARIS_WEEKLY_PRIZES` (por ejemplo `500000,250000,100000`) para premiar los primeros puestos; los ganadores recogen el premio en la página con **Cobrar premio** estando desconectados del juego, con el mismo pago de Solaris verificado que el casino (nunca se paga dos veces ni se reenvía cuando el juego no lo confirma). Los premios están desactivados hasta que definas las cantidades.
- **Solari en el banco en la clasificación de Solaris**: el total de un personaje es ahora su crédito Solari en el banco (las "Reservas personales" de la página Personaje) más las monedas Solaris que lleva encima, y la tabla muestra banco, monedas y total.

### Fixes

- **El chat de proximidad se capta tal como lo envía el juego**: el juego redirige el chat de proximidad a `chat.proximity`, y el Chat Bridge intercepta ahora el flujo `chat.intercept` del broker mediante un exchange de cabeceras privado que solo deja pasar las copias dirigidas a `chat.proximity`, así que los susurros y el chat de gremio y de grupo nunca llegan al panel web. El chat de proximidad aparece en un nuevo destino de solo escucha **Proximidad (cercano)** en el Chat en directo, cada mensaje se guarda una vez y el emisor se obtiene del usuario autenticado por el broker. Actívalo con `CHAT_PROXIMITY_ENABLED=true`.
- **La clasificación de Solaris mostraba 0 personajes**: buscaba un `player_id` en la lista de jugadores de la Consola, pero la Consola llama `actor_id` al id del personaje, así que se omitían todos y se guardaba en caché una tabla vacía. Ahora lee el id correcto, y una lista de jugadores sin ids utilizables se rechaza en lugar de guardarse como tabla vacía.
- **Una tabla de Solaris desactualizada ahora se refresca al abrir la página**, y la página vuelve a comprobar cada minuto hasta que llegan las cifras nuevas, en lugar de quedarse con una lectura antigua.

### Upgrade Notes

- **El chat de proximidad necesita nuevos permisos de RabbitMQ**: el usuario del chat necesita configurar, escribir y leer en `arrakis-chat-filter-.*` y leer en `chat.intercept`. El comando está en "Proximity chat" en `docs/features/live-chat.md`. Sin ello, el chat de mapa sigue funcionando y el puente registra qué paso se rechazó.
- Opcional: define `SOLARIS_WEEKLY_PRIZES` para activar los premios semanales. Pagar premios requiere que la clave de API de la Consola tenga acceso de escritura a jugadores y una dirección HTTPS de la Consola, como la entrega de recompensas de temporada. La primera semana empieza a contar en cuanto se ejecuta la 2.0.5.

## [2.0.4] - 2026-11-27

### New Features

- **Chat de proximidad en el Chat en directo**: define `CHAT_PROXIMITY_ENABLED=true` y el chat cercano del juego que se oiga en tus servidores de chat aparecerá en el Chat en directo con la insignia Proximidad. Es de solo lectura y está desactivado de forma predeterminada; los susurros y el chat de gremio y de grupo nunca se muestran. Aún hace falta comprobar en real si tu juego envía el chat de proximidad por RabbitMQ (el puente de chat del bot registra qué tipos de chat ve).

### Fixes

- **El registro de cambios de la 2.0.3 del panel web nunca se publicó en Discord**: el bot publica las versiones del panel web a partir del registro de cambios publicado (`docs/changelog/dashboard.md`), y la 2.0.3 se quedó fuera. Ahora está añadida, así que el bot publicará las notas de la 2.0.3 cuando esta versión esté en ejecución, y una prueba garantiza que cada versión lleve sus propias notas.
- **Las actualizaciones ya no se quedan atascadas esperando una línea de disponibilidad**: el supervisor de actualizaciones esperaba para siempre la línea de disponibilidad de una versión nueva. Un panel web que pasó de la 2.0.1 a la 2.0.2 (que nunca la mostraba) seguía funcionando pero dejaba de buscar actualizaciones. Una versión que no la haya mostrado tras el doble de `AUTO_UPDATE_HEALTH_SECONDS` ahora se revierte. El actualizador es compartido con el bot.

### Upgrade Notes

- Un panel web que se actualizó de la 2.0.1 a la 2.0.2 puede seguir esperando esa línea y no actualizarse. Reinicia el servidor del panel web una vez: vuelve a la 2.0.1 y luego instala la versión más reciente.

## [2.0.3] - 2026-11-27

### New Features

- **Clasificación de Solaris** (`/solaris`, en Comunidad junto a la de mazmorras): personajes ordenados por los Solaris que tienen, con cifras destacadas (personajes clasificados, Solaris en mano, el más rico, mediana), búsqueda por nombre y tu propio puesto. Los saldos proceden de las rutas de jugadores de la Consola en una sola actualización cada 10 minutos compartida mediante la caché de Redis, nunca una por visitante, y al navegador solo llegan nombres de personajes y saldos. Los saldos que no se pudieron leer se omiten y se cuentan en lugar de mostrarse como cero.
- **Unwrapped** (`/unwrapped`, en Comunidad): el resumen del año en tarjetas deslizables, un conjunto para el servidor (versiones publicadas, la mayor versión, incursiones en mazmorras y la más rápida, Solaris acumulados, elementos de la hoja de ruta publicados) y otro para ti (tus récords de mazmorras y los del servidor, tu puesto en Solaris y, si tu diario de progresión lo registra, los niveles y experiencia ganados). Solo usa datos que el panel web ya guarda: una tarjeta sin datos se omite en lugar de mostrarse como cero, y las cifras históricas o actuales lo indican en la tarjeta.

### Fixes

- **Las actualizaciones ya no se detienen en `package-lock.json`**: npm reescribe el lockfile por su cuenta (por ejemplo, al reinstalar el egg), y el actualizador lo consideraba un cambio local y se negaba a actualizar. El actualizador, compartido con el bot, ahora siempre sustituye `package-lock.json` y `npm-shrinkwrap.json` por la copia de la versión. Los archivos que hayas editado siguen protegidos como antes.
- **Se detecta el arranque**: el panel web nunca mostraba la línea `Arrakis Control Dashboard is listening` que esperan la comprobación de estado del supervisor de actualizaciones y el egg de Pterodactyl, así que el panel podía quedarse en "Starting" y una actualización instalada nunca se confirmaba como correcta. La línea de disponibilidad del lanzador dice ahora exactamente eso.
- **Todas las líneas de la consola mantienen el diseño común**: las líneas de arranque de Next.js y los mensajes del lanzador (incluidas las notas de migración de `.env`) se muestran con el mismo estilo bajo `NEXT` y `STARTUP`, un mensaje más largo que la consola (120 columnas dentro de Pterodactyl) continúa en líneas sangradas bajo su propio ámbito en lugar de saltar bajo la marca de tiempo, y los ámbitos más largos que la columna de 12 caracteres usan un nombre corto.

### Upgrade Notes

- Un servidor atascado en la 2.0.1 con `Conflict: package-lock.json` sigue ejecutando el actualizador antiguo. Borra `package-lock.json` en el Administrador de archivos del panel y reinicia una vez; la actualización instalará entonces la versión más reciente.

## [2.0.2] - 2026-11-27

### New Features

- **Actualizaciones instantáneas**: el panel web y el bot pueden instalar ahora una versión nueva unos 30 segundos después de publicarse, en lugar de esperar a la siguiente comprobación programada. Añade a ambos repositorios un webhook de GitHub para eventos de release que apunte a `/api/v2/updates/github` y esté firmado con `UPDATE_WEBHOOK_SECRET`; el panel web comprueba la firma y anota la versión nueva, y los supervisores de actualizaciones del panel web y del bot (`AUTO_UPDATE_SIGNAL_URL`) la consultan cada `AUTO_UPDATE_SIGNAL_SECONDS`. La nota solo adelanta una comprobación: la versión se sigue descargando de GitHub y verificando archivo por archivo, y se siguen aplicando el canal, la versión fijada, la ventana de mantenimiento, las versiones omitidas y la reversión. La comprobación programada sigue activa como respaldo.
- **Destacados de la clasificación de mazmorras**: una fila de cifras principales (mazmorras con récord, incursiones contadas, la más rápida, la más jugada) y los personajes con más récords del servidor.
- **Filtro por tamaño de grupo** en las pestañas de récords y personal: solo, dúo o grupo (3+).
- **Diferencia con el récord del servidor**: las incursiones recientes y las mejores marcas personales muestran una insignia "Récord del servidor" o a cuánto están del récord, y la pestaña personal cuenta los récords del servidor que tienes.

### Fixes

- **Pasar un servidor 2.0.0 a las actualizaciones automáticas**: una instalación 2.0.0 no tiene actualizador y su `package.json` carece de los ajustes de publicación que lee, así que nunca podía actualizarse sola. Reinstalar un servidor así desde el panel ahora solo añade los archivos verificados del actualizador y `.arrakis/bootstrap.json` (los ajustes de publicación), no cambia ningún archivo existente y muestra el comando de inicio que debes configurar. El actualizador instalará entonces la versión más reciente en el siguiente inicio, conservando `.env`, los certificados y tus propios archivos.

### Upgrade Notes

- En un servidor que aún use la 2.0.0: haz una copia de seguridad de Redis, importa el egg nuevo, elige **Reinstall Server**, configura el comando de inicio en **Admin → Servers → Startup** como `cd /home/container && exec node scripts/deployment/updater/supervisor.mjs` y reinicia. Importar un egg no cambia el comando de inicio de un servidor existente. Los pasos están en `docs/deployment/automatic-updates.md`.
- Los servidores que ya están en la 2.0.1 con el actualizador se actualizan solos.
- Para activar las actualizaciones instantáneas, define `UPDATE_WEBHOOK_SECRET` (32 caracteres o más) en el panel web, añade a ambos repositorios de GitHub un webhook con la URL de carga `https://<your dashboard>/api/v2/updates/github`, tipo de contenido `application/json`, el mismo secreto y solo el evento **Releases**, y después define `AUTO_UPDATE_SIGNAL_URL=https://<your dashboard>/api/v2/updates/signal` en el bot. Sin esto, las actualizaciones mantienen su calendario habitual. Los pasos están en `docs/deployment/automatic-updates.md`.

## [2.0.1] - 2026-11-26

### New Features

- **Clasificación de mazmorras** (`/dungeons`, en Comunidad): la incursión más rápida de cada mazmorra y dificultad, incursiones recientes con filtros de mazmorra y dificultad y paginación, y tus mejores marcas personales de tu personaje vinculado. Solo lee los endpoints documentados de la Consola `/api/dungeons/leaderboard` y `/api/dungeons/runs`, muestra cuándo se actualizaron los datos, se refresca automáticamente mientras la página está visible y conserva la última lectura válida con una etiqueta clara "En caché" cuando la Consola no está accesible. Los miembros del grupo que borraron su personaje quedan sin nombre.
- **Hoja de ruta pública** (`/roadmap`): trabajo planificado, en curso, en pruebas y publicado de ambos repositorios de Arrakis Control. Solo aparecen las issues con la etiqueta `roadmap`; nunca aparece nada etiquetado como seguridad, privado, interno, confidencial o embargado, se excluyen las pull requests, y una versión objetivo o fecha límite solo se muestra cuando un responsable la definió en el hito de la issue.
- **Actualizaciones automáticas para Pterodactyl**: el egg inicia ahora un supervisor de actualizaciones que instala versiones verificadas al arrancar y de forma programada (canal estable o preliminar, versión fijada, intervalo, ventana de mantenimiento UTC opcional, token de solo lectura opcional). Cada archivo se comprueba contra la suma de verificación de la versión, el digest de GitHub y un nuevo manifiesto por archivo; la versión se compila en una carpeta temporal antes de detener el panel web; ningún archivo que hayas cambiado o añadido se sobrescribe nunca, y una versión que no arranca se revierte y se omite.

### Improvements

- Una caché central de Redis respalda ahora las lecturas de la Consola compartidas por todos los visitantes (capas del mapa, jugadores conectados, totales de jugadores, historial de reinicios, catálogo de objetos, puntos de interés del centro social, récords de mazmorras y la hoja de ruta): una solicitud externa por actualización sin importar cuánta gente mire, refresco en segundo plano de datos obsoletos, últimas lecturas válidas durante las caídas, bloqueos de actualización distribuidos entre instancias, entradas versionadas y validadas y compatibilidad con Redis Cluster. Las operaciones sensibles para la seguridad nunca usan datos en caché. Consulta `docs/architecture/caching.md`.
- Las lecturas de la Dune Console tienen ahora un tiempo límite configurable (`DUNE_API_TIMEOUT_MS`, 20 segundos de forma predeterminada; la sonda de estado sigue en 10 segundos como máximo), hasta dos reintentos aleatorizados que respetan `Retry-After` y un cortacircuitos que falla rápido durante una caída. Las escrituras nunca se reintentan.
- La advertencia `Provider network failure … /api/server/status duration ms=5001` ha desaparecido: los fallos recuperables sueltos se registran en DEBUG, una caída prolongada genera una advertencia (más un breve resumen como máximo cada diez minutos) y la recuperación una línea informativa. Las escrituras fallidas siguen generando advertencias.
- Las páginas que se actualizan en segundo plano se pausan mientras la pestaña está oculta y ya no vuelven a pedir datos que el servidor ya renderizó.
- El egg de Pterodactyl ofrece ahora todos los ajustes de la aplicación (chat en directo, TLS de RabbitMQ, casino, Actividad de póker, revisores de eventos, tiempo límite de la Consola, ajustes de mazmorras y hoja de ruta) y oculta las credenciales de RabbitMQ y GitHub a los usuarios del panel. Las pruebas mantienen sincronizados el egg, `.env.example` y el esquema de entorno.

- Los problemas de conexión con Redis se registran ahora con su motivo, como `ECONNREFUSED`, `ETIMEDOUT` o `WRONGPASS`: una advertencia cuando cae la conexión y una línea informativa cuando se recupera, en lugar de silencio. Advertencias como "Community event announcements are temporarily unavailable" y "Population sample unavailable" ahora también incluyen ese motivo. Las cadenas de conexión se eliminan de estos mensajes.
- Iniciar el panel web antes de que exista una compilación de producción ahora se detiene con un mensaje claro para ejecutar `npm run build` (o reconstruir el servidor de Pterodactyl) en lugar de un error de Next.js.
- Actualizaciones de dependencias: Next.js 16.4.6, React 19.3.1, amqplib 2.4.2 y versiones de parche de Vitest, Playwright, Tailwind CSS, Prettier y la configuración de ESLint de Next.js.
- Limpieza de código sin cambios de comportamiento: se eliminó código sin usar (un antiguo intercambio de inicio de sesión con Discord, funciones auxiliares de vehículos, mercado y bases sin usar y ganchos solo para pruebas que nadie llamaba), se dejó de exportar valores usados solo en su archivo y se quitaron dos paquetes sin usar, `@fontsource/jetbrains-mono` (la fuente va incluida localmente) y `@types/amqplib` (amqplib incluye sus propios tipos).
- Los temporizadores en segundo plano y los receptores de eventos ya no entregan promesas a funciones de retorno que las ignoran, y el flujo de publicación solo se inicia con ejecuciones de CI en `main`, así que los push a pull requests y ramas de versiones ya no crean una ejecución de publicación omitida.

### Fixes

- Las temporadas automáticas clasifican ahora los objetivos generados de cada miembro en la categoría en la que el juego los sigue: metas de XP y nivel en Niveles, historia en Historia, contratos en Misiones secundarias, entradas del códice en Exploración y otras metas del viaje en Logros. Antes, los 100 estaban en Logros y las demás tarjetas mostraban "0/0 No hay objetivos configurados". Las categorías que una temporada no usa se ocultan; Facción sigue oculta porque la reputación de facción no es una prueba verificada del juego.
- La sincronización del progreso de temporada ya no se detiene para siempre con un error JSON `Unexpected token '<'` cuando un proxy o un servidor reiniciándose responde con una página web, un tiempo agotado o un límite de frecuencia. Explica lo ocurrido, muestra el estado HTTP y reintenta automáticamente a los 30 segundos, luego a 1, 2 y hasta 5 minutos. Los rechazos definitivos, como no tener personaje vinculado, siguen deteniéndose con su motivo.
- Los logotipos de gremio que faltan o no cargan muestran ahora las iniciales del gremio en la página del gremio y en el directorio, incluso cuando la imagen falló antes de que la página terminara de cargar, en lugar de mostrar una imagen rota.

### Upgrade Notes

- Los servidores Pterodactyl creados con un egg antiguo siguen iniciando el panel web directamente. Para recibir actualizaciones automáticas, importa el egg nuevo (o cambia el comando de inicio a `node scripts/deployment/updater/supervisor.mjs`) como se describe en `docs/deployment/automatic-updates.md`. **Reinstall** ya no sobrescribe una instalación existente.
- Nuevos ajustes opcionales: `DUNE_API_TIMEOUT_MS`, `DUNGEON_LEADERBOARD_REFRESH_SECONDS`, `ROADMAP_REPOSITORIES`, `ROADMAP_LABEL`, `ROADMAP_REFRESH_SECONDS`, `ROADMAP_GITHUB_TOKEN` y los ajustes `AUTO_UPDATE_*`. Todos tienen valores predeterminados seguros.

## [2.0.0] - 2026-11-25

### New Features

- Arrakis Hold'em: Texas Hold'em opcional con dinero ficticio que los miembros abren como Actividad de Discord, desde Discord o con el comando `/poker` del bot. Hasta cuatro jugadores por sala, con jugadores de IA opcionales para quien no encuentre a una segunda persona. Las fichas nunca son Solaris. Desactivado salvo que `POKER_ACTIVITY_ENABLED=true`.
- Páginas separadas de Arrakeen y Harko Village muestran imágenes del mapa del juego con marcadores aproximados de personajes vinculados.
- Arrakeen incluye marcadores filtrables y alineados aproximadamente de ubicaciones, servicios y contratos de la comunidad, con una lista accesible por teclado.
- Arrakeen usa iconos de marcadores específicos por categoría del atlas proporcionado.
- Los mapas de Arrakeen y Harko Village se pueden arrastrar para desplazarse y ampliar con los botones o la rueda del ratón, como Hagga Basin.

- Harko Village muestra ahora los puntos de interés de la Consola (vendedores, Intercambio CHOAM, Banco, Consulado Imperial, representantes de las casas) como marcadores del mapa y puede situar al personaje vinculado.
- Los marcadores de la comunidad de Arrakeen se han realineado con los iconos del mapa del juego y posiciones medidas, reduciendo el desfase típico de unos 8 m a unos 4 m.
- Los mapas en directo pueden usar una posición de agente inferida reciente e inequívoca para el personaje vinculado, y recurren a las posiciones de la Consola cuando no hay datos en tiempo real.
- El panel Ritmo del servidor del portal puede mostrar siete días de población agregada observada por día y hora locales, incluidos los recuentos de muestras y los estados de datos ausentes.
- El estado del servicio muestra la cola de reinicios activa de la Consola con cuentas atrás ajustadas al servidor y un estado explícito de no disponible. Los reinicios diarios y por cambio de IP no se incluyen en esa cola.
- El estado del servicio muestra los registros recientes de reinicios de la Consola cuando existen, sin tratar los reinicios como incidentes confirmados ni inventar causas.
- Los miembros con un rol de visor de copias configurado aparte pueden ver el estado saneado de las copias de seguridad programadas del sistema y los inventarios de base de datos y sistema. La presencia del archivo no prueba el éxito ni un ensayo de restauración; los resultados por archivo y las pruebas de ensayo siguen sin estar disponibles.
- El estado del servicio incluye un informe opcional de solo lectura sobre 13 capacidades de servidor, reinicios, población y copias, con estados de permisos, no compatible, caída y límite de frecuencia, además de marcas obsoletas del último éxito locales al proceso.
- Un calendario de la comunidad reúne los eventos publicados programados, las inscripciones personales verificadas del gremio y los reinicios en cola activos en vistas de agenda, semana y mes en hora local; las fuentes que faltan siguen visibles.
- El estado del servicio registra siete días de observaciones de salud saneadas y separa la degradación, las caídas y la recuperación observadas del historial confirmado de reinicios. La bandeja de acciones añade categorías de eventos programados y reinicios en cola con controles de notificación por cuenta.
- Los eventos de la comunidad admiten inscripción y cancelación privadas con plazas limitadas y listas de espera, protección atómica de la última plaza y promoción automática, además del estado propio en el calendario y la bandeja.
- Las galerías de eventos aceptan envíos de pruebas gestionados por su autor con imágenes validadas, revisión con control de permisos y resultados del jurado confirmados por separado bajo un rol de Discord de revisor de eventos.
- La ayuda a jugadores añade solicitudes categorizadas, disponibilidad de voluntarios y emparejamiento atómico, ciclos completos de asignación, chat privado entre participantes, denuncia de abusos y alertas de asignaciones activas en la bandeja.
- Un espacio de moderación con privilegios mínimos revisa las denuncias directas de jugadores y las instantáneas de pruebas de abuso en la ayuda, con asignación, filtros y búsqueda, decisiones, cierre, historial acotado y verificación reciente del rol de moderador.
- Navegación reorganizada: el menú Más ha desaparecido. Todo está ahora en la fila superior como categorías (Bienes, Bases, Gremios, Casino, Comunidad y Personal), y cada desplegable usa el mismo panel estilo Bases con una tarjeta de introducción y grupos con título. En escritorios más estrechos la fila pasa a su propia línea en lugar de ocultar destinos.
- Herramientas de flota en Vehículos: una bandeja de mantenimiento ordenada por combustible y componente más débil, apodos y etiquetas privados, comparación de componentes en paralelo, un planificador de carga para viajes y un localizador del último vehículo observado, todo a partir de lecturas con permisos verificados y con lo desconocido indicado claramente.
- Página de Expediciones: marcadores privados en el mapa, rutas guardadas con estimaciones en línea recta, un diario de exploración, una lista de salida al Desierto Profundo con el ciclo de Coriolis notificado y tarjetas opcionales y caducables de petición de rescate compartidas mediante enlaces no listados.
- Herramientas de mantenimiento de bases en `/upkeep`: una bandeja de cuidado de bases con tus propios niveles de alerta de agua y generadores, gráficos de uso de agua observado con huecos visibles, mínimos de reservas por base, alias y zonas privados de contenedores, listas de inspección, recordatorios de mantenimiento recurrentes, una biblioteca privada de revisiones de planos con comparaciones y listas de mudanza. Las lecturas desconocidas siguen como desconocidas y nada ejecuta una acción en el juego.
- El buscador universal de objetos busca en tu mochila autorizada, los contenedores de base y la carga de vehículos con comprobación de permisos, y los contadores fijados privados siguen las pilas que te importan.
- Almacenamiento añade un planificador de equipo privado: equipamientos guardados de recolección, combate, construcción y exploración con comprobaciones de preparación y listas de reabastecimiento, comparación de equipo en paralelo, vigilancia de desgaste con tus propios umbrales, filtros de inventario reutilizables, sugerencias de almacenamiento a partir de las etiquetas de tus contenedores y huecos libres verificados, e historial de cambios de inventario observado a partir de instantáneas que registras.
- Un planificador de mercado privado añade listas de seguimiento por calidad con alertas de precio y tiempos de espera, gráficos de precios observados, una cesta de compra con estimaciones de coste listado y faltante, listas de compra de proyectos comparadas con tu almacenamiento, una comprobación de presupuesto frente a tu saldo de Solaris de solo lectura, filtros guardados y búsquedas recientes, precios de jugadores frente a intermediarios, y actividad de pedidos completados y ventas con propiedad verificada donde la Consola las registra.
- Widgets de portal personalizables con una vista personal compacta, vistas de actividad guardadas para distintas actividades y un tema predeterminado de la Consola con 66 temas adicionales y un estudio de color personalizado.
- Bandeja unificada de acciones para necesidades de bienes, seguimientos de suministros e informes de operaciones, con preferencias de notificación por función, horas de silencio, tiempos de espera y controles de posposición.
- Un planificador de progresión privado para tu personaje vinculado: objetivos fijados en el portal, metas de ahorro de facción y Solari, configuraciones de habilidades comparadas con rangos verificados, listas de investigación y recetas, objetivos del viaje fijados, un diario de observaciones opcional, un cuaderno y un informe de regreso al juego.
- Tareas y objetivos personales privados vinculados a objetos, vehículos, bases y proyectos, y un centro de privacidad para compartir voluntariamente perfil, ubicación, fabricación y suministros con enlaces revocables.
- Acciones rápidas en móvil, una paleta de comandos autorizada con teclado (Ctrl o Command + K) e indicadores de actualidad y caídas con marcas explícitas del último éxito en los paneles de monitorización.
- Controles de exportación y borrado de datos personales para las notas, planes e instantáneas conservadas que pertenecen al panel web.
- Proyectos y fabricación del gremio: presupuestos de construcción definidos por el líder con hitos y responsables, solicitudes de recursos faltantes con un clic sin duplicados, reservas compartidas opcionales solo para planificación, asignaciones de aprovisionamiento, un diario de contribuciones revisado con historial de correcciones, resúmenes de coste separados (estimado observado, manual y entregado), un directorio de fabricación opcional y una cola de encargos con comprobantes de entrega confirmados por el solicitante.
- Herramientas privadas de colaboración del gremio: tablón de anuncios, planificador de operaciones con inscripciones por rol, solicitudes de recursos con seguimiento de entregas, directorio de bases compartido, incorporación de reclutas y encuestas del gremio con voto de personajes verificados.
- Las operaciones del gremio ganan listas de espera con invitaciones explícitas a plazas, tarjetas de preparación declaradas por cada uno, informes específicos por rol, puntos de ruta privados enlazados al mapa en directo, planes de convoy e informes posteriores con capturas y tareas de seguimiento revisadas. Una nueva pestaña Logística añade plantillas de operaciones recurrentes, un tablero de disponibilidad con zona horaria, reservas de flota para vehículos publicados por su dueño con comprobación de conflictos y objetivos de campaña del Landsraad enlazados a los que notifica el servidor.
- Las temporadas de la comunidad ofrecen un recorrido de 100 niveles de recompensas, progresión verificada por el servidor y cosméticos de perfil permanentes.
- Las temporadas automáticas usan ahora planes personales deterministas creados a partir de una línea base inmutable en la inscripción. Los objetivos se basan solo en datos verificados del juego, nunca se repiten ni se vuelven a sortear, nunca se completan al instante con el progreso existente y avisan de las limitaciones en lugar de prometer logros imposibles. Los personajes de nivel 200 solo reciben objetivos de viaje.
- Ocho temas de temporada rotativos marcan los nombres, subtítulos, descripciones y enfoque de recompensas sin repetirse dentro de un ciclo.
- Economía de recompensas basada en el catálogo: cada uno de los 100 niveles lleva un lote de objetos, Solaris y créditos de Casa generado a partir del catálogo de objetos de la Consola dentro de presupuestos por nivel, por temporada y por moneda. Se excluyen los objetos de desarrollador, de misión, controlados por derechos y sin clasificar, y los planes inseguros se rechazan antes de publicarse.
- Los botones manuales **Reclamar recompensa** y **Reclamar todo lo disponible** entregan las recompensas directamente sin aprobación de un administrador: comprobaciones en el servidor de nivel, propiedad, vinculación de personaje y desconexión, registros duraderos de reclamación por componente, una marca de envío persistida antes de cada llamada al juego, verificación exacta de saldo y comprobante, y sin reenvío de entregas dudosas o interrumpidas. Las reclamaciones siguen abiertas tras terminar una temporada.

- Configuración de la Consola simplificada: `DUNE_API_URL` y `DUNE_API_KEY` sustituyen a `CONSOLE_URL`, `CONSOLE_API_KEY` y `ADMIN_CONSOLE_API_KEY`, y `ADAPTER_TOKEN` pasa a llamarse `DUNE_ADAPTER_TOKEN` para el adaptador de Discord de la Consola, que solo acepta su propio token. La autorización del panel web, el transporte privilegiado HTTPS/loopback y el error de arranque por ajustes retirados mantienen su intención. Se eliminaron los interruptores de automatización y entrega de temporadas.

- Se añadieron categorías de objetivos ilustradas, resúmenes de finalización y filtros inspirados en Icehunter/dune-admin, conservando la atribución MIT y con arte vectorial original.

- Encuestas privadas del gremio: preguntas de una sola opción publicadas por el líder, horas de cierre locales, voto con el personaje actual, cambio o retirada del voto, resultados agregados y cierre anticipado. Opciones publicadas inmutables, revisiones atómicas, plazos en el momento de confirmación, conservación acotada y limpieza al disolver protegen la votación sin exponer quién votó en las vistas de miembros.

- Incorporación de reclutas: guías de bienvenida privadas del gremio, aceptación de reglas, ubicaciones útiles, asignación de mentores y progreso de listas por personaje. Los líderes verificados revisan el progreso; las reglas u objetos cambiados requieren nueva aceptación o finalización, con almacenamiento acotado, protección de revisiones, borradores conservados y limpieza al disolver.

- Directorio de bases compartido del gremio: los miembros pueden buscar ubicaciones privadas y filtrar por mapa, propósito y estado de archivo; los líderes verificados mantienen los datos de contacto, instrucciones de acceso y notas. Almacenamiento acotado, conflictos de revisión, borradores conservados y limpieza al disolver protegen la coordinación sin cambiar los permisos del juego ni publicar planos.

- Solicitudes de recursos del gremio: los miembros pueden pedir materiales, comprometer cantidades exactas e informar entregas; solicitantes o líderes confirman la recepción por separado. Vistas privadas, seguimiento de entregas parciales, cuotas, conflictos de revisión y borradores conservados protegen la coordinación sin mover objetos ni dinero automáticamente.

- Planificador de operaciones del gremio: los líderes pueden programar salidas con puntos de encuentro y cupos por rol, y los miembros pueden unirse, cambiar de rol o retirarse antes del inicio. Horarios en hora local, listas privadas de equipo, protección contra conflictos, conservación de borradores y controles de cancelación y finalización del líder mantienen organizados los planes del gremio.

- Tablón de anuncios del gremio: los miembros actuales pueden leer en Mi gremio un mensaje diario privado, prioridades y anuncios fijados. Los líderes recién verificados pueden crear, editar y eliminar publicaciones, con protección contra conflictos y borradores conservados si falla el guardado.

- La nueva página de estado del servicio incrusta el informe de disponibilidad del alojamiento de HetrixTools con tamaño automático y un informe directo de respaldo. Requiere iniciar sesión.
- La nueva página de eventos de la comunidad reúne competiciones, premios, calendarios, instrucciones de participación y reglas. Los miembros pueden filtrar eventos próximos, actuales y pasados; las fechas se muestran en su propia zona horaria.
- La primera competición de construcción de bases ofrece 500.000 monedas Solaris y un par de objetos nuevos del juego. Las fechas, los premios concretos en objetos y los detalles de participación o jurado están por anunciar; los listados de premios no conceden dinero ni objetos automáticamente.
- Arrakis Control se ha reconstruido desde cero como versión 2 con un nuevo aspecto "Modern Dune": fondos de obsidiana profunda, paneles en arena apagada del desierto, ámbar de la especia Melange para acciones y estados activos, esquinas rectas y sombras planas y marcadas.
- Nueva página de inicio con identidad propia de cresta de dunas, portada adaptable, ilustraciones de funciones y secciones dedicadas a jugadores, comunidades y operadores de servidores. La cabecera tiene una insignia circular V2; el pie simplificado muestra la marca y el aviso legal de Funcom sin insignia de versión.
- Nueva cuadrícula de Mercado: un tablero estricto de 5 × 5 con 25 anuncios por página, búsqueda, ordenación y un filtro Mis anuncios. Se han eliminado los antiguos módulos de inteligencia y recompra.
- Nueva página de Vehículos: el selector Propios / Compartidos solo aparece cuando tienes ambos, y desaparece por completo si no tienes acceso. Los vehículos contenedor (BP_ContainerVehicle) muestran la capacidad de carga y ya no muestran barra de combustible.
- Nuevo Mercado de bases: sube tus propios diseños de base (JSON de hasta 2 MiB) con título, descripción e imagen frontal obligatoria, y luego explora, busca y filtra por mapa lo que ha compartido la comunidad. Cada base tiene una página de detalle con sus piezas, descarga del diseño e Importar a mi personaje. Los propietarios pueden cambiar la imagen sin cambiar la posición del anuncio, o eliminar sus anuncios.
- Nueva página Propiedades con indicadores de autonomía, agua y almacenamiento de cada base propia y compartida, descarga de planos y vista previa 3D a pantalla completa.
- Nueva página Almacenamiento: busca en tu inventario, filtra por contenedor y cambia entre cuadrícula y lista.
- Nueva página Resumen con las condiciones de campo en directo de Hagga Basin y el Desierto Profundo, la cuenta atrás de Coriolis, los totales del intercambio, un gráfico de población del servidor de 24 horas y el equilibrio de poder del Landsraad.
- Nueva página Personaje con constantes vitales, posición ante las facciones, especializaciones, progreso del viaje y equipo.
- Gremios y Mi gremio se han reconstruido: explora gremios que reclutan, solicita entrar con las preguntas propias del gremio, chatea en privado con los revisores, gestiona tu lista y rangos, edita los requisitos de ingreso, sube un logotipo y revisa solicitudes. Las preguntas admiten texto corto, párrafos, listas desplegables, zonas horarias, casillas y respuestas con números decimales.
- El Mapa en directo tiene ahora su propia página para Hagga Basin y el Desierto Profundo, con vistas 2D y 3D, marcadores buscables, bases, vehículos y una capa opcional en tiempo real de jugadores conectados y objetos del mundo. Sigue habiendo una alternativa 2D cuando WebGL2 no está disponible.
- Anuncio automático opcional de cada versión recién desplegada, enviado una sola vez aunque varios servidores arranquen a la vez.
- Nueva página pública de Registro de cambios a la que enlazan los botones del anuncio, además de instantáneas de versiones legibles por máquina en `/api/v2/changelog` y el endpoint de la última versión. Los anuncios del panel web enlazan directamente a ese historial de versiones publicado.
- Ahora puedes iniciar sesión con tu correo y una contraseña además de con Discord. Elige una contraseña tras tu primer inicio con Discord. Las sesiones permanecen abiertas 30 días.
- Las horas se muestran ahora en tu zona horaria e idioma, por ejemplo `Nov 7, 2026, 11:19 PM EST`, con el horario de verano gestionado por ti. Pasa el cursor sobre una hora para ver las lecturas local y UTC completas. Esto incluye la "Última lectura" del Resumen, las fechas de publicación de bases, el chat de gremio y las fechas de solicitudes. Las cuentas atrás como el ciclo de Coriolis y el mandato del Landsraad siguen contando como duraciones.
- La página del Registro de cambios y los anuncios de versiones entienden el formato de Notas de parche agrupadas (Nuevas funciones, Mejoras, Correcciones, etc.).
- El Chat en directo opcional conecta el panel web con Dune: Awakening mediante el protocolo de chat del juego compatible con el bot. Elige un destino configurado, lee los mensajes entrantes de los jugadores y envía mensajes desde tu cuenta autenticada sin recargar la página.
- El Chat en directo combina mensajes del juego, del panel web y retransmitidos desde Discord verificados en una sola conversación cronológica. Las retransmisiones de Discord muestran el nombre del remitente y una insignia azul de Discord; los mensajes auténticos de jugadores conservan la insignia Juego, aunque su texto imite un prefijo de Discord.
- El historial del chat se guarda en Redis Streams, con páginas iniciales de 50 mensajes, paginación de mensajes anteriores y valores configurables predeterminados de siete días y 10.000 mensajes por destino. Redis Pub/Sub y Server-Sent Events autenticados ofrecen actualizaciones en directo y recuperación de mensajes perdidos.
- El lanzador estándar de Node.js/Pterodactyl inicia y supervisa automáticamente el Chat Bridge cuando el chat está activado. Los mensajes entrantes del juego se consumen antes de que nadie abra el Chat en directo, y el proceso expone endpoints locales de salud, disponibilidad y métricas sin contenido.
- El TLS de RabbitMQ acepta certificados PEM completos directamente en `.env`, incluidos valores de varias líneas y saltos de línea escapados. Los certificados de cliente y claves privadas opcionales permiten TLS mutuo; los ajustes existentes de archivos de certificado siguen siendo compatibles.
- Las fotos de perfil de Discord se guardan ahora como bytes de imagen en Redis y se sirven mediante URL autenticadas del panel web en la navegación, los perfiles y el chat. Los navegadores ya no cargan imágenes del CDN de Discord; las que faltan las descarga el servidor y las guarda antes de servirlas.
- El Intercambio de Solaris añade un vestíbulo de casino temático de Dune, cartera, historial de rondas, herramientas de juego limpio y reglas. Sus seis juegos son La Mano del Emperador (Blackjack), La Rueda de Especia (Ruleta), El Destino de Arrakis (Dados), La Cosecha de Especia (Minas), La Carrera del Ornitóptero (Crash) y Las Grandes Casas (Cara o cruz).
- Las apuestas del casino usan Solaris reales del juego a través de una cartera respaldada por Redis, con saldos en enteros exactos, apuestas reservadas, liquidación idempotente, semillas de servidor comprometidas y topes configurables de apuesta y premio. Los depósitos, retiradas y apuestas están desactivados de forma predeterminada; el movimiento de dinero real requiere verificación específica del despliegue antes de activarlo.

### Community Contributions

- El estudio de apariencia incluye 66 opciones de tema de la PR #298, conservando su crédito MIT original y las condiciones separadas de los datos de muestras de color.
- Las categorías ilustradas de objetivos de temporada y el arte vectorial se inspiraron en Icehunter/dune-admin y conservan la atribución MIT original.
- Las integraciones de reinicios, estado y copias usan la documentación de la API de Dune Console de Red-Blink y contratos de respuesta estructurados; las pruebas no compatibles siguen marcadas explícitamente como no disponibles.

### Improvements

- Los mapas en directo tienen destinos de navegación separados y una leyenda que sigue las capas presentes en cada lectura.
- `npm run env:migrate` actualiza automáticamente un `.env` existente: renombra las variables sustituidas, elimina las retiradas, añade las nuevas como marcadores comentados, conserva una copia con marca de tiempo y nunca muestra valores. También se ejecuta antes de `npm run dev` y `npm start`.
- Configuración de la Consola simplificada a `DUNE_API_URL`, `DUNE_API_KEY` y `DUNE_ADAPTER_TOKEN`, que sustituyen a `CONSOLE_URL`, `CONSOLE_API_KEY`, `ADMIN_CONSOLE_API_KEY` y `ADAPTER_TOKEN`. En producción se niega a arrancar con los nombres retirados sin sustitutos. El egg de Pterodactyl expone las variables nuevas como secretos ocultos.
- Pulido de escritorio y móvil al estilo Consola con funciones auxiliares compartidas de botones, tarjetas, menús y controles usadas en temporadas y personalización.
- Ampliada la cobertura de integración de Redis y recuperación de Cluster, incluidos los registros de línea base, reclamación y entrega en destinos reales independientes y de Cluster de seis nodos.
- Todas las indicaciones para agentes de programación están ahora en un solo `AGENTS.md`; se eliminaron las carpetas de reglas por herramienta y los archivos complementarios.
- Ampliada la cobertura de componentes, accesibilidad y diseño adaptable en los proyectos de Chromium, Safari, iPhone y Android.

- La verificación de Redis Cluster se ejecuta en los push de V2 con tres maestros y tres réplicas, conservando los registros de pruebas y la topología final. La cobertura ampliada con Redis real prueba la concurrencia de transferencias, incertidumbre y conciliación, recuperación de varias páginas y liquidación de rondas interrumpidas tras reconectar. Las conexiones del grupo de Cluster ya no heredan la selección de base de datos independiente, y el cierre del grupo ahora cierra todas las conexiones.

- La cobertura final de auditoría de publicación comprueba 25 rutas de miembros en seis anchos de escritorio, tableta y móvil, automatización WCAG 2.0/2.1/2.2 AA, navegación con teclado y movimiento reducido. Se mejoraron la subida de bases y los formularios de juego limpio en pantallas pequeñas, el texto secundario legible, los avisos de carga y la semántica de indicadores no disponibles. Se añadieron capturas saneadas de la compilación de producción de la página de inicio, resumen, casino, Blackjack, ajustes de sonido y navegación.

- Los visitantes con sesión ven ahora acciones de Abrir el panel web en lugar de invitaciones a iniciar sesión con Discord. Las barras superiores sin sesión muestran solo la marca e Iniciar sesión, también en móvil.
- Los anuncios de versiones y progreso en Discord usan ahora el token principal del bot y contenedores Components V2 en lugar de webhooks. Los eventos de la comunidad publicados se anuncian automáticamente, actualizan sus publicaciones existentes e informan con precisión de resultados pendientes o dudosos.
- Los anuncios grandes del registro de cambios dividen las notas y categorías completas en mensajes de Discord numerados en lugar de recortar la versión en silencio. Las notas sueltas demasiado largas continúan entre partes, y los anuncios que superan el límite de 50 mensajes se rechazan antes de enviarse.
- Los anuncios de eventos recuperan los fallos conocidos con un escaneo en segundo plano sin solapamientos. Despublicar sustituye un anuncio existente por un aviso de retirada sin exponer cambios privados en borrador; el guardado de eventos sigue separado del resultado de entrega en Discord.
- El seguimiento compartido de anuncios de Discord usa reservas en Redis e intención de envío persistida. Los mensajes sin cambios no se vuelven a publicar, los límites de frecuencia provocan esperas y una primera creación dudosa no se reintenta a ciegas tras un tiempo agotado o un reinicio.
- Los registros de la consola usan ahora columnas alineadas de gravedad y servicio, colores distintos para Redis y Chat Bridge y filas de metadatos legibles en lugar de JSON en línea. Las entradas de auditoría comparten ese estilo, con mensajes claros de inicio y cierre de sesión, resultados en color e ID de correlación. Se conservan el filtrado de secretos y los registros de auditoría estructurados en Redis; los recolectores de registros deben adaptarse al formato legible.
- El estado del Chat Bridge es ahora una línea concisa: las conexiones inactivas indican que esperan mensajes; los resúmenes activos muestran los totales recibidos y guardados, con contadores excepcionales solo cuando existen. Los resúmenes idénticos se omiten, las caídas y la contrapresión generan advertencias y los diagnósticos completos siguen disponibles en DEBUG y en el endpoint de métricas.
- La preparación repetida de conexiones del grupo de Redis es ahora solo DEBUG, lo que acorta la salida de arranque habitual. Definir `NO_COLOR` desactiva los colores ANSI, y la salida de arranque redirigida ya no se limpia como un terminal interactivo.
- El Registro de cambios público tiene ahora un diario de versiones más ancho, tarjetas por categoría, recuentos, búsqueda en todas las notas, filtros por categoría y vistas previas desplegables. El código en línea y el énfasis se siguen mostrando de forma segura como elementos de React basados en texto.
- Las sesiones ya iniciadas obtienen ahora automáticamente los apodos de servidor de Discord que faltan, sin cerrar sesión. Las actualizaciones opcionales de perfil fallidas esperan cinco minutos; las comprobaciones normales de autorización y la revocación de sesiones se siguen aplicando.
- La página de inicio usa ahora ilustraciones locales del panel web, mapas y gremios en lugar de presentar telemetría de ejemplo como datos en directo. Las descripciones de funciones enlazan a sus páginas, y la portada y las acciones finales siguen la sesión actual.
- Las páginas se renderizan ahora en el servidor y los datos compartidos se guardan brevemente en caché, así que muchos miembros abriendo la misma página cuestan una sola solicitud al servidor de juego en lugar de muchas.
- Los límites de lectura protegen el panel web: 120 lecturas por minuto y conexión y 2.400 por minuto en total (ajustable con `API_GLOBAL_READ_LIMIT`).
- Los precios, existencias y otras cifras muy grandes se mantienen exactos y solo se formatean al mostrarse.
- La búsqueda, ordenación, filtros y paginación de las páginas de Mercado, Mercado de bases y Almacenamiento van en la barra de direcciones, así que cada vista se puede guardar en marcadores y compartir.
- Mejor accesibilidad: un enlace para saltar al contenido, navegación cómoda con teclado, valores de indicadores legibles para lectores de pantalla y todas las animaciones desactivadas cuando tu sistema pide movimiento reducido.
- Redis usa ahora ioredis y puede funcionar en un Redis Cluster definiendo `REDIS_CLUSTER_NODES`. Todas las operaciones de almacenamiento con varias claves usan claves con hash tag para que funcionen en un clúster.
- Las vistas previas de enlaces del panel web proceden ahora de los metadatos de la página, usando tu `APP_URL` pública.
- Las notas de versión usan el nuevo formato de Notas de parche, y el flujo de publicación publica la sección que coincide con la versión del paquete.
- Las páginas con sesión usan ahora hasta 1.600 píxeles de ancho en lugar de una columna central estrecha, y el Resumen es una cuadrícula adaptable: condiciones de especia y tu personaje, las cuatro tarjetas de resumen y después la población del servidor y el Landsraad. Las cifras de resumen se alinean en columnas y las etiquetas pequeñas se han agrandado.
- La tarjeta de condiciones de especia muestra ahora la cuenta atrás de Coriolis y la última lectura como dos cifras claras, y la tarjeta Ritmo del servidor dice con palabras cuando no había nadie conectado en lugar de dibujar una línea plana.
- El pie de página es ahora solo la marca Arrakis Control y "Hecho por fans. No afiliado a Funcom.", sin enlaces.
- El código está ahora organizado por funciones (`src/features/…`) con partes compartidas en `src/components`, `src/server` y `src/lib`, y pruebas automáticas hacen cumplir la estructura, el límite navegador/servidor y la lista de archivos raíz. Las guías están en `docs/architecture/`.
- Muchas más pruebas automáticas cubren ahora el mercado, los vehículos, el inicio de sesión, las direcciones de cliente, el comportamiento de Redis Cluster y las comprobaciones de sesión.
- El Chat en directo usa un diseño de mensajes adaptable con los tuyos a la izquierda y los demás a la derecha. Los ID de cuenta del panel web determinan la autoría. Los mensajes del juego, retransmitidos desde Discord y antiguos se agrupan visualmente usando el nombre de tu personaje vinculado y tu usuario, nombre visible o apodo de servidor de Discord; las coincidencias de nombre solo afectan a la presentación y nunca autorizan operaciones de cuenta. Las fotos de perfil, insignias de origen, separadores de fecha, horas y un cuadro de redacción más claro facilitan seguir las conversaciones en escritorio y móvil.
- El chat mantiene tu posición al cargar historial anterior, ofrece saltar a los mensajes nuevos cuando te has desplazado hacia arriba y limita los mensajes que retiene una pestaña abierta mucho tiempo. Al cambiar de destino se descartan el historial, envíos y suscripciones obsoletos del destino anterior.
- El estado de publicación del chat público es ahora `Sent`, `Sending`, `Not sent` o `Unconfirmed`, sin nombres de infraestructura en la página. Sent significa que se aceptó el envío; no afirma que el juego lo mostrara.
- Los fallos confirmados de publicación en el chat reciben hasta tres intentos en total con breves pausas y un ID de mensaje estable. Tras el último fallo, el mensaje abandona la conversación compartida y solo lo ve su remitente en un aviso privado `Not sent` con un botón `Dismiss message`.
- Las conexiones y canales de publicación de RabbitMQ se reutilizan. La recuperación del broker y del proceso usa esperas acotadas, restaura los enlaces del consumidor tras reconectar y se apaga con el panel web ante SIGINT o SIGTERM.
- El consumidor del panel web usa su propia cola exclusiva generada por el broker, que respeta los permisos del broker del juego sin competir con el bot de Discord ni requerir exchanges de mensajes fallidos con nombre. El número de colas, la antigüedad de mensajes, el prefetch y los reintentos están acotados.
- El almacenamiento de avatares de Discord usa una caché acotada compatible con Cluster de hasta 512 imágenes, expulsión de la menos usada recientemente y caducidad tras 30 días de inactividad. Las imágenes conservadas siguen disponibles durante las caídas de Discord, y un cambio de hash del avatar selecciona una imagen nueva tras volver a verificar la cuenta.
- La propiedad en el mercado admite ahora claves de propietario basadas en HMAC, con una herramienta de migración para anuncios antiguos. La publicación, eliminación, contabilidad de almacenamiento y comprobación de cuotas son atómicas en Redis.
- Las vistas previas de base a pantalla completa y los modelos del mapa comparten su catálogo de construcción, terreno y transformaciones nativas, incluidas las capas de material y la cobertura de pentashield. El renderizado se limita a los modelos cercanos, que se liberan al cambiar de vista o selección.
- La documentación se ha consolidado en `docs/`, con instalación, configuración, funciones, API, integraciones, seguridad, operaciones, migración y solución de problemas. Los inventarios del repositorio, las reglas de ubicación y los adaptadores de herramientas de IA comparten un único contrato de proyecto.
- GitHub Actions valida ahora la calidad, la documentación, la configuración del asistente, la seguridad de los flujos y las dependencias. La verificación en navegador se reparte en cuatro fragmentos de CI, junto a una prueba de humo de producción, y suites de Redis desechables separadas cubren el comportamiento independiente y en Cluster.
- La automatización de versiones exige una CI correcta para una versión estable ya en `main`. Publica el archivo de código exacto, una suma SHA-256 y un egg de Pterodactyl; el instalador valida el archivo y de forma predeterminada falla si la información de integridad falta o no es válida.
- Las transferencias de Solaris requieren una comprobación reciente del personaje vinculado y que esté desconectado. Un ajuste de la Consola debe confirmar la moneda, cantidad, estado desconectado y saldo resultante exactos antes de liquidar la cartera; los resultados dudosos se ponen en cuarentena en lugar de reintentarse. La recuperación gestiona reservas y liquidaciones interrumpidas sin conceder saldo duplicado.

### Fixes

- El recuento de participantes en los totales de temporada empieza ahora con la primera actividad registrada de un miembro y no cuando el seguimiento crea un registro vacío.
- Los niveles de personaje y viajes ya completados ya no completan una temporada nueva al instante.
- Las lecturas de inventario se reinician al cambiar el contexto de la cuenta, las acciones en tableta se ajustan en varias líneas, se verifican los comprobantes de chat vistos y la navegación por comandos se mantiene dentro de los límites de escritorio.
- Las cuadrículas y etiquetas de subida de bases ya no se desbordan en pantallas estrechas, y la cuadrícula de almacenamiento cabe en el móvil.
- La navegación de gremio de siete pestañas cabe en su ancho y los datos de prueba de temporada en navegador están aislados entre fragmentos y reintentos de CI.

- Los contadores del registro de cambios distinguen las actualizaciones de versión de sus cambios individuales, así que la versión 2 se muestra como una sola actualización. El texto seleccionado usa un resaltado azul visible para copiar.
- Restauradas las variables de color CSS compartidas Obsidian, Sand y Spice para que los botones principales, los anillos de foco y los estilos de funciones usen de forma coherente sus colores.
- Los controles de la cabecera y la marca se adaptan a pantallas estrechas manteniendo zonas táctiles utilizables. La navegación se adapta a pantallas estrechas sin desplazamiento horizontal.
- Corregido que las listas de nodos de Redis Cluster escritas con direcciones IPv6 se leyeran con un host y puerto erróneos.
- Una caída o límite de frecuencia de Discord al volver a comprobar un inicio con contraseña ya no se trata como una conexión de Discord revocada.
- La cuadrícula de carga del Mercado se desplaza ahora dentro del espacio móvil en lugar de ensanchar toda la página más que la pantalla.
- Las actualizaciones de entrega del chat ya no intentan añadir un ID de Redis Stream existente. Registros de estado de entrega separados y con caducidad se superponen al historial, así un cambio de estado no puede chocar con un mensaje guardado ni dejarlo pendiente para siempre.
- Los fallos de red del navegador y las confirmaciones de publicación perdidas quedan ahora como `Unconfirmed` en lugar de notificarse como fallo seguro. Los envíos dudosos nunca se reintentan automáticamente; una comprobación de estado deliberada reutiliza la clave de idempotencia original.
- Las solicitudes reintentadas o simultáneas del mismo mensaje de chat ya no inician otra secuencia de publicación. Los eventos entrantes reenviados se deduplican de forma atómica antes de notificarse en directo.
- La conciliación por SSE actualiza los estados de entrega sin resolver, evita que eventos obsoletos sobrescriban estados más nuevos, se suscribe antes de cargar el historial y limpia los receptores cuando los clientes se van. Los Streams siguen siendo la fuente duradera de recuperación cuando se pierden notificaciones de Pub/Sub.
- Los registros de Stream no válidos, caducados o de otro destino se rechazan en las lecturas de historial y conciliación, y los cursores de paginación avanzan igualmente. Los eventos tardíos de un destino anterior no pueden colarse en la conversación recién elegida.
- El proceso de recepción ya no falla al intentar declarar un exchange de mensajes fallidos propio que el broker del juego no permite. Su envoltorio saliente, las claves de enrutamiento exactas (distinguen mayúsculas) y las propiedades AMQP siguen siendo compatibles con el bot de referencia.
- Las imágenes de perfil autenticadas usan ahora unas iniciales de respaldo coherentes si el almacenamiento de Redis o la carga de imágenes no están disponibles, en lugar de dejar una imagen rota en la navegación, perfiles o chat.

### Security

- Solo la página de la Actividad de póker puede insertarse en un marco, y solo por Discord; las demás no. El inicio de sesión de la Actividad verifica con Discord el rol de miembro y la instancia de la Actividad.
- El progreso, las reclamaciones y las entregas de temporada están vinculados a los ID canónicos de peón y controlador, usan registros CAS atómicos y nunca aceptan pruebas, cantidades ni destinatarios enviados por el cliente.
- El token del adaptador de Discord es independiente de la clave de API de la Consola, y el transporte privilegiado de la Consola requiere HTTPS o loopback.
- Los roles de moderador, revisor de eventos y visor de copias se verifican por separado con la pertenencia actual al servidor de Discord y deniegan por defecto. Las pruebas de casos, el jurado de eventos y las pruebas de copias nunca heredan permisos de líder de gremio, administrador ni entre sí.

- Los miembros que salen del servidor de Discord o pierden el rol requerido se desconectan ahora en 30 minutos. Si no se puede contactar con Discord, una sesión sigue siendo válida hasta 6 horas desde su última comprobación correcta.
- El inicio de sesión con contraseña vuelve a comprobar cada vez el servidor y el rol de Discord. Las contraseñas se cifran con hash scrypt, los tokens de actualización de Discord se cifran antes de guardarse y solo un correo verificado por Discord puede vincularse a una cuenta.
- El inicio de sesión con contraseña está limitado por correo, por conexión y por par correo-conexión.
- Los límites de frecuencia confían ahora solo en la dirección que tu proxy inverso añadió a `X-Forwarded-For`, así que una cabecera falsificada ya no puede elegir otro cupo. Define `TRUSTED_PROXY_COUNT` con el número de proxies delante del panel web (1 de forma predeterminada, usa 0 si está expuesto directamente).
- Las subidas se cuentan mientras llegan, las imágenes se identifican por su contenido y no por el nombre de archivo, y cada nueva solicitud de cambio comprueba que proceda del propio panel web.
- Las solicitudes de anuncios de Discord desactivan las menciones automáticas, usan un origen HTTPS fijo de la API de Discord, rechazan redirecciones y verifican que los canales configurados pertenezcan al servidor de Discord del panel web. Los tokens de bot y los errores en bruto del proveedor nunca llegan al navegador ni a las vistas previas.
- Los ajustes del gremio, los cambios de lista y las decisiones de solicitudes requieren un liderazgo de personaje vinculado verificado recientemente. Las reservas de revisión, las comprobaciones de generación y la idempotencia protegen las decisiones y nuevas solicitudes simultáneas; las conversaciones privadas siguen restringidas a sus participantes.
- Los endpoints de historial, envío y SSE del chat requieren cada uno una sesión y un destino configurado. Los envíos aplican comprobación de mismo origen, texto acotado y límites de frecuencia por miembro y por destino; el contenido se muestra como texto.
- La verificación de la cadena de certificados y del nombre de host de RabbitMQ sigue activada. El PEM en línea tiene prioridad sobre las rutas de archivo; los certificados mal formados, identidades de cliente incompletas y claves incompatibles fallan de forma segura sin registrar certificados, claves privadas, contraseñas ni URL de conexión con credenciales.
- Las descargas de avatares usan un endpoint HTTPS fijo de Discord sin redirecciones, sin reenviar credenciales de sesión, con un tiempo límite de cinco segundos, comprobaciones estrictas de PNG y tamaños acotados. Los fallos de caché autenticados tienen límites por miembro y por despliegue, y las descargas simultáneas están limitadas.
- La Content Security Policy del navegador ya no permite el CDN de Discord como origen de imágenes. Las respuestas de imágenes de perfil son privadas, no-store, protegidas con `nosniff` y restringidas al mismo origen.
- Los eventos de auditoría de seguridad se censuran y acotan, y los índices de sesiones permiten revocar sin exponer tokens de sesión en bruto. Los permisos de los flujos, las acciones fijadas y las comprobaciones del origen de la versión limitan la automatización privilegiada a rutas de publicación de confianza.
- Las rutas del casino obtienen la propiedad de la cartera de la sesión y mantienen en el servidor el estado del juego no revelado. Los ajustes de dinero dudosos nunca se repiten automáticamente y las transferencias dudosas se ponen en cuarentena.
- El arranque advierte cuando `DUNE_API_URL` usa HTTP sin cifrar en un host público, porque la clave de API de la Consola viajaría sin cifrar. El inicio de sesión de la Actividad de póker se limita por Actividad además de por dirección, así los jugadores tras el proxy de Discord no comparten un cupo pequeño. La auditoría de lanzamiento del 2026-11-26 está en `docs/security/audit-2026-11-26.md`.

### Privacy

- La propiedad en el mercado usa una clave de publicador opaca en lugar de exponer el ID de cuenta como clave de propietario del anuncio.
- Tu dirección de correo se queda en el servidor y nunca se envía a tu navegador.
- Cargar una foto de perfil ya no conecta el navegador del miembro directamente con el CDN de Discord. El servidor del panel web descarga una vez la imagen que falta para su caché y sirve las siguientes desde Redis mientras se conserve.
- El contenido de chat pendiente, fallido o dudoso se excluye del historial compartido y del SSE. Los fallos definitivos quedan en la conversación abierta del remitente; descartar un aviso no envía ninguna solicitud de borrado ni de reintento. Se conservan registros internos acotados para idempotencia y conciliación.
- Los registros operativos, comprobaciones de salud y métricas del chat omiten el cuerpo de los mensajes y las credenciales del broker. Las claves privadas TLS en línea nunca se escriben en archivos temporales de certificados.
- Los borradores de eventos de la comunidad se excluyen de las páginas de miembros y de las API de lectura. El token del bot de Discord se queda en el servidor.

### Removed

- El panel web ya no publica registros de cambios en Discord; el bot de Arrakis Control es el único publicador y lee `/api/v2/changelog`. Se eliminaron `CHANGELOG_CHANNEL_ID` y `CHANGELOG_AUTO_ANNOUNCE`. Los anuncios de eventos de la comunidad no cambian.
- La página del mapa Overland, su entrada de navegación e imagen: la Consola no notifica ni puntos de interés ni una posición en directo para él.
- El espacio de administrador, las API de administrador, la configuración asociada y las interfaces de conciliación manual. Procesos acotados del servidor gestionan la recuperación y ponen en cuarentena los resultados dudosos.
- La guía de proyecto específica de herramienta y su validación; las instrucciones compartidas para agentes de programación están en `AGENTS.md`.
- El menú de navegación Más, las carpetas de reglas de agentes por herramienta (Cursor, Windsurf, Cline, Roo, Continue, Codex, Copilot), los archivos complementarios de Codex, Kimi y Gemini y las variables retiradas `CONSOLE_*`, `ADMIN_CONSOLE_API_KEY` y `ADAPTER_TOKEN`.

- Los archivos de compilación de Docker, Compose e ignore de la raíz, los scripts de entrada del contenedor y la imagen de aplicación personalizada. Las versiones usan el entorno Node.js estándar de Pterodactyl, y el chat opcional se inicia con el lanzador de Node.js existente sin un gestor de procesos adicional obligatorio.
- La segunda fila de navegación que había bajo la barra superior.
- Los temas de calendario de temporada y el widget de anuncios Announcify.
- El módulo de tarjeta de vista previa de enlaces de Discord, sustituido por metadatos de página estándar.
- El portal de una sola página con su selector `?view=`, sustituido por páginas separadas con sus propias direcciones.
- Se han eliminado de la presentación del chat público los nombres técnicos del broker y las claves de enrutamiento, y los envíos fallidos ya no quedan como entradas de la conversación compartida ni ofrecen reenvío automático.
- La entrega del registro de cambios por webhook y su ajuste de URL se han sustituido por el token compartido del bot de Discord y los ID de canal configurados. El bot no reclama ni edita las publicaciones existentes propiedad del webhook.
- Se han eliminado los créditos de demostración y la recarga del casino; el Intercambio usa Solaris reales y su interruptor explícito en el servidor.

### Upgrade Notes

- Define `MODERATOR_DISCORD_ROLE_IDS` solo para el espacio de casos de moderación y `EVENT_REVIEWER_DISCORD_ROLE_IDS` aparte para la revisión y el jurado de envíos a eventos. Cada uno requiere verificación actual del rol en el servidor de Discord y no concede otros privilegios.
- Define `BACKUP_VIEWER_DISCORD_ROLE_IDS` con los roles de Discord independientes autorizados a ver el estado de las copias y concede a la clave de la Consola el permiso `backups:read`. El bot de Discord configurado debe poder leer los miembros del servidor.
- Define `AUTH_SECRET` con al menos 32 caracteres aleatorios. Es obligatorio en producción.
- En el portal de desarrolladores de Discord, cambia el URI de redirección OAuth2 a `<APP_URL>/api/auth/callback/discord`.
- Con el panel web detenido, ejecuta `npm run redis:rekey` para un simulacro y `npm run redis:rekey -- --apply` para renombrar las claves de Redis existentes, y luego inicia la versión 2. Traslada los datos a un clúster solo después.
- Tras la actualización se pide a todos que vuelvan a iniciar sesión una vez.
- Para activar los anuncios de Discord, define los ajustes solo de servidor `DISCORD_BOT_TOKEN`, `CHANGELOG_CHANNEL_ID` y `COMMUNITY_EVENTS_CHANNEL_ID`. Se puede reutilizar el bot principal existente; no hace falta otro proceso de bot ni sesión de Gateway. Elimina el ajuste obsoleto `CHANGELOG_WEBHOOK_URL`. Opcionalmente, define `CHANGELOG_AUTO_ANNOUNCE=true`; su primera ejecución registra la versión actual como referencia en lugar de repetir versiones antiguas.
- Da al bot Ver canal, Enviar mensajes y Leer el historial de mensajes en los canales de texto o de anuncios configurados. Ambos canales deben pertenecer a `DISCORD_GUILD_ID`; una `APP_URL` HTTPS pública proporciona los enlaces de los anuncios. Mantén el token fuera de Git y de los registros e introdúcelo mediante el ajuste secreto oculto al usar el egg de Pterodactyl.
- Cada versión estable adjunta ahora a su release de GitHub un egg de Pterodactyl listo para usar (`egg-arrakis-control-dashboard.json`). El egg descarga la última versión y la compila en `/home/container`; el host proporciona `SERVER_PORT`.
- Usa Node.js 22 o posterior. Compila con `npm run build` e inicia con `npm start`; `npm run dev` conserva el lanzador de desarrollo. No se necesita Docker.
- Mantén `OWNER_KEY_SECRET` estable y separado de otras credenciales antes de conservar anuncios publicados del mercado. Revisa `npm run marketplace:rekey` y la guía de migración antes de cambiar claves de propietario existentes; las claves antiguas se siguen aceptando hasta migrarlas.
- Para activar el Chat en directo, configura `CHAT_ENABLED=true`, `RABBITMQ_URL`, `CHAT_BRIDGE_FUNCOM_ID` y `CHAT_SERVERS` con claves de mapa exactas (distinguen mayúsculas). El lanzador inicia el proceso automáticamente; `npm run chat:bridge` es un comando de diagnóstico independiente y no debe ejecutarse junto a ese proceso supervisado.
- La cuenta del broker del chat necesita el exchange `chat.map` existente y permisos para colas `amq.gen-*` generadas por el broker, enlaces y publicaciones. `CHAT_BRIDGE_QUEUE` se conserva solo por compatibilidad y se ignora; no hace falta crear recursos de mensajes fallidos con nombre para el panel web.
- Para TLS en RabbitMQ, usa `amqps://` con `RABBITMQ_TLS_CA` en línea, `RABBITMQ_TLS_CERT` y `RABBITMQ_TLS_KEY` emparejados opcionales, o sus alternativas `_PATH`. `RABBITMQ_CA_FILE` sigue como alternativa heredada de archivo de CA. Confía en la CA emisora o en un certificado autofirmado de servidor de confianza explícita; un certificado de servidor no es una identidad de cliente. Usa un nombre de host que coincida con el certificado y mantén la verificación activada.
- Define `CHAT_DISCORD_BOT_FUNCOM_ID` solo con el ID de Funcom exacto del bot de retransmisión de confianza para activar la atribución de Discord. Pon entre comillas los valores de entorno que contengan `#`. Redis proporciona automáticamente la caché de avatares existente; no hace falta un directorio de imágenes ni nuevos ajustes de avatares.
- El historial de chat de Redis existente sobrevive a los reinicios del panel web mientras se conserve, pero la cola de recepción exclusiva de RabbitMQ no acumula lo enviado sin conexión. Los mensajes enviados cuando ningún consumidor del panel web está conectado no se pueden recuperar desde Redis salvo que se hubieran guardado antes. La confirmación del publicador no prueba la entrega en el juego.
- Los eventos de la comunidad inicializan la primera competición una vez por almacén de Redis y conservan las ediciones tras los reinicios. Los eventos publicados se consideran para anuncios automáticos de Discord al arrancar y tras guardar; configura el bot y el canal antes de activar este comportamiento en producción.
- Mantén `CASINO_SOLARIS_ENABLED=false` hasta que el flujo de transferencias y conciliación se haya verificado de forma independiente en tu despliegue. Revisa `CASINO_MAX_WAGER` y `CASINO_MAX_PAYOUT` antes de activar apuestas reales; no hay alternativa con dinero de demostración.
- Estas notas describen el código implementado, no afirman que todas las integraciones estén verificadas en producción. La entrega en el juego real, los scripts desechables de Redis independiente y en Cluster, los permisos de canales de Discord y las transferencias reales de Solaris requieren sus respectivas comprobaciones de infraestructura. Consulta las guías de funciones y de progreso en `docs/` para las limitaciones pendientes.
