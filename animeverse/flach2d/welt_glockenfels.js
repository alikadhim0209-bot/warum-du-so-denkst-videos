// welt_glockenfels.js – Hafen von Glockenfels am Salzmeer (Heimat von Juro Hall).
// Ebenen: Himmel -30 … Dorf -12 … Steg -4 | Figur 0–12 | Vordergrund 20+. Konturen hinten dünner und farbig (Tiefe).
import { THREE, teil, linie, oval, gruppe, dunkler } from './form2d.js';
import { praegung } from './figur_juro.js';
let saat = 7; const zuf = (a = 0, b = 1) => { saat = (saat * 16807) % 2147483647; return a + (b - a) * (saat / 2147483647); };
const R = (x, y, b, h) => [[x, y, 1], [x + b, y, 1], [x + b, y + h, 1], [x, y + h, 1]];

function glocke(gr, x, y, s, ebene, farbe = '#C99A45', riss = false) {
  const p = gruppe(gr, x, y, s); teil(p, R(-3, -14, 6, 16), { farbe: '#5b3a22', ebene, kontur: 2 });
  teil(p, oval(0, 62, 7, 8), { fertig: true, farbe: '#7a5524', ebene, kontur: 2.6 });
  const T = teil(p, [[-10, 0], [10, 0], [21, 14], [25, 38], [38, 60, 1], [-38, 60, 1], [-25, 38], [-21, 14]], { farbe, ebene: ebene + .1, kontur: 3, schatten: [10, 3], schraffur: [15, 5], schraffAbstand: 5, schraffBreite: 1.2 });
  linie(T, [[-34, 53], [34, 53]], { b: 2, spitz: 0, farbe: '#5f4014' }); linie(T, [[-13, 10], [-17, 40]], { b: 4, farbe: '#FBE6AC' }); if (riss) linie(T, [[10, 60], [3, 46], [12, 36], [6, 22]], { b: 4 });
  return p;
}

function haus(gr, x, y, b, h, wand, dach, ebene) {
  const g = gruppe(gr, x, y), K = '#2a2430';
  const W = teil(g, R(-b / 2, -h, b, h + 40), { farbe: wand, ebene, kontur: 2.6, konturFarbe: K, schatten: [b * .24, 0], schraffur: [b * .32, 0], schraffAbstand: 8, schraffBreite: 1.2, schraffFarbe: K });
  for (let i = 0; i < 5; i++) { const X = zuf(-b * .42, b * .2), Y = -zuf(12, h - 12); linie(W, [[X, Y], [X + 12, Y]], { b: 1.6, farbe: K, alpha: .5 }); linie(W, [[X + 6, Y + 6], [X + 16, Y + 6]], { b: 1.6, farbe: K, alpha: .5 }); }
  const D = teil(g, [[-b * .62, -h + 6, 1, -.08], [-b * .06, -h - b * .62, 1], [b * .06, -h - b * .62, 1, -.08], [b * .62, -h + 6, 1]], { farbe: dach, ebene: ebene + .1, kontur: 2.8, konturFarbe: K, schatten: [b * .2, 4] });
  for (let k = 1; k < 4; k++) linie(D, [[-b * .6, -h + 6 - k * b * .14], [0, -h + 10 - k * b * .14], [b * .6, -h + 6 - k * b * .14]], { b: 1.8, farbe: K, spitz: .4 });
  for (let r = 0; r < Math.floor(h / 62); r++) for (const s of b > 80 ? [-1, 1] : [0]) {
    const X = s * b * .23, Y = -h + 24 + r * 58; if (r === Math.floor(h / 62) - 1 && s >= 0) continue;
    teil(g, [[X - 9, Y + 26, 1], [X - 9, Y + 6], [X, Y - 3], [X + 9, Y + 6], [X + 9, Y + 26, 1]], { farbe: zuf() > .4 ? '#FFD98A' : '#46525e', ebene: ebene + .2, kontur: 2.4, konturFarbe: K }); linie({ gr: g, ebene: ebene + .3 }, [[X, Y], [X, Y + 26]], { b: 1.6, farbe: K, spitz: 0 }); linie({ gr: g, ebene: ebene + .3 }, [[X - 12, Y + 28], [X + 12, Y + 28]], { b: 4, farbe: '#6d4a30', spitz: 0 });
  }
  const X = b > 80 ? b * .2 : 0; teil(g, [[X - 13, 0, 1], [X - 13, -28], [X, -38], [X + 13, -28], [X + 13, 0, 1]], { farbe: '#6B4028', ebene: ebene + .2, kontur: 2.4, konturFarbe: K }); teil(g, oval(X + 7, -14, 2, 2, 0, 10), { fertig: true, farbe: '#E8B84D', ebene: ebene + .3, kontur: 0 });
  return g;
}

function schiff(gr, x, y, s, ebene, segel) {
  const g = gruppe(gr, x, y, s), K = '#2a2430', o = { konturFarbe: K };
  for (const X of [-70, 60]) linie({ gr: g, ebene }, [[X, 0], [X - 8, 34]], { b: 7, farbe: K, spitz: 0 });
  linie({ gr: g, ebene: ebene + .05 }, [[-120, 30], [-90, 38], [90, 38], [126, 24]], { b: 9, farbe: '#8d9aa3', spitz: .2 });
  const R1 = teil(g, [[-120, -36, 1], [-80, -26], [70, -26], [134, -46, 1], [104, 6], [-96, 10]], { farbe: '#8A5836', ebene: ebene + .2, kontur: 3.4, ...o, schatten: [2, 14], schraffur: [4, 20], schraffAbstand: 8, schraffFarbe: K });
  linie(R1, [[-116, -20], [0, -10], [124, -28]], { b: 2.4, farbe: K }); for (const X of [-60, -25, 10, 45]) teil(g, oval(X, -2, 5, 5, 0, 14), { fertig: true, farbe: '#FFD98A', ebene: ebene + .3, kontur: 2, ...o });
  linie({ gr: g, ebene: ebene + .1 }, [[0, -24], [0, -210]], { b: 7, farbe: '#4a2f20', spitz: 0 });
  const S = gruppe(g, 0, 0), T = teil(S, [[4, -200, 1], [70, -150], [92, -60, 1], [46, -44], [4, -48, 1]], { farbe: segel, ebene: ebene + .2, kontur: 3.2, ...o, schatten: [12, 6], schraffur: [18, 10], schraffAbstand: 8, schraffFarbe: K }); linie(T, [[6, -150], [66, -130]], { b: 2, farbe: K }); linie(T, [[6, -100], [86, -90]], { b: 2, farbe: K });
  teil(S, [[-6, -190, 1], [-44, -120], [-74, -50, 1], [-6, -52, 1]], { farbe: '#EFE4CC', ebene: ebene + .2, kontur: 3.2, ...o, schatten: [8, 4] });
  const W = gruppe(g, 0, -210); teil(W, [[0, -4, 1], [44, 4, 1], [0, 14, 1]], { farbe: '#C6452F', ebene: ebene + .3, kontur: 2.4, ...o });
  return { g, S, W, x };
}
function wolke(gr, x, y, s, ebene, f) { const g = gruppe(gr, x, y, s); teil(g, [[-150, 20, 1], [-130, -8], [-88, -14], [-60, -52], [-6, -58], [30, -34], [80, -44], [116, -10], [160, 20, 1]], { farbe: f, ebene, kontur: 0, schatten: [6, 16], schattenFarbe: '#E9D3B8' }); g.userData.x = x; return g; }

export function baueGlockenfels(sz) {
  const w = {}, H = w.himmel = gruppe(sz), F = w.fern = gruppe(sz), M = w.mitte = gruppe(sz), N = w.nah = gruppe(sz), V = w.vorn = gruppe(sz);
  // Himmel in flachen Bändern, Sonne oben links (Lichtquelle)
  ['#8FC3C4', '#A5CEC6', '#C0D9C6', '#DCE0C0', '#F0DFB4', '#F6D3A0'].forEach((f, i) => teil(H, [[-300, i * 190 - 40, 1], [200, i * 190 - (i ? 24 : 40)], [700, i * 190 + (i ? 12 : -40)], [1400, i * 190 - (i ? 20 : 40), 1], [1400, 1500, 1], [-300, 1500, 1]], { farbe: f, ebene: -30 + i * .1, kontur: 0 }));
  teil(H, oval(190, 330, 128), { fertig: true, farbe: '#FBE3AE', ebene: -29, kontur: 0 }); teil(H, oval(190, 330, 92), { fertig: true, farbe: '#FFF2CF', ebene: -28.9, kontur: 0 });
  w.wolken = [[260, 470, 1.1], [860, 330, 1.35], [620, 700, .8], [1180, 620, 1], [-60, 640, .9]].map(([x, y, s], i) => wolke(H, x, y, s, -28 + i * .1, '#FBF3E2'));
  // ferne Tafelberge
  teil(F, [[-300, 1130, 1], [-300, 930, 1], [-150, 920, 1], [-110, 980, 1], [40, 984, 1], [70, 900, 1], [230, 892, 1], [300, 1010, 1], [560, 1030, 1], [600, 960, 1], [800, 950, 1], [850, 1040, 1], [1400, 1020, 1], [1400, 1130, 1]], { farbe: '#B9A8A0', ebene: -26, kontur: 2, konturFarbe: '#8d7d7c', schatten: [16, 10], schattenFarbe: '#A08F8C' });
  // Salzmeer mit Schollen
  const S = teil(F, [[-300, 1106, 1], [1400, 1106, 1], [1400, 1960, 1], [-300, 1960, 1]], { farbe: '#F1ECE2', ebene: -25, kontur: 2.4, konturFarbe: '#9b8f8c' });
  for (let i = 0; i < 9; i++) { const y = 1118 + i * i * 6.5; linie(S, [[-300, y], [200, y + 4], [700, y - 3], [1400, y + 3]], { b: 1.6 + i * .3, farbe: '#C9C2BC', spitz: 0 }); }
  for (let i = 0; i < 46; i++) { const t = zuf(), y = 1118 + t * t * 500, x = zuf(-250, 1350), l = 14 + t * 60; linie(S, [[x, y], [x + l * .5, y + 8 * t + 3], [x + l, y - 4 * t]], { b: 1.5 + t * 2, farbe: '#B4B5B8' }); }
  for (let i = 0; i < 12; i++) { const y = zuf(1130, 1380), x = zuf(-200, 1300), s = (y - 1090) / 220; teil(F, [[x - 26 * s, y, 1], [x - 8 * s, y - 30 * s, 1], [x + 6 * s, y - 14 * s, 1], [x + 16 * s, y - 24 * s, 1], [x + 30 * s, y, 1]], { farbe: '#FBF8F0', ebene: -24, kontur: 2, konturFarbe: '#8f8a90', schatten: [9 * s, 0], schattenFarbe: '#C3CBD2' }); }
  w.schiffe = [schiff(F, 700, 1130, .55, -23, '#D9803F'), schiff(M, 330, 1235, .95, -21, '#3E8E8C')];
  // Dorf auf dem Glockenfelsen (rechts), kleiner Fels links
  const K = '#2a2430';
  teil(M, [[640, 1420, 1], [690, 1180], [720, 1010, 1], [800, 990], [840, 900, 1], [1000, 880], [1060, 800, 1], [1400, 780, 1], [1400, 1460, 1]], { farbe: '#B98A66', ebene: -20, kontur: 3.4, konturFarbe: K, schatten: [30, 0], schraffur: [46, 0], schraffAbstand: 12, schraffBreite: 2, schraffFarbe: K, linien: [{ p: [[700, 1200], [820, 1180], [900, 1210]], b: 3, farbe: K }, { p: [[740, 1060], [860, 1050], [980, 1080]], b: 3, farbe: K }, { p: [[760, 1310], [900, 1290], [1100, 1320]], b: 3, farbe: K }, { p: [[900, 960], [1010, 950]], b: 3, farbe: K }] });
  haus(M, 1010, 900, 96, 150, '#E8D3AE', '#A9462F', -19); haus(M, 1180, 820, 120, 190, '#D9C3A0', '#3F6F78', -19.5); haus(M, 770, 1010, 84, 100, '#EFDDBB', '#C0632F', -18.6);
  haus(M, 890, 1130, 110, 128, '#DDB98C', '#7C3E2C', -17.8); haus(M, 1050, 1160, 120, 170, '#F0DFC0', '#3F6F78', -17.4); haus(M, 1200, 1190, 100, 120, '#E4C79C', '#A9462F', -17);
  haus(M, 760, 1260, 104, 110, '#EAD6B4', '#4C6A4E', -16.6); haus(M, 960, 1330, 120, 130, '#E0BE92', '#B8552F', -16);
  // stiller Glockenturm mit der gesprungenen Riesenglocke (Merk dir das!)
  const tu = gruppe(M, 880, 905); const TW = teil(tu, [[-64, 10, 1], [-52, -300, 1], [52, -300, 1], [64, 10, 1]], { farbe: '#CDB38E', ebene: -19.8, kontur: 3.6, konturFarbe: K, schatten: [28, 0], schraffur: [40, 0], schraffAbstand: 10, schraffBreite: 1.6, schraffFarbe: K });
  for (let i = 0; i < 9; i++) linie(TW, [[-60 + (i % 3) * 30, -40 - i * 16], [-34 + (i % 3) * 30, -40 - i * 16]], { b: 2, farbe: K, alpha: .6 });
  teil(tu, [[-40, -196, 1], [-40, -262], [0, -290], [40, -262], [40, -196, 1]], { farbe: '#33414C', ebene: -19.7, kontur: 3, konturFarbe: K }); glocke(tu, 0, -272, .92, -19.65, '#8F8468', true);
  teil(tu, [[-72, -296, 1, -.1], [0, -400, 1, -.1], [72, -296, 1]], { farbe: '#3F6F78', ebene: -19.6, kontur: 3.4, konturFarbe: K, schatten: [22, 4] }); w.fahne = gruppe(tu, 0, -400); linie({ gr: tu, ebene: -19.7 }, [[0, -396], [0, -446]], { b: 4, farbe: K, spitz: 0 }); w.fahne.position.y = -440; teil(w.fahne, [[0, -6, 1], [30, -2], [58, -8, 1], [50, 6, 1], [60, 20, 1], [28, 18], [0, 22, 1]], { farbe: '#E5AC34', ebene: -19.5, kontur: 2.6, konturFarbe: K });
  // Windrad links auf einem Felsen
  teil(M, [[-300, 1400, 1], [-300, 1020, 1], [-60, 1010, 1], [60, 1060], [130, 1200], [190, 1400, 1]], { farbe: '#C2946D', ebene: -20, kontur: 3.4, konturFarbe: K, schatten: [26, 0], schraffur: [42, 6], schraffAbstand: 12, schraffBreite: 2, schraffFarbe: K });
  haus(M, 40, 1080, 92, 190, '#EFDDBB', '#7C3E2C', -19); haus(M, -80, 1130, 110, 120, '#DDB98C', '#3F6F78', -18.5); haus(M, 105, 1240, 90, 96, '#E8D3AE', '#C0632F', -18);
  w.rad = gruppe(M, 40, 905); for (let i = 0; i < 4; i++) { const f = gruppe(w.rad); f.rotation.z = i * Math.PI / 2; linie({ gr: f, ebene: -17.9 }, [[0, 0], [0, -116]], { b: 5, farbe: K, spitz: 0 }); teil(f, [[3, -28, 1], [30, -34, 1], [30, -112, 1], [3, -112, 1]], { farbe: '#F3E9D3', ebene: -17.8, kontur: 2.6, konturFarbe: K, schatten: [7, 0], linien: [-52, -72, -92].map(y => ({ p: [[2, y], [32, y - 3]], b: 1.8, farbe: K })) }); } teil(w.rad, oval(0, 0, 10), { fertig: true, farbe: '#A9462F', ebene: -17.7, kontur: 2.6 });
  // Glockenleine quer übers Bild (alle Klöppel fehlen: im Dorf ist es still)
  w.leine = []; const leine = [[-120, 760], [140, 800], [420, 812], [700, 790], [830, 742]]; linie({ gr: M, ebene: -16 }, leine, { b: 4, farbe: K, spitz: 0 });
  [[20, 783], [140, 800], [260, 808], [390, 812], [520, 808], [640, 797], [750, 772]].forEach(([x, y], i) => i % 2 ? w.leine.push(glocke(M, x, y + 8, .42 + (i % 3) * .06, -15.5)) : (() => { const f = gruppe(M, x, y); teil(f, [[-15, 0, 1], [15, 0, 1], [0, 40, 1]], { farbe: ['#C6452F', '#1F7276', '#E5AC34', '#C6452F'][i / 2], ebene: -15.5, kontur: 2.6, schatten: [5, 0] }); w.leine.push(f); })());
  // Menschen am Kai (Gehzyklus), jeder anders
  const mensch = (x, y, s, haut, haar, oben, unten, extra, tempo) => { const g = gruppe(M, x, y, s), e = -14 + zuf(), b = [0, 1].map(i => { const b = gruppe(g, 0, -46); teil(b, [[-6, 0, 1], [6, 0, 1], [6, 40, 1], [11, 47, 1], [-6, 47, 1]], { farbe: i ? unten : dunkler(unten), ebene: e + i * .02, kontur: 2.6, konturFarbe: K }); return b; });
    const a1 = gruppe(g, 0, -88); teil(a1, [[-5, 0], [5, 0], [5, 34], [0, 40], [-5, 34]], { farbe: dunkler(oben), ebene: e - .01, kontur: 2.6, konturFarbe: K });
    teil(g, extra === 'rock' ? [[-10, -94], [10, -94], [14, -60], [22, -16, 1], [-22, -16, 1], [-14, -60]] : [[-13, -94], [13, -94], [13, -44, 1], [-13, -44, 1]], { farbe: oben, ebene: e + .03, kontur: 2.8, konturFarbe: K, schatten: [6, 0] });
    if (haar[1] === 'lang') teil(g, [[-15, -122], [0, -136], [14, -120], [12, -98], [4, -74, 1], [-20, -78, 1], [-17, -100]], { farbe: haar[0], ebene: e + .035, kontur: 2.6, konturFarbe: K });
    const KO = teil(g, [[-12, -118], [0, -128], [12, -118], [13, -108], [6, -95], [-7, -95]], { farbe: haut, ebene: e + .04, kontur: 2.6, konturFarbe: K, schatten: [5, 0] }); teil(g, oval(7, -111, 1.8, 2.6, 0, 12), { fertig: true, farbe: K, ebene: e + .05, kontur: 0 }); linie(KO, [[4, -101], [11, -102]], { b: 1.8, farbe: K }); if (haar[1] === 'bart') teil(g, [[-8, -106], [12, -103], [8, -84, 1], [-4, -92]], { farbe: haar[0], ebene: e + .06, kontur: 2, konturFarbe: K });
    teil(g, haar[1] === 'hut' ? [[-22, -118], [-10, -122], [-8, -136], [8, -136], [10, -122], [22, -118], [0, -114]] : [[-14, -108, 1], [-15, -124], [0, -134], [14, -124], [13, -117, 1], [-6, -118]], { farbe: haar[0], ebene: e + .07, kontur: 2.6, konturFarbe: K });
    const a2 = gruppe(g, 0, -88); teil(a2, [[-5, 0], [5, 0], [5, 34], [0, 40], [-5, 34]], { farbe: oben, ebene: e + .1, kontur: 2.6, konturFarbe: K }); if (extra === 'korb') teil(a2, [[-15, 38, 1], [15, 38, 1], [11, 58, 1], [-11, 58, 1]], { farbe: '#C99A5B', ebene: e + .12, kontur: 2.6, konturFarbe: K, linien: [{ p: [[-14, 47], [14, 47]], b: 1.6, farbe: K }] });
    return { g, b, a1, a2, x, tempo, s }; };
  teil(M, [[-300, 1400, 1], [1400, 1400, 1], [1400, 1560, 1], [-300, 1560, 1]], { farbe: '#C8A27A', ebene: -14.5, kontur: 3.4, konturFarbe: K }); for (let i = 0; i < 26; i++) linie({ gr: M, ebene: -14.4 }, [[-280 + i * 64, 1412 + (i % 3) * 22], [-240 + i * 64, 1412 + (i % 3) * 22]], { b: 2.4, farbe: '#8A6746' });
  w.leute = [mensch(120, 1452, 1.05, '#C98F67', ['#3b2a26', 'lang'], '#A9462F', '#5b4636', 'rock', 34), mensch(830, 1440, 1, '#F0C6A0', ['#D9C7A4', 'bart'], '#4C6A4E', '#4a4450', 'korb', -30), mensch(1090, 1458, 1.08, '#8D5B3E', ['#E5AC34', 'hut'], '#EFE6D2', '#3F6F78', '', -38), mensch(-90, 1462, .82, '#EDBE95', ['#7C3216', 'kurz'], '#3F6F78', '#8A552F', '', 46)];
  // Steg vorn
  const P = teil(N, [[-300, 1548, 1], [1400, 1548, 1], [1400, 2000, 1], [-300, 2000, 1]], { farbe: '#A87447', ebene: -6, kontur: 5 }); w.steg = P;
  [1548, 1610, 1694, 1806].forEach((y, r) => { const h = [62, 84, 112, 150][r]; if (r) linie(P, [[-300, y], [1400, y]], { b: 5, spitz: 0 }); teil(N, R(-300, y + h * .72, 1700, h * .28 - 3), { farbe: '#8A5A34', ebene: -5.9, kontur: 0 }); for (let i = 0; i < 6; i++) { const X = -280 + i * 330 + (r % 2) * 160; linie(P, [[X, y], [X, y + h]], { b: 5, spitz: 0 }); for (const d of [-12, 12]) teil(N, oval(X + d, y + h * .3, 3.6, 3.6, 0, 12), { fertig: true, farbe: '#3b2618', ebene: -5.7, kontur: 0 }); const q = X + zuf(60, 160); linie(P, [[q, y + h * .35], [q + 50, y + h * .28], [q + 120, y + h * .38]], { b: 2.6, farbe: '#6B4226' }); linie(P, [[q + 30, y + h * .56], [q + 90, y + h * .52]], { b: 2.2, farbe: '#6B4226' }); } });
  // Kisten + Holzschild mit eingebranntem Markenzeichen
  const ki = gruppe(N, 120, 1618); const k1 = teil(ki, R(-92, -118, 150, 122), { farbe: '#B98550', ebene: -4, kontur: 5, schatten: [22, 6], schraffur: [32, 10], schraffAbstand: 9, schraffBreite: 2 }); for (const y of [-88, -58, -28]) linie(k1, [[-92, y], [58, y]], { b: 3, spitz: 0 }); teil(ki, R(-92, -118, 18, 122), { farbe: '#8F5F35', ebene: -3.9, kontur: 3 }); teil(ki, R(40, -118, 18, 122), { farbe: '#7d512c', ebene: -3.9, kontur: 3 });
  praegung(k1, -17, -58, 108, ['ani.verse', '22']);
  const fa = gruppe(N, 975, 1622); const f1 = teil(fa, [[-54, -140, 1], [54, -140, 1], [68, -70], [54, 2, 1], [-54, 2, 1], [-68, -70]], { farbe: '#9A6236', ebene: -4, kontur: 5, schatten: [24, 4], schraffur: [34, 6], schraffAbstand: 9, schraffBreite: 2 }); for (const X of [-30, 0, 30]) linie(f1, [[X, -140], [X * 1.3, -70], [X, 2]], { b: 3, spitz: 0 }); for (const y of [-116, -24]) teil(fa, [[-62, y - 7, 1], [0, y - 2], [62, y - 7, 1], [63, y + 7, 1], [0, y + 12], [-63, y + 7, 1]], { farbe: '#5d6670', ebene: -3.9, kontur: 3.4, schatten: [26, 0] }); teil(fa, [[-56, -146], [0, -156], [56, -146], [56, -136], [0, -130], [-56, -136]], { farbe: '#F7F3EA', ebene: -3.8, kontur: 4, schatten: [10, 5], schattenFarbe: '#C9CFD4' });
  // Möwen, Salzstaub
  w.moewen = [[300, 560, .9], [420, 620, .7], [690, 540, .6]].map(([x, y, s]) => { const g = gruppe(H, x, y, s), fl = [-1, 1].map(q => { const f = gruppe(g); teil(f, [[0, -4, 1], [q * 30, -20], [q * 74, -6, 1], [q * 34, -6], [0, 8, 1]], { farbe: '#FDFBF5', ebene: -22, kontur: 3, konturFarbe: K }); return f; }); teil(g, oval(0, 2, 9, 14), { fertig: true, farbe: '#FDFBF5', ebene: -21.9, kontur: 3, konturFarbe: K }); return { g, fl, x, y }; });
  w.staub = Array.from({ length: 34 }, () => { const g = gruppe(V), r = zuf(1.6, 4.4); teil(g, oval(0, 0, r, r, 0, 10), { fertig: true, farbe: '#FFFFFF', ebene: 24, kontur: 0 }); return { g, x: zuf(0, 1500), y: zuf(900, 1850), v: zuf(60, 170), p: zuf(0, 6) }; });
  // Klangringe der Stimmgabel
  w.ringe = Array.from({ length: 5 }, () => { const g = gruppe(sz); for (const [r, b, f] of [[100, 5, '#0d0d10'], [100, 2.8, '#FFE9A8']]) for (let k = 0; k < 6; k++) linie({ gr: g, ebene: -2 }, Array.from({ length: 12 }, (_, i) => { const a = k * 1.047 + i / 11 * .82; return [Math.cos(a) * r, Math.sin(a) * r]; }), { b, farbe: f, stufe: b === 5 ? 1 : 2 }); g.visible = false; return g; });
  w.aktualisiere = (t, ton, qx, qy) => { // ton = Zeitpunkt des Schlags
    const seit = t - ton, laut = seit > 0 ? Math.exp(-seit * .9) : 0;
    w.wolken.forEach((c, i) => c.position.x = c.userData.x + t * (9 + i * 3)); w.schiffe.forEach((s, i) => { s.g.position.x = s.x + t * [17, 34][i]; s.g.rotation.z = Math.sin(t * 2 + i) * .02; s.S.scale.x = 1 + Math.sin(t * 2.6 + i) * .04; s.W.scale.x = 1 + Math.sin(t * 9 + i) * .16; });
    w.rad.rotation.z = t * .9; w.fahne.scale.x = 1 + Math.sin(t * 7) * .12; w.fahne.rotation.z = Math.sin(t * 4.2) * .06;
    w.leine.forEach((g, i) => g.rotation.z = Math.sin(t * 2.6 + i) * .06 + laut * Math.sin(seit * 13 + i) * .42);
    w.leute.forEach((m, i) => { const p = t * 5.4 + i, r = Math.sign(m.tempo); m.g.position.x = m.x + t * m.tempo; m.g.scale.x = r * m.s; m.b[0].rotation.z = Math.sin(p) * .42; m.b[1].rotation.z = -Math.sin(p) * .42; m.a1.rotation.z = -Math.sin(p) * .36; m.a2.rotation.z = Math.sin(p) * .3; m.g.position.y = m.g.userData.y0 ?? (m.g.userData.y0 = m.g.position.y); m.g.position.y -= Math.abs(Math.sin(p)) * 2.4; });
    w.moewen.forEach((m, i) => { m.g.position.set(m.x + t * 38, m.y + Math.sin(t * 1.4 + i) * 12 - laut * 30, 0); m.fl.forEach((f, q) => f.rotation.z = (q ? -1 : 1) * Math.sin(t * 7 + i * 2) * .34); });
    w.staub.forEach(s => s.g.position.set((s.x + t * s.v) % 1500 - 150, s.y + Math.sin(t * 1.7 + s.p) * 16, 0));
    w.ringe.forEach((g, i) => { const a = (seit - i * .2) / 1.25; g.visible = a > 0 && a < 1; if (g.visible) { const r = .3 + Math.pow(a, .75) * 9; g.position.set(qx, qy, 0); g.scale.set(r, r, 1); g.rotation.z = i * .5; g.children.forEach(m => m.material.opacity = 1 - a * a); } });
  };
  return w;
}
