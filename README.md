# Sachversicherung II

[Öffentliche Lernplattform](https://profguenther-thkoeln.github.io/Sachversicherung-II/)

Zum iBook von Prof. Dr. Dirk-Carsten Günther. Alle zehn Fachkapitel und zwei Anhänge sind mit Kurztexten und Übungen erschlossen. Die 140 Einheiten sind didaktische Bearbeitungen, keine vollständige Wiedergabe des Buchs oder der Klausuren.

## Betrieb

Statische Website ohne Anmeldung oder Build. Für die lokale Vorschau im Projektordner `python3 -m http.server 8000` starten. Die Webseite wird auf GitHub Pages aus dem Hauptverzeichnis von gh-pages ausgeliefert. Änderungen in main und gh-pages synchron halten. Bei Änderungen der Webdateien die Versionsangaben in index.html aktualisieren.

## Gliederung

Die ersten 40 Aufgaben stehen in data.js. chapters.js ergänzt die Kapiteltexte und 100 Aufgaben. Bestehende IDs und die Reihenfolge der Quelldaten für gespeicherte Fortschritte erhalten. Die Oberfläche verwendet index.html, main.js, style.css und koeln.svg. Direkte Kapitelverweise enden auf #kapitel-1 bis #kapitel-12.

## Lokale Daten

Eigene Aufgaben, Lernstand und Merkliste werden nur im selben Browserprofil unter der jeweiligen Webadresse gespeichert. Keine zentrale Benutzerverwaltung. Bei gemeinsamem Profil sind diese Daten für andere Nutzer des Profils sichtbar. Eigene Aufgaben vor einem Wechsel als JSON exportieren. Der Export enthält keinen Lernfortschritt.
