// figur_koch.js – Sanji (One Piece, Fan-Figur) im flachen 2D-Comic-Stil (Stil 3), gleiches Skelett und gleiche API
// wie figur_piraten.js / figur_schwertkaempfer.js (drehe, greife, lider, mund, aktualisiere, faustForm). Nur aus Code.
// Merkmale: glatte blonde Haare, Vorhang über dem linken Auge (Bild rechts), Kringelbraue über dem sichtbaren rechten Auge,
//           Zigarette im Mundwinkel mit Glut und Rauch, schlank-athletisch mit langen Beinen, schwarzer Zweireiher mit
//           Goldknöpfen, blaues Nadelstreifen-Hemd, schwarze Krawatte, schwarze Anzughose, schwarze Lederschuhe.
// Koordinaten: Pixel, Ursprung = Mitte zwischen den Füßen am Boden, y nach oben, +x = linke Körperseite (Bild rechts).
// Zusatz-API: fig.tasche(an) blendet die Hosentasche über der rechten Hand ein (Pose „Hand in der Tasche“),
//             fig.rauch (Gruppe am Zigarettenende, für Animation), fig.zigarette(an).
import * as THREE from 'three';
import { Bau2D } from './bau2d.js';
import { ellipse, strich, spiegel, glied } from './form2d.js';
import { mitAbbildung, gliedBand, stiefelTeile, auge, gesichtUmriss, api, haende } from './figur_piraten.js';
import { material } from './stile.js';

const spiegelX = (p) => p.map(([x, y]) => [-x, y]);

export const SANJI = {
  haut: 0xf0c6a0, haar: 0xf5d86a, haarDunkel: 0xcaa23a, haarGlanz: 0xfff2b0,
  anzug: 0x1c1d24, anzugLinie: 0x50586c, hemd: 0x5a8fd2, hemdDunkel: 0x3a66a4, hemdHell: 0x86b2e8, krawatte: 0x121216,
  knopf: 0xd9a63e, knopfDunkel: 0x8a6420, schuh: 0x18161a, schuhDunkel: 0x0c0b0d,
  iris: 0x4a6a8c, irisRand: 0x2a3e58, mund: 0x5a1e1c, zig: 0xf6f2e8, zigFilter: 0xd8a05a, glut: 0xf0642a,
};

export function erstelleSanji(stil, { x = 540, y = 230, massstab = 1, linie = 1 } = {}) {
  const F = SANJI, LW = linie;
  const st = { ...stil, kontur: (stil.kontur ?? 0) * LW };
  const b = new Bau2D(st), K = b.K, C = !!stil.schwarz;
  const S = (pl, w) => strich(pl, w * LW);
  const T = (k, pts, o = {}) => b.teil(k, pts, { randBreite: 3.4 * LW, ...o });
  b.wurzel.position.set(x, y, 0);
  b.wurzel.scale.setScalar(massstab);
  const LH = C ? 0x4a2a1c : 0xbf8660, DL = 0x15100e, LD = F.anzugLinie;

  const becken = b.knochen('becken', null, [0, 810]);
  const bauch = b.knochen('bauch', becken, [0, 900]);
  const brust = b.knochen('brust', bauch, [0, 1010]);
  const hals = b.knochen('hals', brust, [0, 1205]);
  const kopf = b.knochen('kopf', hals, [0, 1250]);
  b.knochen('kiefer', kopf, [0, 1300]);

  // ---------- Beine: lange schlanke Anzughose bis zum Knöchel, Lederschuhe ----------
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    const os = b.knochen('oberschenkel_' + X, becken, [s * 74, 800]);
    const us = b.knochen('unterschenkel_' + X, os, [s * 72, 420]);
    const fu = b.knochen('fuss_' + X, us, [s * 70, 62]);
    const lo = s > 0 ? 0.5 : 0, kx = s * 72;
    // Schuh: Fuß mit Knöchelkappe am Fuß-Knochen, das Hosenbein liegt darüber (Naht verdeckt)
    const ax = s * 70, ay = 62, W = (u, v) => [ax + u * s, ay + v];
    const sf = stiefelTeile(ax, ay, s, 150, 0.84, 0.92);
    fu.userData.stiefel = sf.pruef;
    const fR = T(fu, sf.fuss, { farbe: F.schuh, L: 6.1 + lo, glatt: 2, schatten: 1 });
    b.clip(fR, [W(-90, -48), W(90, -48), W(90, -90), W(-90, -90)], F.schuhDunkel);                   // Sohle
    b.clip(fR, S([W(-56, -47), W(74, -47)], 2.4), 0x6a7084);
    b.clip(fR, [W(-56, -48), W(-18, -48), W(-18, -80), W(-56, -80)], 0x2a2a32);                      // Absatz
    b.clip(fR, S([W(-30, -14), W(8, -2), W(46, -16)], 2.2), LD);                                    // Kappennaht
    b.clip(fR, S([W(-36, -30), W(-28, -8)], 4), 0xaab0c4);                                          // Glanz
    const oR = T(os, glied([s * 74, 800], [s * 72, 420], [[0, 60, 62], [0.4, 54, 54], [0.8, 46, 46], [1, 43, 43]]), { farbe: F.anzug, L: 6.3 + lo, glatt: 1, schatten: 1 });
    const uR = T(us, glied([s * 72, 440], [s * 70, 84], [[0, 43, 43], [0.25, 45, 44], [0.7, 40, 40], [1, 39, 39]], 3, [1, 0.12]), { farbe: F.anzug, L: 6.5 + lo, konturL: 6.29 + lo, glatt: 1, schatten: 1 });
    b.clip(oR, S([[kx - 2 * s, 780], [kx - 1 * s, 470]], 1.8), LD);                                  // Bügelfalte
    b.clip(uR, S([[kx - 1 * s, 430], [s * 70, 80]], 1.8), LD);
    b.clip(oR, S([[kx - 16, 452], [kx + 2, 444], [kx + 16, 450]], 2.2), LD);                         // Kniefalten
    b.clip(oR, S([[kx - 22, 720], [kx - 6, 680]], 2), LD);
    b.clip(uR, S([[kx - 20, 122], [kx, 112], [kx + 18, 124]], 2.2), LD);                             // Stauchfalte über dem Schuh
    b.clip(uR, S([[kx - 14, 150], [kx + 10, 142]], 2), LD);
    b.clip(uR, S([[s * 70 - 40, 86], [s * 70 + 40, 86]], 2.4), LD);                                  // Saum
  }
  // ---------- Hose oben ----------
  const hoR = T(becken, [[-138, 830], [138, 830], [140, 740], [132, 690], [38, 652], [0, 640], [-38, 652], [-132, 690], [-140, 740]],
    { farbe: F.anzug, L: 10, glatt: 2, konturL: 5.9, ohneSchatten: true });
  b.flach(becken, S([[0, 770], [1, 650]], 3.2), stil.konturFarbe ?? DL, 10.5);
  for (const s of [-1, 1]) b.clip(hoR, S([[s * 40, 760], [s * 30, 700]], 2.2), LD);

  // ---------- Hals ----------
  const G = { cw: 20, cy: 1268, gm: [46, 1296], jx: 74, jy: 1332, sw: 79 };
  const kinn = [[-(G.jx + 3), G.jy + 10], [-G.jx, G.jy], [-G.cw, G.cy - 1], [G.cw, G.cy - 1], [G.jx, G.jy], [G.jx + 3, G.jy + 10]];
  const unterKinn = (dy) => [...kinn, ...kinn.slice().reverse().map(([u, v]) => [u * 0.96, v - dy])];
  const hsR = T(hals, [[-44, 1300], [-45, 1250], [-66, 1236], [-100, 1222], [0, 1120], [100, 1222], [66, 1236], [45, 1250], [44, 1300]],
    { farbe: F.haut, L: 11, glatt: 2, schatten: unterKinn(24), wurf: { schwarz: unterKinn(8), schraffur: unterKinn(15).map(([u, v]) => [u, v - 7]) } });
  for (const s of [-1, 1]) b.clip(hsR, S([[s * 28, 1272], [s * 20, 1246], [s * 8, 1228]], 2.2), LH);

  // ---------- Hemd, Krawatte ----------
  const hmR = T(brust, [[-58, 1238], [-30, 1222], [0, 1214], [30, 1222], [58, 1238], [40, 1140], [0, 1040], [-40, 1140]], { farbe: F.hemd, L: 11.5, glatt: 1, schatten: [[14, 1260], [90, 1260], [90, 1020], [6, 1020]] });
  for (let xx = -54; xx <= 54; xx += 9) b.clip(hmR, S([[xx, 1250], [xx, 1030]], 1.3), F.hemdHell);     // Nadelstreifen
  const kwR = T(brust, [[-9, 1212], [9, 1212], [15, 1120], [0, 1066], [-15, 1120]], { farbe: F.krawatte, L: 11.7, glatt: 0, kontur: 0.6, rand: 1 });
  b.clip(kwR, S([[-5, 1200], [-9, 1124]], 2), LD);
  const knR = T(brust, [[-14, 1234], [14, 1234], [9, 1208], [-9, 1208]], { farbe: F.krawatte, L: 11.75, glatt: 1, kontur: 0.6, rand: 1 });
  b.clip(knR, S([[-8, 1228], [-5, 1212]], 2), LD);

  // ---------- Sakko: Zweireiher, schlanke V-Form, Muskeln zeichnen sich im Stoff ab ----------
  const torso0 = [[-50, 1242], [-78, 1232], [-112, 1220], [-146, 1208], [-166, 1200], [-178, 1186], [-182, 1164], [-181, 1138], [-174, 1084], [-156, 1000], [-138, 900], [-140, 830], [-146, 772], [-146, 772]];
  const jacke = [...torso0, ...spiegelX(torso0).reverse(), [50, 1242], [34, 1150], [4, 1052], [0, 1040], [-34, 1150]];
  const tR = T(brust, jacke, { farbe: F.anzug, L: 12, glatt: 1, schatten: 1 });
  b.clip(tR, S([[4, 1050], [14, 960], [22, 860], [26, 768]], 2.6), LD);                                  // Schließkante (links über rechts)
  for (const s of [-1, 1]) {
    b.clip(tR, S([[s * 122, 1126], [s * 100, 1096], [s * 66, 1084]], 2.2), LD);                          // Brustmuskel im Stoff
    b.clip(tR, S([[s * 150, 1010], [s * 132, 950], [s * 126, 880]], 2), LD);                             // Taillenfalte
    b.clip(tR, S([[s * 166, 1150], [s * 148, 1122]], 2), LD);                                            // Achselfalte
    b.clip(tR, S([[s * 132, 872], [s * 66, 868]], 2.4), LD);                                             // Taschenklappe
    b.clip(tR, S([[s * 132, 872], [s * 130, 850], [s * 68, 846], [s * 66, 868]], 1.8), LD);
    b.clip(tR, S([[s * 136, 780], [s * 40, 778]], 2.2), LD);                                             // Saumnaht
  }
  b.clip(tR, S([[70, 1106], [118, 1110]], 2.4), LD);                                                    // Brusttasche links
  for (const yy of [1004, 930, 856]) for (const xx of [-34, 58]) {                                       // Goldknöpfe 2 × 3
    const kn = T(brust, ellipse(xx, yy, 10.5, 10.5), { farbe: F.knopf, L: 12.4, kontur: 0.55, schatten: 1 });
    b.clip(kn, ellipse(xx, yy, 5, 5), F.knopfDunkel); b.clip(kn, ellipse(xx - 3, yy + 3, 2.4, 2.4), 0xfff1c0);
  }
  // Revers (spitz), liegen über Hemd und Krawattenende; Hemdkragen darüber
  for (const s of [-1, 1]) {
    const rv = [[50, 1244], [84, 1226], [98, 1166], [78, 1150], [92, 1136], [6, 1048], [0, 1040], [34, 1150]].map(([u, v]) => [s * u, v]);
    const rR = T(brust, s > 0 ? rv : rv.slice().reverse(), { farbe: F.anzug, L: 12.6 + (s > 0 ? 0.05 : 0), glatt: 0, kontur: 0.6, rand: 1 });
    b.clip(rR, S([[s * 46, 1236], [s * 32, 1150], [s * 4, 1050]], 2.4), LD);
    b.clip(rR, S([[s * 96, 1164], [s * 78, 1150], [s * 90, 1138]], 2), LD);
    const kr = [[20, 1262], [54, 1256], [62, 1226], [30, 1196], [10, 1232]].map(([u, v]) => [s * u, v]);
    const cR = T(brust, s > 0 ? kr : kr.slice().reverse(), { farbe: F.hemd, L: 12.8, glatt: 0, kontur: 0.6, schatten: s > 0 ? 1 : 0 });
    b.clip(cR, S([[s * 22, 1258], [s * 13, 1234], [s * 30, 1200]], 2), F.hemdDunkel);
  }

  // ---------- Arme: Sakkoärmel mit Ellbogen, Hemdmanschette ----------
  const ARM = { R: { sch: [-146, 1176], ell: [-156, 922], hg: [-164, 690] }, L: { sch: [146, 1176], ell: [156, 922], hg: [164, 690] } };
  const faustTeile = {};
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', A = ARM[X];
    const oa = b.knochen('oberarm_' + X, brust, A.sch), ua = b.knochen('unterarm_' + X, oa, A.ell);
    b.knochen('hand_' + X, ua, A.hg);
    const bump = (tt, c, w) => (Math.abs(tt - c) < w ? Math.cos((Math.PI / 2) * (tt - c) / w) ** 2 : 0);
    const armAus = (tt) => 33 - 3 * tt + 6 * bump(tt, 0.1, 0.42) + 12 * bump(tt, 0.6, 0.38);
    const armIn = (tt) => 38 - 6 * tt + 4 * bump(tt, 0.04, 0.34) + 22 * bump(tt, 0.55, 0.34);
    const pa = Array.from({ length: 31 }, (_, k) => { const tt = k / 30; return [tt, armAus(tt), armIn(tt)]; });
    const oaR = T(oa, glied(A.sch, A.ell, s > 0 ? pa : pa.map(([q, l, r]) => [q, r, l]), 12, [0.3, 1]), { farbe: F.anzug, L: 30, glatt: 2, konturL: 11.9, schatten: 1 });
    const ul = Math.hypot(A.ell[0] - A.sch[0], A.ell[1] - A.sch[1]), uu = [(A.ell[0] - A.sch[0]) / ul, (A.ell[1] - A.sch[1]) / ul], un = [-uu[1] * s, uu[0] * s];
    const Q = (t, q) => [A.sch[0] + uu[0] * ul * t + un[0] * q, A.sch[1] + uu[1] * ul * t + un[1] * q];   // q > 0 = außen
    b.clip(oaR, S([Q(0.02, -26), Q(0.1, -10), Q(0.2, 4)], 2.2), LD);                                     // Ärmelnaht an der Schulter
    const bz = Array.from({ length: 13 }, (_, k) => { const tt = 0.36 + 0.4 * k / 12; return Q(tt, -armIn(tt) * (1 - 0.5 * Math.sin(Math.PI * k / 12))); });
    b.clip(oaR, S(bz, 2.2), LD);                                                                         // Bizeps wölbt den Stoff (Bogen)
    b.clip(oaR, S([Q(0.34, 14), Q(0.44, 4), Q(0.5, -10)], 2), LD);                                       // Spannfalte Delta → Bizeps
    b.clip(oaR, S([Q(0.5, armAus(0.5) - 9), Q(0.62, armAus(0.62) - 7), Q(0.74, armAus(0.74) - 9)], 2), LD);   // Trizeps
    b.clip(oaR, S([Q(0.86, -28), Q(0.92, -6), Q(0.9, 16)], 2.2), LD);                                    // Ellbogenfalten
    b.clip(oaR, S([Q(0.94, -22), Q(0.99, 0)], 2), LD);
    const kd = st.kontur ?? 3;
    b.flach(oa, strich(Array.from({ length: 33 }, (_, k) => 0.3 + 0.66 * k / 32).map((tt) => Q(tt, -armIn(tt) - kd * 0.45)), kd), stil.konturFarbe ?? DL, 30.6);   // Innenkontur Arm/Rumpf
    const fw = s > 0 ? [[0, 36, 34], [0.2, 43, 37], [0.5, 38, 34], [0.8, 32, 30], [1, 30, 29]] : [[0, 34, 36], [0.2, 37, 43], [0.5, 34, 38], [0.8, 30, 32], [1, 29, 30]];
    const uaR = T(ua, glied(A.ell, A.hg, fw, 8, [1, 0.25]), { farbe: F.anzug, L: 32, glatt: 1, konturL: 29.9, schatten: 1 });
    const fa = (t, q) => [A.ell[0] + (A.hg[0] - A.ell[0]) * t + q, A.ell[1] + (A.hg[1] - A.ell[1]) * t];
    b.clip(uaR, S([fa(0.06, -s * 26), fa(0.12, -s * 6), fa(0.1, s * 14)], 2.2), LD);
    b.clip(uaR, S([fa(0.5, -s * 20), fa(0.62, -s * 4)], 2), LD);
    b.clip(uaR, S([fa(0.9, -40), fa(0.9, 40)], 2.2), LD);                                               // Ärmelsaum
    for (const t of [0.8, 0.86]) b.clip(uaR, ellipse(...fa(t, s * 20), 3.4, 3.4), F.knopf);              // Ärmelknöpfe außen
    const gb = gliedBand(A.ell, A.hg, fw, 0.94, 1.05, -2);
    const mR = T(ua, gb.pts, { farbe: F.hemd, L: 31.5, glatt: 1, kontur: 0.7, schatten: 1 });            // Hemdmanschette schaut heraus
    b.clip(mR, S([gb.P(0.985, 40), gb.P(0.985, -40)], 1.6), F.hemdDunkel);
  }
  haende(b, K, ARM, faustTeile, F, LH);
  // Hosentasche rechts (Bild links): liegt über der Hand, wenn sie in der Tasche steckt (fig.tasche)
  const taschenTeile = [
    b.flach(becken, [[-142, 771], [-58, 771], [-64, 672], [-136, 680], [-141, 730]], F.anzug, 36),
    b.flach(becken, S([[-146, 771], [-54, 771]], (st.kontur ?? 3)), DL, 36.1),                           // Sakkosaum über dem Handgelenk
    b.flach(becken, S([[-140, 778], [-60, 778]], 2.2), LD, 36.2),
    b.flach(becken, S([[-132, 760], [-100, 752], [-76, 722]], 2.4), LD, 36.2),                           // Tascheneingriff
    b.flach(becken, S([[-120, 736], [-92, 716]], 2), LD, 36.2),                                          // Stoff wölbt sich über der Faust
  ];
  for (const m of taschenTeile) m.visible = false;

  // ---------- Kopf ----------
  for (const s of [-1, 1]) {
    const o = T(kopf, ellipse(s * 84, 1382, 14, 26, s * 0.12), { farbe: F.haut, L: 19, schatten: 1 });
    b.clip(o, S([[s * 79, 1398], [s * 86, 1390], [s * 86, 1372], [s * 80, 1364]], 2.4), LH);
  }
  const gR = T(kopf, gesichtUmriss(G), { farbe: F.haut, L: 20, glatt: 1, schatten: [[44, 1500], [130, 1500], [130, 1250], [10, 1250], [42, 1290], [56, 1340], [60, 1420]] });
  const SH = 0xd3a682;
  for (const s of [-1, 1]) {
    b.clip(gR, [[s * 50, 1350], [s * 76, 1346], [s * 76, 1334], [s * 62, 1338]], SH, { alpha: 0.5 });   // Wangenknochen
    b.clip(gR, S([[s * (G.jx - 7), 1374], [s * (G.jx - 5), G.jy + 12], [s * G.gm[0], G.gm[1] + 6], [s * (G.cw + 3), G.cy + 8]], 2.2), LH);
  }
  b.clip(gR, [[2, 1402], [10, 1372], [14, 1348], [6, 1344], [4, 1366]], SH);
  b.clip(gR, S([[-8, G.cy + 12], [0, G.cy + 10], [8, G.cy + 12]], 2), LH);
  const lidF = { rx: 17, ry: 7.2, iris: 6.6, irisFarbe: F.iris, irisRand: F.irisRand, blick: 0, lid: 5.4 };
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    const lid = auge(b, kopf, s, lidF, DL, LH, F.haut);
    lid.userData.offenY = lid.position.y; lid.userData.hub = 2 * lidF.ry;
    const br = b.knochen('braue_' + X, kopf, [s * 32, 1412]);
    // Kringelbraue: dünn, schwarz, am äußeren Ende zur Spirale eingerollt
    const bw = [[-12, 1406], [-30, 1414], [-50, 1419], [-64, 1425], [-75, 1436], [-77, 1450], [-69, 1460], [-57, 1459], [-50, 1449], [-54, 1439], [-63, 1438], [-66, 1446]];
    b.flach(br, S(bw.map(([u, v]) => [-s * u, v]), 4.6), 0x141214, s < 0 ? 26.2 : 23);                    // sichtbare Braue liegt über den Haaren, Kringel zeigt nach oben
  }
  b.flach(kopf, S([[5, 1402], [11, 1374], [15, 1350], [10, 1344], [3, 1347]], 2.4), DL, 22);                 // Nase
  b.flach(kopf, S([[-7, 1349], [-3, 1347]], 2), 0x6a4030, 22.1);
  // Mund: gelassenes, schiefes Lächeln (geschlossen), Zigarette im rechten Mundwinkel (Bild links)
  const kiefer = K.kiefer;
  const mo = b.knochen('mund_offen', kiefer, [0, 1316]);
  b.flach(mo, ellipse(2, 1310, 14, 9), 0x5a2420, 22.2);
  const ml = b.knochen('mund_linie', kiefer, [0, 1316]);
  b.flach(ml, S([[-22, 1314], [-8, 1312.5], [8, 1314], [22, 1320], [27, 1326]], 2.8), DL, 22.3);
  b.flach(ml, S([[-6, 1301], [10, 1302]], 2), 0xc99070, 22.3);
  const zigAb = ml.children.length;
  const z0 = [-18, 1313], z1 = [-92, 1282], zu = [(z1[0] - z0[0]) / 80.2, (z1[1] - z0[1]) / 80.2];
  const zP = (d) => [z0[0] + zu[0] * d, z0[1] + zu[1] * d];
  const zg = T(ml, strich([zP(0), zP(80)], 11 * LW, 2), { farbe: F.zig, L: 24, kontur: 0.5, schatten: 1 });
  b.clip(zg, strich([zP(-4), zP(22)], 16), F.zigFilter);                                                  // Filter
  b.clip(zg, strich([zP(23), zP(24)], 16), 0xa87838);
  b.clip(zg, strich([zP(70), zP(86)], 16), 0x8a8a8a);                                                     // Asche
  b.clip(zg, strich([zP(76), zP(86)], 16), F.glut);                                                       // Glut
  const rauch = new THREE.Group(); rauch.position.set(z1[0] - 0, z1[1] - 1316, 0); ml.add(rauch);
  const rp = Array.from({ length: 25 }, (_, i) => [-12 - i * 2.0 + 8 * Math.sin(i * 0.62), 6 + i * 7.5]);
  for (const [w, a, dx] of [[9, 0.5, 0], [5, 0.35, 12]]) {
    const pts = strich(rp.map(([u, v], i) => [u + dx * (i / 24), v + dx]), w * LW);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)))), material(0xbfc2c8, st, { alpha: a, muster: 0 }));
    m.renderOrder = 26 * 10000 + 5; m.frustumCulled = false; rauch.add(m);
  }
  const zigTeile = ml.children.slice(zigAb);

  // Haare: glatt, blond, Scheitel rechts (Bild links), Vorhang über dem linken Auge (Bild rechts), kinnlang
  const rand = [[-99, 1420], [-96, 1468], [-88, 1496], [-72, 1512], [-60, 1522], [-40, 1522], [-22, 1531], [0, 1526], [20, 1532], [42, 1523], [62, 1521], [80, 1504], [95, 1470], [101, 1420]];   // Außenkante (gleich für beide Lagen)
  const hv = [[-78, 1372], [-88, 1338], [-96, 1366], [-103, 1334], [-105, 1384], ...rand, [103, 1384], [100, 1346], [91, 1368], [83, 1340], [74, 1372]];
  const hvR = T(kopf, hv, { farbe: F.haar, L: 18, glatt: 1, schatten: 1 });
  b.clip(hvR, S([[-94, 1440], [-96, 1380]], 2), F.haarDunkel);
  // Deckhaar: dünne Kontur (kein Strich am Haaransatz), Außenkante liegt auf dem Hinterhaar
  const deck = [...rand, [103, 1390], [101, 1366], [95, 1334], [85, 1360], [75, 1330], [65, 1362], [53, 1338], [43, 1366], [33, 1348], [22, 1370], [13, 1382], [9, 1402],
    [5, 1424], [-12, 1440], [-36, 1452], [-58, 1462], [-76, 1458], [-84, 1432], [-82, 1412], [-86, 1384], [-85, 1362], [-90, 1338], [-96, 1362], [-102, 1336], [-104, 1384]];
  const dR = T(kopf, deck, { farbe: F.haar, L: 25.5, glatt: 1, kontur: 0.5, kante: 5, lichtSenk: 0.2, schatten: 1 });
  // leichte, lockere Strähnen: wenige dünne Linien, kein Glanzbogen (sonst wirken die Haare gegelt)
  for (const pl of [[[-48, 1508], [-30, 1470], [-8, 1440]], [[12, 1516], [30, 1466], [34, 1400]], [[56, 1506], [62, 1440], [58, 1370]], [[82, 1480], [86, 1410], [84, 1350]], [[-86, 1470], [-92, 1410]], [[44, 1400], [46, 1356]]])
    b.clip(dR, S(pl, 1.5), F.haarDunkel);

  const fig = api(b, K, ARM, faustTeile, 'sanji', { pose: 'sanji', groesse: 1.8, rauch });
  fig.tasche = (an = true) => { for (const m of taschenTeile) m.visible = an; K.hand_R.visible = !an; return fig; };
  fig.zigarette = (an = true) => { for (const m of zigTeile) m.visible = an; return fig; };
  fig.lider(0.85);
  fig.mund(0);
  return fig;
}

/** Standpose: rechte Hand in der Hosentasche, linker Arm locker, Gewicht ruhig auf beiden Beinen. */
export function poseSanji(fig) {
  const K = fig.knochen;
  const finger = (X, a, b2, c, da, db) => {
    for (let i = 1; i <= 4; i++) { K[`finger_${X}_${i}_a`].rotation.z = typeof a === 'function' ? a(i) : a; K[`finger_${X}_${i}_b`].rotation.z = b2; K[`finger_${X}_${i}_c`].rotation.z = c; }
    K['daumen_' + X + '_a'].rotation.z = da; K['daumen_' + X + '_b'].rotation.z = db;
  };
  fig.greife('R', [-110, 748], 0.1);
  fig.tasche(true);
  fig.drehe('oberarm_L', 0.07).drehe('unterarm_L', -0.12).drehe('hand_L', 0.16);
  finger('L', (i) => -(0.1 + 0.03 * i), -0.28, -0.22, -0.15, -0.25);
  fig.drehe('kopf', -0.03);
  fig.aktualisiere();
  return fig;
}

/** Probeszene für probebild.js (stil=3-sanji, Kopf-Nahaufnahme mit stil=3-sanji-kopf). */
export function probeSzene({ stil, szene, kamera, sch, B, H, opts = [] }) {
  const fig = poseSanji(erstelleSanji(stil, { x: 540, y: 230 }));
  szene.add(fig.wurzel);
  if (opts.includes('kopf')) {
    const m = [540, 230 + 1410], w = 470, h = w * H / B;
    kamera.left = m[0] - w / 2; kamera.right = m[0] + w / 2; kamera.top = m[1] + h * 0.3; kamera.bottom = m[1] - h * 0.7;
    kamera.updateProjectionMatrix();
  }
  return { fig, extra: [] };
}
