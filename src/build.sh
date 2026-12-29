#!/bin/sh
# Setzt die Teile zu einer einzigen index.html zusammen
cd "$(dirname "$0")" && { cat kopf.html; echo '"use strict";'; cat 1-logik.js 2-zeichnen.js 3-szene.js 3b-licht.js 4-app.js; printf '</script>\n</body>\n</html>\n'; } > ../index.html
