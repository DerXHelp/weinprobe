// Präsentationsmodus für Fernseher oder Beamer.
// Folgt dem Abend von selbst; gesteuert wird ausschließlich vom Handy der Gastgeberin.
import {
  $, $$, esc, pct, one, startPolling, setTint, label, glasses, joinUrl, qrSvg, resultsBlock, layoutPriceLine, playReveal,
  finaleBlock, starMeter, reducedMotion, calendar, doorScene,
} from './common.js';

window.tvStarted = true; // Gegenprobe zum Hinweis für alte Browser in leinwand.html
const app = $('#app');
const status = $('#status');
let view = null;
let screenKey = '';

startPolling({
  mode: 'tv',
  onView: (v) => {
    view = v;
    render();
  },
  onError: (err) => {
    status.textContent = err ? 'Keine Verbindung zum Server …' : '';
    status.classList.toggle('is-on', !!err);
  },
});

function render() {
  const cur = view.current;
  setTint(cur && !view.finale ? cur.wine.tint : null);
  let key;
  if (view.finale) key = `finale:${view.finaleAt}:${view.version}`;
  else if (!cur) key = 'lobby';
  else if (cur.status === 'open') key = `open:${cur.wine.id}`;
  else key = `revealed:${cur.wine.id}:${cur.revealedAt}`;
  if (key === screenKey) return updateDynamic();
  const sameFinale = key.startsWith('finale:') && screenKey.startsWith(`finale:${view.finaleAt}:`);
  screenKey = key;
  stopSlides();
  const kind = key.split(':')[0];
  if (kind === 'lobby') renderLobby();
  else if (kind === 'open') renderOpen();
  else if (kind === 'revealed') renderRevealed();
  else renderFinale(sameFinale);
  fitToScreen();
  // Bilder ändern beim Laden die Höhe; danach noch einmal einpassen.
  for (const img of $$('img', app)) if (!img.complete) img.addEventListener('load', fitToScreen, { once: true });
}

// --- Vor dem ersten Wein ---

function peopleChips() {
  if (!view.people.length) return '<li class="muted">Noch niemand. Seid die Ersten!</li>';
  return view.people.map((p) => `<li class="${p.joined ? 'is-here' : 'is-away'}">${esc(p.name)}</li>`).join('');
}

function peopleCount() {
  const here = view.people.filter((p) => p.joined).length;
  return view.people.some((p) => !p.joined) ? `${here} von ${view.people.length}` : `${here}`;
}

function renderLobby() {
  const url = joinUrl();
  app.innerHTML = `
    <section class="tv-lobby">
      <div class="tv-lobby-main">
        <h1 class="title">Weinprobe</h1>
        <p class="lead">${view.program.length} Weine, ein Abend. Handy raus, Code scannen, Namen antippen.</p>
        ${calendar(view.program, 'is-tv')}
      </div>
      <aside class="tv-join">
        <div class="qr-wrap is-large">${qrSvg(url)}</div>
        <p class="invite-url">${esc(url)}</p>
      </aside>
      <div class="tv-guests">
        <h2>Schon da <span class="count" id="tv-count">${peopleCount()}</span></h2>
        <ul class="name-chips" id="tv-names">${peopleChips()}</ul>
      </div>
    </section>`;
}

// --- Während ein Wein läuft: wechselnde Seiten ---

const SLIDE_MS = 15000;
let slideTimer = null;
let slideIdx = 0;

const BARRIQUE_TEXT =
  'Barrique heißt: Der Wein reift in kleinen Eichenfässern mit rund 225 Litern. Das Holz gibt Noten von Vanille, Toast oder Kaffee mit.';

const STEPS = [
  ['Sehen', 'Glas schräg vor etwas Weißes halten. Wie tief ist die Farbe, wie klar der Rand?'],
  ['Riechen', 'Erst ruhig schnuppern, dann das Glas schwenken und noch einmal. Woran erinnert es euch?'],
  ['Schmecken', 'Einen kleinen Schluck im Mund verteilen. Süß, sauer, herb? Leicht oder kräftig?'],
  ['Nachklingen', 'Nach dem Schlucken still mitzählen: Wie lange bleibt der Geschmack?'],
];

function slideLabel(w, pos) {
  return {
    id: 'etikett',
    label: 'Etikett',
    html: `
      <div class="sl-etikett">
        ${doorScene(w, pos, { size: 'is-tv' })}
        <div class="tv-label">${label(w, { size: 'is-tv' })}</div>
        <p class="tv-intro">${esc(w.intro)}</p>
      </div>`,
  };
}

function slideMap(w) {
  if (!w.geo) return null;
  const stops = view.geo.filter((g) => g.geo && g.status !== 'waiting');
  const station = stops.findIndex((g) => g.id === w.id) + 1;
  const trip =
    station <= 1
      ? 'Die erste Station eurer Reise durch Spanien und Portugal.'
      : `Station ${station} eurer Reise. Die kleinen Punkte zeigen, woher die Weine davor kamen.`;
  return {
    id: 'herkunft',
    label: 'Herkunft',
    html: `
      <div class="sl-map">
        <figure class="tv-map">${mapSvg(w, stops)}</figure>
        <div class="sl-text">
          <h2 class="sl-title">${esc(w.region)}</h2>
          <p class="sl-sub">${esc(w.country)}</p>
          <p class="sl-body">${trip}</p>
        </div>
      </div>`,
  };
}

function slideGlass(w) {
  const hasBarrique = (w.facts || []).some((f) => /barrique/i.test(f.label));
  const text = w.grapeInfo || (hasBarrique ? BARRIQUE_TEXT : '');
  if (!text) return null;
  const facts = [['Herkunft', w.geo ? w.region : w.country], ...(w.facts || []).map((f) => [f.label, f.value]), ['Art', w.type]];
  if (w.pairing) facts.push(['Passt zu', w.pairing]);
  return {
    id: 'glas',
    label: 'Im Glas',
    html: `
      <div class="sl-glass">
        <div class="sl-text">
          <h2 class="sl-title">${esc(w.grapes || 'Im Glas')}</h2>
          <p class="sl-body">${esc(text)}</p>
        </div>
        <dl class="sl-facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      </div>`,
  };
}

function slideSteps() {
  return {
    id: 'verkosten',
    label: 'Verkosten',
    html: `
      <div class="sl-steps">
        <h2 class="sl-title">So verkostet ihr</h2>
        <ol class="steps">${STEPS.map(([h, t], i) => `<li><h3><span class="step-n">${i + 1}</span>${h}</h3><p>${t}</p></li>`).join('')}</ol>
      </div>`,
  };
}

function slideStandings() {
  const s = view.standings;
  if (!s || !s.ranking.length) return null;
  const n = s.ranking.length;
  const wines = Object.fromEntries(view.program.map((p) => [p.id, p]));
  const fav = s.ranking
    .slice(0, 3)
    .map(
      (r) => `<li>${wines[r.wineId] ? `<img src="${esc(wines[r.wineId].image)}" alt="" width="40" height="142">` : ''}
        <span class="st-name">${esc(r.name)}</span><span class="st-val">${starMeter(r.avgOverall)}<span class="avg-num">${one(r.avgOverall)}</span></span></li>`,
    )
    .join('');
  const oracle = s.oracle
    .slice(0, 3)
    .map((o, i) => `<li><span class="st-rank">${i + 1}</span><span class="st-name">${esc(o.name)}</span><span class="st-val">${pct(o.mape)} daneben</span></li>`)
    .join('');
  return {
    id: 'stand',
    label: 'Zwischenstand',
    html: `
      <div class="sl-standings">
        <h2 class="sl-title">Zwischenstand nach ${n} ${n === 1 ? 'Wein' : 'Weinen'}</h2>
        <div class="st-cols">
          <section><h3>Eure Lieblinge</h3><ol class="st-list is-wines">${fav}</ol></section>
          ${oracle ? `<section><h3>Wer am besten schätzt</h3><ol class="st-list">${oracle}</ol></section>` : ''}
        </div>
      </div>`,
  };
}

// Haben alle bewertet, ersetzt ein Hinweis die Zählzeile, damit die Leiste gleich hoch bleibt.
function progressHtml(cur) {
  const html = glasses(cur.votes, cur.expected, { max: 16 });
  if (!(cur.expected > 0 && cur.votes >= cur.expected)) return html;
  return html.replace(/<p class="progress-text">[\s\S]*?<\/p>/, '<p class="progress-text tv-ready">Alle haben bewertet. Gleich wird aufgelöst.</p>');
}

function renderOpen() {
  const cur = view.current;
  const w = cur.wine;
  const slides = [slideLabel(w, cur.pos), slideMap(w), slideGlass(w), slideSteps(), slideStandings()].filter(Boolean);
  app.innerHTML = `
    <section class="tv-show">
      <div class="tv-stage" id="stage">${slides
        .map((s, i) => `<div class="slide${i === 0 ? ' is-on' : ''}" data-slide="${s.id}"${i ? ' aria-hidden="true"' : ''}>${s.html}</div>`)
        .join('')}</div>
      <footer class="tv-band">
        <p class="tv-band-pos">Türchen ${cur.pos} von ${cur.total}</p>
        <div class="tv-band-progress progress is-tv" id="progress">${progressHtml(cur)}</div>
        <ol class="tv-dots" aria-hidden="true">${slides.map((s, i) => `<li class="${i === 0 ? 'is-on' : ''}">${esc(s.label)}</li>`).join('')}</ol>
        <div class="tv-mini-join">${qrSvg(joinUrl())}<span>Noch nicht dabei? Scannen.</span></div>
      </footer>
    </section>`;
  slideIdx = 0;
  if (slides.length > 1) slideTimer = setInterval(nextSlide, SLIDE_MS);
}

function nextSlide() {
  const slides = $$('#stage .slide');
  const dots = $$('.tv-dots li');
  if (slides.length < 2) return stopSlides();
  const go = (i, on) => {
    slides[i].classList.toggle('is-on', on);
    if (on) slides[i].removeAttribute('aria-hidden');
    else slides[i].setAttribute('aria-hidden', 'true');
    dots[i]?.classList.toggle('is-on', on);
  };
  go(slideIdx, false);
  slideIdx = (slideIdx + 1) % slides.length;
  go(slideIdx, true);
}

function stopSlides() {
  clearInterval(slideTimer);
  slideTimer = null;
}

// --- Karte der Iberischen Halbinsel (vereinfachte Küstenlinie) ---

const COAST = [
  [43.37, -1.79], [43.32, -1.98], [43.3, -2.35], [43.45, -2.75], [43.35, -3.05], [43.47, -3.8], [43.45, -4.4], [43.55, -5.1],
  [43.66, -5.85], [43.56, -6.5], [43.57, -7.1], [43.79, -7.69], [43.55, -8.25], [43.37, -8.4], [43.3, -8.9], [43.1, -9.2],
  [42.88, -9.27], [42.55, -9.05], [42.4, -8.85], [42.24, -8.8], [41.87, -8.87], [41.15, -8.68], [40.6, -8.75], [40.15, -8.87],
  [39.6, -9.07], [39.36, -9.4], [38.78, -9.5], [38.69, -9.3], [38.42, -9.21], [38.48, -8.9], [37.95, -8.87], [37.4, -8.82],
  [37.02, -8.99], [37.1, -8.67], [37.02, -7.93], [37.18, -7.4], [37.1, -6.9], [36.8, -6.4], [36.53, -6.29], [36.2, -6.03],
  [36.01, -5.6], [36.14, -5.35], [36.51, -4.88], [36.72, -4.42], [36.72, -3.52], [36.74, -2.9], [36.83, -2.45], [36.72, -2.19],
  [37.2, -1.8], [37.57, -1.1], [37.63, -0.69], [38.0, -0.65], [38.35, -0.48], [38.73, 0.23], [39.0, -0.15], [39.47, -0.32],
  [39.98, -0.03], [40.4, 0.42], [40.72, 0.87], [41.1, 1.25], [41.38, 2.18], [41.7, 2.85], [42.0, 3.2], [42.32, 3.32],
  [42.43, 3.17], [42.48, 2.6], [42.4, 1.9], [42.65, 1.4], [42.7, 0.7], [42.8, -0.3], [42.95, -0.9], [43.1, -1.4],
];
const BORDER_PT = [
  [41.87, -8.87], [42.05, -8.55], [42.08, -8.2], [41.9, -7.9], [41.95, -7.45], [41.85, -7.0], [41.98, -6.6], [41.65, -6.35],
  [41.3, -6.5], [41.03, -6.9], [40.7, -6.8], [40.3, -6.85], [39.95, -7.0], [39.66, -7.53], [39.3, -7.25], [38.9, -7.1],
  [38.5, -7.3], [38.2, -6.95], [37.95, -7.25], [37.55, -7.5], [37.18, -7.4],
];
const K = Math.cos((40 * Math.PI) / 180);
const LON0 = -9.9;
const LAT0 = 44.1;
const MAP_W = Math.round((3.7 - LON0) * K * 100);
const MAP_H = Math.round((LAT0 - 35.75) * 100);
const xy = ([lat, lon]) => [Math.round((lon - LON0) * K * 1000) / 10, Math.round((LAT0 - lat) * 1000) / 10];
const line = (pts) => pts.map((p) => xy(p).join(' ')).join(' L');

function mapSvg(w, stops) {
  const route = stops.map((s) => [s.geo.lat, s.geo.lon]);
  const pins = stops
    .map((s) => {
      const [x, y] = xy([s.geo.lat, s.geo.lon]);
      const now = s.id === w.id;
      return now
        ? `<g class="pin is-now" transform="translate(${x} ${y})"><circle class="pin-ring" r="34"/><circle r="22"/><text dy="8">${s.pos}</text></g>`
        : `<g class="pin" transform="translate(${x} ${y})"><circle r="15"/><text dy="5.5">${s.pos}</text></g>`;
    })
    .join('');
  const [sx, sy] = xy([40.3, -3.9]);
  const [px, py] = xy([39.9, -8.15]);
  return `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" role="img" aria-label="Karte von Spanien und Portugal, markiert: ${esc(w.region)}">
    <path class="map-land" d="M${line(COAST)} Z"/>
    <path class="map-border" d="M${line(BORDER_PT)}"/>
    <text class="map-country" x="${sx}" y="${sy}">SPANIEN</text>
    <text class="map-country" x="${px}" y="${py}" transform="rotate(-72 ${px} ${py})">PORTUGAL</text>
    ${route.length > 1 ? `<path class="map-route" d="M${line(route)}"/>` : ''}
    ${pins}
  </svg>`;
}

// --- Auflösung ---

function renderRevealed() {
  const cur = view.current;
  const res = view.results[cur.wine.id];
  const w = res.wine;
  app.innerHTML = `
    <section class="tv-revealed">
      <header class="tv-rhead">
        ${doorScene(w, cur.pos, { state: 'revealed', size: 'is-mini' })}
        <div><h1 class="tv-rname">${esc(w.name)}${w.vintage ? ` <span>${w.vintage}</span>` : ''}</h1><p class="tv-pos">Türchen ${cur.pos} von ${cur.total} · Auflösung</p></div>
      </header>
      <div id="reveal" class="tv-results">${resultsBlock(res)}</div>
    </section>`;
  layoutPriceLine(app);
  const age = Date.now() + (view.clockOffset || 0) - (cur.revealedAt || 0);
  if (!reducedMotion() && cur.revealedAt && age < 4000) $('.scene', app)?.classList.add('is-swinging');
  playReveal($('#reveal'), cur.revealedAt, view.clockOffset);
}

// --- Finale: Rangliste von hinten nach vorn, dann die Auszeichnungen ---

function renderFinale(keepStatic) {
  const wines = Object.fromEntries(view.program.map((p) => [p.id, p]));
  app.innerHTML = `
    <section class="tv-finale">
      <h1 class="title">Finale</h1>
      ${finaleBlock(view.finale, { wines })}
    </section>`;
  // Am Ende ist der Kalender ganz geöffnet: alle Türchen offen, hinter jedem die Flasche.
  $('.finale', app)?.insertAdjacentHTML('beforeend', calendar(view.program, 'is-tv'));
  if (!keepStatic) playFinale($('.finale', app), view.finaleAt);
}

const FINALE_START = 1200;
const FINALE_STEP = 2400;

function playFinale(root, finaleAt) {
  if (!root) return;
  const seq = [...$$('.ranking li', root).reverse(), ...$$('.award', root)];
  const age = Date.now() + (view.clockOffset || 0) - (finaleAt || 0);
  const total = FINALE_START + seq.length * FINALE_STEP;
  if (reducedMotion() || !finaleAt || age > total) return;
  root.classList.add('is-playing');
  seq.forEach((el, i) => setTimeout(() => el.classList.add('is-on'), Math.max(0, FINALE_START + i * FINALE_STEP - age)));
}

function updateDynamic() {
  const cur = view.current;
  const prog = $('#progress');
  if (prog && cur) prog.innerHTML = progressHtml(cur);
  const list = $('#tv-names');
  if (list) {
    list.innerHTML = peopleChips();
    $('#tv-count').textContent = peopleCount();
  }
  fitToScreen();
}

// Der Fernseher soll nie scrollen: Grundschrift (rem) so groß wählen, dass der Inhalt gerade passt.
const BASE_PX = 16;
function fitToScreen() {
  const root = document.documentElement;
  const content = app.firstElementChild;
  if (!content) return;
  const kind = screenKey.split(':')[0];
  const max = kind === 'lobby' ? BASE_PX : BASE_PX * 1.3;
  const cs = getComputedStyle(app);
  const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  const fits = (px) => {
    root.style.fontSize = `${px}px`;
    layoutPriceLine(app);
    // Höhe und Breite: Auf kleineren Fernsehern würde sonst die Leiste unten seitlich überstehen.
    return content.getBoundingClientRect().height + pad <= innerHeight && app.scrollWidth <= app.clientWidth + 1;
  };
  if (fits(max)) return;
  let lo = 10;
  let hi = max;
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) lo = mid;
    else hi = mid;
  }
  fits(lo);
}
document.fonts?.ready.then(fitToScreen);

// Vollbild-Knopf und Mauszeiger verschwinden, wenn niemand die Maus bewegt.
const fs = $('#fullscreen');
fs.addEventListener('click', async () => {
  try {
    await document.documentElement.requestFullscreen();
  } catch {
    /* nicht unterstützt */
  }
});
document.addEventListener('fullscreenchange', () => fs.classList.toggle('is-hidden', !!document.fullscreenElement));
let idleTimer;
function wake() {
  document.body.classList.remove('is-idle');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => document.body.classList.add('is-idle'), 4000);
}
window.addEventListener('pointermove', wake);
wake();

async function keepAwake() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible') await navigator.wakeLock.request('screen');
  } catch {
    /* egal */
  }
}
keepAwake();
document.addEventListener('visibilitychange', keepAwake);

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(fitToScreen, 150);
});
