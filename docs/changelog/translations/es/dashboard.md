# Arrakis Control Dashboard – Notas de versión (español)

<!-- Traducción de docs/changelog/dashboard.md. Mismas secciones y mismo número de puntos que el original; si no, la traducción no se usa. -->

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
