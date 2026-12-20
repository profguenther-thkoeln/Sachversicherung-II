# Sachversicherung II

Lernplattform zur Prüfungsvorbereitung im Versicherungsrecht. Die 40 Einheiten basieren auf dem iBook „Sachversicherung II“ von Prof. Dr. Dirk-Carsten Günther. Die Fundstellen beziehen sich auf die PDF-Seiten.

## Betrieb

Die Website ist statisch und benötigt keinen Build. Alle fünf Webdateien müssen im selben Verzeichnis liegen. Für eine lokale Vorschau im Projektordner `python3 -m http.server 8000` starten und im Browser http://localhost:8000 öffnen.

Für GitHub Pages im Repository unter Settings → Pages die Veröffentlichung aus dem Hauptverzeichnis des Branches gh-pages auswählen. Eine eigene Domain ist separat einzurichten.

## Inhalte und Speicherung

Die gemeinsamen Aufgaben stehen in data.js. Die Bedienoberfläche ist in index.html und main.js definiert, die Gestaltung in style.css und koeln.svg.

Im Editor erstellte Aufgaben, Merkliste und Fortschritt bleiben im jeweiligen Browser und sind an die Webadresse gebunden. Eigene Aufgaben vor einem Wechsel über „Eigene Inhalte“ als JSON exportieren und anschließend importieren. Der Export enthält keinen Lernfortschritt.
