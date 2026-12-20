/*
 * test.js - Pruefungen fuer Katalog und Anweisungsbauer.
 * Aufruf: node test.js
 */
'use strict';
var K = require('./katalog.js');
var L = require('./logik.js');
var fs = require('fs');
var path = require('path');

var bestanden = 0, fehler = 0;
function pruefe(name, fn) {
  try { fn(); bestanden++; console.log('  ok   ' + name); }
  catch (e) { fehler++; console.log('  FEHLER ' + name + '\n         ' + e.message); }
}
function gleich(ist, soll, was) {
  if (ist !== soll) throw new Error((was || 'Wert') + ': erwartet ' + JSON.stringify(soll) + ', bekommen ' + JSON.stringify(ist));
}
function wahr(b, was) { if (!b) throw new Error(was || 'Bedingung nicht erfüllt'); }
function enthaelt(text, teil) { if (text.indexOf(teil) < 0) throw new Error('fehlt: "' + teil + '"'); }

console.log('Katalog');
pruefe('26 Frisuren, Nummern 1 bis 26, Kennungen eindeutig', function () {
  gleich(K.FRISUREN.length, 26, 'Anzahl');
  var ids = {};
  K.FRISUREN.forEach(function (f, i) { gleich(f.nr, i + 1, 'Nummer'); wahr(!ids[f.id], 'doppelt: ' + f.id); ids[f.id] = 1; });
});
pruefe('9 Augenbrauen, eindeutig', function () {
  gleich(K.BRAUEN.length, 9, 'Anzahl');
  var ids = {}; K.BRAUEN.forEach(function (b) { wahr(!ids[b.id], 'doppelt'); ids[b.id] = 1; });
});
pruefe('16 Farbfelder mit Name, Farbe und Beschreibung', function () {
  gleich(K.FARBEN.length, 16, 'Anzahl');
  K.FARBEN.forEach(function (fa) { wahr(fa.name && /^#[0-9a-f]{6}$/.test(fa.hex) && fa.text.length > 15, fa.id); });
});
pruefe('Jede Frisur: Länge gültig, Beschreibung da, typische Farben gibt es wirklich', function () {
  K.FRISUREN.forEach(function (f) {
    wahr(K.LAENGEN[f.laenge], 'Länge bei ' + f.id);
    wahr(f.kurz && f.text, 'Text bei ' + f.id);
    wahr(f.farben.length >= 1, 'Farben bei ' + f.id);
    f.farben.forEach(function (id) { wahr(K.farbe(id), 'Farbe ' + id + ' bei ' + f.id); });
  });
});
pruefe('Längen wie im Auftrag verteilt: 3 sehr kurz, 5 kurz, 5 kinnlang, 5 schulterlang, 8 lang', function () {
  var n = {}; K.FRISUREN.forEach(function (f) { n[f.laenge] = (n[f.laenge] || 0) + 1; });
  gleich(n.sehrkurz, 3, 'sehr kurz'); gleich(n.kurz, 5, 'kurz'); gleich(n.kinn, 5, 'kinnlang');
  gleich(n.schulter, 5, 'schulterlang'); gleich(n.lang, 8, 'lang');
});
pruefe('Filter: zusammen ergeben sie genau alle 26', function () {
  var summe = 0;
  K.FILTER.forEach(function (fi) { if (fi.id !== 'alle') summe += K.FRISUREN.filter(function (f) { return K.imFilter(f, fi.id); }).length; });
  gleich(summe, 26, 'Summe');
  gleich(K.FRISUREN.filter(function (f) { return K.imFilter(f, 'kurz'); }).length, 8, 'sehr kurz und kurz');
  gleich(K.FRISUREN.filter(function (f) { return K.imFilter(f, 'alle'); }).length, 26, 'alle');
});
pruefe('Skizzen: jede Frisur in jeder Farbe und Ponywahl ergibt gültiges SVG ohne NaN', function () {
  K.FRISUREN.forEach(function (f) {
    ['vorgesehen', 'mit', 'ohne'].forEach(function (w) {
      K.FARBEN.concat([{ id: 'foto' }]).forEach(function (fa) {
        var s = K.frisurSvg(f, fa.id, w);
        wahr(s.indexOf('<svg') === 0 && /<\/svg>$/.test(s), 'Rahmen ' + f.id);
        wahr(s.indexOf('NaN') < 0 && s.indexOf('undefined') < 0, 'kaputte Zahl bei ' + f.id + '/' + fa.id + '/' + w);
      });
    });
  });
  K.BRAUEN.forEach(function (b) { var s = K.braueSvg(b); wahr(s.indexOf('NaN') < 0 && s.indexOf('<svg') === 0, b.id); });
});
pruefe('Blond mit Ansatz bekommt Verlauf, eindeutige Kennung je Skizze', function () {
  var a = K.frisurSvg('stufenbob', 'ansatz'), b = K.frisurSvg('stufenbob', 'ansatz');
  enthaelt(a, 'linearGradient');
  wahr(a.match(/id="(hp\d+)"/)[1] !== b.match(/id="(hp\d+)"/)[1], 'Kennung doppelt');
});
pruefe('Keine fremden Bilder oder Netzadressen in den Skizzen', function () {
  var s = K.frisurSvg('lob') + K.braueSvg('kantig');
  wahr(s.indexOf('href') < 0 && s.indexOf('http://') === s.indexOf('http://www.w3.org') , 'Fremdquelle');
});

console.log('Anweisungsbauer');
var bob = K.frisur('french-bob');
pruefe('Frisur-Anweisung enthält Kernsätze, Name, Länge, Pony, Farbe', function () {
  var t = L.anweisungFrisur(bob, 'schoko', 'vorgesehen');
  enthaelt(t, 'Ändere auf diesem Foto ausschließlich die Frisur.');
  enthaelt(t, 'Neue Frisur: French Bob, gerade geschnitten');
  wahr(t.indexOf('French Bob: French Bob') < 0, 'Name doppelt');
  enthaelt(L.anweisungFrisur('pixie-60er', 'honigblond', 'vorgesehen'), 'Neue Frisur: Weicher Pixie im 60er-Stil: weicher Pixie');
  K.FRISUREN.forEach(function (f) {
    var x = L.anweisungFrisur(f, f.farben[0], 'vorgesehen');
    wahr(x.toLowerCase().indexOf(f.name.toLowerCase() + ': ' + f.name.toLowerCase()) < 0, 'doppelt bei ' + f.id);
  });
  enthaelt(t, 'Länge: kinnlang');
  enthaelt(t, 'durch den die Stirn deutlich durchschimmert');
  enthaelt(t, 'warmes, dunkles Schokobraun mit rötlichem Schimmer');
  enthaelt(t, 'Gesicht, Gesichtszüge, Augen, Augenbrauen, Hautton, Make-up, Gesichtsausdruck, Kopfhaltung, Kleidung, Hintergrund und Licht bleiben exakt wie im Original.');
  enthaelt(t, 'Fotorealistisch, natürlicher Haaransatz wie bei einer hochwertigen Echthaarperücke.');
  enthaelt(t, 'Das bin ich selbst, ich probiere virtuell eine Perücke an.');
});
pruefe('Pony: ohne / mit / vorgesehen', function () {
  enthaelt(L.anweisungFrisur(bob, 'schoko', 'ohne'), 'Pony: ohne Pony, die Stirn bleibt frei');
  enthaelt(L.anweisungFrisur('lang-glatt', 'schoko', 'vorgesehen'), 'Pony: kein Pony.');
  enthaelt(L.anweisungFrisur('lang-glatt', 'schoko', 'mit'), 'Pony: leichter, fransiger Pony, durch den die Stirn durchschimmert');
  enthaelt(L.anweisungFrisur('stumpfer-pony', 'tiefschwarz', 'mit'), 'gerader, dichter, stumpf geschnittener Pony');
  gleich(L.ponyKurz(bob, 'vorgesehen'), 'mit Pony'); gleich(L.ponyKurz(bob, 'ohne'), 'ohne Pony');
  gleich(L.ponyKnoepfe(bob)[1].wahl, 'ohne'); gleich(L.ponyKnoepfe(K.frisur('lob'))[1].wahl, 'mit');
});
pruefe('Farbe vom Foto: Anweisung sagt "nicht verändern", Farbname lesbar', function () {
  enthaelt(L.anweisungFrisur(bob, 'foto', 'vorgesehen'), 'Haarfarbe: genau wie auf dem Foto, die Haarfarbe nicht verändern.');
  gleich(L.farbName('foto'), 'wie auf meinem Foto');
  gleich(L.farbName('kupfer'), 'Kupfer');
});
pruefe('Jede Frisur mit jeder Farbe: Anweisung vollständig, keine Lücken', function () {
  K.FRISUREN.forEach(function (f) {
    K.FARBEN.forEach(function (fa) {
      var t = L.anweisungFrisur(f, fa.id, 'vorgesehen');
      wahr(t.indexOf('undefined') < 0 && t.indexOf('null') < 0 && t.indexOf('..') < 0, f.id + '/' + fa.id);
      enthaelt(t, fa.text);
    });
  });
});
pruefe('Keine Gedankenstriche in Anweisungen und Katalogtexten', function () {
  var alles = K.FRISUREN.map(function (f) { return L.anweisungFrisur(f, f.farben[0], 'vorgesehen') + f.kurz; }).join(' ') +
    K.BRAUEN.map(function (b) { return L.anweisungBraue(b) + b.kurz; }).join(' ');
  wahr(alles.indexOf('–') < 0 && alles.indexOf('—') < 0 && alles.indexOf(' - ') < 0, 'Gedankenstrich gefunden');
});
pruefe('Vorbild-Variante: Bild 1 ich, Bild 2 Frisur', function () {
  var t = L.anweisungVorbild(bob, 'schoko', 'vorgesehen');
  enthaelt(t, 'Bild 1 bin ich, Bild 2 zeigt eine Frisur als Vorbild');
  enthaelt(t, 'nichts von der Person in Bild 2');
  enthaelt(t, 'bleiben exakt wie in Bild 1');
});
pruefe('Nachbessern-Text wie vorgegeben', function () {
  gleich(L.NACHBESSERN_HAARE, 'Das Gesicht hat sich verändert. Bitte noch einmal, das Gesicht exakt aus dem Original übernehmen, nur die Haare ändern.');
});
pruefe('Augenbrauen-Anweisung: nur Brauen, Rest exakt, gebleicht anders', function () {
  K.BRAUEN.forEach(function (b) {
    var t = L.anweisungBraue(b);
    enthaelt(t, 'Ändere auf diesem Foto ausschließlich die Augenbrauen: ');
    enthaelt(t, 'bleiben exakt wie im Original');
    enthaelt(t, b.text);
  });
  enthaelt(L.anweisungBraue('gebleicht'), 'deutlich heller als meine Haare');
  enthaelt(L.anweisungBraue('kantig'), 'natürlich passend zum Original');
});

console.log('Favoriten und Speichern');
pruefe('Leerer Zustand bei nichts, Unsinn oder fremdem Inhalt', function () {
  gleich(L.ladeZustand(null).favoriten.length, 0);
  gleich(L.ladeZustand('{kaputt').favoriten.length, 0);
  gleich(L.ladeZustand('"text"').favoriten.length, 0);
  gleich(L.ladeZustand('{"favoriten":"x"}').favoriten.length, 0);
});
pruefe('Merken, speichern, laden: Reihenfolge, Farbe und Pony bleiben', function () {
  var z = L.leererZustand();
  wahr(L.favoritUmschalten(z, 'french-bob'), 'merken');
  L.setzeAuswahl(z, 'french-bob', { farbe: 'schoko', pony: 'ohne' });
  L.favoritUmschalten(z, 'butterfly');
  L.setzeAuswahl(z, 'butterfly', { farbe: 'foto' });
  z.filter = 'lang';
  var z2 = L.ladeZustand(L.speicherText(z));
  gleich(z2.favoriten.join(','), 'french-bob,butterfly', 'Reihenfolge');
  gleich(L.auswahl(z2, 'french-bob').farbe, 'schoko'); gleich(L.auswahl(z2, 'french-bob').pony, 'ohne');
  gleich(L.auswahl(z2, 'butterfly').farbe, 'foto'); gleich(z2.filter, 'lang');
});
pruefe('Stern zweimal: wieder weg, Auswahl bleibt erhalten', function () {
  var z = L.leererZustand();
  L.favoritUmschalten(z, 'lob'); L.setzeAuswahl(z, 'lob', { farbe: 'kupfer' });
  wahr(!L.favoritUmschalten(z, 'lob'), 'nicht entfernt');
  gleich(z.favoriten.length, 0); gleich(L.auswahl(z, 'lob').farbe, 'kupfer');
});
pruefe('Unbekannte Frisuren und Farben beim Laden aussortiert, Doppelte entfernt', function () {
  var z = L.ladeZustand(JSON.stringify({ favoriten: ['lob', 'gibtsnicht', 'lob'], auswahl: { lob: { farbe: 'lila', pony: 'quer' }, weg: { farbe: 'schoko' } }, filter: 'xyz' }));
  gleich(z.favoriten.join(','), 'lob'); gleich(L.auswahl(z, 'lob').farbe, 'schoko', 'Ersatzfarbe = erste typische');
  gleich(L.auswahl(z, 'lob').pony, 'vorgesehen'); wahr(!z.auswahl.weg, 'fremd'); gleich(z.filter, 'alle');
});
pruefe('Ohne Auswahl: erste typische Farbe, Pony wie vorgesehen', function () {
  var a = L.auswahl(L.leererZustand(), 'pixie-fransig');
  gleich(a.farbe, 'platin'); gleich(a.pony, 'vorgesehen');
});
pruefe('Liste für WhatsApp gut lesbar', function () {
  var z = L.leererZustand();
  L.favoritUmschalten(z, 'french-bob'); L.setzeAuswahl(z, 'french-bob', { farbe: 'schoko' });
  L.favoritUmschalten(z, 'lob'); L.setzeAuswahl(z, 'lob', { farbe: 'foto', pony: 'mit' });
  var t = L.favoritenText(z);
  gleich(t.split('\n')[0], 'Meine Wunschfrisuren');
  enthaelt(t, '1. French Bob: kinnlang, mit Pony');
  enthaelt(t, 'Farbe: Warmes Schokobraun');
  enthaelt(t, '2. Long Bob (Lob): schulterlang, mit Pony');
  enthaelt(t, 'Farbe: wie auf meinem Foto');
  gleich(L.favoritenText(L.leererZustand()), '');
});

console.log('Foto und Teilen');
pruefe('Verkleinern: längste Seite 1600, Seitenverhältnis bleibt, kleine Bilder bleiben', function () {
  var m = L.fotoMasse(4000, 3000, 1600); gleich(m.breite, 1600); gleich(m.hoehe, 1200);
  m = L.fotoMasse(3024, 4032); gleich(m.hoehe, 1600); gleich(m.breite, 1200);
  m = L.fotoMasse(800, 600); gleich(m.breite, 800); gleich(m.hoehe, 600);
  m = L.fotoMasse(1600, 900); gleich(m.breite, 1600);
});
pruefe('Teilen-Weg: Handy mit Foto, ohne Foto, nur Text, PC ohne Teilen', function () {
  gleich(L.teilenWeg(true, true, true), 'datei');
  gleich(L.teilenWeg(true, true, false), 'foto-fehlt');
  gleich(L.teilenWeg(true, false, true), 'text');
  gleich(L.teilenWeg(false, false, true), 'kopieren');
  gleich(L.teilenWeg(false, true, false), 'kopieren');
});

console.log('Dateien');
pruefe('Alle Dateien im Hintergrundhelfer gibt es wirklich, Zwischenspeicher haarprobe-v', function () {
  var sw = fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8');
  enthaelt(sw, "'haarprobe-v' + VERSION");
  var liste = sw.match(/var DATEIEN = \[([\s\S]*?)\];/)[1].match(/'([^']+)'/g).map(function (s) { return s.slice(1, -1); });
  liste.forEach(function (d) { if (d !== './') wahr(fs.existsSync(path.join(__dirname, d)), 'fehlt: ' + d); });
  ['index.html', 'style.css', 'katalog.js', 'logik.js', 'foto.js', 'app.js'].forEach(function (d) { wahr(liste.indexOf(d) >= 0, 'nicht im Speicher: ' + d); });
});
pruefe('Keine fremden Netzquellen in den Seitendateien (nur der Gemini-Link)', function () {
  ['index.html', 'style.css', 'app.js', 'foto.js', 'logik.js'].forEach(function (d) {
    var t = fs.readFileSync(path.join(__dirname, d), 'utf8');
    var treffer = (t.match(/https?:\/\/[^\s'"<>)]+/g) || []).filter(function (u) { return u.indexOf('https://gemini.google.com/app') !== 0; });
    gleich(treffer.length, 0, d + ' ' + treffer.join(' '));
  });
});

console.log('\n' + bestanden + ' bestanden, ' + fehler + ' fehlgeschlagen');
process.exit(fehler ? 1 : 0);
