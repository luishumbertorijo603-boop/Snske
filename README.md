# Snake Fuera de Lugar (versión web)

Funciona en Chrome, Safari, Firefox y PC, y se puede instalar como app (PWA).

## Probar en tu PC
    npm install
    npm start
Abre http://localhost:3000. Desde el teléfono, en la misma wifi: http://IP-DE-TU-PC:3000

## Ponerlo en internet
Sube esta carpeta a Render, Railway o Fly.io (comando de inicio: `npm start`) o solo la carpeta `public/` a Netlify, Cloudflare Pages o GitHub Pages.
Necesita HTTPS para poder instalarse como app y guardar en caché sin internet.

## Instalar como app
- Android (Chrome): menú ⋮ > Instalar app.
- iPhone (Safari): Compartir > Añadir a pantalla de inicio.
- PC (Chrome/Edge): icono de instalar en la barra de direcciones.

## Notas
- El récord, las monedas y los ajustes se guardan en cada dispositivo (localStorage), no se comparten entre dispositivos.
- Sonidos opcionales en `public/sounds/` (`click.ogg`, `snake_hiss.ogg`).

Música de la partida: game_music.ogg (canción comercial con derechos de autor; úsala solo en privado o cámbiala por una libre antes de publicar).

## Multijugador
- Toca **🌐 MULTIJUGADOR** en el menú. Entras a la arena compartida; en línea no hay bots, solo jugadores reales.
- En Ajustes > MULTIJUGADOR pon tu nombre y, si quieres jugar con amigos, un código de **sala** (todos el mismo). Vacío = sala pública.
- En la app de Android escribe en **Servidor** la dirección donde subiste esto (ej. `mi-juego.onrender.com`). En el navegador se usa solo.
- Subir a Render: crea un servicio web con esta carpeta (ya trae `render.yaml`). Hasta 30 jugadores por sala (`MAX_JUGADORES`).
- `/health` muestra las salas activas.
- Límites: la comida y el mapa no se sincronizan, y cada teléfono decide sus propios choques, así que un tramposo podría engañar. Un servidor que decida todo sería el siguiente paso.
- En Android, el servidor debe tener HTTPS (wss).
