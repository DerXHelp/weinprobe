// Auswertungen: Durchschnitte, Preis-Tipps, Aromen-Treffer, Finale.
// Reine Funktionen ohne Zustand, damit sie sich einfach testen lassen.

export const CATEGORIES = ['look', 'nose', 'taste', 'finish', 'overall'];

const round = (x, digits = 2) => {
  const f = 10 ** digits;
  return Math.round(x * f) / f;
};

export function average(values) {
  const nums = values.filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

// Jaccard-Quote: Treffer geteilt durch alle gewählten oder richtigen Kategorien.
// Wer alle Chips antippt, wird dadurch nicht besser.
export function aromaQuote(picked, correct) {
  const p = new Set(picked);
  const c = new Set(correct);
  const union = new Set([...p, ...c]);
  if (union.size === 0) return null;
  let hits = 0;
  for (const x of p) if (c.has(x)) hits++;
  return hits / union.size;
}

// Alle Preis-Tipps zu einem Wein, sortiert nach Abstand. Gleichstand: alle gleich Platzierten gewinnen.
export function priceTips(entries, realPrice) {
  const tips = entries
    .filter((e) => typeof e.price === 'number' && Number.isFinite(e.price))
    .map((e) => {
      const diff = round(e.price - realPrice);
      return { guestId: e.guestId, name: e.name, price: e.price, diff, absDiff: Math.abs(diff) };
    })
    .sort((a, b) => a.absDiff - b.absDiff || a.name.localeCompare(b.name, 'de'));
  let rank = 0;
  let last = null;
  tips.forEach((t, i) => {
    if (last === null || t.absDiff !== last) rank = i + 1;
    last = t.absDiff;
    t.rank = rank;
    t.winner = rank === 1;
  });
  return tips;
}

// Auswertung eines Weins. ratings: { guestId: rating }, names: { guestId: name }
export function wineStats(wine, ratings, names) {
  const entries = Object.entries(ratings || {}).map(([guestId, r]) => ({
    guestId,
    name: names[guestId] || 'Unbekannt',
    ...r,
  }));
  const avg = {};
  for (const c of CATEGORIES) {
    const a = average(entries.map((e) => e[c]));
    avg[c] = a === null ? null : round(a, 2);
  }
  const correct = (wine.profile || []).map((p) => p.cat);
  const aromaGuests = entries
    .map((e) => {
      const picked = Array.isArray(e.aromas) ? e.aromas : [];
      const hits = picked.filter((x) => correct.includes(x));
      const quote = aromaQuote(picked, correct);
      return { guestId: e.guestId, name: e.name, picked, hits, quote: quote === null ? null : round(quote, 3) };
    })
    .sort((a, b) => (b.quote ?? -1) - (a.quote ?? -1) || a.name.localeCompare(b.name, 'de'));
  const perCat = (wine.profile || []).map((p) => ({
    cat: p.cat,
    notes: p.notes,
    found: entries.filter((e) => Array.isArray(e.aromas) && e.aromas.includes(p.cat)).length,
  }));
  const tips = priceTips(entries, wine.price);
  const avgPrice = average(tips.map((t) => t.price));
  return {
    count: entries.length,
    avg,
    aroma: { guests: aromaGuests, perCat },
    tips,
    avgPrice: avgPrice === null ? null : round(avgPrice, 2),
    notes: entries
      .filter((e) => typeof e.note === 'string' && e.note.trim())
      .map((e) => ({ name: e.name, note: e.note.trim() })),
  };
}

// Finale über alle aufgelösten Weine.
// wines: aufgelöste Weine in Probe-Reihenfolge; ratingsByWine: { wineId: { guestId: rating } }
export function finale(wines, ratingsByWine, names) {
  const ranking = wines
    .map((w) => {
      const r = Object.values(ratingsByWine[w.id] || {});
      const avgOverall = average(r.map((x) => x.overall));
      return { wineId: w.id, name: w.name, vintage: w.vintage, price: w.price, count: r.length, avgOverall: avgOverall === null ? null : round(avgOverall, 2) };
    })
    .sort((a, b) => (b.avgOverall ?? -1) - (a.avgOverall ?? -1) || a.price - b.price);

  // Preis-Orakel: mittlere prozentuale Abweichung je Gast
  const perGuest = {};
  for (const w of wines) {
    const correct = (w.profile || []).map((p) => p.cat);
    for (const [guestId, r] of Object.entries(ratingsByWine[w.id] || {})) {
      const g = (perGuest[guestId] ??= { guestId, name: names[guestId] || 'Unbekannt', pct: [], quotes: [] });
      if (typeof r.price === 'number' && Number.isFinite(r.price)) g.pct.push(Math.abs(r.price - w.price) / w.price);
      const q = aromaQuote(Array.isArray(r.aromas) ? r.aromas : [], correct);
      if (q !== null) g.quotes.push(q);
    }
  }
  // Wer weniger als die Hälfte der Weine bewertet hat, kommt nicht in die Abend-Wertung,
  // sonst gewinnt ein einziger Glückstreffer.
  const guests = Object.values(perGuest);
  const minPct = Math.ceil(Math.max(0, ...guests.map((g) => g.pct.length)) / 2);
  const minQuotes = Math.ceil(Math.max(0, ...guests.map((g) => g.quotes.length)) / 2);
  const oracle = guests
    .filter((g) => g.pct.length > 0 && g.pct.length >= minPct)
    .map((g) => ({ guestId: g.guestId, name: g.name, n: g.pct.length, mape: round(average(g.pct), 4) }))
    .sort((a, b) => a.mape - b.mape || a.name.localeCompare(b.name, 'de'));
  const nose = guests
    .filter((g) => g.quotes.length > 0 && g.quotes.length >= minQuotes)
    .map((g) => ({ guestId: g.guestId, name: g.name, n: g.quotes.length, quote: round(average(g.quotes), 3) }))
    .sort((a, b) => b.quote - a.quote || a.name.localeCompare(b.name, 'de'));

  // Preis-Leistung: Ø-Gesamteindruck je 10 €
  const value = ranking
    .filter((x) => x.avgOverall !== null)
    .map((x) => ({ wineId: x.wineId, name: x.name, avgOverall: x.avgOverall, price: x.price, perTen: round((x.avgOverall / x.price) * 10, 2) }))
    .sort((a, b) => b.perTen - a.perTen);

  // Überraschung: größte Lücke zwischen geschätztem Ø-Preis und echtem Preis
  const surprises = wines
    .map((w) => {
      const prices = Object.values(ratingsByWine[w.id] || {}).map((r) => r.price);
      const avgGuess = average(prices);
      if (avgGuess === null) return null;
      return { wineId: w.id, name: w.name, price: w.price, avgGuess: round(avgGuess, 2), diff: round(avgGuess - w.price, 2) };
    })
    .filter(Boolean)
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));

  return { ranking, oracle, nose, value, surprise: surprises[0] || null };
}
