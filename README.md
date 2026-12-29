# Platzwart

Ein Idle-Spiel über deinen eigenen Campingplatz. Jede gekaufte Stufe stellt etwas Sichtbares auf den Platz.

**App öffnen:** https://benediktcohaupt.github.io/platzwart/

## Funktionen
- 4 Gebiete (Waldsee, Nordseestrand, Alpental, Toskana) mit je 8 eigenen Angeboten und 50 Stufen
- Gäste, Fahrzeuge und Tiere bewegen sich über den Platz
- Tag, Nacht und Wetter verändern Bild und Einnahmen
- 9 Zufallsereignisse mit je zwei Möglichkeiten
- Team mit 12 Personen in 4 Seltenheiten, Forschung mit 3 Zweigen, neue Saison mit dauerhaftem Bonus
- Einnahmen auch bei geschlossener App, Offline-Start, Sicherung per Code

## Auf dem Handy installieren
- **iPhone (Safari):** App öffnen → Share → „Add to Home Screen“
- **Android (Chrome):** App öffnen → Menü ⋮ → „App installieren“

## Speichern
Der Spielstand liegt nur auf dem jeweiligen Gerät. Umzug auf ein anderes Gerät: Optionen → Sicherung kopieren, dort einfügen und „Halten: Einspielen“.

## Dateien
- `index.html`: das fertige Spiel (wird aus `src/` zusammengesetzt)
- `src/1-logik.js` Daten und Regeln, `src/2-zeichnen.js` Grafik, `src/3-szene.js` Gäste und Wetter, `src/4-app.js` Oberfläche, `src/kopf.html` Aufbau und Stile
- `sh src/build.sh` baut `index.html`, `node src/sim.js` prüft das Spieltempo
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: Installation und Offline-Start. Bei jeder Änderung die Version in `sw.js` hochzählen.
