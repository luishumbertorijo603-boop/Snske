// Servidor de Snake Fuera de Lugar: sirve el juego y el multijugador (WebSocket).
// Uso: npm install && npm start   (puerto con PORT, por defecto 3000)
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const { WebSocketServer } = require('ws');
const ROOT = path.join(__dirname, 'public'), PORT = process.env.PORT || 3000, MAX = +process.env.MAX_JUGADORES || 30;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
const rooms = new Map(); let nextId = 0;
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (url === '/health') { res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, salas: [...rooms].map(([n, r]) => [n, r.players.size]) })); }
  const f = path.normalize(path.join(ROOT, url === '/' ? 'index.html' : url));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('No encontrado'); }
    const ext = path.extname(f), h = { 'Content-Type': TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' || ext === '.js' ? 'no-cache' : 'public, max-age=86400' };
    if (/^\.(html|js|json|webmanifest|svg)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      h['Content-Encoding'] = 'gzip'; res.writeHead(200, h); return res.end(zlib.gzipSync(data));
    }
    res.writeHead(200, h); res.end(data);
  });
});
const wss = new WebSocketServer({ noServer: true, maxPayload: 8192 });
server.on('upgrade', (req, sock, head) => {
  if (!req.url.startsWith('/ws')) return sock.destroy();
  wss.handleUpgrade(req, sock, head, ws => wss.emit('connection', ws, req));
});
const n1 = v => Number.isFinite(v) ? Math.max(-5000, Math.min(5000, Math.round(v * 10) / 10)) : 0;
const n2 = v => Number.isFinite(v) ? Math.round(v * 100) / 100 : 0;
const txt = (v, n) => String(v == null ? '' : v).slice(0, n);
wss.on('connection', (ws, req) => {
  const q = new URL(req.url, 'http://x').searchParams;
  const sala = txt(q.get('sala'), 16).toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'global';
  let room = rooms.get(sala); if (!room) rooms.set(sala, room = { players: new Map() });
  if (room.players.size >= MAX) return ws.close(1013, 'Sala llena');
  const me = { id: ++nextId, ws, meta: null, st: null, alive: true };
  room.players.set(me.id, me);
  const send = (p, o) => { if (p.ws.readyState === 1) p.ws.send(JSON.stringify(o)); };
  const others = () => [...room.players.values()].filter(p => p !== me);
  ws.on('pong', () => { me.alive = true; });
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (m.t === 'j') {
      me.meta = { t: 'j', id: me.id, n: txt(m.n, 14) || 'Jugador', c: (Array.isArray(m.c) ? m.c : []).slice(0, 5).map(x => txt(x, 12)), h: txt(m.h, 12), k: txt(m.k, 12) };
      for (const p of others()) { send(p, me.meta); if (p.meta) send(me, p.meta); }
    } else if (m.t === 's' && me.meta && Array.isArray(m.p)) {
      me.st = [me.id, n1(m.x), n1(m.y), n2(m.a), n2(m.hd), Math.max(0, Math.min(99999, m.sc | 0)), m.p.slice(0, 260).map(n1)];
    } else if (m.t === 'd') {
      me.st = null; for (const p of others()) send(p, { t: 'd', id: me.id });
    }
  });
  ws.on('close', () => {
    room.players.delete(me.id);
    for (const p of room.players.values()) send(p, { t: 'l', id: me.id });
    if (!room.players.size) rooms.delete(sala);
  });
  ws.on('error', () => {});
});
setInterval(() => {
  for (const room of rooms.values()) for (const p of room.players.values()) {
    if (!p.meta) continue;
    const list = [...room.players.values()].filter(o => o !== p && o.st && o.meta).map(o => o.st);
    if (list.length && p.ws.readyState === 1) p.ws.send(JSON.stringify({ t: 'u', p: list }));
  }
}, 66);
setInterval(() => {
  for (const room of rooms.values()) for (const p of room.players.values()) {
    if (!p.alive) { p.ws.terminate(); continue; } p.alive = false; try { p.ws.ping(); } catch (e) {}
  }
}, 30000);
server.listen(PORT, () => console.log('Snake Fuera de Lugar en http://localhost:' + PORT));
