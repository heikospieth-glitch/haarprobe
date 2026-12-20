/*
 * katalog.js - Frisuren, Haarfarben, Augenbrauen und die selbst gezeichneten
 * Skizzen (SVG) dazu. Keine fremden Bilder, alles hier gezeichnet.
 * Laeuft im Browser (window.Katalog) und in node (fuer test.js).
 */
(function (wurzel) {
  'use strict';

  // ---------- Laengen ----------
  var LAENGEN = {
    sehrkurz: { name: 'sehr kurz', text: 'sehr kurz, Ohren und Nacken frei' },
    kurz: { name: 'kurz', text: 'kurz, etwa bis zu den Ohren' },
    kinn: { name: 'kinnlang', text: 'kinnlang, die Spitzen auf Höhe des Kinns' },
    schulter: { name: 'schulterlang', text: 'schulterlang, die Spitzen berühren die Schultern' },
    lang: { name: 'lang', text: 'lang, deutlich über die Schultern bis zur Brust' }
  };

  // Filter oben im Katalog
  var FILTER = [
    { id: 'alle', name: 'Alle', laengen: null },
    { id: 'kurz', name: 'Sehr kurz und kurz', laengen: ['sehrkurz', 'kurz'] },
    { id: 'kinn', name: 'Kinnlang', laengen: ['kinn'] },
    { id: 'schulter', name: 'Schulterlang', laengen: ['schulter'] },
    { id: 'lang', name: 'Lang', laengen: ['lang'] }
  ];

  // ---------- Haarfarben ----------
  // Beschreibungen absichtlich genau: Gemini nimmt sonst gern ein mittleres Braun.
  var FARBEN = [
    { id: 'tiefschwarz', name: 'Tiefschwarz', hex: '#1c1715', text: 'tiefes, glänzendes Schwarz ohne Braunstich' },
    { id: 'espresso', name: 'Espresso', hex: '#2f201a', text: 'sehr dunkles, kühles Braun, fast schwarz, wie Espresso' },
    { id: 'schoko', name: 'Warmes Schokobraun', hex: '#4b2a1d', text: 'warmes, dunkles Schokobraun mit rötlichem Schimmer, deutlich dunkler als ein Mittelbraun' },
    { id: 'kastanie', name: 'Kastanie', hex: '#6b2e1e', text: 'sattes Kastanienbraun mit kräftigem rötlichem Glanz' },
    { id: 'mittelbraun', name: 'Mittelbraun', hex: '#6b4a33', text: 'natürliches Mittelbraun, weder rötlich noch aschig' },
    { id: 'hellbraun', name: 'Gräuliches Hellbraun', hex: '#8b7766', text: 'kühles, leicht gräuliches Hellbraun ohne Rotstich, wie Aschbraun' },
    { id: 'karamell', name: 'Karamell', hex: '#a66a3b', text: 'warmes Karamellbraun mit goldenen Reflexen' },
    { id: 'honigblond', name: 'Honigblond', hex: '#c08b4c', text: 'warmes, dunkles Honigblond mit goldenem Schimmer' },
    { id: 'goldblond', name: 'Goldblond', hex: '#d6aa5e', text: 'helles, sattes Goldblond, sonnig und warm' },
    { id: 'sandblond', name: 'Sandblond', hex: '#c8b08b', text: 'natürliches, leicht beiges Sandblond, weder gelb noch grau' },
    { id: 'aschblond', name: 'Aschblond', hex: '#b5a993', text: 'kühles Aschblond ohne Gelbstich, leicht gräulich' },
    { id: 'platin', name: 'Platinblond', hex: '#e7e0d1', text: 'sehr helles, fast weißes Platinblond ohne Gelbstich' },
    { id: 'kupfer', name: 'Kupfer', hex: '#b4542b', text: 'leuchtendes, warmes Kupferrot, kräftig und natürlich' },
    { id: 'rotbraun', name: 'Rotbraun', hex: '#7a3424', text: 'dunkles Rotbraun wie Mahagoni' },
    { id: 'silbergrau', name: 'Silbergrau', hex: '#b8b8b6', text: 'gleichmäßiges, glänzendes Silbergrau, gepflegt und edel' },
    { id: 'ansatz', name: 'Blond mit dunklem Ansatz', hex: '#cfa766', hex2: '#5a3f2e', text: 'warmes Blond mit einem etwa zwei bis drei Zentimeter breiten dunkelbraunen Ansatz, der weich ins Blond übergeht' }
  ];
  var FOTO_FARBE = { id: 'foto', name: 'Farbe wie auf meinem Foto', hex: null, text: '' };

  // ---------- Pony ----------
  var PONY_MIT = 'leichter, fransiger Pony, durch den die Stirn durchschimmert, nicht dicht und nicht schwer';
  var PONY_OHNE = 'ohne Pony, die Stirn bleibt frei, die vorderen Haare liegen locker aus dem Gesicht';
  var PONY_KEINER = 'kein Pony';

  // ---------- Frisuren ----------
  // form: v = Breite am Kopf, top = Scheitelhoehe, yb = Unterkante, wb = Breite unten,
  //       textur, unten (Schnittkante), ys = Unterkante der vorderen Straehnen,
  //       ohren = Ohren sichtbar, vorne = Form vorne (ohne Pony), ponyForm = Form mit Pony
  function F(nr, id, name, laenge, kurz, text, pony, farben, form, laengeText) {
    return { nr: nr, id: id, name: name, laenge: laenge, kurz: kurz, text: text, pony: pony,
      farben: farben, form: form, laengeText: laengeText || null };
  }

  var FRISUREN = [
    F(1, 'pixie-fransig', 'Pixie, fransig', 'sehrkurz', 'messergeschnitten, zerzaust',
      'fransiger Pixie-Kurzhaarschnitt, mit dem Messer geschnitten, zerzauste, strukturierte Spitzen, am Oberkopf etwas länger',
      'kurze, zerzauste Fransen in der Stirn, durch die die Stirn deutlich durchschimmert',
      ['platin', 'aschblond', 'espresso', 'tiefschwarz'],
      { v: 24, top: 27, yb: 70, wb: 21, textur: 'fransig', unten: 'fransig', ys: 64, ohren: true, vorne: 'keiner', ponyForm: 'kurzfransig' }),
    F(2, 'pixie-60er', 'Weicher Pixie im 60er-Stil', 'sehrkurz', 'weiche Konturen, leicht herausgewachsen',
      'weicher Pixie im Stil der 60er Jahre, runde, weiche Konturen, leicht herausgewachsen, etwas Fülle am Oberkopf, die Ohren halb bedeckt',
      'weicher, kurzer Pony, der leicht zur Seite fällt und durch den die Stirn durchschimmert',
      ['honigblond', 'mittelbraun'],
      { v: 26, top: 24, yb: 74, wb: 23, textur: 'glatt', unten: 'rund', ys: 66, ohren: true, vorne: 'keiner', ponyForm: 'weich' }),
    F(3, 'pixie-seitenpony', 'Pixie mit langem Seitenpony', 'kurz', 'klassischer Perückenschnitt, Pony schräg',
      'klassischer Pixie-Kurzhaarschnitt mit Fülle am Oberkopf, wie ein typischer Perückenschnitt, Nacken kurz',
      'langer, schräg zur Seite gekämmter Pony, der eine Augenbraue leicht streift',
      ['ansatz', 'silbergrau'],
      { v: 26, top: 23, yb: 74, wb: 23, textur: 'glatt', unten: 'gerade', ys: 66, ohren: true, vorne: 'keiner', ponyForm: 'seite' }),
    F(4, 'pixie-zurueck', 'Glatt zurückgekämmter Pixie', 'sehrkurz', 'Nasseffekt, elegant',
      'sehr kurzer Pixie, glatt nach hinten gekämmt mit glänzendem Nasseffekt, elegant und streng, die Stirn ganz frei',
      null,
      ['tiefschwarz', 'espresso'],
      { v: 23, top: 28, yb: 70, wb: 21, textur: 'glatt', unten: 'gerade', ys: 62, ohren: true, vorne: 'zurueck', ponyForm: 'fransig' }),
    F(5, 'bixie', 'Bixie', 'kurz', 'Bob trifft Pixie, gestuftes Deckhaar, längerer fransiger Nacken',
      'Bixie, eine Mischung aus Bob und Pixie: gestuftes, luftiges Deckhaar mit Volumen, seitlich etwa bis zur Mitte der Ohren, im Nacken länger und fransig',
      'leichter, fransiger Pony, durch den die Stirn durchschimmert',
      ['hellbraun', 'karamell'],
      { v: 25, top: 21, yb: 86, wb: 16, textur: 'fransig', unten: 'fransig', ys: 66, ohren: true, vorne: 'keiner', ponyForm: 'fransig' },
      'kurz, seitlich etwa ohrlang, im Nacken etwas länger'),
    F(6, 'mixie', 'Mixie', 'kurz', 'Pixie trifft Vokuhila, Nacken länger',
      'Mixie, eine Mischung aus Pixie und Vokuhila: Oberkopf und Seiten kurz und strukturiert, im Nacken deutlich länger mit fransigen Spitzen',
      'kurze, strukturierte Fransen in der Stirn, durch die die Stirn durchschimmert',
      ['kupfer', 'honigblond'],
      { v: 25, top: 24, yb: 94, wb: 15, textur: 'fransig', unten: 'fransig', ys: 66, ohren: true, vorne: 'keiner', ponyForm: 'kurzfransig' },
      'Oberkopf und Seiten kurz, im Nacken länger bis zum Hals'),
    F(7, 'shag-kurz', 'Kurzer Shag', 'kurz', 'ohrlang, stufig, wellig, lässig',
      'kurzer Shag, etwa ohrlang, stark gestuft mit vielen Stufen, leicht wellig, lässig und zerzaust',
      'fransiger Vorhangpony, in der Mitte geteilt, leicht und luftig, durch den die Stirn durchschimmert',
      ['karamell', 'hellbraun'],
      { v: 30, top: 21, yb: 82, wb: 30, bauch: 3, textur: 'wellig', unten: 'fransig', ys: 80, ohren: false, vorne: 'keiner', ponyForm: 'vorhang' }),
    F(8, 'locken-kurz', 'Kurze Locken', 'kurz', 'natürliche lockere Locken',
      'kurze, natürliche, lockere Locken, etwa ohrlang, voluminös und definiert',
      null,
      ['tiefschwarz', 'kastanie'],
      { v: 30, top: 20, yb: 80, wb: 27, textur: 'locken', unten: 'locken', ys: 76, ohren: false, vorne: 'keiner', ponyForm: 'fransig' }),
    F(9, 'french-bob', 'French Bob', 'kinn', 'gerade geschnitten, kurzer fransiger Pony',
      'French Bob, gerade geschnitten mit leicht unregelmäßigen Spitzen, etwas Bewegung, lässig und französisch',
      'kurzer, leichter, fransiger Pony, der über den Augenbrauen endet und durch den die Stirn deutlich durchschimmert, nicht dicht und nicht schwer',
      ['schoko', 'tiefschwarz'],
      { v: 27, top: 24, yb: 88, wb: 27, textur: 'glatt', unten: 'gerade', ys: 88, ohren: false, vorne: 'mittelscheitel', ponyForm: 'kurzfransig' }),
    F(10, 'box-bob', 'Box Bob, stumpf', 'kinn', 'kantig, glatt, gerade Linie',
      'stumpf geschnittener Box Bob, glatt, eine exakt gerade, kantige Schnittlinie ohne Stufen, viel Gewicht an den Spitzen',
      null,
      ['tiefschwarz', 'kupfer'],
      { v: 27, top: 24, yb: 89, wb: 30, textur: 'glatt', unten: 'gerade', ys: 89, ohren: false, vorne: 'mittelscheitel', ponyForm: 'gerade' }),
    F(11, 'stufenbob', 'Stufenbob', 'kinn', 'Stufen für Volumen',
      'gestufter Bob mit Stufen am Hinterkopf und an den Seiten für viel Volumen, die Spitzen leicht nach innen geföhnt',
      null,
      ['ansatz'],
      { v: 30, top: 21, yb: 87, wb: 27, textur: 'glatt', unten: 'fransig', ys: 86, ohren: false, vorne: 'seitenscheitel', ponyForm: 'fransig' }),
    F(12, 'italian-bob', 'Italian Bob', 'kinn', 'voluminös, weiche Kanten, bis Unterkiefer',
      'Italian Bob, voluminös und weich, mit weichen, abgerundeten Kanten, die Spitzen leicht eingedreht',
      null,
      ['espresso', 'honigblond'],
      { v: 31, top: 22, yb: 86, wb: 30, bauch: 3, textur: 'glatt', unten: 'rund', ys: 85, ohren: false, vorne: 'seitenscheitel', ponyForm: 'fransig' },
      'bis zum Unterkiefer'),
    F(13, 'wellen-bob', 'Wellen-Bob', 'kinn', 'lockere Wellen',
      'Bob mit lockeren, weichen Wellen, leicht zerzaust und natürlich',
      null,
      ['karamell', 'aschblond'],
      { v: 30, top: 23, yb: 89, wb: 30, textur: 'wellig', unten: 'rund', ys: 88, ohren: false, vorne: 'mittelscheitel', ponyForm: 'fransig' }),
    F(14, 'lob', 'Long Bob (Lob)', 'schulter', 'Kinn bis Schulter, wandelbar',
      'Long Bob, glatt mit leichter Bewegung, vorne einen Hauch länger als hinten',
      null,
      ['schoko', 'mittelbraun', 'karamell'],
      { v: 27, top: 24, yb: 100, wb: 30, textur: 'glatt', unten: 'gerade', ys: 100, ohren: false, vorne: 'mittelscheitel', ponyForm: 'fransig' },
      'zwischen Kinn und Schultern'),
    F(15, 'unsichtbare-stufen', 'Mittellang mit unsichtbaren Stufen', 'schulter', 'wirkt glatt, fällt locker',
      'mittellange Haare mit unsichtbaren, innen geschnittenen Stufen, die Oberfläche wirkt glatt und ruhig, die Haare fallen locker und leicht',
      null,
      ['hellbraun', 'honigblond'],
      { v: 27, top: 24, yb: 108, wb: 32, textur: 'glatt', unten: 'rund', ys: 106, ohren: false, vorne: 'seitenscheitel', ponyForm: 'fransig' }),
    F(16, 'shag-schulter', 'Schulterlanger Shag', 'schulter', 'stark gestuft, rockig',
      'schulterlanger Shag, stark gestuft mit vielen kurzen Stufen am Oberkopf, rockig, zerzaust und strukturiert',
      'fransiger Vorhangpony, in der Mitte geteilt, leicht und luftig, die Stirn schimmert durch',
      ['kupfer', 'honigblond'],
      { v: 31, top: 21, yb: 108, wb: 32, textur: 'wellig', unten: 'fransig', ys: 104, ohren: false, vorne: 'mittelscheitel', ponyForm: 'vorhang' }),
    F(17, 'mittellang-pony', 'Mittellang mit fransigem Pony', 'schulter', 'kurzer leichter Pony, französischer Stil',
      'mittellange, glatte Haare im französischen Stil, lässig und leicht, die Spitzen weich',
      'kurzer, leichter, fransiger Pony, durch den die Stirn durchschimmert, nicht dicht',
      ['mittelbraun', 'tiefschwarz'],
      { v: 27, top: 24, yb: 106, wb: 31, textur: 'glatt', unten: 'fransig', ys: 104, ohren: false, vorne: 'mittelscheitel', ponyForm: 'fransig' }),
    F(18, 'lockiger-lob', 'Lockiger Lob', 'schulter', 'Locken, wenig Stufen',
      'lockiger Long Bob mit definierten, natürlichen Locken, wenig Stufen, voll und rund geformt',
      null,
      ['kastanie', 'schoko'],
      { v: 33, top: 19, yb: 100, wb: 34, textur: 'locken', unten: 'locken', ys: 98, ohren: false, vorne: 'keiner', ponyForm: 'fransig' },
      'zwischen Kinn und Schultern'),
    F(19, 'butterfly', 'Butterfly Cut', 'lang', 'Stufen, die das Gesicht umrahmen',
      'Butterfly Cut, lange Haare mit vielen Stufen, kürzere Stufen umrahmen das Gesicht ab Kinnhöhe, viel Volumen und Schwung, die Spitzen leicht nach außen geföhnt',
      'lange, weiche Vorhangsträhnen, in der Mitte geteilt, die in die gesichtsumrahmenden Stufen übergehen',
      ['karamell', 'goldblond'],
      { v: 31, top: 21, yb: 126, wb: 34, textur: 'wellig', unten: 'aussen', ys: 92, ohren: false, vorne: 'mittelscheitel', ponyForm: 'vorhang' }),
    F(20, 'lang-glatt', 'Lang, glatt, Mittelscheitel', 'lang', 'glänzend, glatt',
      'lange, glatte, glänzende Haare mit exaktem Mittelscheitel, die Spitzen gerade und gepflegt',
      null,
      ['tiefschwarz', 'espresso'],
      { v: 26, top: 24, yb: 132, wb: 30, textur: 'glatt', unten: 'gerade', ys: 128, ohren: false, vorne: 'mittelscheitel', ponyForm: 'fransig' }),
    F(21, 'foehn-90er', '90er-Föhnfrisur', 'lang', 'viel Volumen, Spitzen nach außen',
      'voluminöse Föhnfrisur im Stil der 90er Jahre, große, rund geföhnte Wellen, viel Volumen am Ansatz, die Spitzen nach außen geschwungen',
      null,
      ['honigblond', 'karamell'],
      { v: 33, top: 18, yb: 122, wb: 36, bauch: 4, textur: 'wellig', unten: 'aussen', ys: 110, ohren: false, vorne: 'seitenscheitel', ponyForm: 'fransig' }),
    F(22, 'laessige-wellen', 'Lässige Wellen', 'lang', 'luftgetrocknete Strandwellen',
      'lange, lässige Strandwellen, wie an der Luft getrocknet, locker und natürlich, leicht zerzaust',
      null,
      ['sandblond', 'hellbraun'],
      { v: 29, top: 23, yb: 130, wb: 33, textur: 'wellig', unten: 'fransig', ys: 124, ohren: false, vorne: 'mittelscheitel', ponyForm: 'fransig' }),
    F(23, 'locken-80er', 'Lange Locken im 80er-Look', 'lang', 'springende Locken',
      'lange, voluminöse, springende Locken im Stil der 80er Jahre, viel Fülle vom Ansatz bis in die Spitzen',
      null,
      ['rotbraun', 'espresso'],
      { v: 36, top: 16, yb: 126, wb: 40, textur: 'locken', unten: 'locken', ys: 116, ohren: false, vorne: 'keiner', ponyForm: 'fransig' }),
    F(24, 'vorhangpony', 'Lang mit Vorhangpony', 'lang', 'Pony in der Mitte geteilt',
      'lange, weiche Haare mit leichten Stufen, die Spitzen sanft nach innen',
      'Vorhangpony, in der Mitte geteilt, die beiden Seiten fallen bogenförmig bis zu den Wangenknochen, leicht und luftig',
      ['mittelbraun', 'goldblond'],
      { v: 28, top: 23, yb: 128, wb: 32, textur: 'glatt', unten: 'rund', ys: 120, ohren: false, vorne: 'mittelscheitel', ponyForm: 'vorhang' }),
    F(25, 'stumpfer-pony', 'Lang mit stumpfem Pony', 'lang', 'gerader dichter Pony',
      'lange, glatte Haare, unten gerade geschnitten',
      'gerader, dichter, stumpf geschnittener Pony, der knapp die Augenbrauen berührt',
      ['tiefschwarz', 'kupfer'],
      { v: 27, top: 24, yb: 130, wb: 31, textur: 'glatt', unten: 'gerade', ys: 126, ohren: false, vorne: 'mittelscheitel', ponyForm: 'gerade' }),
    F(26, 'seitenscheitel', 'Lang mit Seitenscheitel', 'lang', 'schwungvoll zur Seite, 90er-Model-Stil',
      'lange Haare mit tiefem Seitenscheitel, schwungvoll zur Seite fallend, viel Volumen und Glanz im Stil der Models der 90er Jahre',
      null,
      ['schoko', 'honigblond'],
      { v: 30, top: 20, yb: 126, wb: 34, textur: 'wellig', unten: 'rund', ys: 120, ohren: false, vorne: 'seitenscheitel', ponyForm: 'fransig' })
  ];

  // ---------- Augenbrauen ----------
  // punkte: [u (0 innen bis 1 aussen), Oberkante y, Dicke, eckig]
  function B(nr, id, name, kurz, text, punkte, extra) {
    return { nr: nr, id: id, name: name, kurz: kurz, text: text, punkte: punkte, extra: extra || {} };
  }
  var BRAUEN = [
    B(1, 'natuerlich', 'Natürlich weich', 'mittelbreit, sanft auslaufend, wenig betont',
      'natürlich weiche Augenbrauen, mittelbreit, sanft auslaufend, mit sichtbaren einzelnen Härchen, wenig betont',
      [[0, 24, 5], [0.35, 20, 5], [0.65, 19.5, 4], [1, 23, 1.5]]),
    B(2, 'gerade', 'Gerade Braue', 'fast waagerecht, wirkt jünger und weicher',
      'gerade, fast waagerechte Augenbrauen mit nur ganz leichtem Bogen, gleichmäßig breit, das wirkt jung und weich',
      [[0, 23, 5], [0.5, 21.5, 4.6], [0.85, 21.5, 3], [1, 22.5, 1.5]]),
    B(3, 'sanft', 'Sanft geschwungen', 'weicher Bogen, passt fast jedem Gesicht',
      'sanft geschwungene Augenbrauen mit weichem, rundem Bogen, mittelbreit, zum Ende hin schmaler werdend',
      [[0, 25, 5], [0.4, 19.5, 4.6], [0.7, 18.5, 3.5], [1, 23, 1.2]]),
    B(4, 'hoher-bogen', 'Hoher Bogen', 'markant, hebt das Auge',
      'Augenbrauen mit hohem, deutlichem Bogen, der höchste Punkt etwa über dem äußeren Rand der Iris, markant und gepflegt, das Auge wirkt größer und offener',
      [[0, 26, 4.6], [0.45, 16, 4], [0.65, 15.5, 3], [1, 24, 1]]),
    B(5, 'kantig', 'Kantig', 'Knick im äußeren Drittel, streckt ein rundes Gesicht',
      'kantige Augenbrauen mit klarem Knick im äußeren Drittel, innen kräftig, nach dem Knick schräg und schmal auslaufend',
      [[0, 25, 5], [0.62, 16.5, 4.4, true], [1, 25, 1.2]]),
    B(6, 'buschig', 'Buschig gebürstet', 'voll, Härchen nach oben gebürstet',
      'volle, buschige Augenbrauen, die Härchen nach oben gebürstet wie mit Augenbrauengel, natürlich und etwas wild',
      [[0, 23, 7.5], [0.4, 18.5, 7], [0.7, 18, 6], [1, 22, 2.5]], { haerchen: true }),
    B(7, 'schmal-90er', 'Schmale 90er-Braue', 'sehr schmal, fein gezupft',
      'sehr schmale, dünne Augenbrauen im Stil der 90er Jahre, fein gezupft, mit deutlichem Bogen',
      [[0, 23, 2.2], [0.4, 18.5, 1.9], [0.7, 18.5, 1.4], [1, 23, 0.6]]),
    B(8, 'kurz', 'Kurze Braue', 'äußeres Ende gekürzt',
      'kürzere Augenbrauen, das äußere Ende hört früher auf, etwa über dem äußeren Augenwinkel, natürliche Breite',
      [[0, 24, 5], [0.35, 20, 4.6], [0.72, 20.5, 2]]),
    B(9, 'gebleicht', 'Gebleichte Braue', 'aufgehellt, fast unsichtbar',
      'aufgehellte, fast unsichtbare Augenbrauen in sehr hellem Blond, die Form natürlich wie im Original, modischer Laufstegstil',
      [[0, 24, 5], [0.35, 20, 5], [0.65, 19.5, 4], [1, 23, 1.5]], { gebleicht: true })
  ];

  // ---------- Hilfen ----------
  function finde(liste, id) {
    for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i];
    return null;
  }
  function frisur(id) { return finde(FRISUREN, id); }
  function farbe(id) { return id === 'foto' ? FOTO_FARBE : finde(FARBEN, id); }
  function braue(id) { return finde(BRAUEN, id); }

  function imFilter(f, filterId) {
    var fi = finde(FILTER, filterId);
    if (!fi || !fi.laengen) return true;
    return fi.laengen.indexOf(f.laenge) >= 0;
  }

  // ---------- Zeichnen ----------
  function z(n) { return Math.round(n * 10) / 10; }
  function P(x, y, s) { return { x: x, y: y, s: !!s }; }

  // Glatter geschlossener Pfad durch alle Punkte; Punkte mit s=true sind Ecken.
  function pfad(pk) {
    var n = pk.length, d = 'M' + z(pk[0].x) + ' ' + z(pk[0].y);
    for (var i = 0; i < n; i++) {
      var p0 = pk[(i - 1 + n) % n], p1 = pk[i], p2 = pk[(i + 1) % n], p3 = pk[(i + 2) % n];
      var c1 = p1.s ? p1 : { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
      var c2 = p2.s ? p2 : { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
      d += ' C' + z(c1.x) + ' ' + z(c1.y) + ' ' + z(c2.x) + ' ' + z(c2.y) + ' ' + z(p2.x) + ' ' + z(p2.y);
    }
    return d + 'Z';
  }

  var MX = 60; // Mitte
  function gesichtX(y) { // halbe Gesichtsbreite auf Hoehe y (Ellipse um 60/60, 21 x 27)
    var t = (y - 60) / 27;
    return t >= 1 ? 0 : 21 * Math.sqrt(1 - t * t);
  }

  // Scheitelbogen: rechte Haelfte von oben Mitte bis seitlich auf Hoehe 58
  function scheitel(form) {
    var r = [], schritte = form.textur === 'locken' ? 8 : 5;
    for (var k = 0; k <= schritte; k++) {
      var w = (-90 + k * 90 / schritte) * Math.PI / 180;
      var dick = (form.textur === 'locken' && k % 2 === 1 && k < schritte) ? 3 : 0;
      r.push(P((form.v + dick) * Math.cos(w), 58 + (58 - form.top + dick) * Math.sin(w)));
    }
    r[0].x = 0;
    return r;
  }

  function seitenX(form, y) { // Aussenlinie ohne Struktur
    var t = (y - 58) / (form.yb - 58);
    if (t < 0) t = 0; if (t > 1) t = 1;
    return form.v + (form.wb - form.v) * t + (form.bauch || 1.5) * Math.sin(Math.PI * t);
  }

  function hinterhaar(form) {
    var r = scheitel(form);
    var m = Math.max(3, Math.round((form.yb - 58) / 7));
    for (var j = 1; j <= m; j++) {
      var t = j / m, y = 58 + (form.yb - 58) * t, x = seitenX(form, y);
      if (j < m) {
        if (form.textur === 'wellig') x += 2.2 * Math.sin((y - 58) / 8 * Math.PI);
        if (form.textur === 'locken') x += (j % 2 ? 3.5 : 0);
        if (form.textur === 'fransig' && t > 0.45) x += (j % 2 ? 2.5 : -1);
      }
      r.push(P(x, y, j === m && (form.unten === 'gerade' || form.unten === 'fransig')));
    }
    var wb = form.wb, yb = form.yb, xs;
    if (form.unten === 'gerade') {
      r.push(P(wb * 0.5, yb + 0.6), P(0, yb + 0.8));
    } else if (form.unten === 'rund') {
      r.push(P(wb * 0.6, yb + 3), P(0, yb + 4));
    } else if (form.unten === 'fransig') {
      var hoch = true;
      for (xs = wb - 3.5; xs > 1; xs -= 3.5) { r.push(P(xs, hoch ? yb - 5 : yb + 1, true)); hoch = !hoch; }
      r.push(P(0, yb, true));
    } else if (form.unten === 'locken') {
      var b = true;
      for (xs = wb - 4.5; xs > 1; xs -= 4.5) { r.push(P(xs, b ? yb + 3 : yb - 1)); b = !b; }
      r.push(P(0, yb + 2));
    } else if (form.unten === 'aussen') {
      r[r.length - 1].y = yb - 4;
      r.push(P(wb + 8, yb - 9, true), P(wb - 4, yb + 1), P(wb * 0.4, yb + 1.5), P(0, yb + 1.5));
    }
    return spiegeln(r);
  }

  // rechte Haelfte (von oben Mitte bis unten Mitte) zu ganzem Umriss
  function spiegeln(r) {
    var ganz = r.map(function (p) { return P(MX + p.x, p.y, p.s); });
    for (var i = r.length - 2; i >= 1; i--) ganz.push(P(MX - r[i].x, r[i].y, r[i].s));
    return ganz;
  }

  // Ponyformen: Innenkante von rechts nach links (x relativ zur Mitte)
  function ponyKante(art) {
    var k = [], x, an;
    switch (art) {
      case 'zurueck':
        return [P(18, 47), P(12, 38), P(4, 35), P(-4, 35), P(-12, 38), P(-18, 47)];
      case 'mittelscheitel':
        return [P(18, 48), P(10, 40), P(1, 36, true), P(-1, 36, true), P(-10, 40), P(-18, 48)];
      case 'seitenscheitel':
        return [P(19, 54), P(13, 45), P(3, 40), P(-6, 37, true), P(-11, 39), P(-17, 46)];
      case 'gerade':
        return [P(19.5, 53, true), P(10, 53), P(0, 53), P(-10, 53), P(-19.5, 53, true)];
      case 'weich':
        return [P(19, 50), P(10, 45.5), P(0, 44), P(-10, 43), P(-18, 46)];
      case 'seite':
        return [P(19.5, 58), P(14, 53), P(6, 47), P(-4, 42), P(-12, 39), P(-18, 45)];
      case 'vorhang':
        return [P(19.5, 60), P(14, 51), P(7, 43), P(1.2, 37.5, true), P(-1.2, 37.5, true), P(-7, 43), P(-14, 51), P(-19.5, 60)];
      case 'fransig':
      case 'kurzfransig':
        var unten = art === 'fransig' ? 50 : 46, oben = art === 'fransig' ? 41 : 40;
        an = true;
        k.push(P(19.5, 52));
        for (x = 16.5; x > -17; x -= 3) { k.push(P(x, an ? unten - Math.abs(x) * 0.12 : oben, true)); an = !an; }
        k.push(P(-19.5, 52));
        return k;
      default: // keiner
        return [P(18, 47), P(12, 40), P(4, 37), P(-4, 37), P(-12, 40), P(-18, 47)];
    }
  }

  function vorderhaar(form, art) {
    var r = scheitel(form);
    var ys = form.ys, aussen = form.ohren ? gesichtX(ys) + 1.5 : seitenX(form, ys) - 0.5;
    if (form.ohren) {
      // kurze Koteletten: aussen am Kopf entlang
      r.push(P(form.v - 1, 56), P(aussen, ys, true));
    } else {
      r.push(P(seitenX(form, (58 + ys) / 2) - 0.5, (58 + ys) / 2), P(aussen, ys, true));
    }
    // Innenkante von unten nach oben
    var innen = [], y;
    if (ys > 88) {
      innen.push(P(12.5, ys, true), P(12, 92), P(13.5, 80));
    } else {
      innen.push(P(Math.max(gesichtX(ys) - 2.5, 6), ys, true));
    }
    for (y = Math.min(ys, 80) - 8; y > 54; y -= 8) innen.push(P(gesichtX(y) - 2, y));
    r = r.concat(innen);
    var kante = ponyKante(art);
    var ganz = r.map(function (p) { return P(MX + p.x, p.y, p.s); });
    kante.forEach(function (p) { ganz.push(P(MX + p.x, p.y, p.s)); });
    for (var i = r.length - 1; i >= 1; i--) ganz.push(P(MX - r[i].x, r[i].y, r[i].s));
    // Innenkante (Gesichtsrand und Pony) fuer die Randlinie
    var kanteInnen = innen.map(function (p) { return P(MX + p.x, p.y, p.s); });
    kante.forEach(function (p) { kanteInnen.push(P(MX + p.x, p.y, p.s)); });
    for (i = innen.length - 1; i >= 0; i--) kanteInnen.push(P(MX - innen[i].x, innen[i].y, innen[i].s));
    return { umriss: ganz, innen: kanteInnen };
  }

  // offener glatter Pfad (fuer Randlinien)
  function pfadOffen(pk) {
    var n = pk.length, d = 'M' + z(pk[0].x) + ' ' + z(pk[0].y);
    for (var i = 0; i < n - 1; i++) {
      var p0 = pk[Math.max(i - 1, 0)], p1 = pk[i], p2 = pk[i + 1], p3 = pk[Math.min(i + 2, n - 1)];
      var c1 = p1.s ? p1 : { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
      var c2 = p2.s ? p2 : { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
      d += ' C' + z(c1.x) + ' ' + z(c1.y) + ' ' + z(c2.x) + ' ' + z(c2.y) + ' ' + z(p2.x) + ' ' + z(p2.y);
    }
    return d;
  }

  function dunkler(hex, anteil) {
    var n = parseInt(hex.slice(1), 16);
    var rr = (n >> 16) & 255, gg = (n >> 8) & 255, bb = n & 255;
    function m(c) { return Math.round(c * (1 - anteil)); }
    return '#' + ((1 << 24) + (m(rr) << 16) + (m(gg) << 8) + m(bb)).toString(16).slice(1);
  }

  var zaehler = 0;
  var HAUT = '#f3ddcb', HAUT_RAND = '#d8bba6', KLEID = '#e9d9cf', ZUEGE = '#7b6258';
  var NEUTRAL = '#6d5244';

  // Skizze einer Frisur. farbeId darf 'foto' oder leer sein (dann neutrales Braun).
  // ponyWahl: 'vorgesehen' | 'mit' | 'ohne'
  function frisurSvg(f, farbeId, ponyWahl) {
    if (typeof f === 'string') f = frisur(f);
    var fa = farbe(farbeId) || farbe(f.farben[0]);
    var hex = (fa && fa.hex) || NEUTRAL;
    var form = f.form;
    var art = form.vorne;
    var hatPony = !!f.pony;
    if (ponyWahl === 'mit') hatPony = true;
    if (ponyWahl === 'ohne') hatPony = false;
    if (hatPony) art = f.pony ? form.ponyForm : 'fransig';
    else if (f.pony) art = form.vorne;

    var id = 'hp' + (++zaehler);
    var fuellung = hex, defs = '';
    if (fa && fa.hex2) {
      defs = '<defs><linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="16" x2="0" y2="140">' +
        '<stop offset="0" stop-color="' + fa.hex2 + '"/><stop offset="0.16" stop-color="' + fa.hex2 + '"/>' +
        '<stop offset="0.3" stop-color="' + hex + '"/><stop offset="1" stop-color="' + hex + '"/></linearGradient></defs>';
      fuellung = 'url(#' + id + ')';
    }
    var rand = dunkler(fa && fa.hex2 ? fa.hex2 : hex, 0.3);
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" role="img" aria-label="Skizze ' + f.name + '">' + defs;
    // Schultern
    s += '<path d="M8 140 C12 113 34 104 60 104 C86 104 108 113 112 140 Z" fill="' + KLEID + '"/>';
    // Hinterhaar
    s += '<path d="' + pfad(hinterhaar(form)) + '" fill="' + fuellung + '" stroke="' + rand + '" stroke-width="0.8" stroke-linejoin="round"/>';
    // Hals
    s += '<path d="M51 80 L51 101 Q60 108 69 101 L69 80 Z" fill="' + HAUT + '"/>';
    s += '<path d="M51 96 Q60 103 69 96" fill="none" stroke="' + HAUT_RAND + '" stroke-width="0.6"/>';
    // Gesicht
    s += '<ellipse cx="60" cy="60" rx="21" ry="27" fill="' + HAUT + '" stroke="' + HAUT_RAND + '" stroke-width="0.8"/>';
    // Gesichtszuege, schlicht
    s += '<path d="M49 57.5 Q52.5 55.8 56 57.3 M64 57.3 Q67.5 55.8 71 57.5" fill="none" stroke="' + ZUEGE + '" stroke-width="1" stroke-linecap="round"/>';
    s += '<ellipse cx="52.5" cy="62" rx="2" ry="1.4" fill="' + ZUEGE + '"/><ellipse cx="67.5" cy="62" rx="2" ry="1.4" fill="' + ZUEGE + '"/>';
    s += '<path d="M60 64 Q58.6 70 60.8 71" fill="none" stroke="' + HAUT_RAND + '" stroke-width="0.9" stroke-linecap="round"/>';
    s += '<path d="M55.5 77 Q60 79.6 64.5 77" fill="none" stroke="#c98b7f" stroke-width="1.3" stroke-linecap="round"/>';
    // Vorderhaar
    var vh = vorderhaar(form, art);
    s += '<path d="' + pfad(vh.umriss) + '" fill="' + fuellung + '"/>';
    s += '<path d="' + pfadOffen(vh.innen) + '" fill="none" stroke="' + rand + '" stroke-width="0.8" stroke-linejoin="round"/>';
    // Linien fuer Scheitel und Kaemmrichtung
    var linie = 'fill="none" stroke="' + rand + '" stroke-width="0.8" stroke-linecap="round" opacity="0.55"';
    if (art === 'mittelscheitel' || art === 'vorhang') s += '<path d="M60 ' + (art === 'vorhang' ? 38 : 36.5) + ' L60 ' + (form.top + 4) + '" ' + linie + '/>';
    if (art === 'seitenscheitel') s += '<path d="M54 37.5 Q55 ' + (form.top + 10) + ' 56 ' + (form.top + 4) + '" ' + linie + '/>';
    if (art === 'zurueck') s += '<path d="M50 39 Q52 30 56 ' + (form.top + 2) + ' M60 36 L60 ' + (form.top + 1) + ' M70 39 Q68 30 64 ' + (form.top + 2) + '" ' + linie + '/>';
    // Ohren bei kurzen Schnitten
    if (form.ohren) {
      s += '<ellipse cx="38.6" cy="63" rx="3.2" ry="5.6" fill="' + HAUT + '" stroke="' + HAUT_RAND + '" stroke-width="0.7"/>';
      s += '<ellipse cx="81.4" cy="63" rx="3.2" ry="5.6" fill="' + HAUT + '" stroke="' + HAUT_RAND + '" stroke-width="0.7"/>';
    }
    return s + '</svg>';
  }

  // Skizze einer Augenbrauenform: zwei Augen mit Brauen
  function braueSvg(b) {
    if (typeof b === 'string') b = braue(b);
    var innenX = 50, aussenX = 16; // linkes Auge, Braue von innen nach aussen
    var oben = [], unten = [];
    b.punkte.forEach(function (p) {
      var x = innenX + (aussenX - innenX) * p[0];
      oben.push(P(x, p[1], !!p[3]));
      unten.unshift(P(x, p[1] + p[2], !!p[3]));
    });
    oben[0].s = true; unten[unten.length - 1].s = true;
    var umriss = oben.concat(unten);
    var farbeB = b.extra.gebleicht ? '#e3cfae' : '#5b4033';
    var braueD = pfad(umriss);
    var haar = '';
    if (b.extra.haerchen) {
      for (var i = 0; i < 9; i++) {
        var u = 0.08 + i * 0.1, x = innenX + (aussenX - innenX) * u, y0 = 19 + Math.abs(u - 0.45) * 8;
        haar += '<path d="M' + z(x) + ' ' + z(y0 + 6) + ' L' + z(x - 1.2) + ' ' + z(y0 - 1.5) + '" stroke="#5b4033" stroke-width="0.9" stroke-linecap="round"/>';
      }
    }
    var auge = '<path d="M20 40 Q33 30 46 40 Q33 47 20 40 Z" fill="#fff" stroke="#8a6f64" stroke-width="1"/>' +
      '<circle cx="33" cy="39" r="4.6" fill="#7a6150"/><circle cx="33" cy="39" r="2" fill="#2d2420"/>' +
      '<path d="M20 40 Q33 30 46 40" fill="none" stroke="#3a2c26" stroke-width="1.6" stroke-linecap="round"/>';
    var seite = '<g>' + auge + '<path d="' + braueD + '" fill="' + farbeB + '"' + (b.extra.gebleicht ? ' stroke="#cdb28a" stroke-width="0.6"' : '') + '/>' + haar + '</g>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 56" role="img" aria-label="Skizze ' + b.name + '">' +
      '<rect x="0" y="0" width="132" height="56" rx="10" fill="' + HAUT + '"/>' +
      '<g transform="translate(-2 0)">' + seite + '</g>' +
      '<g transform="translate(134 0) scale(-1 1)">' + seite + '</g>' +
      '<path d="M66 30 Q63 44 66 50" fill="none" stroke="' + HAUT_RAND + '" stroke-width="1"/>' +
      '</svg>';
  }

  var Katalog = {
    LAENGEN: LAENGEN, FILTER: FILTER, FARBEN: FARBEN, FOTO_FARBE: FOTO_FARBE, FRISUREN: FRISUREN, BRAUEN: BRAUEN,
    PONY_MIT: PONY_MIT, PONY_OHNE: PONY_OHNE, PONY_KEINER: PONY_KEINER,
    frisur: frisur, farbe: farbe, braue: braue, imFilter: imFilter,
    frisurSvg: frisurSvg, braueSvg: braueSvg, dunkler: dunkler
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Katalog;
  else wurzel.Katalog = Katalog;
})(this);
