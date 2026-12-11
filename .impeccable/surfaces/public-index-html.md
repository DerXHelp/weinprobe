---
version: 1
slug: "public-index-html"
primary_target: "public/index.html"
related_targets: ["public/admin.html","public/leinwand.html"]
---

# Weinprobe – Gast, Admin, Leinwand

Scope: public/index.html (Gast, Handy), public/admin.html (Gastgeberin, Handy), public/leinwand.html (TV, Querformat).
Mode: Operate (Gast, Admin); Leinwand spielt dieselbe Welt im Raummaßstab.
Audience/job: Freunde am Tisch, Glas in der Hand; bewerten in 30 s, raten Aromen und Preis, erleben die Auflösung gemeinsam. Die Gastgeberin steuert den Abend.
Constraints: Preis und Geschmacksprofil bis zur Auflösung verborgen; Deutsch; wenig Licht; Flaschenbilder nur ~110×420 px.
Memorable moment: der Preis-Strahl bei der Auflösung.

## Direction contract

THESIS: Der Wein ist der Bildschirm. Jeder Wein färbt die Fläche in seiner Glasfarbe, seine Fakten stehen auf einem cremefarbenen Etikett. Abgelehnt wird die übliche dunkle Quiz-App mit Karten-Raster, Neon und Konfetti.

OWN-WORLD: Fläche tiefes Bordeaux (#2a0d16), je Wein zur Glasfarbe getönt (Weißwein Bernstein, Rotweine je eigener Rotton). Etikett in Creme #f3e9dd mit Tinte #2b1418 und doppelter Haarlinie als Rahmen. Messing #c9a45c für Sterne, gewählte Chips, Sieger und Preis-Marker. Bodoni Moda in gesperrten Versalien für Weinnamen und Jahrgangsziffern, Jost für alles Bedienbare. Standard-Controls: Knöpfe, Eingabefelder, Chips, Sterne als SVG.

STORY: Gast gibt Namen ein, sieht Flasche und Etikett des aktuellen Weins, tippt Sterne, Aromen und Preis und schickt ab. Danach wartet er mit Fortschritt „5 von 7“ und erlebt die Auflösung: Noten, Aromen-Profil, Preis-Strahl, Sieger. Die Gastgeberin steuert alles aus einer Liste. Die Leinwand zeigt Lobby mit QR, Wein, Fortschritt, Auflösung und Finale.

FIRST VIEWPORT: Gast, Wein läuft. Oben eine schmale Zeile mit „Wein 3 von 6“ links und dem Namen rechts. Darunter die Flasche links (~35 % Breite, ~300 px hoch) neben dem Etikett (Name in Versalien, Jahrgang groß, Region, Rebsorte, Ausbau-Fakten). Direkt darunter beginnt der Bewertungsbogen. Die Hauptaktion „Bewertung abgeben“ sitzt in einer festen Leiste am unteren Rand.

FORM: Pinned world from the approved plan. Signature move: Preis-Strahl. Alle Tipps stehen als Namen auf einem Zahlenstrahl, der echte Preis fällt als Messing-Marker ein, und der nächste Name leuchtet auf. Zweite Konstante: Die Fläche nimmt die Glasfarbe des Weins an. seed: none (pinned) – „Abendstimmung: tiefes Bordeaux als Fläche, Creme als Karten- und Etikettenton (passt zum Hintergrund der Screenshots), Akzent in Messing/Gold. Weintitel in einer Serifen-Schrift, Text in einer gut lesbaren Grotesk. Die Weinkarte zeigt die Flasche groß, Land/Region als Etikettzeile, Ausbau und Speiseempfehlung als Fakten-Kacheln.“

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
