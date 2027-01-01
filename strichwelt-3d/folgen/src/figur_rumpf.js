// Rumpf der Strichfigur: gerundete Tonne mit Verlauf und Kleidung. Einheit Kopfradius, Ursprung = Unterkante Huefte Mitte, y nach unten (Rumpf liegt im Negativen).
import {
  TUSCHE, TAU, GR, kl, mi, we, zuf, farbe, verlauf, kreisverlauf, kurve, form, flaeche, vieleck, linie, kreis, pinsel, mhex, dunkler, heller, text,
} from './figur_mal.js';

// halbe Breite in Hoehe y (0 = unten, negativ = oben)
const PROFIL = [[-2.3, 0.4], [-2.0, 0.49], [-1.7, 0.58], [-1.35, 0.645], [-1.0, 0.69], [-0.7, 0.72], [-0.42, 0.725], [-0.22, 0.68], [-0.08, 0.55], [0, 0.34]];
export function breite(look, y) {
  const P = PROFIL;
  let i = 0;
  while (i < P.length - 2 && P[i + 1][0] < y) i++;
  const u = kl((y - P[i][0]) / (P[i + 1][0] - P[i][0]));
  const st = look.statur || {}, b = mi(P[i][1], P[i + 1][1], u);
  return b * (st.breit || 1) * (1 + (st.bauch || 0) * Math.exp(-(((y + 0.75) / 0.42) ** 2)) + (st.schulter || 0) * we(-1.1, -1.8, y) + (st.taille ? -st.taille * Math.exp(-(((y + 0.95) / 0.3) ** 2)) : 0));
}
const LANG = { kleid: 0.95, robe: 1.78, bademantel: 1.0, regenmantel: 0.95, pelzmantel: 1.25, kittel: 0.35, schuerze: 0.6 };
export const saumlang = (k) => LANG[k] || 0;

// Huelle als Punktliste; mantel = {lang, x (Versatz des Saums), breit}
function huelle(look, M) {
  const O = [-2.3, -2.0, -1.7, -1.35, -1.0, -0.7, -0.42], P = [];
  for (const y of O) P.push([breite(look, y), y]);
  if (M) {
    P.pop();
    P.push([breite(look, -0.55) * 1.02, -0.5], [mi(breite(look, -0.4), M.breit, 0.45) + M.x * 0.4, M.lang * 0.35], [M.breit + M.x, M.lang]);
    const n = 6;
    for (let i = 1; i < n; i++) { const u = i / n; P.push([mi(M.breit, -M.breit, u) + M.x, M.lang + 0.05 + 0.045 * Math.sin(u * TAU * 1.5 + 0.6)]); }
    P.push([-M.breit + M.x, M.lang], [-mi(breite(look, -0.4), M.breit, 0.45) + M.x * 0.4, M.lang * 0.35], [-breite(look, -0.55) * 1.02, -0.5]);
    for (const y of [...O].reverse().slice(1)) P.push([-breite(look, y), y]);
  } else {
    for (const y of [-0.22, -0.08, 0]) P.push([breite(look, y), y]);
    for (const y of [0, -0.08, -0.22, ...[...O].reverse()]) P.push([-breite(look, y), y]);
  }
  return P;
}
// Fell- oder Flauschkante
export function flausch(P, h, teil = 0.13) {
  const Q = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / teil));
    for (let j = 0; j < n; j++) {
      const u = j / n, nx = (b[1] - a[1]) / (l || 1), ny = -(b[0] - a[0]) / (l || 1), k = h * (0.55 + zuf(i, j));
      Q.push([mi(a[0], b[0], u), mi(a[1], b[1], u)]);
      Q.push([mi(a[0], b[0], u + 0.62 / n) + nx * k, mi(a[1], b[1], u + 0.62 / n) + ny * k]);
    }
  }
  return Q;
}

// K: {dreh (Koerperdrehung rad), lw, px, licht, t, wind, mantel, krawattenwind}
export function malRumpf(c, K, look) {
  const k = look.kleidung || 'hemd', w = K.lw * 1.12, L = K.licht.seite || -1, d = K.dreh, hinten = Math.cos(d) < -0.05, f = look.farbe || '#f0c016', B = (y) => breite(look, y), fein = K.px > 34, M = K.mantel;
  // Lage auf der gedachten Tonne: Winkel -> x
  const X = (g, y) => B(y) * Math.sin(g * GR + d), vor = (g) => Math.cos(g * GR + d) > 0.04;
  const band = (y0, y1, farb, a = 1, kr = 0.06) => {
    const b0 = B(y0) + 0.1, b1 = B(y1) + 0.1;
    c.beginPath();
    c.moveTo(-b0, y0 - 0.02);
    c.quadraticCurveTo(0, y0 + kr * 2, b0, y0 - 0.02);
    c.lineTo(b1, y1 - 0.02);
    c.quadraticCurveTo(0, y1 + kr * 2, -b1, y1 - 0.02);
    c.closePath();
    c.fillStyle = farb[0] === '#' ? farbe(farb, a) : farb;
    c.fill();
  };
  const naht = (y, dick = 0.02, fa = TUSCHE, a = 1, kr = 0.06) => { const b = B(y) + 0.06; c.beginPath(); c.moveTo(-b, y - 0.02); c.quadraticCurveTo(0, y + kr * 2, b, y - 0.02); c.lineWidth = dick; c.strokeStyle = farbe(fa, a); c.stroke(); };
  // Punkt der Vorderseite: Winkel g und Hoehe y, mit der Woelbung der Tonne
  const V = (g, y) => [X(g, y), y + 0.06 * Math.cos(g * GR + d)];
  const fleck = (P, fa, lin = 0, ecke = 0.5) => { if (P.every((p) => vor(p[0]))) flaeche(c, P.map((p) => V(p[0], p[1])), fa, lin, { ecke }); };
  const strich = (P, dick, fa = TUSCHE, a = 1) => { if (P.some((p) => vor(p[0]))) linie(c, P.map((p) => V(p[0], p[1])), dick, fa, a); };
  const knopf = (g, y, r = 0.075, fa = '#f8f2f2') => {
    if (!vor(g)) return;
    const [x, Y] = V(g, y), s = Math.max(0.45, Math.cos(g * GR + d));
    kreis(c, x, Y, r * s, fa, r, r * 0.42);
    if (fein) for (const q of [-1, 1]) kreis(c, x + q * r * 0.32 * s, Y, r * 0.14, '#4a3a40');
  };
  const P = k === 'pelzmantel' ? flausch(huelle(look, M), 0.085, 0.12) : huelle(look, M), ecke = k === 'pelzmantel' ? 0.3 : 1.1;
  // Kontur, auf der Schattenseite kraeftiger
  c.save();
  c.lineJoin = 'round';
  c.strokeStyle = farbe(TUSCHE);
  c.beginPath();
  kurve(c, P, ecke);
  c.lineWidth = w * 2;
  c.stroke();
  c.translate(-L * 0.022, 0.012);
  c.beginPath();
  kurve(c, P, ecke);
  c.lineWidth = w * 2.1;
  c.stroke();
  c.restore();
  c.save();
  c.beginPath();
  kurve(c, P, ecke);
  c.fillStyle = farbe(f);
  c.fill();
  c.clip();
  const hose = look.hose || '#d8cdb8', U = -0.36, G = -0.52;
  const guertel = (gf = look.guertel || '#5a3420', schnalle = '#e8c34a', bis = U, von = G) => {
    band(bis - 0.02, 0.4, hose);
    band(von, bis, gf);
    naht(von, 0.026);
    naht(bis, 0.026);
    if (!hinten && schnalle) {
      const g = look.schnallenwinkel ?? 14;
      if (vor(g)) {
        const [x, y] = V(g, (von + bis) / 2), q = Math.max(0.5, Math.cos(g * GR + d));
        c.save(); c.translate(x, y - 0.02);
        flaeche(c, [[-0.1 * q, -0.085], [0.1 * q, -0.085], [0.1 * q, 0.085], [-0.1 * q, 0.085]], schnalle, 0.022, { ecke: 0.3 });
        flaeche(c, [[-0.055 * q, -0.045], [0.055 * q, -0.045], [0.055 * q, 0.045], [-0.055 * q, 0.045]], gf, 0, { ecke: 0.3 });
        c.restore();
      }
    }
  };
  // im Wind flattert die Krawatte vor dem Rumpf: dann erst nach dem Aufheben des Ausschnitts zeichnen
  let spaet = null, frei = false;
  const krawatte = (g = 0, kurz = -0.62, fa = look.krawatte || '#c22f35', art = look.krawattenart || 'streifen') => {
    if (!vor(g)) return;
    const wi = K.wind || 0;
    if (Math.abs(wi) > 0.25 && !frei) { spaet = [g, kurz, fa, art]; return; }
    const o = V(g, -1.78), flatter = Math.abs(wi) > 0.25 ? Math.sin(K.t * 13) * 0.12 : 0, win = -wi * 1.15 + flatter * wi, len = -1.78 - kurz;
    c.save();
    c.translate(o[0], o[1]);
    if (k === 'anzug') c.scale(0.76, 1);
    const biege = (x, y) => { const a = win * Math.min(1, y / 0.8), q = Math.abs(wi) > 0.25 ? 0.05 * Math.sin(y * 7 - K.t * 15) * Math.abs(wi) * y : 0; return [x * Math.cos(a) - y * Math.sin(a) + q, y * Math.cos(a) + x * Math.sin(a) + q]; };
    const l = -len, KR = [[-0.075, 0.02], [0.075, 0.02], [0.1, l * 0.45], [0.135, l * 0.84], [0, l], [-0.135, l * 0.84], [-0.1, l * 0.45]].map(([x, y]) => biege(x, y));
    const zeich = () => {
      flaeche(c, KR, fa, 0.03, { ecke: 0.5 });
      c.save();
      c.beginPath(); kurve(c, KR, 0.5); c.clip();
      if (art === 'streifen') for (let i = 0; i < 9; i++) linie(c, [biege(-0.2, i * 0.16 + 0.02), biege(0.2, i * 0.16 - 0.14)], 0.032, heller(fa, 0.6), 0.75);
      if (art === 'punkte') for (let i = 0; i < 14; i++) kreis(c, ...biege(((i % 3) - 1) * 0.075, 0.1 + i * 0.085), 0.018, farbe('#ffffff', 0.85));
      linie(c, [biege(0.1, 0), biege(0.12, l * 0.9)], 0.05, dunkler(fa, 0.5), 0.6);
      c.restore();
      flaeche(c, [[-0.1, -0.09], [0.1, -0.09], [0.075, 0.07], [-0.075, 0.07]], fa, 0.028, { ecke: 0.4 });
      if (look.klammer !== false && Math.abs(wi) < 0.3) { const p = biege(0, l * 0.42); kreis(c, p[0], p[1], 0.15, '#f1c742', 0.022, 0.012); }
    };
    zeich();
    c.restore();
  };
  const revers = (tiefe, innenf, aussen, hell2) => {
    // V-Ausschnitt mit Innenhemd und Aufschlaegen
    if (hinten) return;
    fleck([[-34, -2.2], [34, -2.2], [27, -1.7], [0, tiefe], [-27, -1.7]], innenf, 0.0, 0.3);
    if (look.krawatte && !look.fliege) krawatte(0, tiefe + 0.12);
    for (const s of [-1, 1]) {
      fleck([[s * 31, -2.15], [s * 48, -2.05], [s * 47, -1.55], [s * 33, -1.38], [s * 1.5, tiefe + 0.02], [s * 19, -1.6]], hell2, 0.026, 0.35);
      if (fein) strich([[s * 44, -1.95], [s * 43, -1.57], [s * 30, -1.36], [s * 5, tiefe - 0.06]], 0.011, heller(hell2, 0.55), 0.8);
    }
    strich([[0, tiefe], [0, 0.4]], 0.024);
  };
  const tasche = (g, y, b = 14, h = 0.24, fa = null) => {
    const T = [[g - b, y], [g + b, y], [g + b, y + h], [g - b, y + h]];
    if (!T.every((p) => vor(p[0]))) return;
    if (fa) fleck(T, fa, 0.018, 0.4);
    else strich([...T, T[0]], 0.02);
    strich([[g - b, y + 0.075], [g + b, y + 0.075]], 0.018);
  };
  const strickmuster = (a = 0.12) => { if (fein) for (let r = 0; r < 16; r++) for (let i = -5; i <= 5; i++) { const g = i * 17 + (r % 2) * 8; if (vor(g)) { const p = V(g, -2.0 + r * 0.125); kreis(c, p[0], p[1], 0.013, farbe(dunkler(f, 0.7), a * 2.6), 0.026); } } };

  if (k === 'hemd' || k === 'tshirt' || k === 'warnweste') {
    if (look.streifen) { band(-1.42, -1.12, look.streifen); naht(-1.42, 0.02); naht(-1.12, 0.02); }
    if (look.karo) for (let i = -4; i <= 4; i++) { strich([[i * 20, -2.2], [i * 20, 0]], 0.07, look.karo, 0.4); band(-1.95 + (i + 4) * 0.24, -1.88 + (i + 4) * 0.24, look.karo, 0.4); }
    if (look.muster === 'punkte') strickmuster(0.2);
    if (look.guertel !== null) guertel(look.guertel);
    else { band(U, 0.4, hose); naht(U, 0.028); }
    if (k === 'hemd' && !hinten) {
      const g = look.knopfwinkel ?? 6, n = look.knoepfe ?? 2;
      if (look.kragen !== false && look.kragen) for (const s of [-1, 1]) fleck([[g + s * 1, -2.05], [g + s * 26, -2.1], [g + s * 24, -1.62], [g + s * 3, -1.72]], heller(f, 0.18), 0.02, 0.4);
      if (n) {
        const y1 = -1.72 + (n - 1) * 0.28;
        if (n > 3) strich([[g, -1.9], [g, G]], 0.018, dunkler(f, 0.6), 0.8);
        else if (fein) strich([[g - 4, -1.9], [g - 4, y1 + 0.15], [g + 4, y1 + 0.15], [g + 4, -1.9]], 0.013, dunkler(f, 0.65), 0.75);
        for (let i = 0; i < n; i++) { const y = n > 3 ? mi(-1.7, G - 0.17, i / (n - 1)) : -1.665 + i * 0.2; knopf(g, y, n > 3 ? 0.048 : 0.05); }
      }
    }
    if (look.krawatte && !hinten) { for (const s of [-1, 1]) fleck([[s * 1, -2.05], [s * 24, -2.1], [s * 20, -1.64], [s * 4, -1.76]], heller(f, 0.22), 0.02, 0.4); krawatte(0, -0.72); }
    if (k === 'warnweste') {
      const wf = look.weste || '#ff7a1a';
      const T = hinten ? [[-86, -2.2], [86, -2.2], [86, G - 0.02], [-86, G - 0.02]] : null;
      if (T) { band(-2.3, G - 0.02, wf); } else for (const s of [-1, 1]) {
        const Q = []; for (let i = 0; i <= 6; i++) Q.push([X(s * mi(12, 88, i / 6), -0.6), G - 0.02 + 0.06 * Math.cos(s * mi(12, 88, i / 6) * GR + d)]);
        const aussen = s * (B(-1) + 0.2), R = [[V(s * 12, -1.35)[0], -1.35], [V(s * 22, -2.2)[0], -2.2], [aussen, -2.2], [aussen, G]];
        if (vor(s * 12)) { vieleck(c, [...Q, [aussen, G], [aussen, -2.2], R[1], R[0]]); c.fillStyle = farbe(wf); c.fill(); linie(c, [R[1], R[0], Q[0]], 0.024); }
      }
      for (const [y0, y1] of [[-1.3, -1.14], [-0.86, -0.7]]) {
        const reb = (a, b) => { c.save(); if (!hinten) { c.beginPath(); for (const s of [-1, 1]) { const x = V(s * 12, -1)[0]; if (s < 0) c.rect(-2, -2.4, x + 2, 2.4); else c.rect(x, -2.4, 2, 2.4); } c.clip(); } band(y0 - 0.05, y1 + 0.05, '#ffe03a'); band(y0, y1, '#eef1f5'); c.restore(); };
        reb();
      }
      naht(G - 0.02, 0.024);
    }
    if (look.brust && !hinten) { const x = V(0, -1.2)[0], q = Math.cos(d); if (q > 0.25) { c.save(); c.translate(x, 0); c.scale(q, 1); text(c, look.brust[0], 0, -1.34, 0.2, look.brustfarbe || '#ffffff', { breit: B(-1.3) * 1.56 }); text(c, look.brust[1], 0, -1.02, 0.42, look.brustfarbe || '#ffffff', { breit: 0.9 }); c.restore(); } } // Aufdruck
    if (look.abzeichen && !hinten) { const p = V(40, -1.6); if (vor(40)) kreis(c, p[0], p[1], 0.09, look.abzeichen, 0.09, 0.02); }
  } else if (k === 'hoodie') {
    strickmuster(0.16);
    band(U, 0.4, hose); band(U - 0.14, U, dunkler(f, 0.25)); naht(U - 0.14, 0.022); naht(U, 0.026);
    if (!hinten) {
      for (const s of [-1, 1]) { strich([[s * 9, -1.95], [s * 10, -1.45 - (s > 0 ? 0.1 : 0)]], 0.075); strich([[s * 9, -1.95], [s * 10, -1.46 - (s > 0 ? 0.1 : 0)]], 0.038, '#f3eef4'); }
      strich([[-26, -1.0], [-32, -0.62], [32, -0.62], [26, -1.0], [-26, -1.0]], 0.02, dunkler(f, 0.6));
    }
  } else if (k === 'anzug' || k === 'frack') {
    const hell2 = heller(f, 0.12);
    if (fein) for (let i = -8; i <= 8; i++) strich([[i * 11, -2.2], [i * 11, 0]], 0.01, heller(f, 0.5), 0.35);
    band(U + 0.02, 0.4, hose || f);
    if (hinten) { strich([[0, -1.0], [0, 0.2]], 0.024); if (k === 'frack') naht(-0.55, 0.02); } else {
      revers(k === 'frack' ? -0.78 : -0.72, look.innen || '#fbf9fb', f, hell2);
      if (k === 'frack') {
        for (const y of [-1.3, -1.05]) knopf(0, y, 0.032, '#2a2030');
        // Westenspitzen weiss
        fleck([[-13, -0.92], [13, -0.92], [16, -0.42], [0, -0.52], [-16, -0.42]], '#fbf9fb', 0.02, 0.4);
        band(-0.44, 0.4, hose || f); naht(-0.44, 0.02);
      } else { knopf(0, -0.55, 0.045, dunkler(f, 0.5)); naht(U + 0.02, 0.02); }
      if (look.einstecktuch !== false) { fleck([[34, -1.36], [58, -1.36], [58, -1.3], [34, -1.3]], dunkler(f, 0.35), 0.012); fleck([[37, -1.36], [41, -1.5], [46, -1.4], [50, -1.52], [55, -1.36]], '#fdfafb', 0.014, 0.4); }
      if (look.nadel) { const p = V(-39, -1.68); if (vor(-39)) kreis(c, p[0], p[1], 0.055, look.nadel, 0.055, 0.02); }
    }
  } else if (k === 'uniform') {
    guertel('#2b2730', '#dfe3ea');
    // Taschen am Guertel
    for (const g of [-34, -8, 52]) fleck([[g - 8, G - 0.02], [g + 8, G - 0.02], [g + 8, U + 0.1], [g - 8, U + 0.1]], '#26222b', 0.02, 0.4);
    if (!hinten) {
      for (const s of [-1, 1]) fleck([[s * 2, -2.05], [s * 28, -2.1], [s * 25, -1.62], [s * 5, -1.74]], heller(f, 0.2), 0.02, 0.4);
      krawatte(0, -0.75, look.krawatte || '#28242e', '');
      for (const s of [-1, 1]) { tasche(s * 42, -1.5, 13, 0.32); knopf(s * 42, -1.4, 0.03, '#f2c84a'); }
      const p = V(40, -1.68);
      if (vor(40)) flaeche(c, Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? 0.055 : 0.115; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; }), '#f3c944', 0.02, { ecke: 0.2 });
    }
    for (const s of [-1, 1]) { const g = s * 78; if (Math.cos(g * GR + d) > 0) { const p = V(g, -1.72); kreis(c, p[0], p[1], 0.11, '#3a4a72', 0.13, 0.022, '#e9b93f'); } }
  } else if (k === 'overall') {
    band(-0.62, -0.46, dunkler(f, 0.3)); naht(-0.62, 0.02); naht(-0.46, 0.02);
    if (look.streifen) for (const s of [-1, 1]) strich([[s * 58, -2.2], [s * 58, 0]], 0.11, look.streifen);
    if (!hinten) {
      for (const s of [-1, 1]) fleck([[s * 1, -2.02], [s * 24, -2.1], [s * 26, -1.72], [s * 5, -1.66]], heller(f, 0.16), 0.02, 0.4);
      strich([[0, -1.7], [0, 0.1]], 0.034); strich([[0, -1.7], [0, 0.1]], 0.013, '#e9e4d8');
      kreis(c, ...V(0, -1.62), 0.03, '#e9e4d8', 0.045, 0.012);
      tasche(-38, -1.42, 14, 0.3);
      if (look.schild) { const p = V(38, -1.42); if (vor(38)) { flaeche(c, [[p[0] - 0.2, p[1] - 0.08], [p[0] + 0.2, p[1] - 0.08], [p[0] + 0.2, p[1] + 0.1], [p[0] - 0.2, p[1] + 0.1]], '#fbf7ee', 0.018, { ecke: 0.3 }); text(c, look.schild, p[0], p[1] + 0.01, 0.13, '#c22a30', { breit: 0.34 }); } }
    } else if (look.rueckentext) text(c, look.rueckentext, 0, -1.25, 0.26, look.rueckenfarbe || '#ffffff', { breit: B(-1.2) * 1.5 });
  } else if (k === 'latzhose') {
    const o = look.hose || '#3f68a8';
    band(-0.86, 0.4, o); naht(-0.86, 0.024);
    for (const s of [-1, 1]) { if (vor(s * 34)) { const a = V(s * 34, -2.2), b = V(s * 26, -1.35); linie(c, [a, b], 0.17); linie(c, [a, b], 0.12, o); } }
    if (!hinten) { fleck([[-30, -1.42], [30, -1.42], [33, -0.75], [-33, -0.75]], o, 0.024, 0.4); fleck([[-14, -1.25], [14, -1.25], [13, -0.98], [-13, -0.98]], dunkler(o, 0.18), 0.018, 0.4); for (const s of [-1, 1]) knopf(s * 25, -1.36, 0.05, '#f1c742'); }
  } else if (k === 'kittel') {
    if (look.kasack) {
      // Kasack: V-Ausschnitt, Taschen
      if (!hinten) { fleck([[-20, -2.2], [20, -2.2], [0, -1.55]], look.haut || '#fdf9f5', 0.024, 0.3); tasche(32, -1.4, 13, 0.26); strich([[36, -1.5], [36, -1.28]], 0.03, '#3a55c4'); for (const s of [-1, 1]) tasche(s * 36, -0.78, 15, 0.3); }
      band(M ? M.lang - 0.01 : -0.05, 0.9, hose);
    } else {
      if (hinten) { strich([[0, -0.9], [0, 0.5]], 0.022); naht(-0.86, 0.02); } else {
        revers(-1.0, look.innen || '#b9d4ea', f, '#ffffff');
        for (const y of [-0.82, -0.5]) knopf(4, y, 0.05, '#e9e4ea');
        tasche(38, -1.36, 13, 0.24); strich([[41, -1.46], [41, -1.26]], 0.032, '#2f56c0');
        for (const s of [-1, 1]) tasche(s * 40, -0.6, 15, 0.3);
        if (look.stethoskop) { strich([[-24, -2.1], [-20, -1.5], [-2, -1.32], [18, -1.5], [24, -2.1]], 0.055, '#3a3a46'); const p = V(-2, -1.12); linie(c, [V(-2, -1.32), p], 0.05, '#3a3a46'); kreis(c, p[0], p[1], 0.08, '#d9dee8', 0.08, 0.022); }
      }
    }
  } else if (k === 'strickjacke') {
    const h = look.innen || '#f4efe6';
    if (fein) for (let i = -9; i <= 9; i++) strich([[i * 10, -2.2], [i * 10, 0]], 0.012, dunkler(f, 0.6), 0.4);
    if (!hinten) {
      const auf = look.offen ? 10 : 0;
      fleck([[-24, -2.2], [24, -2.2], [auf + 1, -1.05], [auf, 0], [-auf, 0], [-auf - 1, -1.05]], h, 0, 0.3);
      if (look.offen || look.innenknopf) for (const y of [-1.6, -1.3]) knopf(0, y, 0.03, '#cfc6bc');
      for (const s of [-1, 1]) { const Q = [[s * 25, -2.2], [s * (auf + 3), -1.02], [s * (auf + 3), 0.3]]; strich(Q, 0.13); strich(Q, 0.085, heller(f, 0.14)); }
      for (let i = 0; i < 3; i++) knopf(-auf - 3, -0.95 + i * 0.24, 0.05, look.knopffarbe || '#e8d9b8');
      for (const s of [-1, 1]) tasche(s * 48, -0.72, 13, 0.22);
    }
    band(U, 0.4, hose); band(U - 0.13, U + 0.02, dunkler(f, 0.22)); naht(U - 0.13, 0.02); naht(U + 0.02, 0.026);
  } else if (k === 'kleid') {
    const T = -0.62;
    if (look.muster === 'punkte' || look.muster === 'blumen') for (let i = 0; i < 46; i++) { const x = mi(-1.2, 1.2, zuf(i, 1)), y = mi(-2.0, 1.0, zuf(i, 2)); if (look.muster === 'blumen') for (let j = 0; j < 5; j++) kreis(c, x + Math.cos((j / 5) * TAU) * 0.035, y + Math.sin((j / 5) * TAU) * 0.035, 0.026, farbe(look.musterfarbe || '#ffffff', 0.75)); kreis(c, x, y, 0.026, farbe(look.muster === 'blumen' ? '#f7d24a' : look.musterfarbe || '#ffffff', 0.85)); }
    if (M) for (let i = -3; i <= 3; i++) pinsel(c, [[B(T) * i * 0.24, T + 0.06], [mi(B(T), M.breit, 0.5) * i * 0.27 + M.x * 0.5, M.lang * 0.4], [M.breit * i * 0.3 + M.x, M.lang]], 0.026, dunkler(f, 0.5), { a: 0.65, spitz: [0.1, 0.5] });
    band(T - 0.07, T + 0.07, look.guertel || dunkler(f, 0.35)); naht(T - 0.07, 0.02); naht(T + 0.07, 0.02);
    if (!hinten) {
      if (look.kragen !== false) for (const s of [-1, 1]) fleck([[s * 1, -1.95], [s * 32, -2.1], [s * 34, -1.75], [s * 12, -1.58]], look.kragen || '#fbf6fb', 0.02, 0.9);
      if (look.perlen) for (let i = -5; i <= 5; i++) { const p = V(i * 7, -1.52 - 0.018 * i * i); kreis(c, p[0], p[1], 0.045, '#fdf8f2', 0.045, 0.014); }
    }
  } else if (k === 'robe') {
    if (M) for (let i = -4; i <= 4; i++) pinsel(c, [[B(-1.3) * i * 0.2, -1.4 + 0.05 * (i % 2)], [mi(B(0), M.breit, 0.4) * i * 0.2 + M.x * 0.5, M.lang * 0.4], [M.breit * i * 0.22 + M.x, M.lang]], 0.035, heller(f, 0.2), { a: 0.6, spitz: [0.1, 0.5] });
    if (!hinten) {
      strich([[0, -1.6], [0, 0.3]], 0.026, '#0e0a12');
      if (M) linie(c, [V(0, 0), [M.x, M.lang]], 0.026, '#0e0a12');
      fleck([[-30, -2.1], [30, -2.1], [16, -1.72], [-16, -1.72]], '#fdfbfd', 0.022, 0.4);
      for (const s of [-1, 1]) fleck([[s * 0.5, -1.78], [s * 9, -1.78], [s * 13, -1.3], [s * 1.5, -1.28]], '#fdfbfd', 0.022, 0.4);
    }
  } else if (k === 'bademantel') {
    const h = look.besatz || heller(f, 0.35);
    if (fein) for (let i = 0; i < 90; i++) kreis(c, mi(-1.1, 1.1, zuf(i, 1)), mi(-2.0, 1.0, zuf(i, 2)), 0.014, farbe(heller(f, 0.5), 0.55));
    if (!hinten) {
      fleck([[-22, -2.2], [22, -2.2], [4, -1.05]], look.haut || '#fdf9f5', 0, 0.3);
      const Q1 = [V(26, -2.2), V(9, -1.2), V(-10, -0.6), [-0.12 + (M ? M.x : 0), M ? M.lang : 0]], Q0 = [V(-26, -2.2), V(-10, -1.3), V(2, -0.85)];
      for (const Q of [Q0, Q1]) { linie(c, Q, 0.3); linie(c, Q, 0.24, h); }
    }
    band(-0.78, -0.58, h); naht(-0.78, 0.024); naht(-0.58, 0.024);
    if (!hinten) { const p = V(-6, -0.66), q = Math.sin(K.t * 3) * 0.04 + (K.wind || 0) * 0.4; for (const s of [-1, 1]) { const Q = [p, [p[0] + s * 0.1 + q * 0.5, p[1] + 0.3], [p[0] + s * 0.12 + q, p[1] + 0.62]]; linie(c, Q, 0.15); linie(c, Q, 0.1, h); } flaeche(c, [[p[0] - 0.1, p[1] - 0.09], [p[0] + 0.1, p[1] - 0.09], [p[0] + 0.1, p[1] + 0.09], [p[0] - 0.1, p[1] + 0.09]], h, 0.024, { ecke: 0.8 }); }
    if (M) linie(c, [[-M.breit + M.x, M.lang - 0.13], [M.x, M.lang - 0.08], [M.breit + M.x, M.lang - 0.13]], 0.022, dunkler(f, 0.5), 0.8);
  } else if (k === 'regenmantel') {
    if (!hinten) {
      for (const s of [-1, 1]) fleck([[s * 1, -1.95], [s * 34, -2.15], [s * 42, -1.7], [s * 12, -1.5]], heller(f, 0.15), 0.024, 0.5);
      if (look.krawatte) krawatte(0, -1.4);
      const u = M ? M.lang : 0;
      linie(c, [V(4, -1.62), V(4, -0.4), [0.05 + (M ? M.x : 0), u]], 0.024);
      for (let i = 0; i < 4; i++) knopf(-4, -1.35 + i * 0.42, 0.055, dunkler(f, 0.45));
      for (const s of [-1, 1]) { const p = [s * (B(-0.3) * 0.62), -0.3]; linie(c, [[p[0] - 0.13, p[1] - s * 0.05], [p[0] + 0.13, p[1] + s * 0.05]], 0.09); linie(c, [[p[0] - 0.12, p[1] - s * 0.05], [p[0] + 0.12, p[1] + s * 0.05]], 0.055, heller(f, 0.12)); }
    } else { naht(-1.55, 0.02); strich([[0, -0.4], [0, 0.4]], 0.02); }
    band(-0.82, -0.66, dunkler(f, 0.14)); naht(-0.82, 0.02); naht(-0.66, 0.02);
    // nasser Glanz
    pinsel(c, [[L * 0.36, -1.75], [L * 0.44, -1.0], [L * 0.5, 0.2]], 0.07, '#ffffff', { a: 0.4 });
  } else if (k === 'pelzmantel') {
    const h = heller(f, 0.28), du = dunkler(f, 0.45);
    if (!hinten) {
      const u = M ? M.lang : 0;
      vieleck(c, [V(-24, -2.2), V(24, -2.2), V(9, -0.5), [0.2 + (M ? M.x : 0), u + 0.2], [-0.2 + (M ? M.x : 0), u + 0.2], V(-9, -0.5)]);
      c.fillStyle = farbe(look.innen || '#f0c016');
      c.fill();
      c.save(); c.clip(); band(U, M ? 0.04 : 0.7, hose); band(G, U, '#5a3420'); naht(G, 0.02); naht(U, 0.02); if (M) { c.fillStyle = farbe(look.futter || '#5a3228'); c.fillRect(-0.7, 0.02, 1.4, 3); c.fillStyle = verlauf(c, 0, 0.02, 0, 0.5, [[0, '#1c0f14', 0.6], [1, '#1c0f14', 0]]); c.fillRect(-0.7, 0.02, 1.4, 3); } knopf(3, -1.55); knopf(3, -1.25); c.restore();
    }
    for (let i = 0; i < (fein ? 120 : 34); i++) {
      const y = mi(-2.0, M ? M.lang : 0, zuf(i, 1)), s = i % 2 ? 1 : -1, q = y > -0.4 && M ? mi(B(-0.4), M.breit, kl((y + 0.4) / (M.lang + 0.4))) : B(y), x = s * mi(hinten ? 0 : 0.34, 0.95, zuf(i, 2)) * q + (M && y > 0 ? (M.x * y) / M.lang : 0);
      pinsel(c, [[x, y], [x + s * 0.03, y + 0.09], [x + s * 0.01, y + 0.18]], fein ? 0.026 : 0.045, i % 3 ? du : h, { a: 0.65, spitz: [0.1, 0.4] });
    }
    // dicker Kragen
    if (!hinten) for (const s of [-1, 1]) { const Q = flausch([[V(s * 16, -2.2)[0], -2.25], [V(s * 58, -2.1)[0], -2.2], [V(s * 56, -1.3)[0], -1.45], [V(s * 22, -0.6)[0], -0.55], [V(s * 10, -1.2)[0], -1.25]], 0.06, 0.13); flaeche(c, Q, heller(f, 0.14), 0.024, { ecke: 0.3 }); }
  }
  // gemeinsame Extras vor der Brust
  if (!hinten) {
    if (look.fliege) { const p = V(0, -1.72); for (const s of [-1, 1]) flaeche(c, [[p[0], p[1]], [p[0] + s * 0.24, p[1] - 0.12], [p[0] + s * 0.24, p[1] + 0.12]], look.fliege, 0.026, { ecke: 0.6 }); kreis(c, p[0], p[1], 0.055, look.fliege, 0.06, 0.02); }
    if (look.tragetuch) {
      const tf = look.tragetuch;
      flaeche(c, [V(-62, -1.95), V(-40, -2.1), V(66, -0.95), V(58, -0.62), V(-20, -0.42), V(-58, -0.72)], tf, 0.026, { ecke: 0.6 });
      strich([[-54, -1.75], [-12, -1.3], [52, -0.86]], 0.02, dunkler(tf, 0.5), 0.7);
    }
    if (look.fleck) { const p = V(38, -1.55); if (vor(38)) form(c, [[p[0] - 0.1, p[1] - 0.05], [p[0] + 0.04, p[1] - 0.09], [p[0] + 0.11, p[1] + 0.02], [p[0] + 0.07, p[1] + 0.2], [p[0] - 0.01, p[1] + 0.12], [p[0] - 0.09, p[1] + 0.12]], farbe('#ffffff', 0.92)); }
  }
  // Plastik: heller Streif auf der Lichtseite, Schattenverlauf gegenueber, zarte Querschraffur
  const rechts = -L;
  c.fillStyle = verlauf(c, L * 0.8, 0, rechts * 0.8, 0, [[0, '#2a1230', 0.16], [0.09, '#ffffff', 0.0], [0.24, '#fff8e6', 0.2], [0.42, '#fff8e6', 0], [0.6, '#3a1a34', 0], [0.82, '#3a1a34', 0.17], [1, '#2c1230', 0.42]]);
  c.fillRect(-2.4, -2.5, 4.8, 5);
  // Schlagschatten des Kopfes
  c.fillStyle = kreisverlauf(c, rechts * 0.06, -2.72, 0.96, 1.26, [[0, '#2a1024', 0.42], [0.6, '#2a1024', 0.16], [1, '#2a1024', 0]]);
  c.fillRect(-2, -2.5, 4, 1.4);
  if (fein) {
    c.save(); c.beginPath();
    for (let y = -1.9; y < (M ? M.lang : -0.5); y += 0.085) { const b = y > -0.4 && M ? M.breit : B(y); c.moveTo(rechts * b * (0.25 + 0.3 * zuf(Math.round(y * 100), 2)), y); c.lineTo(rechts * b * 1.2, y - 0.012); }
    c.lineWidth = 0.009; c.strokeStyle = farbe('#2a1230', 0.13); c.stroke(); c.restore();
  }
  if (k !== 'pelzmantel') pinsel(c, [[L * (B(-1.72) - 0.055), -1.76], [L * (B(-1.35) - 0.058), -1.35], [L * (B(-0.9) - 0.06), -0.85]], 0.035, '#fffdf2', { a: 0.85, spitz: [0.7, 0.1] });
  if (K.licht.rand) {
    const r = K.licht.rand;
    pinsel(c, [[rechts * (B(-1.8) - 0.05), -1.85], [rechts * (B(-1.2) - 0.05), -1.2], [rechts * (B(-0.6) - 0.05), -0.6], [rechts * (B(-0.2) - 0.06), -0.2]], 0.03, r, { a: 0.8, spitz: [0.5, 0.2] });
  }
  if (K.nass) for (let i = 0; i < 6; i++) { const u = (K.t * 0.5 + zuf(i, 3)) % 1, x = mi(-0.55, 0.55, zuf(i, 4)), y = mi(-1.6, -0.2, u); pinsel(c, [[x, y - 0.12], [x, y]], 0.026, '#ffffff', { a: 0.5 * K.nass, spitz: [0.1, 1] }); }
  c.restore();
  if (spaet) { frei = true; krawatte(...spaet); }
  if (look.tragetuch && !hinten) {
    // zwei Babys im Tuch
    for (const s of [-1, 1]) {
      const p = [V(s * 26 + 2, -1.1)[0], -1.12 - s * 0.1 + 0.02 * Math.sin(K.t * 9 + s)], sch = Math.sin(K.t * 7 + s) > -0.3;
      kreis(c, p[0], p[1], 0.24, '#fdf6f1', 0.24, 0.036);
      pinsel(c, [[p[0] - 0.02, p[1] - 0.24], [p[0] + 0.03, p[1] - 0.31], [p[0] + 0.08, p[1] - 0.26]], 0.03);
      for (const q of [-1, 1]) linie(c, [[p[0] + q * 0.07, p[1] - 0.055], [p[0] + q * 0.12, p[1] - 0.02], [p[0] + q * 0.07, p[1] + 0.0]], 0.02);
      kreis(c, p[0], p[1] + 0.1, 0.055, '#3a1420', sch ? 0.07 : 0.03, 0.014);
    }
  }
}

// Kette/Medaille/Schal haengen vor Rumpf und Armansatz
export function malSchmuck(c, K, look, S) {
  if (Math.cos(K.dreh) < 0) return;
  const sx = Math.sin(K.dreh) * 0.5, L = K.licht.seite || -1;
  if (S.goldkette) {
    const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10; P.push([mi(-0.42, 0.42, u) + sx * Math.sin(Math.PI * u) * 0.5, -1.86 + 0.42 * Math.sin(Math.PI * u)]); }
    linie(c, P, 0.115); linie(c, P, 0.07, '#f0bf2e');
    for (let i = 0; i <= 20; i++) { const p = P[Math.min(10, i >> 1)], q = P[Math.min(10, (i + 1) >> 1)]; kreis(c, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0.018, farbe('#fff3b0', 0.9)); }
  }
  if (S.medaille) {
    const g = typeof S.medaille === 'object' ? S.medaille : {}, r = g.r || 0.42, sch = (g.pendel ?? Math.sin(K.t * 2.2) * 0.04), y = g.tief || -0.95, x = sx * 0.8 + sch;
    for (const s of [-1, 1]) { flaeche(c, [[s * 0.44, -1.98], [s * 0.3, -1.98], [x - s * 0.02, y - r + 0.06], [x + s * 0.12, y - r + 0.02]], s < 0 ? '#c4242f' : '#2f55b8', 0.024, { ecke: 0.3 }); }
    kreis(c, x, y, r, verlauf(c, x + L * r, y - r, x - L * r, y + r, [[0, '#ffe98a'], [0.45, '#f3bf2c'], [1, '#b87a14']]), r, 0.045);
    kreis(c, x, y, r * 0.8, '#f7cd45', r * 0.8, 0.018, '#8a5a10');
    const T = (g.text || 'SAFEST DRIVER').split(' ');
    T.forEach((q, i) => text(c, q, x, y + (i - (T.length - 1) / 2) * r * 0.42, r * 0.34, '#6e430c', { breit: r * 1.35 }));
    pinsel(c, [[x + L * r * 0.85, y - r * 0.1], [x + L * r * 0.62, y - r * 0.62], [x + L * r * 0.1, y - r * 0.88]], 0.05, '#ffffff', { a: 0.9 });
  }
  if (S.halskrause) { kreis(c, sx * 0.3, -1.86, 0.62, '#f4efe6', 0.24, 0.04); linie(c, [[-0.55, -1.86], [sx * 0.3, -1.7], [0.6, -1.86]], 0.02, '#a89c90'); }
}
// Frackschoesse hinter den Beinen
export function malHinten(c, K, look) {
  if (look.kleidung !== 'frack') return;
  const w = K.lw * 1.1, q = Math.sin(K.t * 2.4) * 0.03 + (K.wind || 0) * 0.35;
  for (const s of [-1, 1]) flaeche(c, [[s * 0.66, -0.5], [s * 0.08, -0.4], [s * 0.1 + q * 0.5, 0.5], [s * 0.34 + q, 1.05], [s * 0.6 + q * 0.8, 0.45]], dunkler(look.farbe, 0.1), w, { ecke: 0.6 });
}
