// untertitel.js – Untertitel Wort für Wort (CLAUDE.md A2): jedes Wort erscheint genau zu seiner Wortzeit mit Ruck,
// abwechselnd weiß und rot, dicke schwarze Kontur. Anzeige in Gruppen von 2–4 Wörtern; die Gruppe bleibt stehen,
// bis die nächste beginnt. Höchstens 2 Zeilen, höchstens 780 px breit, rechts 150 px frei, links mind. 60 px.
// Starke Wörter (Liste der Szene, Wörter in GROSS oder mit „!“) sind größer und kommen mit stärkerem Ruck.
// Lage je Szene/Satz: 'oben' (y von oben ≈ 380), 'mitte' (≈ 900), 'unten' (≈ 1300). Alles nur aus t.
import * as THREE from 'three';
import { schriftMesh, schriftBreite, H } from './buehne2d.js';
import { saetze, ease, easeAus, klemme, mische } from './zeit.js';

export const UT = {
  groesse: 86, stark: 1.3, weiss: '#ffffff', rot: '#e8242b', kontur: '#0b0a0c', konturBreite: 0.15,
  maxBreite: 780, mitteX: 495,                 // 105 … 885 px → links 105 frei, rechts 195 frei
  lage: { oben: 425, mitte: 900, unten: 1275, tief: 1410 }, // y von oben (Mitte des Textblocks); Block höchstens ± 125 px → 300 … 1400 (sichere Zone)
  auto: null,                                    // von autoUt() (hilf_plus.js) gewählte Lage für Szenen mit ut: 'auto'
  wortAbstand: 0.27, zeile: 1.14, dauer: 0.12, dauerStark: 0.2,
};

const nackt = (w) => w.toLowerCase().replace(/[^a-z0-9äöüß]/g, '');
const zeigText = (w) => w.replace(/[.,;:]+$/g, '').replace(/^[„“"»«]+|[“”"»«]+$/g, '');
const istStarkAuto = (w) => /!/.test(w) || (/[A-ZÄÖÜ]{3,}/.test(w) && w.replace(/[^A-Za-zÄÖÜäöüß]/g, '') === w.replace(/[^A-Za-zÄÖÜäöüß]/g, '').toUpperCase());

/** Wörter eines Satzes in Gruppen von 2–4 Wörtern teilen (nach Satzzeichen und Länge). */
export function gruppenVon(s) {
  const gr = [];
  let akt = [], zeichen = 0;
  const zu = () => { if (akt.length) gr.push(akt); akt = []; zeichen = 0; };
  s.woerter.forEach((w, i) => {
    const text = zeigText(w.w);
    if (akt.length >= 4 || (akt.length >= 2 && zeichen + text.length > 22)) zu();
    akt.push({ ...w, text, i });
    zeichen += text.length + 1;
    if (/[.,;:!?…]$/.test(w.w) && (akt.length >= 2 || /[.!?]$/.test(w.w))) zu();   // nach .!? endet die Gruppe immer (Ali 21.12., Satz 71)
  });
  zu();
  // kein einzelnes Wort am Ende allein lassen
  const n = gr.length;
  if (n >= 2 && gr[n - 1].length === 1) {
    if (gr[n - 2].length <= 3 && gr[n - 2].reduce((a, w) => a + w.text.length + 1, 0) + gr[n - 1][0].text.length <= 24) gr[n - 2].push(gr.pop()[0]);
    else if (gr[n - 2].length >= 3) gr[n - 1].unshift(gr[n - 2].pop());
  }
  return gr;
}

/**
 * Untertitel anlegen. sicht = Sicht, die über allem liegt (szene.js gibt sie).
 * einstellung(satzNr) → { lage: 'oben'|'mitte'|'unten', stark: ['Wort', …], aus: true|false }
 */
export function erstelleUntertitel(sicht, einstellung = () => ({})) {
  const gruppe = new THREE.Group();
  sicht.hudEbene(gruppe, 99);
  // alle Gruppen des Films in Zeitfolge
  const alle = [];
  for (const s of saetze()) for (const g of gruppenVon(s)) alle.push({ satz: s.nr, woerter: g, start: g[0].s });
  alle.sort((a, b) => a.start - b.start);
  let aktNr = -1, teile = [];

  function raeume() {
    for (const t of teile) { gruppe.remove(t.halter); t.mesh.geometry.dispose(); t.mesh.material.map.dispose(); t.mesh.material.dispose(); }
    teile = [];
  }

  function baue(nr) {
    raeume();
    aktNr = nr;
    if (nr < 0) return;
    const g = alle[nr], e = einstellung(g.satz, g.woerter.map((w) => w.text).join(' ')) ?? {};
    if (e.aus) return;
    const starkListe = (e.stark ?? []).map(nackt);
    const W = g.woerter.map((w) => ({ ...w, stark: istStarkAuto(w.w) || starkListe.includes(nackt(w.w)) }));
    // Größe suchen, bei der alles in höchstens 2 Zeilen von höchstens maxBreite passt
    let G = UT.groesse, zeilen = [];
    for (let versuch = 0; versuch < 12; versuch++, G *= 0.92) {
      zeilen = [[]];
      let x = 0;
      for (const w of W) {
        w.g = G * (w.stark ? UT.stark : 1);
        w.b = schriftBreite(w.text, w.g, { sperrung: 1 });
        const ab = zeilen[zeilen.length - 1].length ? G * UT.wortAbstand : 0;
        if (x + ab + w.b > UT.maxBreite && zeilen[zeilen.length - 1].length) { zeilen.push([]); w.x = 0; x = w.b; } else { w.x = x + ab; x = w.x + w.b; }
        zeilen[zeilen.length - 1].push(w);
      }
      const breit = Math.max(...zeilen.map((z) => z[z.length - 1].x + z[z.length - 1].b));
      if (zeilen.length <= 2 && breit <= UT.maxBreite) break;
    }
    const yMitte = H - (UT.lage[e.lage] ?? UT.lage.unten);
    const hoehen = zeilen.map((z) => Math.max(...z.map((w) => w.g)) * UT.zeile);
    const gesamt = hoehen.reduce((a, c) => a + c, 0);
    let yOben = yMitte + gesamt / 2;
    zeilen.forEach((z, zi) => {
      const breit = z[z.length - 1].x + z[z.length - 1].b, x0 = UT.mitteX - breit / 2, y = yOben - hoehen[zi] / 2;
      yOben -= hoehen[zi];
      for (const w of z) {
        const mesh = schriftMesh(w.text, { groesse: w.g, farbe: w.i % 2 ? UT.rot : UT.weiss, kontur: UT.kontur, konturBreite: UT.konturBreite,
          schatten: [w.g * 0.045, -w.g * 0.055], sperrung: 1 });
        const halter = new THREE.Object3D();
        halter.position.set(x0 + w.x + w.b / 2, y, 0);
        mesh.renderOrder = w.i;
        halter.add(mesh);
        gruppe.add(halter);
        teile.push({ halter, mesh, w });
      }
    });
  }

  return {
    gruppe,
    /** Gruppe, die zur Zeit t steht (für Prüfungen). */
    gruppeBei(t) { let a = 0, b = alle.length - 1, r = -1; while (a <= b) { const m = (a + b) >> 1; if (alle[m].start <= t + 1e-6) { r = m; a = m + 1; } else b = m - 1; } return r; },
    /** Anfang der Gruppe, die zur Zeit t steht, falls sie noch nicht gebaut ist – sonst null. */
    offenSeit(t) { const nr = this.gruppeBei(t); return nr >= 0 && nr !== aktNr ? alle[nr].start : null; },
    /** Für Prüfungen: { nr, satz, start, text, zeilen: [[x0, y0, x1, y1], …] } der gebauten Gruppe (Bild-Pixel, y nach oben), nur sichtbare Wörter. */
    kasten() {
      if (aktNr < 0) return null;
      return { nr: aktNr, satz: alle[aktNr].satz, start: alle[aktNr].start, text: alle[aktNr].woerter.map((w) => w.text).join(' '),
        woerter: teile.filter((x) => x.halter.visible).map(({ halter: h, w }) => [h.position.x - w.b / 2, h.position.y - w.g * 0.42, h.position.x + w.b / 2, h.position.y + w.g * 0.42].map(Math.round)) };
    },
    zeichne(t) {
      const nr = this.gruppeBei(t);
      if (nr !== aktNr) baue(nr);
      for (const { halter, w } of teile) {
        const an = t + 1e-6 >= w.s;
        halter.visible = an;
        if (!an) continue;
        if (w.stark) {
          const k = klemme((t - w.s) / UT.dauerStark);
          halter.scale.setScalar(k < 0.5 ? mische(0.5, 1.12, easeAus(k / 0.5)) : mische(1.12, 1, ease((k - 0.5) / 0.5)));
          halter.rotation.z = 0.07 * Math.sin(k * Math.PI * 3) * (1 - k);
        } else {
          const k = klemme((t - w.s) / UT.dauer);
          halter.scale.setScalar(k < 0.6 ? mische(0.6, 1.08, easeAus(k / 0.6)) : mische(1.08, 1, ease((k - 0.6) / 0.4)));
          halter.rotation.z = 0;
        }
      }
    },
    entferne() { raeume(); aktNr = -1; },
  };
}
