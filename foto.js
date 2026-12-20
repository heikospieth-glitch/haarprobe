/*
 * foto.js - Mareikes eigenes Foto. Es bleibt NUR auf dem Handy.
 * Beim Waehlen wird es verkleinert (laengste Seite 1600 Pixel, JPEG) und
 * neu gezeichnet. Dabei fallen Ortsdaten und andere Zusatzdaten (EXIF) weg.
 * Gespeichert wird in der Browser-Datenbank IndexedDB, nicht im Netz.
 */
(function (wurzel) {
  'use strict';
  var DB_NAME = 'haarprobe', SPEICHER = 'dateien', SCHLUESSEL = 'foto';
  var MAX = 1600, GUETE = 0.9;

  function oeffne() {
    return new Promise(function (ja, nein) {
      if (!wurzel.indexedDB) return nein(new Error('keine Datenbank'));
      var anf = wurzel.indexedDB.open(DB_NAME, 1);
      anf.onupgradeneeded = function () { anf.result.createObjectStore(SPEICHER); };
      anf.onsuccess = function () { ja(anf.result); };
      anf.onerror = function () { nein(anf.error); };
    });
  }

  function vorgang(art, tu) {
    return oeffne().then(function (db) {
      return new Promise(function (ja, nein) {
        var t = db.transaction(SPEICHER, art), s = t.objectStore(SPEICHER), anf = tu(s);
        t.oncomplete = function () { db.close(); ja(anf ? anf.result : undefined); };
        t.onerror = function () { db.close(); nein(t.error); };
      });
    });
  }

  function laden() { return vorgang('readonly', function (s) { return s.get(SCHLUESSEL); }).then(function (b) { return b || null; }); }
  function speichern(blob) { return vorgang('readwrite', function (s) { return s.put(blob, SCHLUESSEL); }); }
  function entfernen() { return vorgang('readwrite', function (s) { return s.delete(SCHLUESSEL); }); }

  // Bild einlesen, verkleinern, als JPEG neu erzeugen
  function verkleinern(datei) {
    return new Promise(function (ja, nein) {
      var url = URL.createObjectURL(datei), bild = new Image();
      bild.onload = function () {
        var m = wurzel.Logik.fotoMasse(bild.naturalWidth, bild.naturalHeight, MAX);
        var c = document.createElement('canvas');
        c.width = m.breite; c.height = m.hoehe;
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(bild, 0, 0, m.breite, m.hoehe);
        URL.revokeObjectURL(url);
        c.toBlob(function (blob) {
          if (blob) ja(blob); else nein(new Error('Umwandeln fehlgeschlagen'));
        }, 'image/jpeg', GUETE);
      };
      bild.onerror = function () { URL.revokeObjectURL(url); nein(new Error('Bild nicht lesbar')); };
      bild.src = url;
    });
  }

  function alsDatei(blob) {
    try { return new File([blob], 'mein-foto.jpg', { type: 'image/jpeg' }); } catch (e) { return null; }
  }

  wurzel.Foto = { laden: laden, speichern: speichern, entfernen: entfernen, verkleinern: verkleinern, alsDatei: alsDatei, MAX: MAX };
})(this);
