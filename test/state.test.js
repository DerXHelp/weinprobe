import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as S from '../lib/state.js';
import { guestView, tvView, adminView } from '../lib/view.js';

const catalog = JSON.parse(readFileSync(new URL('../data/wines.json', import.meta.url), 'utf8'));
const wines = catalog.wines;
const fresh = () => S.createState(wines);
const rating = (over = {}) => ({ look: 4, nose: 4, taste: 4, finish: 4, overall: 4, price: '12,50', aromas: ['Fruchtig'], note: '', ...over });

test('Weindaten sind vollständig', () => {
  assert.equal(wines.length, 6);
  for (const w of wines) {
    assert.ok(w.id && w.name && w.image && w.tint, w.id);
    assert.ok(w.price > 0, w.id);
    assert.ok(w.profile.length > 0, w.id);
    for (const p of w.profile) assert.ok(catalog.aromaChoices.includes(p.cat), `${w.id}: ${p.cat}`);
  }
});

test('join: Name wird bereinigt, gleicher Name übernimmt den Gast', () => {
  const s = fresh();
  const a = S.join(s, '  Anna   Maria ');
  assert.equal(a.name, 'Anna Maria');
  const again = S.join(s, 'anna maria');
  assert.equal(again.id, a.id);
  assert.equal(s.guests.length, 1);
  assert.throws(() => S.join(s, '   '), S.UserError);
  assert.throws(() => S.join(s, 'x'.repeat(31)), S.UserError);
  S.removeGuest(s, a.id);
  assert.equal(S.join(s, 'Anna Maria').removed, false);
});

test('rate: nur bei offenem Wein, Preis mit Komma, Pflichtfelder', () => {
  const s = fresh();
  const g = S.join(s, 'Ben');
  const w = wines[0].id;
  assert.throws(() => S.rate(s, wines, g.id, w, rating(), catalog.aromaChoices), /nicht offen/);
  S.setCurrent(s, wines, w);
  const r = S.rate(s, wines, g.id, w, rating({ aromas: ['Fruchtig', 'Fruchtig', 'Quatsch'] }), catalog.aromaChoices);
  assert.equal(r.price, 12.5);
  assert.deepEqual(r.aromas, ['Fruchtig']);
  assert.throws(() => S.rate(s, wines, g.id, w, rating({ overall: null }), catalog.aromaChoices), /Gesamteindruck/);
  assert.throws(() => S.rate(s, wines, g.id, w, rating({ price: 'abc' }), catalog.aromaChoices), /Preis/);
  assert.throws(() => S.rate(s, wines, g.id, w, rating({ nose: 6 }), catalog.aromaChoices), /Sterne/);
  assert.throws(() => S.rate(s, wines, 'unbekannt', w, rating(), catalog.aromaChoices), /angemeldet/);
  // fehlende Einzelkategorien sind erlaubt
  const r2 = S.rate(s, wines, g.id, w, rating({ look: null, finish: '' }), catalog.aromaChoices);
  assert.equal(r2.look, null);
  assert.equal(r2.finish, null);
  S.reveal(s, wines, w);
  assert.throws(() => S.rate(s, wines, g.id, w, rating(), catalog.aromaChoices), /nicht offen/);
  S.reopen(s, wines, w);
  assert.doesNotThrow(() => S.rate(s, wines, g.id, w, rating(), catalog.aromaChoices));
});

test('setOrder prüft auf Permutation', () => {
  const s = fresh();
  const rev = [...s.order].reverse();
  S.setOrder(s, rev);
  assert.deepEqual(s.order, rev);
  assert.throws(() => S.setOrder(s, rev.slice(1)), S.UserError);
  assert.throws(() => S.setOrder(s, [...rev.slice(1), rev[1]]), S.UserError);
});

test('reveal nur nach Start, reset leert Gäste und Bewertungen', () => {
  const s = fresh();
  const w = wines[2].id;
  assert.throws(() => S.reveal(s, wines, w), /noch nicht gestartet/);
  S.setCurrent(s, wines, w);
  const g = S.join(s, 'Cem');
  S.rate(s, wines, g.id, w, rating(), catalog.aromaChoices);
  S.reveal(s, wines, w);
  S.setFinale(s, true);
  S.reset(s, wines);
  assert.equal(s.guests.length, 0);
  assert.deepEqual(s.ratings, {});
  assert.equal(s.current, null);
  assert.equal(s.finale, false);
  assert.ok(Object.values(s.status).every((x) => x === 'waiting'));
});

test('login: falsch wird abgelehnt, richtig liefert Token', () => {
  const s = fresh();
  assert.throws(() => S.login(s, 'ines', 'falsch'), /stimmt nicht/);
  assert.throws(() => S.login(s, 'admin', 'weinprobe26'), /stimmt nicht/);
  const t = S.login(s, 'Ines', 'weinprobe26');
  assert.ok(S.isAdmin(s, t));
  assert.ok(!S.isAdmin(s, 'abc'));
  assert.ok(!S.isAdmin(s, undefined));
  S.logout(s, t);
  assert.ok(!S.isAdmin(s, t));
});

test('Gast- und TV-Sicht verraten vor der Auflösung weder Preis noch Profil noch fremde Wertungen', () => {
  const s = fresh();
  const w = wines[4];
  S.setCurrent(s, wines, w.id);
  const a = S.join(s, 'Anna');
  const b = S.join(s, 'Ben');
  S.rate(s, wines, a.id, w.id, rating({ price: '19,99', note: 'geheim' }), catalog.aromaChoices);

  for (const view of [guestView(s, catalog, b.id), tvView(s, catalog)]) {
    const json = JSON.stringify(view);
    assert.equal(view.current.wine.price, undefined);
    assert.equal(view.current.wine.profile, undefined);
    assert.ok(!json.includes(String(w.price)), 'Preis darf nicht vorkommen');
    assert.ok(!json.includes('19.99'), 'fremder Tipp darf nicht vorkommen');
    assert.ok(!json.includes('geheim'), 'fremde Notiz darf nicht vorkommen');
    assert.ok(!json.includes(w.profile[0].notes), 'Profil darf nicht vorkommen');
    assert.equal(view.current.votes, 1);
    assert.equal(view.current.expected, 2);
    assert.deepEqual(view.results, {});
  }
  // Ben sieht nur seine eigene (leere) Bewertung
  assert.equal(guestView(s, catalog, b.id).current.myRating, null);
  assert.equal(guestView(s, catalog, a.id).current.myRating.price, 19.99);

  // Admin sieht alles
  const adm = adminView(s, catalog);
  assert.equal(adm.wines.find((x) => x.id === w.id).price, w.price);
  assert.deepEqual(adm.currentVotes.voted.map((g) => g.name), ['Anna']);
  assert.deepEqual(adm.currentVotes.missing.map((g) => g.name), ['Ben']);

  // nach der Auflösung sieht jeder das Ergebnis
  S.reveal(s, wines, w.id);
  const after = guestView(s, catalog, b.id);
  assert.equal(after.current.wine.price, w.price);
  assert.ok(after.current.wine.profile.length > 0);
  assert.equal(after.results[w.id].stats.tips[0].name, 'Anna');
});

test('entfernte Gäste zählen nicht mehr als fehlend, ihre Wertungen bleiben', () => {
  const s = fresh();
  const w = wines[0].id;
  S.setCurrent(s, wines, w);
  const a = S.join(s, 'Anna');
  const b = S.join(s, 'Ben');
  S.rate(s, wines, a.id, w, rating(), catalog.aromaChoices);
  S.removeGuest(s, a.id);
  S.removeGuest(s, b.id);
  const adm = adminView(s, catalog);
  assert.deepEqual(adm.currentVotes.missing, []);
  S.reveal(s, wines, w);
  assert.equal(adminView(s, catalog).wines.find((x) => x.id === w).stats.count, 1);
});

test('reconcile ergänzt fehlende Felder', () => {
  const s = S.reconcile({ order: ['gibtsnicht', wines[1].id], status: { x: 'open' } }, wines);
  assert.equal(s.order.length, 6);
  assert.equal(s.order[0], wines[1].id);
  assert.equal(s.status.x, undefined);
  assert.equal(s.status[wines[0].id], 'waiting');
  assert.equal(s.version, 1);
});

test('Gastgeberin bewertet mit, schätzt aber keinen Preis', () => {
  const s = S.createState(wines);
  const w = wines[0].id;
  S.setCurrent(s, wines, w);
  const ines = S.join(s, 'Ines', { host: true });
  const boris = S.join(s, 'Boris');
  assert.equal(ines.host, true);
  assert.equal(boris.host, false);
  const r = S.rate(s, wines, ines.id, w, rating({ price: '12,00' }), catalog.aromaChoices);
  assert.equal(r.price, null);
  assert.doesNotThrow(() => S.rate(s, wines, ines.id, w, rating({ price: '' }), catalog.aromaChoices));
  assert.throws(() => S.rate(s, wines, boris.id, w, rating({ price: '' }), catalog.aromaChoices), /Preis/);
  // Erneuter Beitritt als Admin macht einen vorhandenen Gast zur Gastgeberin
  const again = S.join(s, 'boris', { host: true });
  assert.equal(again.id, boris.id);
  assert.equal(again.host, true);
});

test('Gastgeberin per Name: Startbildschirm zuerst, Steuerung später', () => {
  const ev = { host: 'Ines', guests: ['Kirsten', 'Ines'] };
  assert.equal(S.isHostName(ev, ' ines '), true);
  assert.equal(S.isHostName(ev, 'Kirsten'), false);
  assert.equal(S.isHostName({}, 'Ines'), false);
  const s = S.createState(wines);
  const ines = S.join(s, 'Ines', { host: S.isHostName(ev, 'Ines') });
  assert.equal(ines.host, true);
  S.setCurrent(s, wines, s.order[0]);
  // ohne Preis-Tipp gültig, weil sie die Preise kennt
  S.rate(s, wines, ines.id, s.order[0], { look: 4, nose: 4, taste: 4, finish: 4, overall: 4, aromas: [] }, catalog.aromaChoices);
});

test('Moderation und Namensauswahl', () => {
  const ev = { host: 'Ines', guests: ['Kirsten', 'Boris', 'Ines'] };
  const cat = { ...catalog, event: ev };
  const s = S.createState(wines);
  const k = S.join(s, 'Kirsten');
  const guest = guestView(s, cat, k.id);
  assert.deepEqual(guest.invited, ['Kirsten', 'Boris', 'Ines']);
  assert.equal(guest.moderation, undefined);
  const host = guestView(s, cat, k.id, { admin: true });
  assert.deepEqual(host.invited, ['Kirsten', 'Boris', 'Ines']);
  assert.equal(host.moderation.next.id, s.order[0]);
  assert.deepEqual(host.moderation.notJoined, ['Boris', 'Ines']);
  S.setCurrent(s, wines, s.order[0]);
  const ines = S.join(s, 'Ines', { host: true });
  const mod = guestView(s, cat, ines.id, { admin: true }).moderation;
  assert.deepEqual(mod.missing.sort(), ['Ines', 'Kirsten']);
  assert.equal(mod.next.id, s.order[1]);
  const tv = tvView(s, cat);
  assert.deepEqual(tv.people.map((p) => [p.name, p.joined, p.host]), [['Kirsten', true, false], ['Boris', false, false], ['Ines', true, true]]);
  S.setFinale(s, true);
  assert.ok(tvView(s, cat).finaleAt > 0);
  S.setFinale(s, false);
  assert.equal(tvView(s, cat).finaleAt, null);
});
