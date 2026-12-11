import {
  $, $$, esc, euro, api, startPolling, setTint, label, glasses, ICON, STAR_ROWS, OVERALL_WORDS,
  resultsBlock, layoutPriceLine, playReveal, finaleBlock, calendar, doorScene, doorTile, reducedMotion,
} from './common.js';

const KEY = 'wp_guest';
let guestId = localStorage.getItem(KEY) || '';
let view = null;
let screenKey = '';
let editing = false;
const app = $('#app');
const status = $('#status');

const poller = startPolling({
  mode: 'guest',
  guestId: () => guestId,
  onView: (v) => {
    view = v;
    render();
  },
  onError: (err) => {
    status.textContent = err ? 'Keine Verbindung zum Server. Ich versuche es weiter …' : '';
    status.classList.toggle('is-on', !!err);
  },
});

// --- Rendering ---

function render() {
  if (guestId && !view.me) {
    guestId = '';
    localStorage.removeItem(KEY);
  }
  const cur = view.current;
  setTint(cur && !view.finale ? cur.wine.tint : null);
  renderTopbar();
  renderModeration();

  let key;
  if (!view.me) key = 'join';
  else if (view.finale) key = `finale:${view.version}`;
  else if (!cur) key = 'lobby';
  else if (cur.status === 'open') key = `open:${cur.wine.id}:${cur.myRating && !editing ? 'done' : 'form'}`;
  else key = `revealed:${cur.wine.id}:${cur.revealedAt}`;

  if (key === screenKey) return updateDynamic();
  const scrollTop = key.split(':')[0] !== screenKey.split(':')[0] || key.split(':')[1] !== screenKey.split(':')[1];
  screenKey = key;
  const kind = key.split(':')[0];
  if (kind === 'join') renderJoin();
  else if (kind === 'lobby') renderLobby();
  else if (kind === 'finale') renderFinale();
  else if (kind === 'open') key.endsWith(':form') ? renderForm() : renderDone();
  else renderRevealed();
  if (scrollTop) window.scrollTo({ top: 0 });
}

function renderTopbar() {
  const cur = view.current;
  $('#where').textContent = view.finale ? 'Finale' : cur ? `Türchen ${cur.pos} von ${cur.total}` : 'Weinprobe';
  $('#who').textContent = view.me ? view.me.name : '';
  $('.topbar').classList.toggle('is-hidden', !view.me);
}

function lineup() {
  return calendar(view.program);
}

function programList() {
  const items = view.program
    .map((p) => {
      const res = view.results[p.id];
      const state = p.status === 'open' ? 'läuft gerade' : p.status === 'revealed' ? 'aufgelöst' : 'kommt noch';
      const head = `${doorTile(p.pos, p.status, 'pg-pos')}<img class="pg-bottle" src="${esc(p.image)}" alt="" width="24" height="86">
        <span class="pg-name">${esc(p.name)}${p.vintage ? ` <span class="pg-vintage">${p.vintage}</span>` : ''}</span><span class="pg-state is-${p.status}">${state}</span>`;
      if (res && (!view.current || view.current.wine.id !== p.id)) {
        return `<li><details><summary>${head}</summary>${resultsBlock(res, { meId: view.me?.id, compact: true })}</details></li>`;
      }
      return `<li><div class="pg-row">${head}</div></li>`;
    })
    .join('');
  return `<section class="program" id="program"><h2 class="sec-title">Die Weine des Abends</h2><ol>${items}</ol></section>`;
}

function footer() {
  return `<footer class="guest-foot"><button type="button" class="linkish" id="switch-name">Nicht ${esc(view.me?.name || '')}? Namen ändern</button><a class="linkish" href="admin">${view.moderation ? 'Steuerung' : 'Gastgeberin'}</a></footer>`;
}

// --- Moderationsleiste (nur mit Admin-Anmeldung auf diesem Gerät) ---

function renderModeration() {
  const box = $('#mod');
  const m = view.moderation;
  if (!m || !view.me) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  const cur = view.current;
  const list = (names) => names.map(esc).join(', ');
  let text;
  let button = '';
  if (view.finale) {
    text = 'Das Finale läuft auf allen Bildschirmen.';
  } else if (!cur) {
    text = m.notJoined.length ? `<strong>${m.joined}</strong> da · fehlt: ${list(m.notJoined)}` : `<strong>Alle ${m.joined}</strong> sind da.`;
    if (m.next) button = `<button class="btn small primary" data-mod="current" data-wine="${m.next.id}">Ersten Wein starten</button>`;
  } else if (cur.status === 'open') {
    const all = cur.expected > 0 && m.missing.length === 0;
    text = all ? `<strong>Alle ${cur.expected}</strong> haben bewertet.` : `<strong>${cur.votes} von ${cur.expected}</strong> · fehlt: ${list(m.missing)}`;
    button = `<button class="btn small ${all ? 'primary' : 'ghost'}" data-mod="reveal" data-wine="${cur.wine.id}">Auflösen</button>`;
  } else if (m.next) {
    text = `Als Nächstes: ${esc(m.next.name)}`;
    button = `<button class="btn small primary" data-mod="current" data-wine="${m.next.id}">Nächster Wein</button>`;
  } else {
    text = 'Alle Weine sind aufgelöst.';
    button = `<button class="btn small primary" data-mod="finale">Finale zeigen</button>`;
  }
  box.innerHTML = `<p class="mod-text">${text}</p><div class="mod-actions">${button}</div>`;
  box.hidden = false;
  for (const b of $$('[data-mod]', box)) b.addEventListener('click', () => moderate(b));
}

async function moderate(b) {
  const type = b.dataset.mod;
  const m = view.moderation;
  if (type === 'reveal' && m.missing.length && !confirm(`Es fehlen noch: ${m.missing.join(', ')}. Trotzdem auflösen?`)) return;
  const body = type === 'finale' ? { type, on: true } : { type, wineId: b.dataset.wine };
  b.disabled = true;
  try {
    await api('api/admin/action', body);
    poller.refresh();
  } catch (err) {
    b.disabled = false;
    alert(err.status === 401 ? 'Deine Anmeldung ist abgelaufen. Bitte in der Steuerung neu anmelden.' : err.message);
  }
}

function wineHero(w, { pos, state = 'open', compact = false } = {}) {
  const caption =
    state === 'open'
      ? '<p class="scene-q">Was steckt dahinter?</p><p>Preis und Aromen verrät das Türchen bei der Auflösung.</p>'
      : '<p class="scene-q">Aufgelöst</p><p>Jetzt seht ihr, was dahintersteckt.</p>';
  return `
    <section class="hero${compact ? ' is-compact' : ''}">
      ${doorScene(w, pos, { state, size: compact ? 'is-compact' : '', caption })}
      ${label(w)}
    </section>`;
}

function renderJoin() {
  app.innerHTML = `
    <section class="join">
      <h1 class="title">Weinprobe</h1>
      <p class="subtitle">${view.program.length} Weine, ein Abend</p>
      ${lineup()}
      ${
        view.invited.length
          ? `<div class="join-pick">
              <h2 class="join-q">Wer bist du?</h2>
              <div class="name-pick">${view.invited.map((n) => `<button type="button" class="btn ghost" data-name="${esc(n)}">${esc(n)}</button>`).join('')}</div>
            </div>`
          : ''
      }
      <form id="join-form" class="join-form" novalidate>
        <label for="name">${view.invited.length ? 'Nicht in der Liste? Dann tipp deinen Namen ein.' : 'Wie heißt du?'}</label>
        <input id="name" name="name" autocomplete="given-name" maxlength="30" required enterkeyhint="go">
        <button class="btn ${view.invited.length ? 'ghost' : 'primary'}" type="submit">Mitmachen</button>
        <p class="form-error" role="alert"></p>
      </form>
    </section>`;
  const errEl = $('#join-form .form-error');
  const joinAs = async (name) => {
    try {
      const res = await api('api/join', { name });
      guestId = res.guestId;
      localStorage.setItem(KEY, guestId);
      screenKey = '';
      poller.refresh();
    } catch (err) {
      errEl.textContent = err.message;
    }
  };
  for (const b of $$('.name-pick button')) b.addEventListener('click', () => joinAs(b.dataset.name));
  $('#join-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#name').value.trim();
    if (!name) {
      errEl.textContent = 'Bitte gib deinen Namen ein.';
      $('#name').focus();
      return;
    }
    joinAs(name);
  });
}

function renderLobby() {
  app.innerHTML = `
    <section class="lobby">
      <h1 class="title">Hallo ${esc(view.me.name)}</h1>
      <p class="lead">Gleich geht es los. Sobald der erste Wein eingeschenkt ist, erscheint er hier von selbst.</p>
      ${lineup()}
      <p class="lobby-count" id="lobby-count">${view.guestCount} ${view.guestCount === 1 ? 'Gast ist' : 'Gäste sind'} dabei</p>
    </section>
    ${programList()}${footer()}`;
  bindFooter();
}

// --- Bewertungsbogen ---

function starRow(key, labelText, hint, value) {
  return `
    <fieldset class="stars-row${key === 'overall' ? ' is-overall' : ''}">
      <legend>${labelText}${hint ? ` <small>${hint}</small>` : ''}</legend>
      <div class="stars" data-key="${key}" data-value="${value || 0}">
        ${[1, 2, 3, 4, 5]
          .map((n) => `<label><input type="radio" name="${key}" value="${n}"${value === n ? ' checked' : ''}><span class="sr-only">${n} ${n === 1 ? 'Stern' : 'Sterne'}</span>${ICON.star()}</label>`)
          .join('')}
      </div>
      ${key === 'overall' ? `<output class="overall-word${value ? '' : ' is-empty'}" id="overall-word">${OVERALL_WORDS[value || 0] || 'Tippe die Sterne an'}</output>` : ''}
    </fieldset>`;
}

// Wort zum Gesamteindruck; ohne Sterne steht ein leiser Hinweis.
function setOverallWord(n) {
  const out = $('#overall-word');
  out.textContent = OVERALL_WORDS[n] || 'Tippe die Sterne an';
  out.classList.toggle('is-empty', !n);
}

const draftKey = (wineId) => `wp_draft_${wineId}`;

function readDraft(cur) {
  if (cur.myRating) return { ...cur.myRating, price: cur.myRating.price != null ? String(cur.myRating.price).replace('.', ',') : '' };
  try {
    return JSON.parse(localStorage.getItem(draftKey(cur.wine.id))) || {};
  } catch {
    return {};
  }
}

function formData(form) {
  const fd = new FormData(form);
  const out = { aromas: fd.getAll('aromas'), price: (fd.get('price') || '').trim(), note: (fd.get('note') || '').trim() };
  for (const k of ['look', 'nose', 'taste', 'finish', 'overall']) {
    const v = $(`.stars[data-key="${k}"]`, form).dataset.value;
    out[k] = Number(v) || null;
  }
  return out;
}

function renderForm() {
  const cur = view.current;
  const w = cur.wine;
  const d = readDraft(cur);
  app.innerHTML = `
    ${wineHero(w, { pos: cur.pos })}
    <form id="rate-form" class="rate" novalidate>
      <h2 class="sec-title">Wie schmeckt er dir?</h2>
      ${STAR_ROWS.map((r) => starRow(r.key, r.label, r.hint, d[r.key])).join('')}
      ${starRow('overall', 'Gesamteindruck', '', d.overall)}
      <fieldset class="aromas">
        <legend>Was schmeckst du heraus?</legend>
        <p class="hint">Tippe alles an, was passt. Das Profil laut Vinos kommt erst bei der Auflösung.</p>
        <div class="chips">${view.aromaChoices
          .map((c) => `<label class="chip"><input type="checkbox" name="aromas" value="${esc(c)}"${(d.aromas || []).includes(c) ? ' checked' : ''}><span>${esc(c)}</span></label>`)
          .join('')}</div>
      </fieldset>
      ${
        view.me.host
          ? `<p class="host-note">Du kennst die Preise, deshalb schätzt du nicht mit. Deine Sterne und Aromen zählen wie bei allen anderen.</p>`
          : `<div class="field price-field">
              <label for="price">Was kostet die Flasche?</label>
              <div class="price-input"><input id="price" name="price" inputmode="decimal" autocomplete="off" placeholder="dein Tipp in Euro" value="${esc(d.price || '')}" enterkeyhint="done"><span aria-hidden="true">€</span></div>
            </div>`
      }
      <div class="field">
        <label for="note">Notiz <small>(freiwillig)</small></label>
        <textarea id="note" name="note" maxlength="200" rows="2" placeholder="z. B. riecht nach Kirschkuchen">${esc(d.note || '')}</textarea>
      </div>
    </form>
    <div class="actionbar">
      <p class="form-error" role="alert" id="rate-error"></p>
      <div class="actionbar-row">
        ${cur.myRating ? '<button type="button" class="btn ghost" id="cancel-edit">Abbrechen</button>' : ''}
        <button class="btn primary" type="submit" form="rate-form">${cur.myRating ? 'Änderung speichern' : 'Bewertung abgeben'}</button>
      </div>
    </div>
    <p class="intro">${esc(w.intro)}</p>
    ${programList()}${footer()}`;
  bindForm(cur);
  bindFooter();
}

function bindForm(cur) {
  const form = $('#rate-form');
  const save = () => localStorage.setItem(draftKey(cur.wine.id), JSON.stringify(formData(form)));
  for (const stars of $$('.stars', form)) {
    stars.addEventListener('click', (e) => {
      const input = e.target.closest('label')?.querySelector('input');
      if (!input) return;
      e.preventDefault();
      const n = Number(input.value);
      const next = Number(stars.dataset.value) === n && stars.dataset.key !== 'overall' ? 0 : n;
      stars.dataset.value = String(next);
      for (const i of $$('input', stars)) i.checked = Number(i.value) === next;
      if (stars.dataset.key === 'overall') setOverallWord(next);
      save();
    });
    stars.addEventListener('change', (e) => {
      // Tastatur: Pfeiltasten wechseln die Auswahl
      const n = Number(e.target.value);
      stars.dataset.value = String(n);
      if (stars.dataset.key === 'overall') setOverallWord(n);
      save();
    });
  }
  form.addEventListener('input', save);
  $('#cancel-edit')?.addEventListener('click', () => {
    editing = false;
    render();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#rate-error');
    const data = formData(form);
    if (!data.overall) {
      err.textContent = 'Bitte gib noch einen Gesamteindruck ab.';
      $('.stars[data-key="overall"] input', form).focus();
      return;
    }
    if (!view.me.host && (!/^\s*\d+([.,]\d{1,2})?\s*$/.test(data.price) || Number(data.price.replace(',', '.')) <= 0)) {
      err.textContent = 'Bitte schätze den Preis in Euro, z. B. 12,50.';
      $('#price').focus();
      return;
    }
    err.textContent = '';
    const btn = $('.actionbar .btn.primary');
    btn.disabled = true;
    try {
      const v = await api('api/rate', { guestId, wineId: cur.wine.id, ...data });
      localStorage.removeItem(draftKey(cur.wine.id));
      editing = false;
      view = { ...v, clockOffset: view.clockOffset };
      render();
    } catch (ex) {
      err.textContent = ex.message;
      btn.disabled = false;
      if (ex.status === 403) {
        guestId = '';
        localStorage.removeItem(KEY);
        poller.refresh();
      }
    }
  });
}

function renderDone() {
  const cur = view.current;
  const w = cur.wine;
  const r = cur.myRating;
  app.innerHTML = `
    ${wineHero(w, { pos: cur.pos, compact: true })}
    <section class="done">
      <h2 class="sec-title">Danke, ist abgegeben</h2>
      <div class="progress" id="progress">${glasses(cur.votes, cur.expected)}</div>
      <p class="muted">${view.moderation ? 'Oben siehst du, ob noch jemand fehlt. Wenn du so weit bist, tippst du dort auf „Auflösen“.' : 'Die Auflösung kommt, sobald alle bewertet haben.'}</p>
      <dl class="mine">
        <div><dt>Gesamteindruck</dt><dd>${OVERALL_WORDS[r.overall]}</dd></div>
        ${r.price != null ? `<div><dt>Dein Preis-Tipp</dt><dd class="num">${euro(r.price)}</dd></div>` : ''}
        ${r.aromas.length ? `<div><dt>Deine Aromen</dt><dd>${r.aromas.map(esc).join(', ')}</dd></div>` : ''}
      </dl>
      <button type="button" class="btn ghost" id="edit">Bewertung ändern</button>
    </section>
    <p class="intro">${esc(w.intro)}</p>
    ${programList()}${footer()}`;
  $('#edit').addEventListener('click', () => {
    editing = true;
    render();
  });
  bindFooter();
}

function renderRevealed() {
  const cur = view.current;
  const res = view.results[cur.wine.id];
  app.innerHTML = `
    ${wineHero(res.wine, { pos: cur.pos, state: 'revealed', compact: true })}
    <div id="reveal">${resultsBlock(res, { meId: view.me.id })}</div>
    <p class="next-hint">Gleich wird der nächste Wein eingeschenkt.</p>
    ${programList()}${footer()}`;
  layoutPriceLine(app);
  // Das Türchen schwingt nur direkt nach der Auflösung auf, nicht bei jedem Neuladen.
  const age = Date.now() + (view.clockOffset || 0) - (cur.revealedAt || 0);
  if (!reducedMotion() && cur.revealedAt && age < 4000) $('.scene', app)?.classList.add('is-swinging');
  playReveal($('#reveal'), cur.revealedAt, view.clockOffset);
  bindFooter();
}

function renderFinale() {
  const wines = Object.fromEntries(view.program.map((p) => [p.id, p]));
  app.innerHTML = `
    <section class="finale-head">
      <h1 class="title">Finale</h1>
      <p class="lead">${view.program.filter((p) => p.status === 'revealed').length} Weine, eure Noten und wer am besten geschätzt hat.</p>
      ${calendar(view.program)}
    </section>
    ${finaleBlock(view.finale, { meId: view.me.id, wines })}
    ${programList()}${footer()}`;
  layoutPriceLine(app);
  bindFooter();
}

function updateDynamic() {
  const cur = view.current;
  const prog = $('#progress');
  if (prog && cur) prog.innerHTML = glasses(cur.votes, cur.expected);
  const lc = $('#lobby-count');
  if (lc) lc.textContent = `${view.guestCount} ${view.guestCount === 1 ? 'Gast ist' : 'Gäste sind'} dabei`;
  const pg = $('#program');
  if (pg) {
    const open = $$('details[open]', pg).map((d) => d.querySelector('.pg-name')?.textContent);
    pg.outerHTML = programList();
    for (const d of $$('#program details')) if (open.includes(d.querySelector('.pg-name')?.textContent)) d.open = true;
    layoutPriceLine($('#program'));
  }
}

function bindFooter() {
  $('#switch-name')?.addEventListener('click', () => {
    if (!confirm('Mit einem anderen Namen weitermachen? Deine bisherigen Bewertungen bleiben unter dem alten Namen.')) return;
    guestId = '';
    localStorage.removeItem(KEY);
    screenKey = '';
    poller.refresh();
  });
  for (const d of $$('#program details')) d.addEventListener('toggle', () => d.open && layoutPriceLine(d));
}

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => layoutPriceLine(app), 150);
});

