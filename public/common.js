// Gemeinsame Bausteine für Gast, Admin und Leinwand.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const num2 = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num1 = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const euro = (n) => `${num2.format(n)} €`;
export const one = (n) => (n === null || n === undefined ? '–' : num1.format(n));
export const pct = (x) => (x > 0 && x < 0.095 ? `${num1.format(x * 100)} %` : `${Math.round(x * 100)} %`);
export const signedEuro = (d) => (d === 0 ? 'genau getroffen' : `${d > 0 ? '+' : '−'}${num2.format(Math.abs(d))} €`);

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const STAR_ROWS = [
  { key: 'look', label: 'Aussehen', hint: 'Farbe, Klarheit' },
  { key: 'nose', label: 'Nase', hint: 'Duft im Glas' },
  { key: 'taste', label: 'Geschmack', hint: 'am Gaumen' },
  { key: 'finish', label: 'Abgang', hint: 'was nachklingt' },
];
export const OVERALL_WORDS = ['', 'nicht meins', 'geht so', 'ordentlich', 'sehr gut', 'großartig'];

// --- Icons (eigene SVGs, einheitlich 1.6 Strich) ---
const svg = (body, cls = 'icon', vb = '0 0 24 24') =>
  `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
export const ICON = {
  star: (cls = 'star') => svg('<path d="M12 2.8l2.75 5.9 6.45.75-4.78 4.4 1.3 6.37L12 17.02 6.28 20.22l1.3-6.37L2.8 9.45l6.45-.75z"/>', cls),
  check: () => svg('<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  wait: () => svg('<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'),
  up: () => svg('<path d="M6 14l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
  down: () => svg('<path d="M6 10l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
  cup: () => svg('<path d="M7 4h10v3.5a5 5 0 0 1-10 0z M7 5.5H4.5v1a3 3 0 0 0 3 3 M17 5.5h2.5v1a3 3 0 0 1-3 3 M12 12.5V17 M8.5 20h7 M10 17h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  glass: (filled, cls = 'glass') =>
    svg(
      `<path d="M7 3h10c.4 3.2.2 6.4-1.3 8.4A4.7 4.7 0 0 1 12 13.3a4.7 4.7 0 0 1-3.7-1.9C6.8 9.4 6.6 6.2 7 3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>` +
        (filled ? `<path class="wine" d="M7.25 6.2h9.5c-.15 1.9-.6 3.8-1.55 5.05A4.3 4.3 0 0 1 12 12.8a4.3 4.3 0 0 1-3.2-1.55C7.85 10 7.4 8.1 7.25 6.2z"/>` : '') +
        `<path d="M12 13.3V20 M8.5 21h7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`,
      cls,
    ),
  close: () => svg('<path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'),
  copy: () => svg('<rect x="8.5" y="8.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 15.5h-.5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h9a1.5 1.5 0 0 1 1.5 1.5v.5" fill="none" stroke="currentColor" stroke-width="1.6"/>'),
};

// Sternanzeige für Durchschnitte (teilweise gefüllt)
export function starMeter(value, max = 5) {
  const w = value === null || value === undefined ? 0 : Math.max(0, Math.min(1, value / max)) * 100;
  const row = Array.from({ length: max }, () => ICON.star()).join('');
  return `<span class="meter" role="img" aria-label="${value === null ? 'keine Wertung' : `${one(value)} von ${max} Sternen`}"><span class="meter-base">${row}</span><span class="meter-fill" style="width:${w}%">${row}</span></span>`;
}

// --- API ---

export async function api(path, body, { signal } = {}) {
  const init = { credentials: 'same-origin', signal, headers: {} };
  if (body !== undefined) {
    init.method = 'POST';
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }
  const res = await fetch(path, init);
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* leer */
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || `Fehler ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Long-Polling: holt den Zustand und wartet auf Änderungen. refresh() fragt sofort neu an.
export function startPolling({ mode, guestId = () => '', onView, onError }) {
  let version = 0;
  let ctrl = null;
  let stopped = false;
  let offline = false;
  async function loop() {
    while (!stopped) {
      ctrl = new AbortController();
      try {
        const q = new URLSearchParams({ mode, g: guestId() || '', v: String(version) });
        const view = await api(`api/state?${q}`, undefined, { signal: ctrl.signal });
        if (offline) {
          offline = false;
          onError?.(null);
        }
        version = view.version;
        view.clockOffset = view.now - Date.now();
        onView(view);
      } catch (err) {
        if (err.name === 'AbortError') continue;
        if (!err.status) console.error(err); // Fehler beim Darstellen, nicht im Netz
        offline = true;
        onError?.(err);
        await sleep(err.status === 401 ? 4000 : 2000);
      }
    }
  }
  loop();
  return {
    refresh() {
      version = 0;
      ctrl?.abort();
    },
    stop() {
      stopped = true;
      ctrl?.abort();
    },
  };
}

// Setzt die Glasfarbe des aktuellen Weins als Fläche.
export function setTint(tint) {
  document.documentElement.style.setProperty('--tint', tint || '#7a1f33');
}

// --- Etikett und Flasche ---

export function wineTitle(w) {
  return `${esc(w.name)}${w.vintage ? ` ${w.vintage}` : ''}`;
}

export function label(w, { size = '' } = {}) {
  const facts = [...(w.facts || [])];
  return `
    <div class="label ${size}">
      <h2 class="label-name">${esc(w.name)}${w.vintage ? ` <span class="label-vintage">${w.vintage}</span>` : ''}</h2>
      <p class="label-origin"><span>${esc(w.region)}</span><span>${esc(w.country)}</span>${w.grapes ? `<span>${esc(w.grapes)}</span>` : ''}</p>
      ${
        facts.length || w.pairing
          ? `<dl class="label-facts">
              ${facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}
              ${w.pairing ? `<div><dt>Passt zu</dt><dd>${esc(w.pairing)}</dd></div>` : ''}
            </dl>`
          : ''
      }
      <p class="label-volume">${esc(w.type)}<span class="dot" aria-hidden="true"></span>${esc(w.volume)}</p>
    </div>`;
}

// --- Adventskalender: ein Türchen je Wein ---

const DOOR_WORD = { waiting: 'noch zu', open: 'läuft gerade', revealed: 'aufgelöst' };

// Kleines Türchen mit Nummer, etwa in Listen
export function doorTile(pos, status = 'waiting', cls = '') {
  return `<span class="door-tile is-${status || 'waiting'}${cls ? ` ${cls}` : ''}" aria-hidden="true">${pos}</span>`;
}

// Der ganze Kalender. Hinter offenen und aufgelösten Türchen steht die Flasche.
export function calendar(program, cls = '') {
  return `<ol class="calendar${program.length === 6 ? ' is-six' : ''}${cls ? ` ${cls}` : ''}" aria-label="Die Weine des Abends">${program
    .map((p) => {
      const st = p.status || 'waiting';
      return `<li class="cal-door is-${st}">
        <span class="cal-niche">${st !== 'waiting' ? `<img src="${esc(p.image)}" alt="" width="118" height="420">` : ''}</span>
        <span class="cal-panel" aria-hidden="true"><b>${p.pos}</b></span>
        <span class="sr-only">Türchen ${p.pos}: ${st !== 'waiting' ? `${esc(p.name)}, ${DOOR_WORD[st]}` : DOOR_WORD.waiting}</span>
      </li>`;
    })
    .join('')}</ol>`;
}

// Großes Türchen zum aktuellen Wein: angelehnt, solange bewertet wird, weit offen nach der Auflösung.
export function doorScene(w, pos, { state = 'open', size = '', caption = '' } = {}) {
  return `
    <div class="scene is-${state}${size ? ` ${size}` : ''}">
      <div class="scene-niche">${bottle(w, 'scene-bottle')}</div>
      <div class="scene-door" aria-hidden="true"><b>${pos}</b></div>
      ${caption ? `<div class="scene-cap">${caption}</div>` : ''}
    </div>`;
}

export function bottle(w, cls = 'bottle') {
  return `<img class="${cls}" src="${esc(w.image)}" alt="Flasche ${esc(w.name)}" width="118" height="420" decoding="async">`;
}

// --- Fortschritt als Gläser ---

export function glasses(votes, expected, { max = 14 } = {}) {
  if (expected === 0) return `<p class="progress-text">Noch niemand da.</p>`;
  const icons =
    expected <= max
      ? `<span class="glasses" aria-hidden="true">${Array.from({ length: expected }, (_, i) => ICON.glass(i < votes, `glass${i < votes ? ' full' : ''}`)).join('')}</span>`
      : '';
  return `${icons}<p class="progress-text"><strong>${votes} von ${expected}</strong> ${expected === 1 ? 'hat' : 'haben'} bewertet</p>`;
}

// --- Auflösung ---

function niceStep(range) {
  const raw = range / 5;
  for (const s of [0.5, 1, 2, 5, 10, 20, 50, 100]) if (s >= raw) return s;
  return 200;
}

// Preis-Strahl: alle Tipps auf einem Zahlenstrahl, der echte Preis fällt als Marker ein.
export function priceLine(tips, price, { meId = null } = {}) {
  if (!tips.length) return `<p class="muted">Niemand hat einen Preis geschätzt.</p>`;
  const values = [...tips.map((t) => t.price), price];
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  const pad = Math.max((hi - lo) * 0.1, 1.5);
  lo = Math.max(0, lo - pad);
  hi = hi + pad;
  const x = (p) => ((p - lo) / (hi - lo)) * 100;
  const step = niceStep(hi - lo);
  const ticks = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(t);
  const marks = tips
    .map(
      (t, i) => `<li class="pl-tip${t.winner ? ' is-winner' : ''}${t.guestId === meId ? ' is-me' : ''}" style="--x:${x(t.price)}" data-i="${i}">
        <span class="pl-name">${esc(t.name)}</span><span class="pl-dot" aria-hidden="true"></span>
        <span class="sr-only">${esc(t.name)}: ${euro(t.price)}</span></li>`,
    )
    .join('');
  return `
    <figure class="priceline" aria-label="Preistipps auf dem Zahlenstrahl">
      <ol class="pl-tips">${marks}</ol>
      <div class="pl-axis" aria-hidden="true">
        ${ticks.map((t) => `<span class="pl-tick" style="--x:${x(t)}">${Number.isInteger(t) ? t : num2.format(t)}&thinsp;€</span>`).join('')}
      </div>
      <div class="pl-real" style="--x:${x(price)}"><span class="pl-real-line" aria-hidden="true"></span></div>
    </figure>`;
}

// Namen über dem Strahl in Zeilen stapeln, damit sie sich nicht überdecken.
export function layoutPriceLine(root) {
  for (const fig of $$('.priceline', root)) {
    const list = $('.pl-tips', fig);
    const width = list.getBoundingClientRect().width;
    if (!width) continue;
    const items = $$('.pl-tip', list).sort((a, b) => parseFloat(a.style.getPropertyValue('--x')) - parseFloat(b.style.getPropertyValue('--x')));
    const rowsRight = [];
    const gap = 10;
    // Der Strahl des echten Preises läuft durch alle Reihen; kein Namensschild soll ihn verdecken.
    const real = $('.pl-real', fig);
    const rx = real ? (parseFloat(real.style.getPropertyValue('--x')) / 100) * width : null;
    const clear = 8;
    for (const li of items) {
      const name = $('.pl-name', li);
      const w = name.getBoundingClientRect().width;
      const cx = (parseFloat(li.style.getPropertyValue('--x')) / 100) * width;
      let left = Math.min(Math.max(cx - w / 2, 0), width - w);
      if (rx !== null && left < rx + clear && left + w > rx - clear) {
        const toLeft = rx - clear - w;
        const toRight = rx + clear;
        const fitsLeft = toLeft >= 0;
        const fitsRight = toRight + w <= width;
        if (fitsLeft && (!fitsRight || Math.abs(toLeft - left) <= Math.abs(toRight - left))) left = toLeft;
        else if (fitsRight) left = toRight;
      }
      let row = rowsRight.findIndex((r) => left >= r + gap);
      if (row === -1) {
        row = rowsRight.length;
        rowsRight.push(-Infinity);
      }
      rowsRight[row] = left + w;
      li.style.setProperty('--row', row);
      name.style.setProperty('--shift', `${left - (cx - w / 2)}px`);
    }
    fig.style.setProperty('--rows', Math.max(1, rowsRight.length));
  }
}

export function tipList(tips, { meId = null } = {}) {
  return `<ol class="tiplist" style="--half:${Math.ceil(tips.length / 2)}">${tips
    .map(
      (t) => `<li class="${t.winner ? 'is-winner' : ''}${t.guestId === meId ? ' is-me' : ''}">
        <span class="tl-rank">${t.winner ? ICON.cup() : `${t.rank}.`}</span>
        <span class="tl-name">${esc(t.name)}${t.guestId === meId ? ' <em>(du)</em>' : ''}</span>
        <span class="tl-price">${euro(t.price)}</span>
        <span class="tl-diff">${signedEuro(t.diff)}</span>
      </li>`,
    )
    .join('')}</ol>`;
}

export function averages(stats) {
  const rows = [...STAR_ROWS, { key: 'overall', label: 'Gesamteindruck' }];
  return `<dl class="averages">${rows
    .map(
      (r) => `<div class="${r.key === 'overall' ? 'is-overall' : ''}"><dt>${r.label}</dt><dd>${starMeter(stats.avg[r.key])}<span class="avg-num">${one(stats.avg[r.key])}</span></dd></div>`,
    )
    .join('')}</dl>`;
}

export function aromaResult(stats, wine, { meId = null } = {}) {
  const n = stats.count;
  const mine = meId ? stats.aroma.guests.find((g) => g.guestId === meId) : null;
  const best = stats.aroma.guests.filter((g) => g.quote !== null && g.quote === stats.aroma.guests[0]?.quote && g.quote > 0);
  const allTied = best.length > 1 && best.length === stats.aroma.guests.filter((g) => g.quote !== null).length;
  return `
    <ul class="profile">${stats.aroma.perCat
      .map(
        (p) => `<li><span class="profile-cat">${esc(p.cat)}</span><span class="profile-notes">${esc(p.notes)}</span>
          <span class="profile-found">${p.found} von ${n} erkannt</span></li>`,
      )
      .join('')}</ul>
    ${mine ? `<p class="aroma-me">Deine Treffer: <strong>${mine.hits.length} von ${wine.profile.length}</strong>${mine.picked.length > mine.hits.length ? `, dazu ${mine.picked.length - mine.hits.length} daneben` : ''}.</p>` : ''}
    ${allTied ? `<p class="aroma-best">Alle gleichauf: <strong>${pct(best[0].quote)}</strong> Treffer</p>` : best.length ? `<p class="aroma-best">Beste Nase: <strong>${best.map((b) => esc(b.name)).join(', ')}</strong> (${pct(best[0].quote)} Treffer)</p>` : ''}`;
}

export function notesList(stats) {
  if (!stats.notes.length) return '';
  return `<ul class="notes">${stats.notes.map((x) => `<li><q>${esc(x.note)}</q><span>${esc(x.name)}</span></li>`).join('')}</ul>`;
}

// Komplette Auflösung eines Weins. Abschnitte tragen data-step für den gestaffelten Aufbau.
export function resultsBlock(result, { meId = null, compact = false } = {}) {
  const { wine, stats } = result;
  const winners = stats.tips.filter((t) => t.winner);
  return `
    <div class="results${compact ? ' is-compact' : ''}">
      <section class="r-sec" data-step="1">
        <h3>So hat er euch geschmeckt</h3>
        ${stats.count ? averages(stats) : '<p class="muted">Keine Bewertungen.</p>'}
      </section>
      <section class="r-sec" data-step="2">
        <h3>Das Aromenprofil</h3>
        ${aromaResult(stats, wine, { meId })}
      </section>
      <section class="r-sec r-price" data-step="3">
        <h3>Was kostet die Flasche?</h3>
        ${priceLine(stats.tips, wine.price, { meId })}
        <p class="drumroll" data-step="4" aria-hidden="true">Und der echte Preis ist …</p>
        <div class="r-verdict" data-step="5">
          <p class="r-realprice"><span>Echter Preis</span> <strong>${euro(wine.price)}</strong></p>
          ${winners.length ? `<p class="r-winner">${ICON.cup()} <span>Am nächsten dran: <strong>${winners.map((w) => esc(w.name)).join(' & ')}</strong> (${signedEuro(winners[0].diff)})</span></p>` : ''}
          ${stats.avgPrice !== null ? `<p class="r-avgguess">Im Schnitt geschätzt: ${euro(stats.avgPrice)}</p>` : ''}
          ${tipList(stats.tips, { meId })}
        </div>
      </section>
      ${stats.notes.length ? `<section class="r-sec" data-step="5"><h3>Eure Notizen</h3>${notesList(stats)}</section>` : ''}
    </div>`;
}

// Holt einen Abschnitt nach oben, wenn er unterhalb des sichtbaren Bereichs beginnt (nur auf scrollbaren Seiten).
function bringIntoView(el) {
  if (document.documentElement.scrollHeight <= innerHeight + 4) return;
  const top = el.getBoundingClientRect().top;
  if (top > innerHeight * 0.4 || top < 0) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

// Gestaffelter Aufbau, wenn die Auflösung gerade erst passiert ist.
const STEP_DELAYS = { 1: 0, 2: 1400, 3: 2800, 4: 4600, 5: 7000 };
export function playReveal(container, revealedAt, clockOffset = 0) {
  const root = container.querySelector('.results') || container;
  const age = Date.now() + clockOffset - (revealedAt || 0);
  const steps = $$('[data-step]', root);
  if (reducedMotion() || !revealedAt || age > 9000) {
    root.classList.add('is-static');
    return;
  }
  root.classList.add('is-playing');
  for (const el of steps) {
    const s = Number(el.dataset.step);
    const wait = Math.max(0, STEP_DELAYS[s] - age);
    if (s === 4) {
      setTimeout(() => el.classList.add('is-on'), wait);
      setTimeout(() => el.classList.add('is-off'), Math.max(0, STEP_DELAYS[5] - age));
    } else {
      setTimeout(() => {
        el.classList.add('is-on');
        if (s === 1 || s === 3) bringIntoView(el);
      }, wait);
    }
  }
  const real = $('.pl-real', root);
  if (real) setTimeout(() => real.classList.add('is-on'), Math.max(0, STEP_DELAYS[5] - age));
  setTimeout(() => {
    for (const w of $$('.pl-tip.is-winner, .tiplist .is-winner', root)) w.classList.add('is-lit');
  }, Math.max(0, STEP_DELAYS[5] + 700 - age));
}

// --- Finale ---

export function finaleBlock(f, { meId = null, wines = {} } = {}) {
  if (!f.ranking.length) return `<p class="muted">Noch kein Wein aufgelöst.</p>`;
  // Gleicher Schnitt, gleicher Platz
  const ranks = f.ranking.map((r, i, all) => (i > 0 && r.avgOverall === all[i - 1].avgOverall ? null : i + 1));
  ranks.forEach((r, i) => { if (r === null) ranks[i] = ranks[i - 1]; });
  const medal = (i) => `<span class="rank">${ranks[i]}</span>`;
  const me = meId ? f.oracle.findIndex((o) => o.guestId === meId) : -1;
  const meNose = meId ? f.nose.findIndex((o) => o.guestId === meId) : -1;
  return `
    <div class="finale">
      <section class="f-sec f-ranking">
        <h3>Eure Rangliste</h3>
        <ol class="ranking">${f.ranking
          .map(
            (r, i) => `<li class="${ranks[i] === 1 ? 'is-first' : ''}">${medal(i)}
              ${wines[r.wineId] ? `<img class="rank-bottle" src="${esc(wines[r.wineId].image)}" alt="" width="40" height="142">` : ''}
              <span class="rank-name">${esc(r.name)}${r.vintage ? ` <span class="rank-vintage">${r.vintage}</span>` : ''}</span>
              <span class="rank-score">${starMeter(r.avgOverall)}<span class="avg-num">${one(r.avgOverall)}</span></span>
              <span class="rank-price">${euro(r.price)}</span></li>`,
          )
          .join('')}</ol>
      </section>
      <section class="f-sec f-awards">
        ${
          f.oracle.length
            ? `<div class="award"><h3 class="award-name">${esc(f.oracle[0].name)}</h3>
                <p class="award-why"><strong>Preis-Orakel:</strong> im Schnitt nur ${pct(f.oracle[0].mape)} daneben</p>
                <ol class="award-list">${f.oracle.slice(1, 6).map((o) => `<li><span>${esc(o.name)}</span><span>${pct(o.mape)}</span></li>`).join('')}</ol></div>`
            : ''
        }
        ${
          f.nose.length
            ? `<div class="award"><h3 class="award-name">${esc(f.nose[0].name)}</h3>
                <p class="award-why"><strong>Spürnase:</strong> ${pct(f.nose[0].quote)} der Aromen getroffen</p></div>`
            : ''
        }
        ${
          f.value.length
            ? `<div class="award"><h3 class="award-name is-wine">${esc(f.value[0].name)}</h3>
                <p class="award-why"><strong>Preis-Leistungs-Sieger:</strong> ${one(f.value[0].avgOverall)} Sterne für ${euro(f.value[0].price)}</p></div>`
            : ''
        }
        ${
          f.surprise
            ? `<div class="award"><h3 class="award-name is-wine">${esc(f.surprise.name)}</h3>
                <p class="award-why"><strong>Überraschung des Abends:</strong> geschätzt ${euro(f.surprise.avgGuess)}, kostet ${euro(f.surprise.price)}</p></div>`
            : ''
        }
      </section>
      ${
        me >= 0
          ? `<p class="f-me">Du lagst beim Preis im Schnitt <strong>${pct(f.oracle[me].mape)}</strong> daneben: Platz ${me + 1} von ${f.oracle.length}.${meNose >= 0 ? ` Bei den Aromen hast du ${pct(f.nose[meNose].quote)} getroffen.` : ''}</p>`
          : ''
      }
    </div>`;
}

// --- QR-Code (qrcode-generator, als klassisches Skript geladen) ---

export function joinUrl() {
  return new URL('./', location.href).href;
}

export function qrSvg(text, { dark = '#1f3557', light = '#ffffff' } = {}) {
  if (typeof window.qrcode !== 'function') return '';
  const qr = window.qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  const m = 2;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + m},${r + m}h1v1h-1z`;
  return `<svg class="qr" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" role="img" aria-label="QR-Code zum Mitmachen" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}
