# Weinprobe

WebApp, die durch eine Weinprobe mit sechs Weinen führt. Gäste öffnen einen Link, tippen ihren Namen an,
sehen den aktuellen Wein, bewerten ihn, raten Aromen und schätzen den Preis. Die Gastgeberin bewertet mit
und steuert den Abend vom eigenen Handy. Der Fernseher begleitet den Abend als Präsentation, ohne Bedienung.

Adresse: **https://weinprobe.volodko.tech** (Proxy mit HTTPS vor dem Container auf Port 26185).

## Seiten

| Adresse | Für wen | Inhalt |
|---|---|---|
| `/` | Gäste (Handy) | Namen antippen → aktueller Wein → Bewertung → Warten → Auflösung → Finale. Mit Admin-Cookie zusätzlich die Moderationsleiste oben |
| `/admin` | Gastgeberin | Login `ines` / `weinprobe26`. Reihenfolge, „Jetzt dran“, wer fehlt, Auflösen, Finale, Gäste entfernen, QR-Code, Zurücksetzen |
| `/leinwand` | Fernseher/Beamer | Präsentationsmodus, läuft von selbst. Lobby mit QR-Code und Gästeliste → je Wein wechselnde Seiten (Etikett, Herkunftskarte, Rebsorte und Ausbau, Verkostungstipps, Zwischenstand) alle 15 s → Auflösung → Finale als Show (Rangliste von hinten, dann die Auszeichnungen). Knopf „Vollbild“ oben rechts, Knopf und Mauszeiger verschwinden nach 4 s. Die Schrift passt sich der Bildschirmhöhe an, gescrollt wird nie |

## Ablauf am Abend

Ines moderiert und bewertet mit, alles vom eigenen Handy. Preise schätzt sie nicht, weil sie sie kennt.

1. https://weinprobe.volodko.tech/leinwand auf dem Fernseher öffnen, einmal „Vollbild“ klicken. Wichtig: über diese
   Adresse, nicht über Server und Port, denn der QR-Code zeigt die Adresse, mit der die Leinwand geöffnet wurde. Danach braucht der Fernseher keine Bedienung mehr.
2. Ines meldet sich auf ihrem Handy unter https://weinprobe.volodko.tech/admin an und tippt „Als Ines mitmachen“. Sie landet in der Gastansicht,
   oben mit der Moderationsleiste: wer da ist, wer noch fehlt, und genau ein Knopf für den nächsten Schritt.
   Andersherum geht es auch: auf dem Startbildschirm „Ines“ antippen, später unten auf „Gastgeberin“ und anmelden.
   Am Namen erkennt die App sie als Gastgeberin, ein Preisfeld bekommt sie so oder so nicht.
3. Die Gäste scannen den QR-Code und tippen ihren Namen an (Kirsten, Boris, Karin, Michael, Joanna).
   Wer nicht auf der Liste steht, tippt seinen Namen ein.
4. Leiste: „Ersten Wein starten“. Alle Handys und der Fernseher springen auf den Wein. Ines bewertet wie alle,
   statt des Preisfelds steht bei ihr ein Hinweis.
5. Die Leiste zählt mit („4 von 6 · fehlt: Boris, Karin“). Sind alle durch, wird „Auflösen“ hervorgehoben.
   Fehlt noch jemand, fragt das Handy vor dem Auflösen nach.
6. „Auflösen“: Auf Handys und Fernseher baut sich das Ergebnis in etwa acht Sekunden auf, mit dem echten Preis und wer am nächsten dran war.
7. Leiste: „Nächster Wein: …“ und so weiter. Nach dem letzten Wein „Finale zeigen“.

Die Seite `/admin` bleibt für alles Übrige: Reihenfolge ändern, „Bewertung wieder öffnen“, doppelte Gäste
entfernen, Zurücksetzen. Dort stehen auch Preise und Aromenprofile vorab. Wer bei den Aromen fair mitraten
will, schaut vor der Auflösung nicht hinein.

Gäste und Gastgeberin stehen in `data/event.json` (`host` und `guests`). Die Namen erscheinen als Knöpfe
auf dem Handy und als Liste auf dem Fernseher. Auf dem Handy stehen immer alle
Namen. Wer seinen Namen ein zweites Mal antippt, etwa nach einem Handywechsel, ist wieder derselbe Gast.
Vor dem Abend in `/admin` „Zurücksetzen“, damit keine Testdaten übrig sind.

Bei einem Versehen: „Bewertung wieder öffnen“ nimmt die Auflösung zurück. Doppelt angemeldete Gäste lassen sich entfernen.

## Wertung

- **Preis pro Wein:** Wer am wenigsten Euro danebenliegt, gewinnt. Bei Gleichstand gewinnen alle Gleichplatzierten.
- **Aromen:** Treffer als Jaccard-Quote (richtige ÷ alle gewählten oder richtigen Kategorien). Wer alles antippt, wird dadurch nicht besser.
- **Finale:** Rangliste nach Ø-Gesamteindruck. Preis-Orakel nach mittlerer *prozentualer* Abweichung, damit der teuerste Wein nicht alles entscheidet. Dazu Spürnase, Preis-Leistungs-Sieger und Überraschung des Abends. In die Abend-Wertungen kommt nur, wer mindestens die Hälfte der Weine geschätzt hat.

## Technik

- Node.js ohne npm-Abhängigkeiten, Frontend in Vanilla-JS ohne Build-Schritt.
- Live-Updates per Long-Polling (`GET api/state`, hält bis zu 25 s).
- Zustand in `DATA_DIR/state.json`, nach jeder Änderung geschrieben. Ein Neustart verliert nichts.
- Weindaten in `data/wines.json`, Flaschenbilder in `public/img/`, Schriften (Bodoni Moda, Jost) selbst gehostet.
- QR-Code: `public/vendor/qrcode.js` (qrcode-generator 2.0.4, Kazuhiko Arase, MIT).

### Lokal starten

```sh
node server.js          # http://localhost:26185, Daten unter ./state
node --test             # Tests
```

Umgebungsvariablen: `PORT` (Vorgabe 26185), `DATA_DIR` (Vorgabe `./state`, im Container `/data`), `BASE_PATH`
(nur nötig, wenn der Proxy die App unter einem Unterpfad wie `/weinprobe` weiterreicht, ohne ihn abzuschneiden).

### Docker und Jenkins

- `Dockerfile`: `node:22-alpine`. Die Tests laufen beim Bauen, ein roter Test bricht den Build ab. Läuft als Benutzer `node` auf Port 26185, Daten im Volume `/data`. `api/health` meldet die gebaute Version als `build`.
- `Jenkinsfile`: Jeder Lauf baut das Image `weinprobe:<version>` (Version aus `git describe --tags --always`)
  und startet es einmal als Wegwerf-Container zur Probe. Auf den Server kommt es nur von Hand:
  „Build with Parameters“ → `AKTION = ausrollen` (nur Branch `main`). Das ersetzt den Container `weinprobe`
  (`-p 26185:26185 -v weinprobe-data:/data --restart unless-stopped`) und prüft, dass `api/health` die neue
  Version meldet. Die Daten im Volume bleiben erhalten.
- Rollback: `AKTION = ausrollen` und in `VERSION` eine früher ausgerollte Version (Liste im Log jedes Laufs).
- Der allererste Lauf eines neuen Jobs kennt die Parameter noch nicht und testet nur. Danach „Build with Parameters“ nutzen.
- Das Jenkinsfile braucht einen Linux-Agenten mit `sh`, `git` und Docker-Zugriff. Es nutzt keine Bind-Mounts
  und prüft per `docker exec`, läuft also auch, wenn Jenkins selbst in einem Container mit dem Docker-Socket des Hosts steckt.

Von Hand:

```sh
docker build -t weinprobe .
docker run -d --name weinprobe -p 26185:26185 -v weinprobe-data:/data weinprobe
```

### Proxy

- `https://weinprobe.volodko.tech` → `http://<docker-host>:26185`, ohne Unterpfad (`BASE_PATH` bleibt leer).
- Der Proxy muss Anfragen mindestens 30 s offen halten können (Long-Polling hält 25 s).
- Das Admin-Cookie ist `HttpOnly; SameSite=Lax`, ohne `Secure`, damit es über HTTP im Container und über HTTPS am Proxy funktioniert.
- Alle Pfade im Frontend sind relativ. Den QR-Code bildet der Browser aus der eigenen Adresse, er zeigt also die Proxy-Adresse.

## Nicht hier geprüft

Lokal getestet sind Tests, Server und alle drei Seiten im Browser. Ohne Docker in dieser Umgebung bleibt offen:

- ob Image-Build, Probelauf und Ausrollen über das Jenkinsfile klappen (inklusive `git describe` im Workspace),
- ob das Volume `/data` beschreibbar ist (sonst steht eine Warnung im Log und die App läuft nur im Speicher),
- wie sich der HTTPS-Proxy verhält (Timeout, Cookie, QR-Link).

Kurztest nach dem Deploy: Seite öffnen, in `/admin` einloggen, als Gast beitreten und einen Wein bewerten,
auflösen, `/leinwand` und den QR-Code ansehen, dann „Alles zurücksetzen“.
