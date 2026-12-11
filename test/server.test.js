// Startet den echten Server auf einem freien Port und spielt einen Durchgang über die HTTP-API durch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function start(dataDir) {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, ['server.js'], {
      cwd: ROOT,
      env: { ...process.env, PORT: '0', DATA_DIR: dataDir },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    proc.stdout.on('data', (d) => {
      out += d;
      const m = out.match(/localhost:(\d+)/);
      if (m) resolve({ proc, base: `http://127.0.0.1:${m[1]}/` });
    });
    proc.stderr.on('data', (d) => (out += d));
    proc.on('exit', (code) => reject(new Error(`Server beendet (${code}): ${out}`)));
  });
}

function stop(proc) {
  return new Promise((resolve) => {
    proc.removeAllListeners('exit');
    proc.on('exit', resolve);
    proc.kill();
  });
}

test('HTTP-Durchgang: Login, Beitritt, Bewertung, Long-Poll, Auflösung, Neustart', async () => {
  const dataDir = mkdtempSync(path.join(tmpdir(), 'weinprobe-'));
  let { proc, base } = await start(dataDir);
  try {
    const api = async (p, body, headers = {}) => {
      const res = await fetch(base + p, body === undefined ? { headers } : { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
      return { status: res.status, headers: res.headers, json: await res.json() };
    };

    // statische Seiten
    for (const p of ['', 'admin', 'leinwand', 'img/wein-1.png']) {
      const res = await fetch(base + p);
      assert.equal(res.status, 200, p);
    }
    assert.equal((await fetch(base + '../server.js')).status, 404);
    // vertippt: Schrägstrich am Ende und Großschreibung führen trotzdem zur Seite
    const slash = await fetch(base + 'leinwand/', { redirect: 'manual' });
    assert.equal(slash.status, 301);
    assert.equal(slash.headers.get('location'), '/leinwand');
    assert.equal((await fetch(base + 'Leinwand')).status, 200);
    const query = await fetch(base + 'admin/?x=1', { redirect: 'manual' });
    assert.equal(query.headers.get('location'), '/admin?x=1');

    // Admin
    assert.equal((await api('api/state?mode=admin')).status, 401);
    assert.equal((await api('api/admin/login', { user: 'ines', pass: 'falsch' })).status, 401);
    const login = await api('api/admin/login', { user: 'ines', pass: 'weinprobe26' });
    assert.equal(login.status, 200);
    const cookie = login.headers.get('set-cookie').split(';')[0];
    assert.match(login.headers.get('set-cookie'), /HttpOnly/);
    const admin = (body) => api('api/admin/action', body, { Cookie: cookie });
    assert.equal((await api('api/admin/action', { type: 'reset' })).status, 401);

    const wineId = 'sebastiao';
    assert.equal((await admin({ type: 'current', wineId })).status, 200);

    // Gast
    const joined = await api('api/join', { name: 'Anna' });
    assert.equal(joined.status, 200);
    const g = joined.json.guestId;
    const st = await api(`api/state?g=${g}`);
    assert.equal(st.json.me.name, 'Anna');
    assert.equal(st.json.current.wine.id, wineId);
    assert.equal(st.json.current.wine.price, undefined);

    // Long-Poll wartet und wird durch eine Änderung geweckt
    const v = st.json.version;
    const t0 = Date.now();
    const poll = api(`api/state?g=${g}&v=${v}`);
    await new Promise((r) => setTimeout(r, 150));
    const rated = await api('api/rate', { guestId: g, wineId, overall: 5, nose: 4, price: '14,20', aromas: ['Fruchtig', 'Rauchig'] });
    assert.equal(rated.status, 200);
    const woke = await poll;
    assert.ok(Date.now() - t0 < 5000);
    assert.ok(woke.json.version > v);
    assert.equal(woke.json.current.votes, 1);

    // Fehler kommen als JSON mit Meldung
    const bad = await api('api/rate', { guestId: g, wineId, price: '14' });
    assert.equal(bad.status, 400);
    assert.match(bad.json.error, /Gesamteindruck/);

    // Auflösen
    assert.equal((await admin({ type: 'reveal', wineId })).status, 200);
    const res = await api(`api/state?g=${g}`);
    assert.equal(res.json.current.wine.price, 13.95);
    assert.equal(res.json.results[wineId].stats.tips[0].diff, 0.25);

    // Neustart: Zustand bleibt
    await stop(proc);
    assert.ok(existsSync(path.join(dataDir, 'state.json')));
    ({ proc, base } = await start(dataDir));
    const after = await api(`api/state?g=${g}`);
    assert.equal(after.json.me.name, 'Anna');
    assert.equal(after.json.current.status, 'revealed');
    assert.equal((await api('api/state?mode=admin', undefined, { Cookie: cookie })).status, 200);
  } finally {
    await stop(proc);
    rmSync(dataDir, { recursive: true, force: true });
  }
});
