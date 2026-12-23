# DURAK. 2027

Klassisches Durak als modernes, responsives Kartenspiel. Version 0.1: Duell gegen Kira (Computergegnerin).

## Starten

`index.html` direkt im Browser öffnen oder einen statischen Webserver verwenden. Keine Abhängigkeiten oder Build-Schritte notwendig.

## Cloudflare Pages

Repository verbinden; Framework: None; Build-Befehl leer lassen; Build-Ausgabeverzeichnis: `/` (Repository-Wurzel).

## Test

`node test-engine.cjs` prüft 1.000 simulierte Partien auf gültige Züge, Kartenbestand und Spielende.

## Projektstruktur

- `index.html` – Spieltisch und Bedienelemente
- `style.css` – Kartendesign und responsive Oberfläche
- `engine.js` – Spielregeln und Gegnerlogik
- `game.js` – UI, Animationen, Ton und lokale Speicherung
- `test-engine.cjs` – automatisierte Spieltests

Online-Multiplayer, private Tische, Ranglisten und Turniere sind noch nicht implementiert.
