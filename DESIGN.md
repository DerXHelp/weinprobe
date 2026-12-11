---
name: Weinprobe
description: Begleiter für einen Weinprobe-Abend – Gast am Handy, Gastgeberin am Handy, Präsentation am Fernseher.
colors:
  tint-default: "#7a1f33"
  base: "#1c070c"
  ground: "#2f0d16"
  raised: "#3a1820"
  cream: "#f3e9dd"
  ink: "#2b1418"
  ink-2: "#694842"
  brass: "#c9a45c"
  brass-hi: "#e3c681"
  text-2: "#d5b6b0"
  line: "rgb(243 233 221 / 0.17)"
  line-strong: "rgb(243 233 221 / 0.38)"
  wine: "#8d3e50"
  danger: "#f0998a"
  ok: "#b5d397"
typography:
  display:
    fontFamily: "Bodoni Moda, Bodoni 72, Didot, Georgia, serif"
    fontSize: "clamp(44px, 12vw, 64px)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.07em"
  wine-name:
    fontFamily: "Bodoni Moda, Bodoni 72, Didot, Georgia, serif"
    fontSize: "clamp(19px, 5.4vw, 25px)"
    fontWeight: 500
    lineHeight: 1.14
    letterSpacing: "0.085em"
  vintage:
    fontFamily: "Bodoni Moda, Bodoni 72, Didot, Georgia, serif"
    fontSize: "38px"
    fontWeight: 500
    lineHeight: 1
  numeral:
    fontFamily: "Bodoni Moda, Bodoni 72, Didot, Georgia, serif"
    fontSize: "44px"
    fontWeight: 500
    lineHeight: 1.1
    fontFeature: "lnum, tnum"
  headline:
    fontFamily: "Bodoni Moda, Bodoni 72, Didot, Georgia, serif"
    fontSize: "25px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.01em"
  title:
    fontFamily: "Bodoni Moda, Bodoni 72, Didot, Georgia, serif"
    fontSize: "21px"
    fontWeight: 500
    lineHeight: 1.25
  lead:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "lnum"
  button:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.02em"
  label-caps:
    fontFamily: "Jost, Futura, Avenir Next, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.14em"
rounded:
  label: "3px"
  sm: "10px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  row: "10px"
  stack: "14px"
  gutter: "20px"
  section: "30px"
components:
  button-primary:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "0 24px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.brass-hi}"
    textColor: "{colors.ink}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.cream}"
    rounded: "{rounded.md}"
    padding: "0 24px"
    height: "52px"
  button-small:
    rounded: "{rounded.sm}"
    padding: "0 14px"
    height: "40px"
  chip-aroma:
    backgroundColor: "transparent"
    textColor: "{colors.cream}"
    rounded: "{rounded.pill}"
    padding: "0 17px"
    height: "42px"
  chip-aroma-selected:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.ink}"
  input-text:
    textColor: "{colors.cream}"
    rounded: "{rounded.md}"
    padding: "14px 16px"
  price-input:
    backgroundColor: "transparent"
    textColor: "{colors.cream}"
    typography: "{typography.numeral}"
    rounded: "0"
  label-card:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.label}"
    padding: "5px"
  panel-now:
    backgroundColor: "{colors.raised}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: Weinprobe

## Overview

**Creative North Star: "Der Wein ist der Bildschirm"**

Die Fläche ist tiefes, dunkles Bordeaux und nimmt bei jedem Wein dessen Glasfarbe an. Darauf liegt ein cremefarbenes Etikett mit doppelter Haarlinie, das die Fakten trägt wie eine echte Flaschenbeschriftung. Messing ist das einzige Signal: Sterne, gewählte Chips, Hauptknopf, Sieger und der Preis-Marker. Alles andere ist Creme in abgestuften Deckkräften.

Die App tritt zurück. Keine Karten-Raster, kein Neon, kein Konfetti. Trennung entsteht durch Haarlinien und Abstand, nicht durch Kästen. Drei Oberflächen teilen ein Stylesheet: Gast (Handy, eine Spalte), Steuerung (Handy, Panels) und Leinwand (TV, dieselbe Welt im Raummaßstab).

**Key Characteristics:**
- Fläche je Wein getönt über `--tint`, sanft überblendet (1,4 s).
- Bodoni Moda in gesperrten Versalien für Weinnamen, Kursive für Jahrgang und Zitate; Jost für alles Bedienbare.
- Messing als einziger Akzent, Creme-Linien statt Flächen.
- Gestaffelte Auflösung als Höhepunkt, Preis-Strahl als Signatur.
- Dunkel, kontrastreich, große Tippflächen für wenig Licht.

## Colors

Ein dunkler, warmer Grund, der je Wein die Farbe wechselt; Creme für Text und Etikett, Messing als einziger Akzent.

### Primary
- **Messing** (`brass`): Hauptknopf, gefüllte Sterne, gewählte Aromen-Chips, Linie des echten Preises, Sieger-Namensschild, Auswahlfarbe, Cursor.
- **Helles Messing** (`brass-hi`): Hover des Hauptknopfs, Fokusring, Raute am Preis-Marker, Sieger in Listen, echter Preis als Zahl, Trommelwirbel-Text, Status „läuft“.

### Neutral
- **Weinfläche** (`ground`): Seitenhintergrund, Kopfzeile und Aktionsleiste. Berechnet als `color-mix(in oklab, var(--tint) 24%, var(--base))`; der Wert oben gilt für die Standardtönung.
- **Tiefgrund** (`base`): fast schwarzes Bordeaux, Basis der Mischung.
- **Angehobene Fläche** (`raised`): 5 % Creme über der Weinfläche, nur für das „Jetzt“-Panel der Steuerung.
- **Creme** (`cream`): Text, Etikett, Statusmeldung, QR-Hintergrund.
- **Gedämpfter Text** (`text-2`): 74 % Creme in die Tönung gemischt; Zweittext, Hinweise, Ränge.
- **Haarlinie** (`line`) und **kräftige Linie** (`line-strong`): Creme mit 17 % bzw. 38 % Deckkraft. Zeilentrenner, Rahmen von Ghost-Knopf, Chips und Feldern, Preis-Achse.
- **Tinte** (`ink`) und **blasse Tinte** (`ink-2`): Text auf Creme (Etikett, Messingknopf); `ink-2` für die Versalienzeilen des Etiketts.
- **Glasfüllung** (`wine`): Tönung plus 14 % Weiß, nur in den Glas-Icons des Fortschritts.

### Semantic
- **Fehler** (`danger`): Formularfehler, Gefahrenknopf, Gefahrenbereich der Steuerung.
- **Erledigt** (`ok`): Status „aufgelöst“, Häkchen bei „hat bewertet“.

### Named Rules
**The Glass Colour Rule.** Jeder Wein bringt seine Tönung als Hex-Wert mit (`tint` in den Weindaten), gesetzt per `setTint()` auf `--tint` am Wurzelelement. Fläche, Zweittext, Glasfüllung, Jahrgangsziffer (72 % Tönung in Tinte) und die aktuelle Zeile der Reihenfolge (26 % Tönung) leiten sich daraus ab. Nie eine Wein-Farbe direkt in ein Bauteil schreiben; immer über `--tint`. Ohne aktuellen Wein und im Finale gilt die Standardtönung.

**The One Metal Rule.** Messing ist der einzige Akzent. Es markiert Wahl, Wert und Sieg, nie Dekoration. Keine zweite Akzentfarbe, keine farbigen Leuchteffekte.

## Typography

**Display Font:** Bodoni Moda (selbst gehostet, variabel 400–900, mit Kursive; Fallback Bodoni 72, Didot, Georgia)
**Body Font:** Jost (selbst gehostet, variabel 100–900; Fallback Futura, Avenir Next, system-ui)

**Character:** Eine kontrastreiche Didone wie auf einem Weinetikett, daneben eine geometrische Grotesk, die ruhig und gut lesbar bedient.

### Hierarchy
- **Display** (Bodoni 500, Versalien, gesperrt): Seitentitel bei Beitritt, Lobby, Login und Finale; Steuerung kleiner (34–46px).
- **Weinname** (Bodoni 500, Versalien, gesperrt): auf dem Etikett und als Titel der Leinwand-Auflösung.
- **Jahrgang** (Bodoni kursiv 500): große Ziffer auf dem Etikett, in Tönung gefärbt.
- **Ziffer** (Bodoni 500, Versalziffern, tabellarisch): Preis-Eingabe, echter Preis (42px, Messing), Ränge, Mittelwerte.
- **Headline** (Bodoni 500): Abschnittstitel wie „Deine Bewertung“.
- **Title** (Bodoni 500, 19–23px): Feldüberschriften (Aromen, Preis, Gesamteindruck), Abschnitte der Auflösung und des Finales.
- **Kursive Stimme** (Bodoni kursiv 400, 17–24px): Rebsorten, Untertitel, Gesamteindruck-Wort, Notizen-Zitate, Trommelwirbel.
- **Lead / Body** (Jost 400): Fließtext mit Versalziffern; Einführungstexte maximal 62ch.
- **Button** (Jost 600, leicht gesperrt).
- **Versalienzeile** (Jost 500, 11–13px, gesperrt .12–.16em): Herkunft, Faktenbezeichner und Volumen auf dem Etikett, Status-Chips, Programmstatus, Spaltenköpfe der Steuerung.

### Named Rules
**The Label Voice Rule.** Bodoni gehört dem Wein: Namen, Jahrgänge, Preise, Zitate, Überschriften. Alles, was man antippt oder abliest, um zu bedienen, ist Jost.

**The Numbers Rule.** Ziffern sind immer Versalziffern; in Listen, Preisen und Rängen zusätzlich tabellarisch.

## Layout

Eine Spalte, mittig, für Gast `min(100%, 560px)`, für die Steuerung `min(100%, 760px)`, Seitenrand 20px. Abschnitte stehen 30–34px auseinander, das Programm 56px. Listen sind Zeilen mit Haarlinie unten und 9–10px Polsterung, keine Kacheln.

Der Wein-Kopf ist ein Raster aus Flasche (32 %, ab 520px 30 %) und Etikett; nach dem Abgeben wird er kompakt (22 %, Fakten ausgeblendet). Kopfzeile oben und Aktionsleiste unten kleben und tragen die Weinfläche als Hintergrund, inklusive Safe-Area-Abständen. Ab 520px stehen die Finale-Auszeichnungen zweispaltig.

### Named Rules
**The Room Scale Rule.** Die Leinwand ist auf 1920×1080 aus 2–4 m Entfernung ausgelegt und scrollt nie. Alle TV-Größen sind in `rem` angegeben; `fitToScreen` sucht per Bisektion die größte Wurzel-Schriftgröße, bei der der Inhalt in die Höhe passt (höchstens 16px in der Lobby, sonst bis 20,8px, mindestens 10px). Neue TV-Elemente deshalb immer in `rem`, nie in px. Auflösung zweispaltig (Noten und Aromen links, Preis-Strahl und Tipps rechts), Tippliste ab sieben Einträgen zweispaltig.

## Elevation & Depth

Flach mit Haarlinien. Tiefe entsteht durch Gegenstände, nicht durch Oberflächen: Flaschen haben einen Schlagschatten und eine weiche Bodenellipse, das Etikett liegt wie Papier auf dem Tisch. Bedienelemente bleiben flach.

### Shadow Vocabulary
- **Etikett** (`0 14px 34px -10px rgb(0 0 0 / .55), 0 2px 6px rgb(0 0 0 / .25)`): nur auf dem Etikett.
- **Flasche** (`filter: drop-shadow(0 18px 18px rgb(0 0 0 / .5))` plus radialer Bodenschatten): Flaschenbilder in allen Größen.
- **Schwebend** (`0 10px 30px rgb(0 0 0 / .4)`): Statusmeldung unten; großer QR auf der Leinwand ähnlich.
- **Bereit** (`0 8px 20px -8px rgb(0 0 0 / .6)`): Hauptknopf, sobald alles ausgefüllt ist.
- **Preis-Marker** (`0 3px 8px rgb(0 0 0 / .4)`): unter der Messingraute.

### Named Rules
**The Black Shadow Rule.** Schatten sind schwarz und fallen nach unten. Keine farbigen Glows, kein Leuchten, kein Hintergrund-Weichzeichner.

## Shapes

Weiche Rechtecke für Bedienung (12px, klein 10px, „Jetzt“-Panel 16px), Pillen für Chips und Namensschilder, ein fast eckiges Etikett (3px) mit doppelter Haarlinie als Rahmen. Die Preis-Markierung ist eine um 45° gedrehte Raute. Linien sind 1px, Fokus 2px.

## Components

### Buttons
- **Form:** 52px hoch, 12px Rundung; klein 40px mit 10px.
- **Primär:** Messing mit Tinte, Hover helles Messing, beim Drücken 1px nach unten. Sobald die Bewertung vollständig ist, wechselt er auf helles Messing mit Schatten.
- **Ghost:** transparent mit kräftiger Linie, Hover Messingrand.
- **Gefahr:** transparent, Rand und Text in `danger`, Hover 12 % Fläche.
- **Icon-Knopf:** 40×40, Haarlinie, Hover Messingrand. Icons sind Inline-SVG mit Kontur.

### Chips
- **Aromen-Chip:** Pille, 42px hoch, kräftige Linie; gewählt Messing mit Tinte. Das echte Checkbox-Feld liegt unsichtbar darunter, der Fokusring sitzt am Chip.
- **Status-Chip:** kleine Pille mit Rand in Textfarbe, Versalienzeile; läuft = helles Messing, aufgelöst = `ok`, wartet = Creme 50 %.

### Inputs / Fields
- **Textfeld:** 7 % Creme, kräftige Linie, 12px, Jost 19px. Fokus: Messingrand und 10 % Creme statt Outline.
- **Preis-Eingabe:** keine Box, nur eine 2px-Unterlinie, Bodoni-Ziffer 44px mit „€“ in 32px daneben; Fokus färbt die Linie Messing.
- **Fehler:** Text in `danger` unter dem Feld bzw. über der Aktionsleiste.

### Etikett (Signatur)
Creme-Karte mit 5px Rand, darin Rahmen aus Haarlinie plus innerer Doppellinie. Zentriert: Weinname in Versalien, Jahrgang groß kursiv in Tönung, Herkunft als Versalienzeile, Rebsorten kursiv, Fakten durch eine Linie abgesetzt (Versalien-Bezeichner über Bodoni-Wert), Volumen unten. Die Leinwand-Variante skaliert alles in `rem` und stellt Fakten nebeneinander.

### Sternzeilen
Zeile aus Bezeichnung (mit kleinem Untertitel) links und fünf SVG-Sternen rechts, Tippfläche 44×46px, Haarlinie unten. Leer: Kontur Creme 46 %; gewählt: Messing gefüllt; Druck skaliert auf .88. Der Gesamteindruck steht größer und darunter ein kursives Wort in hellem Messing. Mittelwerte zeigen denselben Stern als anteilig gefüllte Leiste.

### Aktionsleiste
Klebt unten, volle Breite, Weinfläche mit Haarlinie oben, Hauptknopf füllt die Zeile. Fehler stehen darüber.

### Preis-Strahl (Signatur)
Waagerechte Achse mit Euro-Strichen. Jeder Tipp ist ein Creme-Punkt mit Namensschild (Pille), Überlappungen weichen in Reihen nach oben aus (`--row`, Reihenhöhe `--rowh`). Der echte Preis ist eine 3px-Messinglinie mit heller Messingraute. Das Schild des Siegers wird Messing mit Tinte, das eigene Schild bekommt einen kräftigeren Rand.

### Tippliste
Raster aus Rang, Name, Tipp, Abstand; Sieger mit Pokal-Icon und hellem Messing, eigener Name halbfett. Abstände tabellarisch in Zweittext.

### Programmliste
Zeilen mit Position, kleiner Flasche, Name mit Jahrgang und Status in Versalien. Aufgelöste Weine sind aufklappbar und zeigen eine kompakte Auflösung.

### Finale
Rangliste mit Rang (Bodoni), Flasche, Name und Sternleiste; Platz eins in hellem Messing. Auszeichnungen als Blöcke mit kräftiger Linie oben: Titel in Bodoni, Name groß in hellem Messing (Gast in Jost 600, Wein in Bodoni), Begründung und Liste in Zweittext. Die eigene Bilanz steht in einem umrandeten Kasten (12px).

### Steuerungs-Panels
Abschnitte mit kräftiger Linie oben und 24px Abstand. Das „Jetzt“-Panel ist die einzige Fläche: angehoben, umrandet, 16px Rundung, mit Flasche, Name, Status-Chip, zwei Spalten „Hat bewertet / Fehlt noch“ und den Aktionen. Die aktuelle Zeile der Reihenfolge ist in der Tönung hinterlegt.

### Moderationsleiste
Nur mit Admin-Cookie, in der klebenden Kopfzeile der Gastansicht unter der Zeile „Wein x von y · Name“. Ein umrandeter Kasten (Haarlinie in Messing, 16px Rundung): links der Stand in einem Satz („4 von 6 · fehlt: Boris, Karin“), rechts genau ein kleiner Knopf für den nächsten Schritt. „Auflösen“ ist Geist-Knopf, solange jemand fehlt, und wird Primärknopf, sobald alle bewertet haben.

### Namensauswahl
„Wer bist du?“ in Bodoni, darunter die eingeladenen Namen als zweispaltiges Raster aus 52px hohen Geist-Knöpfen. Wer schon beigetreten ist, fehlt im Raster. Darunter das freie Namensfeld als Ausweg.

### Präsentation (Leinwand)
Während ein Wein läuft, wechseln Seiten alle 15 s mit 0,9 s Überblendung; alle Seiten liegen im selben Rasterfeld übereinander, damit `fitToScreen` die höchste misst und nichts springt. Unten ein festes Band mit Haarlinie: „Wein x von y“ in Versalien, Gläser mit Zählzeile, die Seitennamen in Versalien (aktuelle in hellem Messing mit Unterstrich) und ein kleiner QR-Code. Haben alle bewertet, ersetzt „Alle haben bewertet. Gleich wird aufgelöst.“ (Bodoni kursiv, helles Messing) die Zählzeile.
- **Etikett:** Flasche, Etikett, Einleitung.
- **Herkunft:** Karte der Iberischen Halbinsel als SVG (Land in 7 % Creme, Küste als Haarlinie, Grenze gestrichelt, Ländernamen gesperrt). Frühere Weine als kleine nummerierte Kreise, verbunden durch eine gepunktete Messing-Route; der aktuelle als großer Messing-Kreis mit Ring. Rechts Region in Bodoni, Land in Versalien, ein Satz zur Station.
- **Im Glas:** Rebsorte groß in Bodoni mit Erklärtext, rechts die Fakten als Liste aus Versalien-Bezeichner und Bodoni-Wert.
- **Verkosten:** vier Spalten mit großer kursiver Messing-Ziffer, Titel und einem Satz.
- **Zwischenstand:** erst ab dem ersten aufgelösten Wein. Zwei Spalten: Top 3 der Weine (Flasche, Name, Sternleiste) und Top 3 der Preisschätzer.

Lobby: Namen als Chips; beigetreten in Creme gefüllt, noch nicht da gestrichelt. Im Leerlauf (4 s ohne Mausbewegung) verschwinden Mauszeiger und Vollbild-Knopf.

### Bewegung
- Fläche und Kopfzeile wechseln die Tönung über 1,4 s mit `--ease` (`cubic-bezier(.16, 1, .3, 1)`).
- Zustände (Rand, Fläche, Farbe) 0,2–0,25 s; Druck 0,12 s.
- Gestaffelte Auflösung (`data-step`, `playReveal`): Noten sofort, Aromen nach 1,4 s, Preis-Strahl mit Tipps nach 2,8 s, Trommelwirbel „Und der echte Preis ist …“ nach 4,6 s, Urteil und Preis-Marker nach 7 s, Sieger leuchtet nach 7,7 s. Abschnitte blenden über 0,8 s von 14px unten ein; der Marker fällt über 1,1 s von 40px oben.
- Finale auf der Leinwand: Ranglistenzeilen vom letzten Platz aufwärts, danach die Auszeichnungen, je 2,4 s Abstand, ab 1,2 s; jedes Element blendet über 0,9 s von 18px unten ein. Läuft nur, solange das Finale jünger als die Gesamtdauer ist.
- Die Staffel läuft nur, wenn die Auflösung höchstens 9 s alt ist; spätere Aufrufe und `prefers-reduced-motion` zeigen sofort das Endbild. Bei reduzierter Bewegung sind alle Übergänge abgeschaltet.

## Do's and Don'ts

### Do:
- **Do** jede weinbezogene Farbe aus `--tint` ableiten und die Tönung nur über `setTint()` setzen.
- **Do** Messing nur für Wahl, Wert und Sieg verwenden.
- **Do** Abschnitte mit Haarlinien und Abstand trennen, nicht mit Kästen.
- **Do** Tippflächen mindestens 42px hoch halten (Knöpfe 52px, Sterne 44×46px).
- **Do** Icons als Inline-SVG mit `currentColor` bauen.
- **Do** auf der Leinwand alle Größen in `rem` angeben, damit `fitToScreen` greift.
- **Do** neue Enthüllungen über `data-step` in die bestehende Staffel einhängen.

### Don't:
- **Don't** kleine Versalienzeilen (Eyebrows) über Überschriften setzen. Versalienzeilen stehen auf dem Etikett, als Status oder unter einem Titel.
- **Don't** Emoji als Icons verwenden.
- **Don't** farbige Glows, Leuchtschatten oder Neon einsetzen; Schatten sind schwarz.
- **Don't** `backdrop-filter` oder Weichzeichner verwenden; klebende Leisten tragen die volle Weinfläche.
- **Don't** Karten-Raster, Konfetti oder eine zweite Akzentfarbe einführen.
- **Don't** Preis oder Geschmacksprofil vor der Auflösung zeigen.
