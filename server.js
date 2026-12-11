// Weinprobe-Server: statische Dateien, JSON-API, Long-Polling, Speicherung in DATA_DIR/state.json.
// Keine npm-Abhängigkeiten.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './lib/state.js';
import { guestView, tvView, adminView } from './lib/view.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 26185);
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'state');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const BASE_PATH = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const POLL_MS = 25000;
const COOKIE = 'wp_admin';

const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'wines.json'), 'utf8'));
// Gästeliste und Gastgeberin des Abends (optional)
try {
  catalog.event = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'event.json'), 'utf8'));
} catch {
  catalog.event = { host: null, guests: [] };
}

// --- Zustand laden und speichern ---

function loadState() {
  try {
    const raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    console.log(`Zustand geladen aus ${STATE_FILE} (Version ${raw.version}).`);
    return S.reconcile(raw, catalog.wines);
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn(`Zustand nicht lesbar (${err.message}), starte neu.`);
    return S.createState(catalog.wines);
  }
}

let state = loadState();
let saveWarned = false;

function saveState() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = STATE_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(state, null, 1));
    fs.renameSync(tmp, STATE_FILE);
    saveWarned = false;
  } catch (err) {
    if (!saveWarned) console.warn(`WARNUNG: Zustand kann nicht gespeichert werden (${err.message}). Läuft nur im Speicher weiter.`);
    saveWarned = true;
  }
}

// --- Long-Polling ---

const waiters = new Set();

function viewFor(ctx) {
  if (ctx.mode === 'admin') return adminView(state, catalog);
  if (ctx.mode === 'tv') return tvView(state, catalog);
  return guestView(state, catalog, ctx.guestId, { admin: ctx.admin && S.isAdmin(state, ctx.token) });
}

function mutate(fn) {
  const result = fn();
  state.version++;
  saveState();
  for (const w of waiters) {
    clearTimeout(w.timer);
    sendJson(w.res, 200, viewFor(w.ctx));
  }
  waiters.clear();
  return result;
}

// --- HTTP-Hilfen ---

function sendJson(res, status, body, headers = {}) {
  if (res.writableEnded) return;
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 16 * 1024) {
        reject(new S.UserError('Anfrage zu groß.', 413));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new S.UserError('Ungültiges JSON.'));
      }
    });
    req.on('error', reject);
  });
}

function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

const adminToken = (req) => cookies(req)[COOKIE];

function requireAdmin(req) {
  if (!S.isAdmin(state, adminToken(req))) throw new S.UserError('Bitte als Admin anmelden.', 401);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

const ALIASES = { '/': '/index.html', '/admin': '/admin.html', '/tv': '/leinwand.html', '/leinwand': '/leinwand.html' };

function serveStatic(req, res, pathname) {
  const rel = ALIASES[pathname.toLowerCase()] || pathname;
  const file = path.normalize(path.join(PUBLIC, decodeURIComponent(rel)));
  if (!file.startsWith(PUBLIC + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Nicht gefunden');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    const longCache = ['.png', '.jpg', '.woff2', '.svg', '.ico'].includes(ext);
    res.writeHead(200, {
      'Content-Type': TYPES[ext] || 'application/octet-stream',
      'Content-Length': st.size,
      'Cache-Control': longCache ? 'public, max-age=86400' : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

// --- API ---

async function handleApi(req, res, route, url) {
  if (req.method === 'GET' && route === 'health') return sendJson(res, 200, { ok: true, version: state.version, build: process.env.APP_VERSION || null });

  if (req.method === 'GET' && route === 'state') {
    const mode = url.searchParams.get('mode') || 'guest';
    const token = adminToken(req);
    const ctx = { mode, guestId: url.searchParams.get('g') || '', token, admin: S.isAdmin(state, token) };
    if (mode === 'admin') requireAdmin(req);
    const v = Number(url.searchParams.get('v'));
    if (v !== state.version) return sendJson(res, 200, viewFor(ctx));
    const waiter = { res, ctx, timer: null };
    waiter.timer = setTimeout(() => {
      waiters.delete(waiter);
      sendJson(res, 200, viewFor(ctx));
    }, POLL_MS);
    waiters.add(waiter);
    req.on('close', () => {
      clearTimeout(waiter.timer);
      waiters.delete(waiter);
    });
    return;
  }

  if (req.method !== 'POST') throw new S.UserError('Nicht gefunden.', 404);
  const body = await readBody(req);

  switch (route) {
    case 'join': {
      const host = S.isAdmin(state, adminToken(req)) || S.isHostName(catalog.event, body.name);
      const guest = mutate(() => S.join(state, body.name, { host }));
      return sendJson(res, 200, { guestId: guest.id, name: guest.name, host: !!guest.host });
    }
    case 'rate': {
      mutate(() => S.rate(state, catalog.wines, body.guestId, body.wineId, body, catalog.aromaChoices));
      return sendJson(res, 200, viewFor({ mode: 'guest', guestId: body.guestId, token: adminToken(req), admin: true }));
    }
    case 'admin/login': {
      const token = mutate(() => S.login(state, body.user, body.pass));
      return sendJson(res, 200, { ok: true }, {
        'Set-Cookie': `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`,
      });
    }
    case 'admin/logout': {
      const token = adminToken(req);
      if (token) mutate(() => S.logout(state, token));
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0` });
    }
    case 'admin/action': {
      requireAdmin(req);
      mutate(() => {
        switch (body.type) {
          case 'order': return S.setOrder(state, body.order);
          case 'current': return S.setCurrent(state, catalog.wines, body.wineId);
          case 'reveal': return S.reveal(state, catalog.wines, body.wineId);
          case 'reopen': return S.reopen(state, catalog.wines, body.wineId);
          case 'removeGuest': return S.removeGuest(state, body.guestId);
          case 'finale': return S.setFinale(state, body.on);
          case 'reset': return S.reset(state, catalog.wines);
          default: throw new S.UserError('Unbekannte Aktion.');
        }
      });
      return sendJson(res, 200, adminView(state, catalog));
    }
    default:
      throw new S.UserError('Nicht gefunden.', 404);
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let pathname = url.pathname;
    if (BASE_PATH && pathname.startsWith(BASE_PATH)) pathname = pathname.slice(BASE_PATH.length) || '/';
    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, pathname.slice(5), url);
    } else if ((req.method === 'GET' || req.method === 'HEAD') && pathname.length > 1 && pathname.endsWith('/')) {
      // /leinwand/ → /leinwand: Unter einem Pfad mit Schrägstrich am Ende würden die relativen Pfade nicht passen.
      // Führende Schrägstriche zusammenfassen, sonst würde //andere-seite.de/ zu einer fremden Adresse.
      res.writeHead(301, { Location: BASE_PATH + '/' + pathname.replace(/^\/+|\/+$/g, '') + url.search }).end();
    } else if (req.method === 'GET' || req.method === 'HEAD') {
      serveStatic(req, res, pathname);
    } else {
      res.writeHead(405).end();
    }
  } catch (err) {
    if (err instanceof S.UserError) return sendJson(res, err.status, { error: err.message });
    console.error(err);
    sendJson(res, 500, { error: 'Interner Fehler.' });
  }
});

server.requestTimeout = 0;
server.headersTimeout = 60000;
server.keepAliveTimeout = 65000;

server.listen(PORT, () => {
  console.log(`Weinprobe läuft auf http://localhost:${server.address().port}  (Daten: ${STATE_FILE})`);
  saveState();
});

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    console.log(`${sig} erhalten, beende.`);
    for (const w of waiters) w.res.end();
    server.close();
    process.exit(0);
  });
}
