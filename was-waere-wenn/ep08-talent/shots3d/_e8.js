// Folge 8: alle Requisiten (Vorsatz e8_). Wird von _h.js geladen; Kapitel rufen nur _h.js auf. Zeichnungen: _e8_haende.js (Haende gross, Zaehlwerk, Haendedruck,
// Chip), _e8_welt.js (Dinge in der Welt), _e8_bild.js (Einzelbilder, Heft, Koepfe von oben). Neue Requisiten bitte dort am ENDE anhaengen, nichts Bestehendes aendern.
//
// Zwei Massstaebe:  WELT = 400 Einheiten je Meter:   k.prop('e8_stuhl', { welt: [1.0, 2.4, 0], blick: -90 })          Ursprung am Boden bzw. an der genannten Stelle
//                   BILD = Bildpunkte, Bildmitte:    H.voll(k, 'e8_heft', { seite: 'baelle', u: [[0, 0], [2, 1]] })     jeder Zahlenwert darf eine Kurve sein
//                   an der Hand:                     H.A(k, 'du14', p, b, { hold: { R: H.halt('du14', 'e8_tuete') } })   R/L = Seite im Rig, siehe Kopf von _h.js (H.RE = rechte Hand)
//
// ---------- BILD ----------
// e8_haende        lieber ueber H.finger(k, { wer, kante, n, dazu, zaehler }). Werte: wer 'edda' | 'du', kante 'tisch' 'treppe' 'zaun' 'rummel' 'bande' 'bank' 'gondel' 'stange' 'luft' 'offen',
//                  n 0..10 (auch 8.4) oder auf: [10 Werte 0..1], dazu (Finger des anderen), dazuWer, fest 0..1 (bei zehn von selbst 1), grau 1 (rechte Hand), offen 1 (bei 0: Handflaechen),
//                  schwebt 1 (eine Hand ueber der leeren Kante), leine 1 (nur 'offen'), scheibe 1 (beschlagenes Fenster), gesicht 'edda' + gesichtO { emo, look, x, y, r, weich } (nur Kante 'luft': Gesicht unscharf zwischen den Haenden), licht, nah 1..3 (Budendach),
//                  zaehler Zahl | [alt, neu, 0..1], zaehler2 (zwei Kaesten, orange und petrol), ruck
// e8_zaehler       n Zahl | [alt, neu, 0..1], wer 'edda' (Rand orange) | 'du' (petrol), ruck
// e8_haendedruck   lieber ueber H.druck. links, rechts (Namen aus WER), geber 'links' | 'rechts', talent, zu 0 offen .. 1 gedrueckt, schuettel 0..2, punkt 0..1 (Flug), leucht 0..1, grau 0..1 (Geberhand),
//                  grauAnder, nur 'links' | 'rechts' (eine flach hingehaltene Hand), grund 'tag' 'morgen' 'nachmittag' 'abend' 'stadion' 'kueche' 'petrol' 'stadt', lichter 0..1
// e8_punkt         talent, s2, deck      e8_hand  wer, grau, art 'innen' | 'rahmen' (am Tuerrahmen), talent + leucht, kruemel 0..1, links, grund
// e8_chip          wer, licht 'tag' | 'nacht', glanz 0..1;   klein: 1, r: 20  nur der Chip (WELT)
// e8_regel         phase 'geben' | 'gabel' | 'links' | 'eine' | 'zurueck' | 'nacht', u 0..1
// e8_schloss       art 'fahrrad' | 'schwein' | 'schrank' | 'hebel', u 0..1 (Gabel hinein, Klick bei .45, auf)
// e8_heft          seite 'liste' | '53' | 'baelle' | 'kreis' | 'elf' | 'zwoelf' | 'leer' (Do), u 0..1 (malt sich), blatt 0..1 (naechste Seite), daumen 0..1, stift 1
// e8_sofa          phase 'sitze' | 'fussball' | 'pizza' | 'blase' | 'klaps' | 'weiter', u 0..1      e8_gedanke  art 'brandt' | 'mandel', auf 0..1
// e8_basteln       art 'schleife' (lila) | 'hund' (gelb), u 0..1       e8_fuesse  krall 0..1      e8_schuhe  u 0..1       e8_bart  u 0..1 (.5 = Zunge)
// e8_busfenster    salz 0..1 (Fahrer reicht es nach hinten), tipp 0..1     e8_heck  Rahmen der Heckscheibe, liegt ueber dem Bild
// e8_suchbild      u 0..1 (vier gruene Linien nacheinander)            e8_stuhlzettel  (ohne Werte)
// e8_koepfe        ein Kopf von oben, Radius 100: wer 'mama' 'polizist' 'feuerwehr' 'brandt' 'opa' 'becker' 'koschel' | 0..23, tuete 0..1, arme 0..1 (fuchtelt), lauf 1; Menge und Kreis macht H.kreis
// e8_schuhspitzen  Gondelboden mit gelber Kante und Eddas Schuhspitzen unten im Bild, liegt ueber OB
// ---------- WELT, gross ----------
// e8_gondel        teil 'hinten' | 'vorn' (Insassen dazwischen, macht H.gondel), f Farbe, buegel 0..1, lampe 'gruen' | 'rot', schleife 1 (Montag)     Ursprung Boden der Gondel, Halbmesser 1,25 m
// e8_bus           auf 0..1 (Tuer), leute [5 Namen], lpose [{ emo, arms }], fahrer, innen Name in der Tuer, v m/s, nacht      9 m, Front bei +4,5 m, Fahrt nach rechts, flip dreht
// e8_auto          nr 0..4 (Farben) oder f, fahrer, fpose, hup [t, ...], v, bremst, lampen      4,3 m, Front +2,1 m, Fahrt nach rechts
// e8_feuerwehr     blau 1 (Blaulicht), v, fahrer      5,6 m, Fahrt nach links mit flip
// e8_stuhl         (Wartezimmer, sitzhoehe .45)  f Farbe      e8_campingstuhl  f     e8_kiste  f, offen     e8_eimer  um 1 (umgedreht, .34 m hoch)     e8_tuerblatt  auf 0..90, f
// e8_menge         gemaltes Menschenband: breite m, reihen, saat, art 'jacken' | 'schule'      e8_laub  art 'haufen' (kopf 1 = Loch fuer den Kopf) | 'blatt' | 'reihe' (sechs sortierte Haeufchen), u 0..1
// ---------- WELT, klein und in der Hand ----------
// e8_gabel e8_schluessel e8_massband (art 'rolle' | 'aus' laenge m | 'boden' laenge m, schraeg) e8_band (laenge m, flatter) e8_schleife (gr 1..4) e8_paket (art 'glatt' | 'knitter' | 'winzig', f)
// e8_eingepackt (Ben, huepft; huepf 0..1, blick) e8_heftzu e8_tuete e8_mandeln (n, t0: Regen) e8_lampe (farbe, an) e8_schraube (wer 'renate' | 'doris', lose) e8_thermoskanne (dampf) e8_beil
// e8_ballonhund (beine 4 | 5, leine m, f) e8_pflaster e8_geige (bogen -1..1) e8_geigenkasten e8_bohrmaschine (an) e8_aktentasche e8_taschentuch e8_schraubenschluessel e8_ball e8_pommes (leucht)
// e8_handschuh (grau) e8_kuchen (art 'hell' | 'verbrannt' | 'schnitt') e8_ei (becher 1) e8_lappen e8_papierhut e8_teller (kekse n) e8_kanne e8_brot e8_topf (dampf) e8_salz e8_tablett (pudding, brot)
// e8_pudding e8_pausenbrot e8_rechen e8_pokal e8_kochloeffel e8_einrad e8_tasse e8_zettel
const { createCanvas } = require('@napi-rs/canvas');
module.exports = T => {
  const { P, shape, line, rr, ell, poly, smooth, col, shade, INK, Look, rnd, clamp, drawChar, unitsTall, BUILDS } = T, cast = require('../cast.js'), R2 = require('../../engine/rig2'), D = Math.PI / 180, G = { D, cast };
  const R = G.R = (n, f) => P.reg(n, f), lerp = G.lerp = (a, b, k) => a + (b - a) * k, gl = G.gl = x => { x = clamp(x); return x * x * (3 - 2 * x); }; G.sgn = v => v < 0 ? -1 : 1; G.leinwand = createCanvas;
  G.seg = (u, a, b) => clamp((u - a) / (b - a)); G.back = u => { u = clamp(u); return 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); };
  // Talentfarben (REGIE 2.1); 'tag' = DUs eigenes Talent, am Tag nie zeichnen
  G.FARBE = { becker: '#cfd6e4', brandt: '#a66be0', busfahrer: '#7fd0f5', papa: '#e3c79a', torwart: '#e8403a', aerztin: '#ffd23e', polizist: '#3f7fe8', edda: '#4cc35a', opa: '#34449a', koschel: '#ff5fa8', du: '#fff3cf' }; G.GRAU = '#9a9aa8';
  G.TINTE = '#2a2140'; G.ROT = '#e2453a'; G.GELB = '#f2b632';
  const rgb = f => { const m = col(f); if (m[0] === '#') { const q = m.length === 4 ? m.replace(/[^#]/g, x => x + x) : m; return [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)); } return m.match(/[\d.]+/g).slice(0, 3).map(Number); };
  const mixc = G.mixc = (a, b, u, al = 1) => { const x = rgb(a), y = rgb(b); return `rgba(${x.map((v, i) => Math.round(lerp(v, y[i], u))).join()},${al})`; };
  const fl = G.fl = (c, p, f) => { c.beginPath(); p(c); c.fillStyle = col(f); c.fill(); };
  G.tx = (c, s, x, y, z, f = G.TINTE, o = {}) => { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * D); c.font = `${z}px ${o.font || 'Lilita'}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; const w = c.measureText(s).width; if (o.max && w > o.max) c.scale(o.max / w, o.max / w); if (o.strich) { c.lineJoin = 'round'; c.lineWidth = o.strich; c.strokeStyle = col(G.TINTE); c.strokeText(s, 0, 0); } c.fillStyle = col(f); c.fillText(s, 0, 0); c.restore(); };
  const merk = new Map(), look = () => (Look.freeze ? 'f' : '') + (Look.amb || ''); G.bild = (key, w, h, male) => { key += '|' + look(); let q = merk.get(key); if (!q) { q = createCanvas(Math.ceil(w), Math.ceil(h)); male(q.getContext('2d'), q); if (merk.size > 90) merk.clear(); merk.set(key, q); } return q; };
  const schein = G.schein = (c, x, y, r, f, a = 1) => { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, mixc(f, f, 0, a)); g.addColorStop(.35, mixc(f, f, 0, a * .62)); g.addColorStop(.7, mixc(f, f, 0, a * .18)); g.addColorStop(1, mixc(f, f, 0, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // Requisite mit blick: schmaler im Profil
  G.wende = (c, o, min = .3) => { if (o.dreh === undefined) return 1; const s = Math.sin(o.dreh * D); c.scale((s < 0 ? -1 : 1) * Math.max(min, Math.abs(s)), 1); return Math.abs(s); };
  // Stadt tief unten (Bild), licht wie der Himmel; nah 1..3 = eben erst losgefahren: Budendaecher statt Stadt
  G.stadt = (c, l, y0, nah) => { const F = { nacht: ['#4a4684', '#3d3a74', '#55508f'], blau: ['#454a86', '#3a3f78', '#525793'], abend: ['#b8745f', '#8f6480', '#c98a6a'] }[l] || ['#d98f63', '#c97a5a', '#e8b27a'];
    if (nah) { const y = lerp(-180, 330, nah / 3); for (let i = -3; i < 4; i++) { fl(c, poly([[i * 420 - 30, y + 150], [i * 420 + 190, y - 90], [i * 420 + 410, y + 150]]), i % 2 ? '#e2453a' : '#f6efe0'); for (let j = 0; j < 4; j++) fl(c, poly([[i * 420 + 60 + j * 80, y + 150], [i * 420 + 190, y - 90], [i * 420 + 100 + j * 80, y + 150]]), i % 2 ? '#f6efe0' : '#e2453a'); fl(c, k => k.rect(i * 420 - 10, y + 150, 400, 700), i % 2 ? '#c98d55' : '#7fb0a0'); } return; }
    fl(c, smooth([[-1200, y0 - 40], [-700, y0 - 110], [-200, y0 - 60], [300, y0 - 130], [800, y0 - 70], [1200, y0 - 110], [1200, 900], [-1200, 900]]), l === 'blau' || l === 'nacht' ? '#50528f' : '#b9a27a'); for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { const s = .5 + r * .28, x = -1150 + i * 92 + rnd(i * 7 + r) * 50, y = y0 - 20 + r * 82 + rnd(i + r * 9) * 26, w = (50 + rnd(i * 3 + r) * 34) * s; fl(c, k => k.rect(x, y, w, 60 * s), l === 'blau' || l === 'nacht' ? '#565a98' : '#f1e2c6'); fl(c, poly([[x - 8, y], [x + w / 2, y - 32 * s], [x + w + 8, y]]), F[(i * 5 + r) % 3]); } };
  // Lichter der Stadt gehen nacheinander an: u 0..1
  G.lichter2d = (c, u, t = 0) => { for (let i = 0; i < 70; i++) { const an = clamp((u * 1.08 - i / 70) * 14); if (an <= 0) continue; const x = -930 + rnd(i * 3 + 1) * 1860, y = 60 + Math.pow(rnd(i * 5 + 2), .8) * 470, r = 5 + (y - 60) * .017, p = .85 + .15 * Math.sin(t * 2 + i * 9); schein(c, x, y, r * 6, '#ffc861', .55 * an * p); fl(c, rr(x - r, y - r, r * 2, r * 2.2, 2), mixc('#ffe9b0', '#ffe9b0', 0, an)); } };
  // Figur (unscharf) hinter einer Nahaufnahme: Kopfmitte (x, y), Kopfhalbmesser r
  G.figur = (c, name, x, y, r, st, t) => { const sp = cast[name]; if (!sp) throw new Error('Figur fehlt in cast.js: ' + name); const B = Object.assign({}, BUILDS[sp.build || 'teen'], sp.dims || {}), s = r / B.hr, si = st.seat; c.save(); c.translate(x, y + ((si === undefined ? B.leg : si) + B.th + B.hr * .93) * s); c.scale(s, s); R2.drawChar(c, { ...sp, ...(st.sp || {}) }, { v2: 1, ruhig: 1, dreh: 0, kopf: 0, emo: 'neutral', look: [0, 0], talk: 0, legs: si === undefined ? 'stand' : 'sit', arms: 'down', ...st }, t); c.restore(); };
  let weichLw; G.kopfWeich = (c, name, x, y, o, t) => { const q = weichLw || (weichLw = createCanvas(960, 540)), z = q.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, 960, 540); z.scale(.5, .5); z.translate(960, 540); G.figur(z, name, o.x === undefined ? x : o.x, o.y === undefined ? y : o.y, o.r || 250, { ...o }, t); c.save(); c.filter = `blur(${o.weich === undefined ? 7 : o.weich}px)`; c.drawImage(q, -960, -540, 1920, 1080); c.filter = 'none'; c.restore(); };
  // Insasse in einem Fahrzeug: Kopfmitte (x, y) in Einheiten 400 je Meter, Blick w Grad (90 = nach rechts). Beschneiden macht der Aufrufer
  G.insasse = (c, name, x, y, w, t, q = {}) => { const sp = cast[name], B = Object.assign({}, BUILDS[sp.build || 'teen'], sp.dims || {}), s = (sp.h || B.h) * 400 / (B.leg + B.th + B.hr * 1.86) * (q.s || 1); G.figur(c, name, x, y, B.hr * s, { dreh: w, seat: 60, noblink: q.noblink, arms: { L: [.1, .28, 'grip', 0, 'front', undefined, .72], R: [.1, .28, 'grip', 0, 'front', undefined, .72] }, emo: 'neutral', ...q, s: undefined }, t); };
  G.scheibe = (c, o, t) => { c.fillStyle = 'rgba(214,226,240,.30)'; c.fillRect(-1100, -700, 2200, 1400); const g = c.createRadialGradient(-60, -10, 260, -60, 0, 1050); g.addColorStop(0, 'rgba(226,236,246,0)'); g.addColorStop(.55, 'rgba(226,236,246,.32)'); g.addColorStop(1, 'rgba(232,240,248,.92)'); c.fillStyle = g; c.fillRect(-1100, -700, 2200, 1400); for (let i = 0; i < 26; i++) { const x = -900 + rnd(i * 3) * 1800, y = -480 + rnd(i * 7) * 900, h = 20 + rnd(i) * 120; if (Math.abs(x + 60) < 560 && Math.abs(y) < 330) continue; line(c, [[x, y], [x + 4, y + h]], 7, 'rgba(255,255,255,.4)'); fl(c, ell(x + 4, y + h, 7, 9), 'rgba(255,255,255,.65)'); }
    c.beginPath(); c.rect(-1100, -700, 2200, 1400); rr(-890, -480, 1780, 960, 90)(c); c.fillStyle = col('#33344e'); c.fill('evenodd'); c.beginPath(); rr(-890, -480, 1780, 960, 90)(c); c.lineWidth = 16; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke(); };
  Object.assign(G, require('./_e8_haende')(T, G)); Object.assign(G, require('./_e8_welt')(T, G)); Object.assign(G, require('./_e8_bild')(T, G)); return G;
};
