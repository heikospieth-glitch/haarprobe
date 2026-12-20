/*
 * app.js - Bedienung der Haarprobe: Katalog, Detailansicht, Augenbrauen,
 * Favoriten, Tipps, eigenes Foto, Teilen an Gemini, Kopieren.
 */
(function () {
  'use strict';
  var K = window.Katalog, L = window.Logik, FOTO = window.Foto;
  var GEMINI = 'https://gemini.google.com/app';

  // ---------- Zustand ----------
  var zustand = (function () {
    try { return L.ladeZustand(localStorage.getItem(L.SCHLUESSEL)); } catch (e) { return L.leererZustand(); }
  })();
  function speichere() {
    try { localStorage.setItem(L.SCHLUESSEL, L.speicherText(zustand)); } catch (e) { /* Speicher voll oder gesperrt */ }
  }

  var ansicht = 'frisuren', detailId = null, katalogScroll = 0;
  var foto = null, fotoUrl = null; // Blob und Vorschau-Adresse

  var kannTeilen = typeof navigator.share === 'function';
  var kannDateien = (function () {
    if (!kannTeilen || typeof navigator.canShare !== 'function') return false;
    try {
      var probe = new File([new Blob(['x'], { type: 'image/jpeg' })], 'probe.jpg', { type: 'image/jpeg' });
      return navigator.canShare({ files: [probe] });
    } catch (e) { return false; }
  })();

  // ---------- Bausteine ----------
  function el(tag, attr, kinder) {
    var e = document.createElement(tag);
    if (attr) Object.keys(attr).forEach(function (k) {
      var w = attr[k];
      if (w === null || w === undefined || w === false) return;
      if (k === 'text') e.textContent = w;
      else if (k === 'html') e.innerHTML = w; // nur fuer eigene Skizzen aus katalog.js
      else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), w);
      else e.setAttribute(k, w === true ? '' : w);
    });
    (kinder || []).forEach(function (k) {
      if (k === null || k === undefined || k === false || k === '') return;
      e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k);
    });
    return e;
  }
  function knopf(text, klasse, beiKlick, extra) {
    var a = { type: 'button', 'class': 'knopf ' + (klasse || ''), onclick: beiKlick };
    if (extra) Object.keys(extra).forEach(function (k) { a[k] = extra[k]; });
    return el('button', a, [text]);
  }

  var hinweisUhr = null;
  function zeigeHinweis(text, dauer) {
    var h = document.getElementById('hinweis');
    h.textContent = text;
    h.hidden = false;
    clearTimeout(hinweisUhr);
    hinweisUhr = setTimeout(function () { h.hidden = true; }, dauer || 3500);
  }

  // ---------- Kopieren ----------
  function ersatzKopieren(text) {
    var t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', '');
    t.style.position = 'fixed'; t.style.top = '-1000px'; t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(t);
    return ok;
  }
  function kopiere(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return ersatzKopieren(text); });
    }
    return Promise.resolve(ersatzKopieren(text));
  }
  function zeigeKopierfenster(text) {
    var f = document.getElementById('kopierfenster'), t = document.getElementById('kopiertext');
    t.value = text;
    f.hidden = false;
    t.focus(); t.select();
  }
  function kopiereMitMeldung(text, meldung) {
    return kopiere(text).then(function (ok) {
      if (ok) zeigeHinweis(meldung || 'Kopiert');
      else zeigeKopierfenster(text);
      return ok;
    });
  }

  // ---------- Teilen an Gemini ----------
  var NACH_TEILEN = 'Falls der Text in Gemini fehlt: lange ins Textfeld drücken → Einfügen.';
  function anGemini(text) {
    var weg = L.teilenWeg(kannTeilen, kannDateien, !!foto);
    if (weg === 'kopieren') { kopiereMitMeldung(text, 'Kopiert. Jetzt Gemini öffnen, Foto dazu und Text einfügen.'); return; }
    if (weg === 'foto-fehlt') {
      zeigeHinweis('Erst dein Foto wählen. Danach noch einmal auf „An Gemini schicken“ tippen.', 5000);
      document.getElementById('foto-eingabe').click();
      return;
    }
    // Text zusaetzlich in die Zwischenablage, falls Gemini nur das Bild annimmt
    kopiere(text);
    var daten = { title: 'Haarprobe', text: text };
    if (weg === 'datei') {
      var datei = FOTO.alsDatei(foto);
      if (datei) daten.files = [datei];
    }
    navigator.share(daten).then(function () {
      zeigeHinweis(NACH_TEILEN, 7000);
    }, function (fehler) {
      if (fehler && fehler.name === 'AbortError') return; // Teilen abgebrochen: still
      zeigeHinweis('Teilen hat nicht geklappt. Die Anweisung ist kopiert: Gemini öffnen, Foto dazu, Text einfügen.', 7000);
    });
  }

  function geminiKnoepfe(text, nachbessern) {
    var teile = [];
    if (kannTeilen) {
      teile.push(knopf('An Gemini schicken', 'knopf-haupt knopf-gross', function () { anGemini(text); }));
    }
    teile.push(el('div', { 'class': 'knopfreihe' }, [
      knopf('Anweisung kopieren', kannTeilen ? '' : 'knopf-haupt', function () {
        kopiereMitMeldung(text, 'Kopiert. Jetzt in Gemini einfügen.');
      }),
      el('a', { 'class': 'knopf', href: GEMINI, target: '_blank', rel: 'noopener' }, ['Gemini öffnen'])
    ]));
    if (nachbessern) {
      teile.push(el('div', { 'class': 'nachbessern' }, [
        el('p', { text: 'Hat Gemini dein Gesicht verändert? Dann im selben Chat nachschicken:' }),
        knopf('Nachbessern kopieren', 'knopf-leise', function () {
          kopiereMitMeldung(nachbessern, 'Kopiert. In Gemini einfügen und senden.');
        })
      ]));
    }
    return el('div', { 'class': 'gemini' }, teile);
  }

  // ---------- Foto ----------
  function zeichneFotoleiste() {
    var leiste = document.getElementById('fotoleiste');
    leiste.innerHTML = '';
    if (foto) {
      leiste.appendChild(el('img', { src: fotoUrl, alt: 'Mein Foto', 'class': 'foto-vorschau' }));
      leiste.appendChild(el('div', { 'class': 'foto-knoepfe' }, [
        knopf('Foto ändern', 'knopf-klein', waehleFoto),
        knopf('Foto entfernen', 'knopf-klein knopf-leise', fotoEntfernen)
      ]));
    } else {
      leiste.appendChild(knopf('Mein Foto wählen', 'knopf-klein knopf-haupt', waehleFoto));
    }
    leiste.appendChild(el('p', { 'class': 'foto-satz', text: 'Dein Foto bleibt auf deinem Handy, bis du es selbst an Gemini schickst.' }));
  }
  function setzeFoto(blob) {
    if (fotoUrl) URL.revokeObjectURL(fotoUrl);
    foto = blob;
    fotoUrl = blob ? URL.createObjectURL(blob) : null;
    zeichneFotoleiste();
  }
  function waehleFoto() { document.getElementById('foto-eingabe').click(); }
  function fotoGewaehlt(e) {
    var datei = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!datei) return;
    zeigeHinweis('Foto wird vorbereitet …', 10000);
    FOTO.verkleinern(datei).then(function (blob) {
      setzeFoto(blob);
      return FOTO.speichern(blob).then(function () {
        zeigeHinweis('Foto gespeichert. Es bleibt auf deinem Handy.');
      }, function () {
        zeigeHinweis('Foto ist da, konnte aber nicht dauerhaft gespeichert werden. Beim nächsten Öffnen bitte neu wählen.', 7000);
      });
    }, function () {
      zeigeHinweis('Dieses Bild konnte nicht gelesen werden. Bitte ein anderes Foto wählen.', 6000);
    });
  }
  function fotoEntfernen() {
    if (!confirm('Dein Foto aus der Haarprobe entfernen? In deiner Galerie bleibt es natürlich.')) return;
    FOTO.entfernen().catch(function () {});
    setzeFoto(null);
    zeigeHinweis('Foto entfernt');
  }

  // ---------- Ansichten ----------
  function zeichne() {
    var main = document.getElementById('inhalt');
    main.innerHTML = '';
    if (ansicht === 'detail' && K.frisur(detailId)) zeichneDetail(main);
    else if (ansicht === 'brauen') zeichneBrauen(main);
    else if (ansicht === 'favoriten') zeichneFavoriten(main);
    else if (ansicht === 'tipps') zeichneTipps(main);
    else { ansicht = 'frisuren'; zeichneKatalog(main); }
    var reiter = ansicht === 'detail' ? 'frisuren' : ansicht;
    Array.prototype.forEach.call(document.querySelectorAll('#leiste button'), function (b) {
      var an = b.getAttribute('data-ansicht') === reiter;
      b.classList.toggle('aktiv', an);
      if (an) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }

  function gehe(neu, id) {
    if (ansicht === 'frisuren') katalogScroll = window.scrollY;
    ansicht = neu; detailId = id || null;
    history.pushState({ ansicht: neu, id: detailId }, '');
    zeichne();
    window.scrollTo(0, neu === 'frisuren' ? katalogScroll : 0);
  }

  function ablauf() {
    var schritte = kannTeilen
      ? ['Foto einmal wählen (oben)', 'Frisur antippen', '„An Gemini schicken“ tippen und Gemini wählen', 'In Gemini auf Senden tippen']
      : ['Frisur antippen', '„Anweisung kopieren“', '„Gemini öffnen“, dein Foto dazu, Text einfügen', 'Senden'];
    return el('section', { 'class': 'ablauf' }, [
      el('h2', { text: 'So geht’s' }),
      el('ol', null, schritte.map(function (s) { return el('li', { text: s }); }))
    ]);
  }

  function sternKnopf(f, gross) {
    var an = L.istFavorit(zustand, f.id);
    return el('button', {
      type: 'button', 'class': 'stern' + (an ? ' an' : '') + (gross ? ' stern-gross' : ''),
      'aria-pressed': an ? 'true' : 'false',
      'aria-label': an ? f.name + ' aus Favoriten nehmen' : f.name + ' merken',
      onclick: function (e) {
        e.stopPropagation();
        var jetzt = L.favoritUmschalten(zustand, f.id);
        speichere();
        zeigeHinweis(jetzt ? 'Gemerkt in Favoriten' : 'Aus Favoriten genommen');
        var y = window.scrollY; zeichne(); window.scrollTo(0, y);
      }
    }, [an ? '★' : '☆', gross ? (an ? ' Gemerkt' : ' Merken') : null]);
  }

  function zeichneKatalog(main) {
    main.appendChild(ablauf());
    var filter = el('div', { 'class': 'filter', role: 'group', 'aria-label': 'Nach Länge filtern' },
      K.FILTER.map(function (fi) {
        var an = zustand.filter === fi.id;
        return el('button', {
          type: 'button', 'class': 'chip' + (an ? ' an' : ''), 'aria-pressed': an ? 'true' : 'false',
          onclick: function () { zustand.filter = fi.id; speichere(); zeichne(); }
        }, [fi.name]);
      }));
    main.appendChild(filter);
    var liste = K.FRISUREN.filter(function (f) { return K.imFilter(f, zustand.filter); });
    var raster = el('div', { 'class': 'raster' });
    liste.forEach(function (f) {
      var a = L.auswahl(zustand, f.id);
      raster.appendChild(el('div', { 'class': 'karte' }, [
        el('button', { type: 'button', 'class': 'karte-oeffnen', 'data-id': f.id, onclick: function () { gehe('detail', f.id); } }, [
          el('span', { 'class': 'skizze', html: K.frisurSvg(f, a.farbe, a.pony) }),
          el('span', { 'class': 'karte-name', text: f.name }),
          el('span', { 'class': 'karte-kurz', text: f.kurz }),
          el('span', { 'class': 'karte-laenge', text: K.LAENGEN[f.laenge].name })
        ]),
        sternKnopf(f, false)
      ]));
    });
    main.appendChild(raster);
    main.appendChild(el('p', { 'class': 'leise mitte', text: liste.length + ' Frisuren' }));
  }

  function farbfeld(fa, gewaehlt, beiKlick) {
    var fleck = el('span', { 'class': 'fleck' });
    if (fa.hex2) fleck.style.background = 'linear-gradient(' + fa.hex2 + ' 0 28%, ' + fa.hex + ' 52%)';
    else fleck.style.background = fa.hex;
    return el('button', {
      type: 'button', 'class': 'farbfeld' + (gewaehlt ? ' an' : ''), 'aria-pressed': gewaehlt ? 'true' : 'false',
      'data-farbe': fa.id, onclick: beiKlick
    }, [fleck, el('span', { 'class': 'farbname', text: fa.name })]);
  }

  function zeichneDetail(main) {
    var f = K.frisur(detailId), a = L.auswahl(zustand, f.id);
    function aendere(teil) {
      L.setzeAuswahl(zustand, f.id, teil); speichere();
      var y = window.scrollY; zeichne(); window.scrollTo(0, y);
    }
    main.appendChild(knopf('‹ Zurück zum Katalog', 'knopf-zurueck', function () { history.back(); }));
    main.appendChild(el('div', { 'class': 'detail-kopf' }, [
      el('div', { 'class': 'skizze gross', html: K.frisurSvg(f, a.farbe, a.pony) }),
      el('div', null, [
        el('h2', { text: f.name }),
        el('p', { text: f.kurz }),
        el('p', { 'class': 'leise', text: 'Länge: ' + K.LAENGEN[f.laenge].name }),
        sternKnopf(f, true)
      ])
    ]));

    // Haarfarbe
    var typisch = f.farben.map(K.farbe);
    var feld = el('section', { 'class': 'kasten' }, [
      el('h3', { text: 'Haarfarbe' }),
      el('p', { 'class': 'gewaehlt', text: 'Gewählt: ' + L.farbName(a.farbe) }),
      el('p', { 'class': 'leise', text: 'Passt typisch zu dieser Frisur:' }),
      el('div', { 'class': 'farben typisch' }, typisch.map(function (fa) {
        return farbfeld(fa, a.farbe === fa.id, function () { aendere({ farbe: fa.id }); });
      })),
      el('p', { 'class': 'leise', text: 'Alle Farben:' }),
      el('div', { 'class': 'farben' }, K.FARBEN.map(function (fa) {
        return farbfeld(fa, a.farbe === fa.id, function () { aendere({ farbe: fa.id }); });
      })),
      el('button', {
        type: 'button', 'class': 'knopf foto-farbe' + (a.farbe === 'foto' ? ' an' : ''), 'aria-pressed': a.farbe === 'foto' ? 'true' : 'false',
        onclick: function () { aendere({ farbe: 'foto' }); }
      }, ['Farbe wie auf meinem Foto lassen'])
    ]);
    main.appendChild(feld);

    // Pony
    main.appendChild(el('section', { 'class': 'kasten' }, [
      el('h3', { text: 'Pony' }),
      el('div', { 'class': 'umschalter', role: 'group', 'aria-label': 'Pony' }, L.ponyKnoepfe(f).map(function (p) {
        var an = a.pony === p.wahl || (p.wahl === 'vorgesehen' && a.pony === (f.pony ? 'mit' : 'ohne'));
        return el('button', {
          type: 'button', 'class': an ? 'an' : '', 'aria-pressed': an ? 'true' : 'false',
          onclick: function () { aendere({ pony: p.wahl }); }
        }, [p.name]);
      }))
    ]));

    // Anweisung
    var text = L.anweisungFrisur(f, a.farbe, a.pony);
    var vorbild = L.anweisungVorbild(f, a.farbe, a.pony);
    main.appendChild(el('section', { 'class': 'kasten anweisung' }, [
      el('h3', { text: 'Deine Anweisung für Gemini' }),
      el('p', { 'class': 'anweisungstext', id: 'anweisungstext', text: text }),
      geminiKnoepfe(text, L.NACHBESSERN_HAARE),
      el('details', { 'class': 'vorbild' }, [
        el('summary', { text: 'Mit Vorbildbild (zwei Bilder)' }),
        el('p', { text: 'Wenn du ein Bild einer Frisur hast, die dir gefällt: In Gemini zuerst dein Foto, dann das Vorbildbild hinzufügen und diesen Text einfügen. Das Vorbildbild musst du in Gemini selbst dazulegen.' }),
        el('p', { 'class': 'anweisungstext', text: vorbild }),
        knopf('Anweisung mit Vorbildbild kopieren', '', function () { kopiereMitMeldung(vorbild, 'Kopiert. In Gemini: Bild 1 du, Bild 2 Vorbild, Text einfügen.'); })
      ])
    ]));
  }

  function zeichneBrauen(main) {
    main.appendChild(el('h2', { 'class': 'titel', text: 'Augenbrauen' }));
    main.appendChild(el('p', { 'class': 'leise', text: 'Gleicher Weg wie bei den Frisuren. Es ändern sich nur die Augenbrauen.' }));
    K.BRAUEN.forEach(function (b) {
      var text = L.anweisungBraue(b);
      main.appendChild(el('section', { 'class': 'kasten braue', 'data-id': b.id }, [
        el('div', { 'class': 'skizze braue-skizze', html: K.braueSvg(b) }),
        el('h3', { text: b.name }),
        el('p', { text: b.kurz }),
        geminiKnoepfe(text, L.NACHBESSERN_BRAUEN),
        el('details', null, [el('summary', { text: 'Anweisung ansehen' }), el('p', { 'class': 'anweisungstext', text: text })])
      ]));
    });
  }

  function zeichneFavoriten(main) {
    main.appendChild(el('h2', { 'class': 'titel', text: 'Favoriten' }));
    if (!zustand.favoriten.length) {
      main.appendChild(el('p', { 'class': 'leer', text: 'Noch keine Frisur gemerkt. Tippe im Katalog auf den Stern ☆.' }));
      return;
    }
    main.appendChild(el('p', { 'class': 'leise', text: 'Zum Mitnehmen zum Perückenhändler.' }));
    var liste = L.favoritenText(zustand);
    var reihe = [knopf('Liste kopieren', 'knopf-haupt', function () {
      kopiereMitMeldung(liste, 'Liste kopiert. Zum Beispiel in WhatsApp einfügen.');
    })];
    if (kannTeilen) reihe.push(knopf('Liste teilen', '', function () {
      navigator.share({ title: 'Meine Wunschfrisuren', text: liste }).catch(function () {});
    }));
    main.appendChild(el('div', { 'class': 'knopfreihe' }, reihe));
    zustand.favoriten.forEach(function (id, i) {
      var f = K.frisur(id), a = L.auswahl(zustand, id);
      main.appendChild(el('section', { 'class': 'kasten favorit' }, [
        el('div', { 'class': 'skizze klein', html: K.frisurSvg(f, a.farbe, a.pony) }),
        el('div', { 'class': 'favorit-text' }, [
          el('h3', { text: (i + 1) + '. ' + f.name }),
          el('p', { text: K.LAENGEN[f.laenge].name + ', ' + L.ponyKurz(f, a.pony) }),
          el('p', { text: 'Farbe: ' + L.farbName(a.farbe) }),
          el('div', { 'class': 'knopfreihe' }, [
            knopf('Öffnen', 'knopf-klein', function () { gehe('detail', id); }),
            knopf('Nicht mehr merken', 'knopf-klein knopf-leise', function () {
              L.favoritUmschalten(zustand, id); speichere(); zeichne();
              zeigeHinweis('Aus Favoriten genommen');
            })
          ])
        ])
      ]));
    });
  }

  function abschnitt(titel, punkte, klasse) {
    return el('section', { 'class': 'kasten tipp ' + (klasse || '') }, [
      el('h3', { text: titel }),
      el('ul', null, punkte.map(function (p) { return el('li', { text: p }); }))
    ]);
  }

  function zeichneTipps(main) {
    main.appendChild(el('h2', { 'class': 'titel', text: 'Tipps' }));
    main.appendChild(ablauf());
    main.appendChild(abschnitt('Das richtige Foto', [
      'Gerade von vorn, Blick in die Kamera.',
      'Gleichmäßiges Tageslicht, zum Beispiel am Fenster, kein Blitz.',
      'Eigene Haare zurückgebunden, damit Gemini die Kopfform gut sieht.',
      'Ruhiger, heller Hintergrund.',
      'Nur dein Gesicht und die Schultern im Bild.'
    ]));
    main.appendChild(abschnitt('Gemini klug nutzen', [
      'Eine Frisur pro neuem Chat. Das gibt bessere Bilder und spart dein Kontingent.',
      'Ist das kostenlose Kontingent aufgebraucht, füllt es sich nach einigen Stunden wieder auf.',
      'Hat sich dein Gesicht verändert, im selben Chat „Nachbessern kopieren“ einfügen und senden.',
      'Ergebnis gefällt? Bild in Gemini lange drücken und speichern.'
    ]));
    main.appendChild(abschnitt('Datenschutz', [
      'In der Haarprobe bleibt dein Foto auf deinem Handy. Erst wenn du es an Gemini schickst, geht es zu Google.',
      'In Gemini unter „Aktivitäten“ den Verlauf abschalten oder einen vorübergehenden Chat nutzen.',
      'Kein Daumen hoch oder runter in Gemini tippen. Sonst können Menschen bei Google das Bild ansehen.',
      'Nur dein Gesicht im Bild: keine Kinder, keine Wohnung, keinen Ausweis.',
      'Die Haarprobe verkleinert dein Foto und entfernt dabei die Ortsdaten. Wenn du ein Foto direkt in Gemini hochlädst, nimm lieber ein Bildschirmfoto als die Originaldatei.',
      'Den Chat in Gemini danach löschen.'
    ]));
    main.appendChild(abschnitt('Vorsicht vor Abofallen', [
      'Frisuren-Apps im Play Store mit „gratis testen“ sind oft Abofallen: nach ein paar Tagen wird ein teures Abo fällig.',
      'Die Haarprobe kostet nichts und will nichts von dir.'
    ], 'warnung'));
    main.appendChild(abschnitt('Zum Schluss', [
      'Die Bilder sind eine Vorschau, kein Versprechen. Wie eine Perücke wirklich sitzt und sich anfühlt, zeigt nur die echte Anprobe beim Händler.',
      'Nimm deine Favoritenliste mit, dann weiß der Händler gleich, was dir gefällt.'
    ]));
  }

  // ---------- Start ----------
  document.getElementById('leiste').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-ansicht]');
    if (!b) return;
    var ziel = b.getAttribute('data-ansicht');
    if (ziel === ansicht) { window.scrollTo(0, 0); return; }
    gehe(ziel);
  });
  window.addEventListener('popstate', function (e) {
    var s = e.state || { ansicht: 'frisuren' };
    ansicht = s.ansicht || 'frisuren'; detailId = s.id || null;
    zeichne();
    window.scrollTo(0, ansicht === 'frisuren' ? katalogScroll : 0);
  });
  document.getElementById('foto-eingabe').addEventListener('change', fotoGewaehlt);
  document.getElementById('kopier-zu').addEventListener('click', function () {
    document.getElementById('kopierfenster').hidden = true;
  });

  history.replaceState({ ansicht: 'frisuren' }, '');
  zeichneFotoleiste();
  zeichne();
  FOTO.laden().then(function (blob) { if (blob) setzeFoto(blob); }, function () { /* keine Datenbank */ });

  // Hintergrundhelfer fuer das Arbeiten ohne Netz
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    var hatteSteuerung = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hatteSteuerung) zeigeHinweis('Neue Fassung geladen', 4000);
      hatteSteuerung = true;
    });
  }
})();
