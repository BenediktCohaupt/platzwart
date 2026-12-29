# Platzwart

Ein Idle-Spiel über deinen eigenen Campingplatz. Jede gekaufte Stufe stellt etwas Sichtbares auf den Platz.

**App öffnen:** https://benediktcohaupt.github.io/platzwart/

## Funktionen
- 4 Gebiete mit je 8 eigenen Angeboten und 25 Stufen; jeder Kauf ist eine Baustelle mit Bauzeit
- Beim großen Ausbau (alle 5 Stufen) wählst du zwischen zwei Richtungen
- Jedes Gebiet gibt allen anderen einen Bonus, dazu wandert die Hochsaison (×2) alle 10 Minuten
- Forschungsbaum mit zwei Wegen, jederzeit neu verteilbar
- Team mit 12 Personen: Steckbriefe, Auswahl aus zwei Bewerbungen, direkter Vergleich beim Ersetzen
- Gäste, Fahrzeuge, Tag und Nacht, Wetter, 9 Ereignisse, neue Saison mit dauerhaftem Bonus
- Lichtstimmung nach Tageszeit und Wetter, Spiegelung im See, Schnee im Alpental; bei Ruckeln schaltet sich das Licht von selbst sparsamer
- Einnahmen und Baustellen laufen auch bei geschlossener App weiter, Offline-Start, Sicherung per Code

## Auf dem Handy installieren
- **iPhone (Safari):** App öffnen → Share → „Add to Home Screen“
- **Android (Chrome):** App öffnen → Menü ⋮ → „App installieren“

## Speichern
Der Spielstand liegt nur auf dem jeweiligen Gerät. Umzug auf ein anderes Gerät: Optionen → Sicherung kopieren, dort einfügen und „Halten: Einspielen“.

## Dateien
- `index.html`: das fertige Spiel (wird aus `src/` zusammengesetzt)
- `src/1-logik.js` Daten und Regeln, `src/2-zeichnen.js` Bilder und Zeichenhelfer, `src/3-szene.js` Aufteilung des Platzes, Gäste und Wetter, `src/3b-licht.js` Material und Licht (Rauschen, Schatten, Spiegelung, Lichtkegel, Farbstimmung), `src/4-app.js` Oberfläche, `src/kopf.html` Aufbau und Stile
- `img/`: Bilder, erzeugt mit PixelLab und mit `src/bilder.py` geglättet. Bei neuen Bildern `BV` in `src/2-zeichnen.js` hochzählen
- `sh src/build.sh` baut `index.html`, `node src/sim.js` prüft das Spieltempo
- `sw.js`, `manifest.webmanifest`, `icon-*.png`: Installation und Offline-Start. Bei jeder Änderung die Version in `sw.js` hochzählen.
