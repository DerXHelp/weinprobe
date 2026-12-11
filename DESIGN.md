---
name: Weinprobe
description: Ein Weinprobe-Abend als Adventskalender – Gast und Gastgeberin am Handy, Präsentation am Fernseher.
colors:
  red: "#c8323b"
  red-hi: "#ad2730"
  night: "#1f3557"
  night-2: "#2b4672"
  niche: "#13233c"
  gold: "#e8b04b"
  gold-hi: "#f5c96a"
  ground: "#eef2f6"
  card: "#ffffff"
  ink: "#1f3557"
  ink-2: "#4f6585"
  ink-3: "#8394ad"
  placeholder: "#5d7093"
  line: "#e3e9f1"
  line-2: "#cfd9e6"
  on-night-2: "#c9d6ea"
  on-night-3: "#8fa3c2"
  line-night: "rgb(255 255 255 / 0.16)"
typography:
  display:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(46px, 13vw, 62px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.01em"
  door-numeral:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "150px"
    fontWeight: 400
    lineHeight: 1
  price:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "46px"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "lnum, tnum"
  wine-name:
    fontFamily: "Gloock, Georgia, serif"
    fontSize: "clamp(25px, 7vw, 29px)"
    fontWeight: 400
    lineHeight: 1.1
  headline:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 800
    lineHeight: 1.25
  lead:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "lnum"
  meta:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "15.5px"
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 500
    lineHeight: 1.3
rounded:
  door-tile: "7px"
  door: "9px"
  control: "10px"
  input: "12px"
  button: "14px"
  card: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "10px"
  card-gap: "14px"
  gutter: "16px"
  card-pad: "18px"
  section: "22px"
components:
  button-primary:
    backgroundColor: "{colors.red}"
    textColor: "{colors.card}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "54px"
    typography: "{typography.body}"
  button-primary-hover:
    backgroundColor: "{colors.red-hi}"
  button-ghost:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "54px"
  button-small:
    rounded: "11px"
    padding: "0 14px"
    height: "42px"
  input-text:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.input}"
    padding: "14px 16px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "18px"
  card-night:
    backgroundColor: "{colors.night}"
    textColor: "{colors.on-night-2}"
    rounded: "{rounded.card}"
    padding: "18px"
  chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "42px"
  chip-selected:
    backgroundColor: "{colors.night}"
    textColor: "{colors.card}"
  door-tile:
    backgroundColor: "{colors.night}"
    textColor: "{colors.gold}"
    rounded: "{rounded.door-tile}"
    width: "34px"
    height: "40px"
  door-tile-open:
    backgroundColor: "{colors.red}"
    textColor: "{colors.gold-hi}"
---

# Design System: Weinprobe

## Overview

**Creative North Star: „Der Adventskalender im hellen Wohnzimmer"**

Sechs Weine, sechs Türchen. Jeder Wein steckt hinter einem nummerierten Türchen eines nachtblauen Kalenders; die Auflösung öffnet es. Der Grund ist ein helles Eisblau, darauf liegen weiße Karten wie aus Karton. Wo der Abend feierlich wird (Kalender, Moderationsleiste, Preis-Strahl, Auszeichnungen, Leiste am Fernseher), wechselt die Fläche in Nachtblau mit einem fein gedruckten Sternenmuster. Rot und Gold sind die Farben der Türchen und tauchen sonst nur sparsam auf.

Die Stimmung ist gemütlich-winterlich und fröhlich, für einen normal hellen Raum gebaut: hoher Kontrast, große Bedienflächen, kein Dunkelmodus. Abgelehnt sind der dunkle, gediegene Weinkeller und die bunte Quiz-App mit Konfetti.

Alle drei Oberflächen (Gast, Gastgeberin, Fernseher) teilen ein Stylesheet und dieselben Bausteine. Der Fernseher spielt dieselbe Welt im Raummaßstab: Maße in rem, die Grundschrift wird so gewählt, dass die Seite 1920×1080 genau füllt und nie scrollt.

**Key Characteristics:**
- Eisblauer Grund, weiße Karten, nachtblaue „Nacht"-Flächen mit Punkt-Sternenhimmel.
- Türchen mit gestrichelter Goldstanzung und Gloock-Ziffer; geöffnet ist das Türchen rot.
- Gloock für Ziffern, Weinnamen, Preise und Titel; Figtree für alles Bedienbare.
- Bewegung erzählt: Das Türchen schwingt auf, Ergebnisse bauen sich gestaffelt auf, der echte Preis fällt als goldener Stern herein.

## Colors

Ein kühles, helles Grundgerüst aus Eisblau, Weiß und Nachtblau, belebt von zwei warmen Türchenfarben.

### Primary
- **Türchenrot** (#c8323b): Sterne (Bewertung und Durchschnitt), das laufende Türchen, der Hauptknopf, das Aktuelle (Kartennadel, Reihenfolge, Status „offen"). Funktional außerdem Fehlertext und Gefahrenzone.
- **Tiefes Türchenrot** (#ad2730): nur Hover und Schatten des Hauptknopfs.

### Secondary
- **Nachtblau** (#1f3557): Kalender, Nacht-Karten, Toast, gewählte Chips, Fokusring auf hellem Grund. Zugleich die Textfarbe (ink).
- **Türchenblau** (#2b4672): geschlossene Türchen im Kalender.
- **Nische** (#13233c): Innenraum hinter dem Türchen, in dem die Flasche steht.

### Tertiary
- **Stanzgold** (#e8b04b): gestrichelte Türchenkante, Ziffern geschlossener Türchen, Siegerfläche, Fokusring auf Nachtblau.
- **Kerzengold** (#f5c96a): Ziffern offener Türchen, der echte Preis, Auszeichnungsnamen, Trophäen. Auch als warmer Lichtschein (24 % Deckkraft) unten in offenen Nischen.

### Neutral
- **Eisblau** (#eef2f6): Seitengrund, Kopfzeile, Verlauf hinter der Aktionsleiste.
- **Karton** (#ffffff): alle Karten, Felder, Ghost-Knöpfe, Chips.
- **Zweite Ebene** (#4f6585): Untertitel, Herkunft, Fakten-Beschriftungen, Hinweise.
- **Dritte Ebene** (#8394ad): leere Sternumrisse, leere Gläser, aufgelöste Kleintürchen. Nicht für Fließtext.
- **Platzhalter** (#5d7093): Platzhalter in Feldern.
- **Linie** (#e3e9f1) und **Feste Linie** (#cfd9e6): Trenner in Karten bzw. Feldränder und Seitentrenner.
- **Auf Nacht** (#c9d6ea, #8fa3c2) und **Nachtlinie** (Weiß 16 %): Text zweiter/dritter Ebene und Trenner auf Nachtblau.

**Weinfarbe als Daten.** Jeder Wein bringt seine eigene Tönung mit (`--tint`, aus den Weindaten). Sie füllt ausschließlich die Gläser der Fortschrittsanzeige, damit das Glas die echte Farbe des Weins zeigt. Sie ist keine Themenfarbe und färbt keine Fläche, Schrift oder Kante.

### Named Rules
**Die Goldregel.** Gold steht nur auf Nachtblau oder als Fläche mit nachtblauer Schrift (Sieger, Platz 1). Nie goldene Schrift auf Weiß oder Eisblau.

**Die Türchenrot-Regel.** Rot markiert Sterne, das Aktuelle und die eine nächste Aktion. Je Karte bzw. Aktionsleiste höchstens ein roter Knopf; die Gastseite hat genau einen.

**Die Nachtregel.** Nachtblaue Flächen tragen immer den Punkt-Sternenhimmel (Weiß 13 %, Raster 22 px). Darauf steht Text in Weiß oder den Auf-Nacht-Tönen.

## Typography

**Display Font:** Gloock (mit Georgia), selbst gehostet, nur Schnitt 400
**Body Font:** Figtree variabel (mit system-ui), selbst gehostet, 400 bis 800

**Character:** Gloock ist die gedruckte Kalenderschrift: kontrastreiche Ziffern, Weinnamen und Preise mit Festtagsgewicht. Figtree ist freundlich und gut lesbar; Gewicht 800 trägt Abschnittsüberschriften und Knöpfe, damit Gloock die einzige Zierschrift bleibt.

### Hierarchy
- **Display** (Gloock 400, clamp(46px, 13vw, 62px), 1.02): Seitentitel (Beitritt, Lobby, Finale). Am Fernseher 6rem.
- **Türchenziffer** (Gloock 400, 150px im großen Türchen, 46px im Kalender, 21px im Kleintürchen): immer gold.
- **Preis** (Gloock 400, 46px, 1): Preiseingabe und echter Preis; Zahlen mit Tabellenziffern.
- **Weinname** (Gloock 400, clamp(25px, 7vw, 29px), 1.1): Weinkarte; der Jahrgang in zweiter Ebene im selben Schnitt. Auch Notizzitate (19px) und Gesamturteil-Wort (21px).
- **Headline** (Figtree 800, 20px, 1.25): Abschnittsüberschriften in Karten („Wie schmeckt er dir?").
- **Lead** (Figtree 400, 18px, 1.5): einleitender Satz unter Titeln, max. ~34ch.
- **Body** (Figtree 400, 17px, 1.5): Fließtext; Intro-Absätze max. 62ch.
- **Meta** (Figtree 500, 15.5px, 1.45): Herkunft, Hinweise, Listenwerte.
- **Label** (Figtree 500, 13.5px, 1.3): Fakten-Beschriftungen, Volumen, Reihenfolge-Metadaten.

### Named Rules
**Die Ziffernregel.** Jede Zahl, die etwas bedeutet (Türchennummer, Preis, Durchschnitt, Rang, Zähler), steht in Gloock. Bedienelemente und Listenwerte bleiben in Figtree mit Tabellenziffern.

## Layout

Eine Spalte am Handy: Gastseite max. 560px, Steuerung max. 760px, Seitenrand 16px. Karten folgen untereinander mit 14px Abstand und 18px Innenabstand. Die Kopfzeile („Türchen 3 von 6" links, Name rechts) klebt oben auf Eisblau; die Aktionsleiste mit dem Hauptknopf klebt unten und blendet über einen 18px-Verlauf in den Grund. Darüber schiebt sich bei Bedarf der Toast von unten.

Der Kalender ist ein Raster aus drei Spalten mit 92px Zeilen und 12px Abstand; bei sechs Weinen ein festes, unregelmäßiges Muster aus großen und kleinen Türchen wie bei einem echten Kalender. Am Fernseher werden es fünf Spalten.

Fernseher (1920×1080): zweispaltige Raster je Ansicht (Lobby, Etikett, Karte, Auflösung, Finale), unten eine nachtblaue Leiste mit Fortschritt und Seitenpunkten. Alles in rem; die Grundschrift wird per Binärsuche zwischen 10px und 16px (Lobby) bzw. 20,8px gewählt, bis Höhe und Breite passen. Die Seite scrollt nie.

## Elevation & Depth

Zwei weiche Schattenfamilien, keine harten Kanten. Weiße Karten liegen mit einem kurzen, nachtblau getönten Schatten auf dem Eisblau; Nacht-Flächen werfen einen tieferen. Echte räumliche Tiefe gibt es nur im Kalender: Nischen sind innen abgedunkelt, Türchen drehen sich in CSS-3D um ihre linke Kante.

### Shadow Vocabulary
- **Karton** (`0 1px 2px rgb(31 53 87 / .06), 0 10px 24px -14px rgb(31 53 87 / .22)`): alle weißen Karten.
- **Nacht** (`0 12px 28px -14px rgb(19 35 60 / .55)`): Kalender, Nacht-Karten, Moderationsleiste, Fernsehleiste.
- **Nische** (`inset 0 5px 12px rgb(0 0 0 / .5)`): Innenraum hinter Türchen.
- **Roter Knopf** (`0 6px 14px -8px rgb(173 39 48 / .8)`): Hauptknopf; kräftiger, sobald der Bogen vollständig ist.

### Named Rules
**Die Kartonregel.** Weiße Karten haben keinen Rand, nur den Kartonschatten. Ränder (1.5px) gehören Feldern, Ghost-Knöpfen und Chips.

## Shapes

Weich gerundet, nach Größe gestaffelt: Karten 16px, Knöpfe 14px, Felder 12px, kleine Bedienflächen 10px, Türchen 9px, Kleintürchen 7px, Chips und Namensmarken als Pillen. Die wiederkehrende Form ist das Türchen: hochkant, gestrichelte Goldkante (2px, im Kleinformat 1.5px), Ziffer mittig, ein goldener Knauf rechts. Die zweite Form ist der fünfzackige Stern als Bewertung, Chip-Marke und echter Preis.

## Components

### Buttons
Satt und eindeutig, mit leichtem Druck beim Antippen (1px nach unten).
- **Shape:** 14px Rundung, 54px hoch (klein: 11px, 42px).
- **Primary:** Türchenrot, weiße Schrift Figtree 800 17px, 22px seitlich; Hover Tiefrot.
- **Ghost:** weiß mit fester Linie (1.5px); Hover macht die Kante nachtblau. Auf Nachtblau transparent mit weißer Kante.
- **Danger:** weiß mit roter Kante und roter Schrift.
- **Focus:** 3px nachtblauer Ring mit 3px Abstand, auf Nacht-Flächen gold.

### Chips
- **Style:** Pille, 42px hoch, weiß mit fester Linie, Figtree 600 15.5px.
- **State:** gewählt nachtblau mit weißer Schrift und kleinem goldenen Stern vorn.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Karton (Weinkarte, Bewertungsbogen, Ergebnisse, Panels) oder Nacht mit Sternenhimmel (Preis-Strahl, Auszeichnungen, Gastgeberinnen-Karte).
- **Shadow Strategy:** Karton- bzw. Nachtschatten, siehe oben.
- **Internal Padding:** 18px; Trenner innen 1px Linie.

### Inputs / Fields
- **Style:** weiß, 1.5px feste Linie, 12px Rundung, Figtree 18px, 14px/16px Innenabstand.
- **Focus:** Kante wird nachtblau und doppelt so kräftig (innerer 1px-Schatten).
- **Preisfeld:** randlos mit 2px Unterstrich, Zahl in Gloock 46px, „€" in Gloock zweiter Ebene.
- **Error:** roter Text Figtree 600 15px; in der Aktionsleiste auf weißem Kärtchen.

### Bewertungssterne
Fünf Sterne je Kriterium, 29px (Gesamteindruck 38px) auf 42–50px Tippfläche. Leer mit Umriss dritter Ebene, gewählt rot gefüllt; beim Antippen kurz verkleinert. Durchschnitte als teilweise gefüllte Sternleiste mit Gloock-Zahl daneben.

### Der Kalender (Signatur)
Nachtblauer Block mit Sternenhimmel, darin die Türchen. Geschlossen: Türchenblau, goldene Ziffer. Laufend: das Türchen ist rot und steht angelehnt (−62°), die Flasche steht im warm beleuchteten Spalt rechts. Aufgelöst: das Türchen klappt ganz an die Kante. Im Finale sind alle Türchen offen und zeigen alle Flaschen.

### Das große Türchen (Signatur)
Kopf der Gastseite, wenn ein Wein läuft: rotes Türchen mit großer goldener Ziffer und Knauf, halb geöffnet (−46°), daneben die Frage in Gloock auf Nachtblau. Bei der Auflösung schwingt es in 1,6 s ganz auf (−74°), die Flasche rückt in die Mitte.

### Der Preis-Strahl (Signatur)
Auf einer Nacht-Karte: eine weiße Achse mit Euro-Marken, darüber die Tipps als weiße Namenspillen an dünnen Linien, eigener Tipp mit Goldring. Der echte Preis fällt als goldener Stern mit Goldlinie von oben herein; danach wird die Pille des Siegers gold. Darunter der echte Preis in Gloock-Gold und die Tippliste.

### Kleintürchen
34×40px in Listen (Programm, Reihenfolge): nachtblau mit gestrichelter Goldkante und Gloock-Ziffer; offen rot; aufgelöst weiß mit grauer Kante.

## Do's and Don'ts

### Do:
- **Do** Nachtblau für alles Feierliche nehmen und immer mit dem Punkt-Sternenhimmel drucken.
- **Do** Türchen als Mittel der Erzählung benutzen: verbergen, halb öffnen, ganz öffnen.
- **Do** Ergebnisse gestaffelt aufbauen (0,8 s, Easing cubic-bezier(.16, 1, .3, 1)) und bei reduzierter Bewegung alles sofort zeigen.
- **Do** die Weintönung nur für die Glasfüllung verwenden.
- **Do** am Fernseher in rem bauen und die Seite an den Bildschirm anpassen statt zu scrollen.

### Don't:
- **Don't** goldene Schrift auf Weiß oder Eisblau setzen.
- **Don't** Rot als Dekor oder für Nebenaktionen verwenden; Nebenaktionen sind Ghost-Knöpfe oder Textlinks.
- **Don't** in den dunklen Weinkeller oder die bunte Quiz-App kippen: kein Dunkelmodus, kein Konfetti, keine Regenbogenfarben.
- **Don't** weiße Karten mit Rand versehen oder harte, versetzte Schatten verwenden.
- **Don't** eine dritte Schrift einführen oder Gloock für Bedienelemente nutzen.
