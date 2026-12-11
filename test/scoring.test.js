import { test } from 'node:test';
import assert from 'node:assert/strict';
import { average, aromaQuote, priceTips, wineStats, finale } from '../lib/scoring.js';

test('average ignoriert fehlende Werte', () => {
  assert.equal(average([1, null, 3, undefined]), 2);
  assert.equal(average([null]), null);
  assert.equal(average([]), null);
});

test('aromaQuote: Jaccard, alles antippen lohnt nicht', () => {
  const correct = ['Fruchtig', 'Würzig'];
  assert.equal(aromaQuote(['Fruchtig', 'Würzig'], correct), 1);
  assert.equal(aromaQuote(['Fruchtig'], correct), 0.5);
  assert.equal(aromaQuote([], correct), 0);
  const all = ['Fruchtig', 'Beerig', 'Blumig', 'Würzig', 'Pflanzlich', 'Geröstet', 'Rauchig', 'Mineralisch', 'Erdig'];
  assert.ok(aromaQuote(all, correct) < aromaQuote(['Fruchtig'], correct));
  assert.equal(aromaQuote([], []), null);
});

test('priceTips: sortiert nach Abstand, Gleichstand teilt den Sieg', () => {
  const tips = priceTips(
    [
      { guestId: 'a', name: 'Anna', price: 10 },
      { guestId: 'b', name: 'Ben', price: 14 },
      { guestId: 'c', name: 'Cem', price: 13.9 },
      { guestId: 'd', name: 'Dora', price: 13.9 },
      { guestId: 'e', name: 'Eva', price: null },
    ],
    13.95,
  );
  assert.equal(tips.length, 4);
  assert.deepEqual(tips.map((t) => t.name), ['Ben', 'Cem', 'Dora', 'Anna']);
  // Ben +0,05 und Cem/Dora −0,05 sind gleich weit weg
  assert.deepEqual(tips.map((t) => t.rank), [1, 1, 1, 4]);
  assert.deepEqual(tips.map((t) => t.winner), [true, true, true, false]);
  assert.equal(tips[0].diff, 0.05);
  assert.equal(tips[1].diff, -0.05);
});

const wine = {
  id: 'w1',
  name: 'Testwein',
  price: 20,
  profile: [
    { cat: 'Fruchtig', notes: 'Kirsche' },
    { cat: 'Würzig', notes: 'Zimt' },
  ],
};

test('wineStats: Durchschnitte, Aromen, Tipps, Notizen', () => {
  const ratings = {
    a: { look: 4, nose: 5, taste: 4, finish: null, overall: 4, price: 18, aromas: ['Fruchtig'], note: 'lecker' },
    b: { look: 2, nose: 3, taste: 4, finish: 3, overall: 3, price: 25, aromas: ['Fruchtig', 'Würzig'], note: '' },
  };
  const s = wineStats(wine, ratings, { a: 'Anna', b: 'Ben' });
  assert.equal(s.count, 2);
  assert.equal(s.avg.look, 3);
  assert.equal(s.avg.finish, 3);
  assert.equal(s.avg.overall, 3.5);
  assert.equal(s.avgPrice, 21.5);
  assert.equal(s.tips[0].name, 'Anna');
  assert.equal(s.tips[0].winner, true);
  assert.deepEqual(s.aroma.perCat, [
    { cat: 'Fruchtig', notes: 'Kirsche', found: 2 },
    { cat: 'Würzig', notes: 'Zimt', found: 1 },
  ]);
  assert.equal(s.aroma.guests[0].name, 'Ben');
  assert.equal(s.aroma.guests[0].quote, 1);
  assert.deepEqual(s.notes, [{ name: 'Anna', note: 'lecker' }]);
});

test('finale: Ranking, prozentuales Orakel, Spürnase, Preis-Leistung, Überraschung', () => {
  const cheap = { id: 'c', name: 'Billig', price: 10, profile: [{ cat: 'Fruchtig' }] };
  const dear = { id: 'd', name: 'Teuer', price: 30, profile: [{ cat: 'Würzig' }] };
  const ratings = {
    // Anna: 3 € daneben beim billigen (30 %), Ben: 1 € daneben (10 %)
    c: { a: { overall: 5, price: 13, aromas: ['Fruchtig'] }, b: { overall: 3, price: 11, aromas: [] } },
    // Anna: 3 € daneben beim teuren (10 %), Ben: 6 € daneben (20 %)
    d: { a: { overall: 4, price: 27, aromas: ['Würzig'] }, b: { overall: 4, price: 24, aromas: ['Fruchtig'] } },
  };
  const f = finale([cheap, dear], ratings, { a: 'Anna', b: 'Ben' });
  assert.deepEqual(f.ranking.map((r) => r.name), ['Billig', 'Teuer']);
  // Absolut wäre Anna besser (6 € gegen 7 €), prozentual gewinnt Ben (15 % gegen 20 %)
  assert.deepEqual(f.oracle.map((o) => o.name), ['Ben', 'Anna']);
  assert.equal(f.oracle[0].mape, 0.15);
  assert.equal(f.nose[0].name, 'Anna');
  assert.equal(f.value[0].name, 'Billig');
  assert.equal(f.surprise.name, 'Teuer');
  assert.equal(f.surprise.diff, -4.5);
});

test('finale: wer weniger als die Hälfte der Weine geschätzt hat, gewinnt nicht mit einem Glückstreffer', () => {
  const w = (id, price) => ({ id, name: id, price, profile: [{ cat: 'Fruchtig' }] });
  const wines = [w('a', 10), w('b', 20), w('c', 30), w('d', 40)];
  const r = (price) => ({ overall: 3, price, aromas: ['Fruchtig'] });
  const ratings = {
    a: { x: r(11), lucky: r(10) },
    b: { x: r(22) },
    c: { x: r(33), half: r(30) },
    d: { x: r(44), half: r(40) },
  };
  const f = finale(wines, ratings, { x: 'Xaver', lucky: 'Glück', half: 'Halb' });
  assert.deepEqual(f.oracle.map((o) => o.name), ['Halb', 'Xaver']);
});

test('finale ohne Daten', () => {
  const f = finale([], {}, {});
  assert.deepEqual(f.ranking, []);
  assert.deepEqual(f.oracle, []);
  assert.equal(f.surprise, null);
});
