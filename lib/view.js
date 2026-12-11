// Sichten auf den Zustand: Gast, TV und Admin.
// Gäste und TV bekommen Preis, Geschmacksprofil und fremde Bewertungen erst nach der Auflösung.

import { wineStats, finale } from './scoring.js';
import { activeGuests, normName } from './state.js';

const PUBLIC_FIELDS = ['id', 'nr', 'name', 'vintage', 'type', 'tint', 'country', 'region', 'grapes', 'grapeInfo', 'intro', 'facts', 'pairing', 'volume', 'image', 'geo'];

export function publicWine(wine, revealed) {
  const out = {};
  for (const f of PUBLIC_FIELDS) out[f] = wine[f];
  if (revealed) {
    out.price = wine.price;
    out.profile = wine.profile;
  }
  return out;
}

function namesOf(state) {
  return Object.fromEntries(state.guests.map((g) => [g.id, g.name]));
}

function votesFor(state, wineId) {
  const ratings = state.ratings[wineId] || {};
  const active = activeGuests(state);
  const voted = active.filter((g) => ratings[g.id]);
  const missing = active.filter((g) => !ratings[g.id]);
  return { voted, missing, expected: active.length };
}

function revealedWines(state, catalog) {
  return state.order.map((id) => catalog.wines.find((w) => w.id === id)).filter((w) => w && state.status[w.id] === 'revealed');
}

// Eingeladene (aus data/event.json) plus alle, die sonst beigetreten sind.
function people(state, catalog) {
  const ev = catalog.event || {};
  const active = activeGuests(state);
  const hostName = ev.host ? normName(ev.host) : null;
  const out = (ev.guests || []).map((name) => {
    const g = active.find((x) => normName(x.name) === normName(name));
    return { name, joined: !!g, host: normName(name) === hostName };
  });
  for (const g of active) if (!out.some((p) => normName(p.name) === normName(g.name))) out.push({ name: g.name, joined: true, host: !!g.host });
  return out;
}

function nextWaiting(state) {
  const curIdx = state.current ? state.order.indexOf(state.current) : -1;
  const after = state.order.slice(curIdx + 1).find((id) => state.status[id] === 'waiting');
  return after || state.order.find((id) => state.status[id] === 'waiting') || null;
}

function program(state, catalog) {
  return state.order.map((id, i) => {
    const w = catalog.wines.find((x) => x.id === id);
    return { id, pos: i + 1, name: w.name, vintage: w.vintage, type: w.type, tint: w.tint, image: w.image, status: state.status[id] };
  });
}

function sharedView(state, catalog) {
  const names = namesOf(state);
  const results = {};
  for (const w of revealedWines(state, catalog)) {
    results[w.id] = { wine: publicWine(w, true), stats: wineStats(w, state.ratings[w.id], names), revealedAt: state.revealedAt[w.id] || null };
  }
  let current = null;
  if (state.current) {
    const w = catalog.wines.find((x) => x.id === state.current);
    const status = state.status[w.id];
    const v = votesFor(state, w.id);
    current = {
      wine: publicWine(w, status === 'revealed'),
      status,
      pos: state.order.indexOf(w.id) + 1,
      total: state.order.length,
      votes: v.voted.length,
      expected: v.expected,
      revealedAt: state.revealedAt[w.id] || null,
    };
  }
  return {
    version: state.version,
    now: Date.now(),
    aromaChoices: catalog.aromaChoices,
    program: program(state, catalog),
    current,
    results,
    finale: state.finale ? finale(revealedWines(state, catalog), state.ratings, names) : null,
    finaleAt: state.finale ? state.finaleAt : null,
    guestCount: activeGuests(state).length,
  };
}

export function guestView(state, catalog, guestId, { admin = false } = {}) {
  const view = sharedView(state, catalog);
  const me = state.guests.find((g) => g.id === guestId && !g.removed);
  view.me = me ? { id: me.id, name: me.name, host: !!me.host } : null;
  // Immer alle Namen aus data/event.json zum Antippen. Wer schon dabei ist, übernimmt mit seinem Namen
  // den bestehenden Eintrag (Handywechsel, neu geladen).
  view.invited = [...((catalog.event || {}).guests || [])];
  if (admin) view.moderation = moderation(state, catalog);
  if (me && view.current) {
    view.current.myRating = (state.ratings[view.current.wine.id] || {})[me.id] || null;
  }
  if (me) {
    view.myRatings = {};
    for (const [wineId, byGuest] of Object.entries(state.ratings)) {
      if (byGuest[me.id]) view.myRatings[wineId] = byGuest[me.id];
    }
  }
  return view;
}

export function tvView(state, catalog) {
  const view = sharedView(state, catalog);
  view.guests = activeGuests(state).map((g) => g.name);
  view.people = people(state, catalog);
  const revealed = revealedWines(state, catalog);
  view.standings = revealed.length && !state.finale ? finale(revealed, state.ratings, namesOf(state)) : null;
  view.geo = state.order.map((id) => {
    const w = catalog.wines.find((x) => x.id === id);
    return { id, pos: state.order.indexOf(id) + 1, name: w.name, geo: w.geo || null, status: state.status[id] };
  });
  return view;
}

// Was die Gastgeberin in der Moderationsleiste auf ihrem Handy braucht.
function moderation(state, catalog) {
  const nextId = nextWaiting(state);
  const next = nextId ? catalog.wines.find((w) => w.id === nextId) : null;
  const v = state.current ? votesFor(state, state.current) : null;
  return {
    voted: v ? v.voted.map((g) => g.name) : [],
    missing: v ? v.missing.map((g) => g.name) : [],
    next: next ? { id: next.id, name: next.name } : null,
    finaleOn: state.finale,
    revealedCount: state.order.filter((id) => state.status[id] === 'revealed').length,
    total: state.order.length,
    notJoined: people(state, catalog).filter((p) => !p.joined).map((p) => p.name),
    joined: activeGuests(state).length,
  };
}

export function adminView(state, catalog) {
  const names = namesOf(state);
  const view = sharedView(state, catalog);
  view.admin = true;
  view.wines = state.order.map((id, i) => {
    const w = catalog.wines.find((x) => x.id === id);
    const status = state.status[id];
    const v = votesFor(state, id);
    return {
      ...w,
      pos: i + 1,
      status,
      votes: v.voted.length,
      expected: v.expected,
      stats: status === 'waiting' ? null : wineStats(w, state.ratings[id], names),
    };
  });
  view.event = { host: (catalog.event || {}).host || null };
  view.people = people(state, catalog);
  view.guests = state.guests.map((g) => ({
    id: g.id,
    name: g.name,
    host: !!g.host,
    removed: !!g.removed,
    joinedAt: g.joinedAt,
    rated: state.order.filter((id) => (state.ratings[id] || {})[g.id]),
  }));
  if (state.current) {
    const v = votesFor(state, state.current);
    view.currentVotes = { voted: v.voted.map((g) => ({ id: g.id, name: g.name })), missing: v.missing.map((g) => ({ id: g.id, name: g.name })) };
  } else {
    view.currentVotes = null;
  }
  view.finaleOn = state.finale;
  view.finalePreview = finale(revealedWines(state, catalog), state.ratings, names);
  return view;
}
