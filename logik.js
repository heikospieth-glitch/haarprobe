/*
 * logik.js - Anweisungsbauer, Favoriten und kleine Rechenhilfen.
 * Reine Funktionen, laufen im Browser (window.Logik) und in node (test.js).
 */
(function (wurzel) {
  'use strict';
  var K = (typeof module !== 'undefined' && module.exports) ? require('./katalog.js') : wurzel.Katalog;

  var VERSION = 1;
  var SCHLUESSEL = 'haarprobe';

  var BLEIBT_HAARE = 'Gesicht, Gesichtszüge, Augen, Augenbrauen, Hautton, Make-up, Gesichtsausdruck, Kopfhaltung, Kleidung, Hintergrund und Licht bleiben exakt wie im Original.';
  var ECHT = 'Fotorealistisch, natürlicher Haaransatz wie bei einer hochwertigen Echthaarperücke.';
  var ICH = 'Das bin ich selbst, ich probiere virtuell eine Perücke an.';

  var NACHBESSERN_HAARE = 'Das Gesicht hat sich verändert. Bitte noch einmal, das Gesicht exakt aus dem Original übernehmen, nur die Haare ändern.';
  var NACHBESSERN_BRAUEN = 'Das Gesicht hat sich verändert. Bitte noch einmal, das Gesicht exakt aus dem Original übernehmen, nur die Augenbrauen ändern.';

  // ---------- Pony ----------
  // wahl: 'vorgesehen' | 'mit' | 'ohne'
  function ponyText(f, wahl) {
    if (wahl === 'ohne') return f.pony ? K.PONY_OHNE : K.PONY_KEINER;
    if (wahl === 'mit') return f.pony || K.PONY_MIT;
    return f.pony || K.PONY_KEINER;
  }
  function ponyKurz(f, wahl) {
    var mit = wahl === 'mit' || (wahl !== 'ohne' && !!f.pony);
    return mit ? 'mit Pony' : 'ohne Pony';
  }
  // Knoepfe in der Detailansicht: nur die zwei, die bei dieser Frisur Sinn ergeben
  function ponyKnoepfe(f) {
    return f.pony
      ? [{ wahl: 'vorgesehen', name: 'Mit Pony (wie vorgesehen)' }, { wahl: 'ohne', name: 'Ohne Pony' }]
      : [{ wahl: 'vorgesehen', name: 'Ohne Pony (wie vorgesehen)' }, { wahl: 'mit', name: 'Mit Pony' }];
  }

  function farbSatz(farbeId) {
    if (!farbeId || farbeId === 'foto') return 'genau wie auf dem Foto, die Haarfarbe nicht verändern';
    var fa = K.farbe(farbeId);
    if (!fa) return 'genau wie auf dem Foto, die Haarfarbe nicht verändern';
    return fa.name + ', ' + fa.text;
  }
  function farbName(farbeId) {
    if (!farbeId || farbeId === 'foto') return 'wie auf meinem Foto';
    var fa = K.farbe(farbeId);
    return fa ? fa.name : 'wie auf meinem Foto';
  }

  function laengeText(f) { return f.laengeText || K.LAENGEN[f.laenge].text; }

  function frisurBeschreibung(f, farbeId, wahl) {
    // Beginnt die Beschreibung schon mit dem Namen, den Namen nicht doppelt nennen
    var kern = f.name.replace(/\s*\(.*\)$/, '').split(',')[0].toLowerCase();
    var wer = f.text.toLowerCase().indexOf(kern) === 0 ? f.text : f.name + ': ' + f.text;
    return 'Neue Frisur: ' + wer + '. Länge: ' + laengeText(f) + '. Pony: ' +
      ponyText(f, wahl) + '. Haarfarbe: ' + farbSatz(farbeId) + '.';
  }

  // ---------- Anweisungen ----------
  function anweisungFrisur(f, farbeId, wahl) {
    if (typeof f === 'string') f = K.frisur(f);
    return 'Ändere auf diesem Foto ausschließlich die Frisur. ' + frisurBeschreibung(f, farbeId, wahl) + ' ' +
      BLEIBT_HAARE + ' ' + ECHT + ' ' + ICH;
  }

  function anweisungVorbild(f, farbeId, wahl) {
    if (typeof f === 'string') f = K.frisur(f);
    return 'Ich schicke dir zwei Bilder. Bild 1 bin ich, Bild 2 zeigt eine Frisur als Vorbild. ' +
      'Übertrage die Frisur aus Bild 2 auf mich in Bild 1. Von Bild 2 nur die Frisur übernehmen, nichts von der Person in Bild 2. ' +
      frisurBeschreibung(f, farbeId, wahl) + ' ' +
      BLEIBT_HAARE.replace('wie im Original', 'wie in Bild 1') + ' ' + ECHT + ' ' + ICH;
  }

  function anweisungBraue(b) {
    if (typeof b === 'string') b = K.braue(b);
    var farbe = b.extra.gebleicht
      ? 'Die Brauen sind deutlich heller als meine Haare'
      : 'Die Farbe der Augenbrauen bleibt natürlich passend zum Original';
    return 'Ändere auf diesem Foto ausschließlich die Augenbrauen: ' + b.text + '. ' + farbe + '. ' +
      'Augen, Wimpern, Augenlider, Gesicht, Gesichtszüge, Hautton, Make-up, Frisur, Haarfarbe, Gesichtsausdruck, Kopfhaltung, Kleidung, Hintergrund und Licht bleiben exakt wie im Original. ' +
      'Fotorealistisch, natürliche einzelne Härchen, nicht aufgemalt. Das bin ich selbst, ich probiere virtuell eine neue Augenbrauenform aus.';
  }

  // ---------- Zustand ----------
  function leererZustand() {
    return { version: VERSION, favoriten: [], auswahl: {}, filter: 'alle' };
  }

  // Liest gespeicherten Text; bei Unsinn gibt es einen leeren Zustand
  function ladeZustand(text) {
    var z = leererZustand(), d;
    if (!text) return z;
    try { d = JSON.parse(text); } catch (e) { return z; }
    if (!d || typeof d !== 'object') return z;
    if (Array.isArray(d.favoriten)) {
      z.favoriten = d.favoriten.filter(function (id, i, a) {
        return typeof id === 'string' && K.frisur(id) && a.indexOf(id) === i;
      });
    }
    if (d.auswahl && typeof d.auswahl === 'object') {
      Object.keys(d.auswahl).forEach(function (id) {
        var a = d.auswahl[id];
        if (!K.frisur(id) || !a) return;
        z.auswahl[id] = {
          farbe: (a.farbe === 'foto' || K.farbe(a.farbe)) ? a.farbe : K.frisur(id).farben[0],
          pony: ['vorgesehen', 'mit', 'ohne'].indexOf(a.pony) >= 0 ? a.pony : 'vorgesehen'
        };
      });
    }
    if (typeof d.filter === 'string' && K.FILTER.some(function (f) { return f.id === d.filter; })) z.filter = d.filter;
    return z;
  }
  function speicherText(z) { return JSON.stringify(z); }

  function auswahl(z, id) {
    var f = K.frisur(id);
    var a = z.auswahl[id];
    return { farbe: a ? a.farbe : f.farben[0], pony: a ? a.pony : 'vorgesehen' };
  }
  function setzeAuswahl(z, id, teil) {
    var a = auswahl(z, id);
    if (teil.farbe !== undefined) a.farbe = teil.farbe;
    if (teil.pony !== undefined) a.pony = teil.pony;
    z.auswahl[id] = a;
    return z;
  }

  function istFavorit(z, id) { return z.favoriten.indexOf(id) >= 0; }
  function favoritUmschalten(z, id) {
    var i = z.favoriten.indexOf(id);
    if (i >= 0) z.favoriten.splice(i, 1);
    else {
      z.favoriten.push(id);
      if (!z.auswahl[id]) setzeAuswahl(z, id, {});
    }
    return istFavorit(z, id);
  }

  // Liste fuer WhatsApp oder den Perueckenhaendler
  function favoritenText(z) {
    if (!z.favoriten.length) return '';
    var zeilen = ['Meine Wunschfrisuren'];
    z.favoriten.forEach(function (id, i) {
      var f = K.frisur(id), a = auswahl(z, id);
      zeilen.push('');
      zeilen.push((i + 1) + '. ' + f.name + ': ' + K.LAENGEN[f.laenge].name + ', ' + ponyKurz(f, a.pony));
      if (a.pony === 'vorgesehen') zeilen.push('   ' + f.kurz); // sonst widerspricht die Kurzbeschreibung evtl. der Ponywahl
      zeilen.push('   Farbe: ' + farbName(a.farbe));
    });
    return zeilen.join('\n');
  }

  // ---------- Foto ----------
  // Neue Groesse: laengste Seite hoechstens max, nie vergroessern
  function fotoMasse(breite, hoehe, max) {
    max = max || 1600;
    var lang = Math.max(breite, hoehe);
    if (!lang || lang <= max) return { breite: breite, hoehe: hoehe };
    var f = max / lang;
    return { breite: Math.round(breite * f), hoehe: Math.round(hoehe * f) };
  }

  // Welcher Weg beim Knopf "An Gemini schicken"?
  // 'datei' = Foto und Text teilen, 'text' = nur Text teilen, 'foto-fehlt' = erst Foto waehlen,
  // 'kopieren' = kein Teilen moeglich (z. B. am PC), Ersatzweg mit Kopieren und Gemini oeffnen
  function teilenWeg(kannTeilen, kannDateien, hatFoto) {
    if (!kannTeilen) return 'kopieren';
    if (!hatFoto) return 'foto-fehlt';
    if (kannDateien) return 'datei';
    return 'text';
  }

  var Logik = {
    VERSION: VERSION, SCHLUESSEL: SCHLUESSEL,
    NACHBESSERN_HAARE: NACHBESSERN_HAARE, NACHBESSERN_BRAUEN: NACHBESSERN_BRAUEN,
    ponyText: ponyText, ponyKurz: ponyKurz, ponyKnoepfe: ponyKnoepfe, farbSatz: farbSatz, farbName: farbName,
    anweisungFrisur: anweisungFrisur, anweisungVorbild: anweisungVorbild, anweisungBraue: anweisungBraue,
    leererZustand: leererZustand, ladeZustand: ladeZustand, speicherText: speicherText,
    auswahl: auswahl, setzeAuswahl: setzeAuswahl, istFavorit: istFavorit, favoritUmschalten: favoritUmschalten,
    favoritenText: favoritenText, fotoMasse: fotoMasse, teilenWeg: teilenWeg
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Logik;
  else wurzel.Logik = Logik;
})(this);
