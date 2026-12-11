// Zustand der Weinprobe und alle Aktionen darauf.
// Aktionen ändern den Zustand direkt und werfen UserError bei ungültigen Eingaben.

import { randomBytes, timingSafeEqual } from 'node:crypto';

export const ADMIN_USER = 'ines';
export const ADMIN_PASS = 'weinprobe26';

export class UserError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const STARS = ['look', 'nose', 'taste', 'finish', 'overall'];

export function createState(wines) {
  const state = {
    version: 1,
    order: wines.map((w) => w.id),
    current: null,
    status: {},
    revealedAt: {},
    guests: [],
    ratings: {},
    finale: false,
    finaleAt: null,
    adminTokens: [],
  };
  for (const w of wines) state.status[w.id] = 'waiting';
  return state;
}

// Gelesenen Zustand an die aktuellen Weindaten anpassen (neue Weine ergänzen, entfernte streichen).
export function reconcile(state, wines) {
  const ids = wines.map((w) => w.id);
  state.order = (state.order || []).filter((id) => ids.includes(id));
  for (const id of ids) if (!state.order.includes(id)) state.order.push(id);
  state.status ||= {};
  state.revealedAt ||= {};
  state.ratings ||= {};
  state.guests ||= [];
  state.adminTokens ||= [];
  for (const id of ids) if (!['waiting', 'open', 'revealed'].includes(state.status[id])) state.status[id] = 'waiting';
  for (const id of Object.keys(state.status)) if (!ids.includes(id)) delete state.status[id];
  if (state.current && !ids.includes(state.current)) state.current = null;
  if (typeof state.version !== 'number') state.version = 1;
  state.finale = !!state.finale;
  state.finaleAt ||= null;
  return state;
}

export const normName = (s) => s.trim().replace(/\s+/g, ' ').toLocaleLowerCase('de');

// Gastgeberin ist, wer als Admin angemeldet beitritt oder den Namen aus data/event.json (host) trägt.
export function isHostName(event, name) {
  return !!(event && event.host && typeof name === 'string' && normName(name) === normName(event.host));
}

// host: Die Gastgeberin bewertet mit, schätzt aber keine Preise.
export function join(state, rawName, { host = false } = {}) {
  if (typeof rawName !== 'string') throw new UserError('Bitte gib deinen Namen ein.');
  const name = rawName.trim().replace(/\s+/g, ' ');
  if (name.length < 1) throw new UserError('Bitte gib deinen Namen ein.');
  if (name.length > 30) throw new UserError('Der Name ist zu lang (höchstens 30 Zeichen).');
  const existing = state.guests.find((g) => normName(g.name) === normName(name));
  if (existing) {
    existing.removed = false;
    if (host) existing.host = true;
    return existing;
  }
  const guest = { id: randomBytes(8).toString('hex'), name, joinedAt: Date.now(), removed: false, host: !!host };
  state.guests.push(guest);
  return guest;
}

export function activeGuests(state) {
  return state.guests.filter((g) => !g.removed);
}

function findWine(wines, wineId) {
  const wine = wines.find((w) => w.id === wineId);
  if (!wine) throw new UserError('Diesen Wein gibt es nicht.', 404);
  return wine;
}

function parsePrice(v) {
  if (typeof v === 'number') return v;
  if (typeof v !== 'string') return NaN;
  const s = v.trim().replace(/€/g, '').replace(/\s/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN;
  return Number(s);
}

export function rate(state, wines, guestId, wineId, input, aromaChoices) {
  const guest = state.guests.find((g) => g.id === guestId && !g.removed);
  if (!guest) throw new UserError('Du bist nicht (mehr) angemeldet. Bitte gib deinen Namen neu ein.', 403);
  findWine(wines, wineId);
  if (state.status[wineId] !== 'open') throw new UserError('Für diesen Wein ist die Bewertung gerade nicht offen.', 409);

  const rating = {};
  for (const key of STARS) {
    const v = input[key];
    if (v === null || v === undefined || v === '') {
      rating[key] = null;
      continue;
    }
    const n = Number(v);
    if (!Number.isInteger(n) || n < 1 || n > 5) throw new UserError('Sterne gehen von 1 bis 5.');
    rating[key] = n;
  }
  if (rating.overall === null) throw new UserError('Bitte gib einen Gesamteindruck ab.');

  if (guest.host) {
    rating.price = null; // Die Gastgeberin kennt die Preise.
  } else {
    const price = parsePrice(input.price);
    if (!Number.isFinite(price) || price <= 0 || price > 1000) throw new UserError('Bitte schätze einen Preis in Euro, z. B. 12,50.');
    rating.price = Math.round(price * 100) / 100;
  }

  const aromas = Array.isArray(input.aromas) ? input.aromas : [];
  rating.aromas = [...new Set(aromas.filter((a) => aromaChoices.includes(a)))];

  const note = typeof input.note === 'string' ? input.note.trim() : '';
  if (note.length > 200) throw new UserError('Die Notiz ist zu lang (höchstens 200 Zeichen).');
  rating.note = note;
  rating.at = Date.now();

  (state.ratings[wineId] ||= {})[guestId] = rating;
  return rating;
}

export function setOrder(state, order) {
  if (!Array.isArray(order) || order.length !== state.order.length || new Set(order).size !== order.length || !order.every((id) => state.order.includes(id))) {
    throw new UserError('Ungültige Reihenfolge.');
  }
  state.order = [...order];
}

export function setCurrent(state, wines, wineId) {
  findWine(wines, wineId);
  state.current = wineId;
  if (state.status[wineId] === 'waiting') state.status[wineId] = 'open';
  state.finale = false;
}

export function reveal(state, wines, wineId) {
  findWine(wines, wineId);
  if (state.status[wineId] === 'waiting') throw new UserError('Dieser Wein wurde noch nicht gestartet.', 409);
  state.status[wineId] = 'revealed';
  state.revealedAt[wineId] = Date.now();
}

export function reopen(state, wines, wineId) {
  findWine(wines, wineId);
  if (state.status[wineId] !== 'revealed') throw new UserError('Dieser Wein ist nicht aufgelöst.', 409);
  state.status[wineId] = 'open';
  delete state.revealedAt[wineId];
}

export function removeGuest(state, guestId) {
  const guest = state.guests.find((g) => g.id === guestId);
  if (!guest) throw new UserError('Diesen Gast gibt es nicht.', 404);
  guest.removed = true;
}

export function setFinale(state, on) {
  state.finale = !!on;
  state.finaleAt = on ? Date.now() : null;
}

export function reset(state, wines) {
  state.current = null;
  state.guests = [];
  state.ratings = {};
  state.finale = false;
  state.finaleAt = null;
  state.revealedAt = {};
  for (const w of wines) state.status[w.id] = 'waiting';
}

// --- Admin-Anmeldung ---

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

export function login(state, user, pass) {
  const okUser = safeEqual(String(user || '').trim().toLowerCase(), ADMIN_USER);
  const okPass = safeEqual(pass || '', ADMIN_PASS);
  if (!okUser || !okPass) throw new UserError('Benutzer oder Kennwort stimmt nicht.', 401);
  const token = randomBytes(24).toString('hex');
  state.adminTokens = [...state.adminTokens, token].slice(-20);
  return token;
}

export function isAdmin(state, token) {
  return !!token && state.adminTokens.some((t) => safeEqual(t, token));
}

export function logout(state, token) {
  state.adminTokens = state.adminTokens.filter((t) => t !== token);
}
