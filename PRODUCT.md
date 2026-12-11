# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Node.js ohne npm-Abhängigkeiten, Vanilla HTML/CSS/JS ohne Build-Schritt. Läuft als Docker-Container (HTTP, Port 26185), gebaut und deployt per Jenkins; HTTPS übernimmt ein Proxy davor.

## Users

- **Gastgeberin (Admin, Login `ines`)**: steuert den Abend vom Handy aus, legt die Reihenfolge fest, startet Weine, sieht, wer schon bewertet hat, und löst auf. Bewertet selbst mit.
- **Gäste (Freunde, ~5–10)**: öffnen einen Link am eigenen Handy, geben nur ihren Namen ein, schauen sich den aktuellen Wein an, bewerten ihn und schätzen den Preis. Sie sitzen am Tisch, haben ein Glas in der Hand und wollen nach 30 Sekunden fertig sein.
- **Alle zusammen** schauen bei der Auflösung und beim Finale auf einen Fernseher/Beamer.

## Product Purpose

Begleitet eine private Weinprobe mit sechs Weinen an einem Abend (11.12.2026): Wein vorstellen, kurz bewerten, Aromen raten, Preis schätzen, gemeinsam auflösen, am Ende ein Finale. Erfolg: Der Abend läuft ohne Erklärungen, die Auflösungen sind Höhepunkte, niemand muss sich mit der Technik beschäftigen. Wegwerfprojekt.

## Operating Context

- Gedämpftes Abendlicht, Handys in einer Hand, Gläser in der anderen. Kurze Interaktionen zwischen Gesprächen.
- Ein Fernseher im Querformat für Lobby (QR-Code zum Beitreten), Fortschritt und Auflösung, aus 2–4 m Entfernung gelesen.
- Weine aus einem Vinos-Probierpaket. Reihenfolge weiß vor rot, leicht vor schwer.

## Capabilities and Constraints

- Ablauf je Wein: wartet → läuft (Bewertung offen) → aufgelöst; Finale über alle aufgelösten Weine.
- Bewertung: Aussehen, Nase, Geschmack, Abgang, Gesamteindruck (je 1–5 Sterne), Aromen-Chips (Ratespiel), Preis-Tipp in €, optionale Notiz.
- Preis und Geschmacksprofil bleiben bis zur Auflösung verborgen.
- Kein Benutzerkonto für Gäste, Admin fest verdrahtet.
- Sprache der Oberfläche: Deutsch.

## Evidence on Hand

- Sechs Screenshots der Vinos-Produktseiten in `weine/` (Name, Ausbau, Speiseempfehlung, Geschmacksprofil, Preis).
- Freigestellte Flaschenbilder `public/img/wein-1..6.png` (ca. 110×420 px, also klein).
- Keine Alkoholwerte, keine Bewertungen von Kritikern, keine weiteren Produktfotos. Nichts davon erfinden.

## Product Principles

- Der Wein steht im Mittelpunkt, die App tritt zurück.
- Jede Eingabe ist mit dem Daumen in Sekunden erledigt.
- Die Auflösung ist ein Moment, den alle gemeinsam erleben.
- Nichts verraten, was erst bei der Auflösung kommen soll.

## Accessibility & Inclusion

Gut lesbar bei wenig Licht: ausreichende Kontraste, große Tippflächen. `prefers-reduced-motion` respektieren.
