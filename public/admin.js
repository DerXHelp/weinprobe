import {
  $, $$, esc, euro, api, startPolling, setTint, bottle, glasses, ICON, joinUrl, qrSvg, tipList, averages, one, doorTile,
} from './common.js';

const app = $('#app');
const status = $('#status');
let view = null;
let poller = null;
let showPrices = false;
let busy = false;

async function boot() {
  try {
    view = await api('api/state?mode=admin');
    start();
  } catch (err) {
    if (err.status === 401) renderLogin();
    else {
      app.innerHTML = `<p class="form-error">${esc(err.message)}</p>`;
      setTimeout(boot, 3000);
    }
  }
}

function start() {
  render();
  poller = startPolling({
    mode: 'admin',
    onView: (v) => {
      view = v;
      if (!busy) render();
    },
    onError: (err) => {
      if (err && err.status === 401) {
        poller.stop();
        renderLogin();
        return;
      }
      status.textContent = err ? 'Keine Verbindung zum Server. Ich versuche es weiter …' : '';
      status.classList.toggle('is-on', !!err);
    },
  });
}

function renderLogin() {
  setTint(null);
  app.innerHTML = `
    <section class="login">
      <h1 class="title">Steuerung</h1>
      <p class="lead">Nur für die Gastgeberin.</p>
      <form id="login" class="join-form" novalidate>
        <label for="user">Benutzer</label>
        <input id="user" name="user" autocomplete="username" autocapitalize="none" required>
        <label for="pass">Kennwort</label>
        <input id="pass" name="pass" type="password" autocomplete="current-password" required>
        <button class="btn primary" type="submit">Anmelden</button>
        <p class="form-error" role="alert"></p>
      </form>
      <p><a class="linkish" href="./">Zur Gastansicht</a></p>
    </section>`;
  $('#login').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('api/admin/login', { user: $('#user').value, pass: $('#pass').value });
      view = await api('api/state?mode=admin');
      start();
    } catch (err) {
      $('#login .form-error').textContent = err.message;
    }
  });
}

async function act(body, confirmText) {
  if (confirmText && !confirm(confirmText)) return;
  busy = true;
  try {
    view = await api('api/admin/action', body);
  } catch (err) {
    alert(err.message);
  } finally {
    busy = false;
    render();
  }
}

function nextWaiting() {
  const curIdx = view.wines.findIndex((w) => w.id === view.current?.wine.id);
  const after = view.wines.slice(curIdx + 1).find((w) => w.status === 'waiting');
  return after || view.wines.find((w) => w.status === 'waiting') || null;
}

const STATUS = { waiting: 'wartet', open: 'läuft', revealed: 'aufgelöst' };

function render() {
  const cur = view.current;
  const curWine = cur ? view.wines.find((w) => w.id === cur.wine.id) : null;
  setTint(curWine ? curWine.tint : null);
  const next = nextWaiting();
  const cv = view.currentVotes;
  const allIn = cur && cur.expected > 0 && cv && cv.missing.length === 0;
  const allRevealed = view.wines.every((w) => w.status === 'revealed');
  const notJoined = (view.people || []).filter((p) => !p.joined).map((p) => p.name);
  const hostName = view.event?.host || 'Ines';
  const myGuest = view.guests.find((g) => g.id === localStorage.getItem('wp_guest') && !g.removed);
  const hostCard =
    myGuest && myGuest.host
      ? `<section class="panel host-card">
          <p>Du machst mit als <strong>${esc(myGuest.name)}</strong>. Preise schätzt du nicht. In der Gastansicht bewertest du und steuerst den Abend über die Leiste oben.</p>
          <a class="btn primary" href="./">Zur Gastansicht mit Moderation</a>
        </section>`
      : `<section class="panel host-card">
          <h2 class="sec-title">Selbst mitbewerten</h2>
          <p class="muted">Du bewertest die Weine mit. Nur die Preise schätzt du nicht, weil du sie kennst. Danach steuerst du den Abend direkt aus der Gastansicht.</p>
          <button class="btn primary" id="host-join">Als ${esc(hostName)} mitmachen</button>
        </section>`;

  let now;
  if (!cur) {
    now = `
      <p class="lead">Noch läuft kein Wein. ${view.guestCount} ${view.guestCount === 1 ? 'Gast ist' : 'Gäste sind'} schon da${notJoined.length ? `, es fehlt noch: ${notJoined.map(esc).join(', ')}` : ''}.</p>
      ${next ? `<button class="btn primary" data-act="current" data-wine="${next.id}">Ersten Wein starten: ${esc(next.name)}</button>` : ''}`;
  } else {
    now = `
      <div class="now-wine">
        ${bottle(curWine, 'now-bottle')}
        <div>
          <h2 class="now-name">${esc(curWine.name)}${curWine.vintage ? ` <span>${curWine.vintage}</span>` : ''}</h2>
          <p class="now-pos">Türchen ${cur.pos} von ${cur.total}<span class="chip-status is-${cur.status}">${STATUS[cur.status]}</span></p>
        </div>
      </div>
      <div class="progress">${glasses(cur.votes, cur.expected)}</div>
      <div class="who">
        <div><h3>Abgegeben</h3><ul class="names is-done">${cv.voted.map((g) => `<li>${ICON.check()}${esc(g.name)}</li>`).join('') || '<li class="muted">noch niemand</li>'}</ul></div>
        <div><h3>Fehlt noch</h3><ul class="names is-missing">${cv.missing.map((g) => `<li>${ICON.wait()}${esc(g.name)}</li>`).join('') || '<li class="muted">niemand</li>'}</ul></div>
      </div>
      <div class="actions">
        ${
          cur.status === 'open'
            ? `<button class="btn primary${allIn ? ' is-ready' : ''}" data-act="reveal" data-wine="${cur.wine.id}">${allIn ? 'Alle haben bewertet: Auflösen' : 'Auflösen'}</button>`
            : `${next ? `<button class="btn primary" data-act="current" data-wine="${next.id}">Nächster Wein: ${esc(next.name)}</button>` : ''}
               <button class="btn ghost" data-act="reopen" data-wine="${cur.wine.id}">Bewertung wieder öffnen</button>`
        }
      </div>`;
  }

  const live =
    curWine && curWine.stats && curWine.stats.count
      ? `<details class="live"><summary>Zwischenstand ansehen <small>(verrät die Tipps)</small></summary>
          ${averages(curWine.stats)}
          ${tipList(curWine.stats.tips)}
          <p class="muted">Echter Preis: ${euro(curWine.price)} · Ø geschätzt: ${curWine.stats.avgPrice !== null ? euro(curWine.stats.avgPrice) : '–'}</p>
        </details>`
      : '';

  const url = joinUrl();
  app.innerHTML = `
    <header class="admin-head">
      <h1 class="title">Steuerung</h1>
      <nav class="admin-nav"><a href="./">Gastansicht</a><a href="leinwand" target="_blank" rel="noopener">Leinwand öffnen</a><button type="button" class="linkish" id="logout">Abmelden</button></nav>
    </header>

    ${hostCard}

    <section class="panel now">${now}${live}</section>

    <section class="panel">
      <h2 class="sec-title">Finale</h2>
      <p class="muted">${allRevealed ? 'Alle Weine sind aufgelöst.' : `${view.wines.filter((w) => w.status === 'revealed').length} von ${view.wines.length} Weinen aufgelöst.`} Das Finale zeigt Rangliste, Preis-Orakel, Spürnase, Preis-Leistung und die Überraschung des Abends.</p>
      <button class="btn ${view.finaleOn ? 'ghost' : allRevealed ? 'primary' : 'ghost'}" data-act="finale" data-on="${view.finaleOn ? '' : '1'}">${view.finaleOn ? 'Finale ausblenden' : 'Finale zeigen'}</button>
    </section>

    <section class="panel">
      <div class="panel-head"><h2 class="sec-title">Reihenfolge</h2>
        <label class="switch"><input type="checkbox" id="show-prices"${showPrices ? ' checked' : ''}><span>Preise zeigen</span></label></div>
      <ol class="order">${view.wines
        .map(
          (w, i) => `<li class="${cur && cur.wine.id === w.id ? 'is-current' : ''}" style="--tint:${esc(w.tint)}">
            ${doorTile(i + 1, w.status, 'pg-pos')}
            <img class="pg-bottle" src="${esc(w.image)}" alt="" width="24" height="86">
            <span class="order-main"><span class="pg-name">${esc(w.name)}${w.vintage ? ` <span class="pg-vintage">${w.vintage}</span>` : ''}</span>
              <span class="order-meta"><span class="chip-status is-${w.status}">${STATUS[w.status]}</span>${w.status !== 'waiting' ? `<span>${w.votes} Wertungen</span>` : ''}${showPrices ? `<span class="num">${euro(w.price)}</span>` : ''}${w.stats && w.stats.avg.overall !== null && w.status === 'revealed' ? `<span>Ø ${one(w.stats.avg.overall)}</span>` : ''}</span></span>
            <span class="order-btns">
              <button class="icon-btn" data-move="${i}" data-dir="-1" aria-label="${esc(w.name)} nach oben"${i === 0 ? ' disabled' : ''}>${ICON.up()}</button>
              <button class="icon-btn" data-move="${i}" data-dir="1" aria-label="${esc(w.name)} nach unten"${i === view.wines.length - 1 ? ' disabled' : ''}>${ICON.down()}</button>
              ${cur && cur.wine.id === w.id ? '' : `<button class="btn small ghost" data-act="current" data-wine="${w.id}">Jetzt dran</button>`}
            </span>
          </li>`,
        )
        .join('')}</ol>
    </section>

    <section class="panel">
      <h2 class="sec-title">Gäste <span class="count">${view.guestCount}</span></h2>
      ${
        view.guests.length
          ? `<ul class="guests">${view.guests
              .map(
                (g) => `<li class="${g.removed ? 'is-removed' : ''}"><span class="g-name">${esc(g.name)}</span>
                  <span class="g-meta">${g.host ? 'Gastgeberin · ' : ''}${g.rated.length} von ${view.wines.length} bewertet${g.removed ? ' · entfernt' : ''}</span>
                  ${g.removed ? '' : `<button class="btn small ghost" data-act="removeGuest" data-guest="${g.id}" data-name="${esc(g.name)}">Entfernen</button>`}</li>`,
              )
              .join('')}</ul>
            <p class="muted">Entfernte Gäste zählen nicht mehr als fehlend, ihre Bewertungen bleiben. Wer den Namen neu eingibt, ist wieder dabei.</p>`
          : '<p class="muted">Noch niemand beigetreten.</p>'
      }
    </section>

    <section class="panel invite">
      <h2 class="sec-title">Einladen</h2>
      <div class="invite-row">
        <div class="qr-wrap">${qrSvg(url)}</div>
        <div>
          <p class="invite-url">${esc(url)}</p>
          <button class="btn ghost small" id="copy">${ICON.copy()} Link kopieren</button>
          <p class="muted">Gäste brauchen kein Konto, nur ihren Namen.</p>
        </div>
      </div>
    </section>

    <section class="panel danger">
      <h2 class="sec-title">Zurücksetzen</h2>
      <p class="muted">Löscht alle Gäste und Bewertungen und setzt jeden Wein auf „wartet“. Die Reihenfolge bleibt. Gut für einen Probelauf vor dem Abend.</p>
      <button class="btn danger" data-act="reset">Alles zurücksetzen</button>
    </section>`;
  bind();
}

function bind() {
  for (const b of $$('[data-act]', app)) {
    b.addEventListener('click', () => {
      const type = b.dataset.act;
      if (type === 'current') {
        const w = view.wines.find((x) => x.id === b.dataset.wine);
        const cur = view.current;
        const warn = cur && cur.status === 'open' && cur.wine.id !== w.id ? `„${view.wines.find((x) => x.id === cur.wine.id).name}“ ist noch nicht aufgelöst. Trotzdem zu „${w.name}“ wechseln?` : null;
        return act({ type, wineId: w.id }, warn);
      }
      if (type === 'reveal') {
        const missing = view.currentVotes?.missing || [];
        const warn = missing.length ? `Es fehlen noch: ${missing.map((g) => g.name).join(', ')}. Trotzdem auflösen?` : null;
        return act({ type, wineId: b.dataset.wine }, warn);
      }
      if (type === 'reopen') return act({ type, wineId: b.dataset.wine }, 'Bewertung wieder öffnen? Die Auflösung verschwindet dann bei allen, bis du erneut auflöst.');
      if (type === 'removeGuest') return act({ type, guestId: b.dataset.guest }, `${b.dataset.name} aus der Liste entfernen?`);
      if (type === 'finale') return act({ type, on: !!b.dataset.on });
      if (type === 'reset') return act({ type }, 'Wirklich alles zurücksetzen? Alle Gäste und Bewertungen werden gelöscht.');
    });
  }
  for (const b of $$('[data-move]', app)) {
    b.addEventListener('click', () => {
      const i = Number(b.dataset.move);
      const j = i + Number(b.dataset.dir);
      const order = view.wines.map((w) => w.id);
      [order[i], order[j]] = [order[j], order[i]];
      act({ type: 'order', order });
    });
  }
  $('#host-join')?.addEventListener('click', async () => {
    try {
      const res = await api('api/join', { name: view.event?.host || 'Ines' });
      localStorage.setItem('wp_guest', res.guestId);
      location.href = './';
    } catch (err) {
      alert(err.message);
    }
  });
  $('#show-prices')?.addEventListener('change', (e) => {
    showPrices = e.target.checked;
    render();
  });
  $('#copy')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(joinUrl());
      $('#copy').lastChild.textContent = ' Kopiert';
    } catch {
      prompt('Link zum Kopieren:', joinUrl());
    }
  });
  $('#logout')?.addEventListener('click', async () => {
    await api('api/admin/logout', {});
    poller?.stop();
    renderLogin();
  });
}

boot();
