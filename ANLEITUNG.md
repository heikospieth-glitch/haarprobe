# Haarprobe: Anleitung

Frisurenkatalog für Mareike. Sie sucht eine Frisur und eine Haarfarbe aus, die Seite baut daraus eine genaue Anweisung, und die kostenlose Gemini-App von Google setzt die Frisur auf ihr eigenes Foto. Gesicht und Hintergrund bleiben dabei gleich.

## Dateien

| Datei | Wofür | Hochladen? |
|---|---|---|
| index.html | Gerüst der Seite | ja |
| style.css | Gestaltung | ja |
| katalog.js | 26 Frisuren, 16 Farben, 9 Augenbrauen, Skizzen | ja |
| logik.js | Anweisungsbauer, Favoriten | ja |
| foto.js | eigenes Foto: verkleinern, auf dem Handy speichern | ja |
| app.js | Bedienung | ja |
| sw.js | Hintergrundhelfer für das Arbeiten ohne Netz | ja |
| manifest.webmanifest | macht die Seite installierbar | ja |
| icon.svg, icon-192.png, icon-512.png, icon-maskable-192.png, icon-maskable-512.png, apple-touch-icon.png | Symbol | ja |
| test.js | Prüfprogramm (node test.js) | nein |
| ANLEITUNG.md | diese Anleitung | nein |

Alle Pfade sind relativ. Die Seite läuft deshalb auch unter einer Unteradresse, zum Beispiel `.../haarprobe/`.

## Hochladen auf GitHub Pages

1. Auf GitHub ein Verzeichnis (Ablage) wählen: entweder ein neues, eigenes, zum Beispiel `haarprobe`, oder im vorhandenen einen Unterordner `haarprobe`.
2. Die 14 Dateien mit „ja“ aus der Tabelle hochladen („Add file“ → „Upload files“), alle in denselben Ordner, ohne Unterordner.
3. Bei einem eigenen Verzeichnis: unter „Settings“ → „Pages“ als Quelle den Zweig `main` und den Ordner `/ (root)` wählen, speichern.
4. Nach ein bis zwei Minuten ist die Seite erreichbar, zum Beispiel `https://<name>.github.io/haarprobe/`.
5. Auf Mareikes Handy in Chrome öffnen, Menü (drei Punkte) → „Zum Startbildschirm hinzufügen“ oder „App installieren“.

Wichtig: Das Teilen an Gemini und das Kopieren brauchen eine sichere Verbindung (https). GitHub Pages hat das. Als Datei direkt vom Rechner geöffnet, fehlen Teilen und Hintergrundhelfer.

## Neue Fassung einspielen

Nach jeder Änderung an einer Datei in `sw.js` die Zahl erhöhen:

```js
var VERSION = 1;   // dann 2, 3, ...
```

Nur dann holen die Handys die neuen Dateien. Der Zwischenspeicher heißt `haarprobe-v<Zahl>`, andere Apps auf derselben Adresse werden nicht angefasst.

## Gespeicherte Daten

- Favoriten, gewählte Farbe und Pony je Frisur, Filter: im Browser unter dem Schlüssel `haarprobe` (localStorage).
- Mareikes Foto: in der Browser-Datenbank (IndexedDB `haarprobe`). Beim Wählen wird es auf höchstens 1600 Pixel verkleinert und als JPEG neu gezeichnet. Dabei fallen Ortsdaten und andere Zusatzdaten weg. Das Foto verlässt das Handy nur, wenn Mareike auf „An Gemini schicken“ tippt und im Teilen-Menü eine App wählt.

## So benutzt Mareike die Seite

1. Oben einmal „Mein Foto wählen“ (Galerie oder Kamera).
2. Unten „Frisuren“, mit den Knöpfen oben nach Länge filtern, eine Frisur antippen.
3. Haarfarbe antippen (oben die typischen, darunter alle 16) oder „Farbe wie auf meinem Foto lassen“. Pony wählen.
4. „An Gemini schicken“ → im Teilen-Menü Gemini wählen → in Gemini auf Senden tippen.
5. Fehlt der Text in Gemini: lange ins Textfeld drücken → Einfügen (die Anweisung liegt schon in der Zwischenablage).
6. Gesicht verändert? Im selben Chat „Nachbessern kopieren“ einfügen und senden.
7. Gefällt eine Frisur: Stern „Merken“. Unter „Favoriten“ steht die Liste für den Perückenhändler, mit „Liste kopieren“ oder „Liste teilen“ (WhatsApp).
8. Ohne Teilen-Menü (zum Beispiel am PC): „Anweisung kopieren“, „Gemini öffnen“, dort Foto hinzufügen, Text einfügen, senden.

## Noch ungetestet

- **Teilen von Foto und Text an die Gemini-App auf einem echten Android-Handy ist UNGETESTET.** Heiko testet. Mögliche Ergebnisse: Gemini übernimmt Foto und Text (bester Fall), nur das Foto (dann Text einfügen, er ist schon kopiert) oder Gemini erscheint gar nicht im Teilen-Menü (dann Ersatzweg mit „Anweisung kopieren“ und „Gemini öffnen“).
- Wie gut Gemini die einzelnen Frisuren trifft, ist nicht geprüft. Heikos erste Probe war der French Bob.

## Prüfen

```
node test.js
```
