# Sicherheit

Platzwart ist eine statische Web-App ohne Server. Sie spricht mit **keinem** fremden Dienst.

- **Anfragen:** Es gibt keine API-Aufrufe, daher ist kein Begrenzer nötig. Die Content-Security-Policy erlaubt Verbindungen nur zur eigenen Adresse.
- **Eingaben:** Gespeicherter Stand und eingefügte Sicherung laufen durch `cleanS()`: nur bekannte Felder, Zahlen begrenzt, Zuordnungen nach festem Muster. Texte aus einer Sicherung werden nie angezeigt.
- **Schlüssel:** Im Code stehen keine Schlüssel oder Tokens (geprüft am 29.12.2026).
- **Daten:** Es werden keine persönlichen Daten erfasst.

## Prüfliste vor jeder Änderung
- [ ] Neuer Dienst? In die Content-Security-Policy eintragen und Anfragen begrenzen.
- [ ] Neues gespeichertes Feld? In `cleanS()` aufnehmen und begrenzen.
- [ ] Kein Schlüssel, Token oder Passwort im Code.
