// figur_kuro_plus.js – Kuro (Butler Klahadore, One Piece, Fan-Figur) UND Kaya im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue.
// Gleicher Zeichner/Maßstab wie Ruffy (849 px je Meter), gebaut mit hilf_eastblue_plus.js (eigenes Skelett je Figur).
// erstelleKuro(stil,{x,y,massstab,krallen})  1,88 m ≈ 1600 px  · Posen: stehen, brille_schieben, krallen_bereit, am_boden
//   Merkmale (aus Alis Auftrag + Wissen; Wiki war per Abruf gesperrt): schlank-hager, blasse Haut, schmales langes Gesicht, hohe Wangenknochen, tiefe Augenringe,
//   dünne Brauen, schmale Lippen, lange gerade Nase, schwarzes zurückgekämmtes Haar mit Seitensträhne, kleine runde Brille mit dünnem Goldrand (schiebt sie mit dem Handballen hoch),
//   schwarzer Anzug, weißes Hemd, schwarze Krawatte, schwarze Schuhe. Schalter krallen:true = schwarze Handschuhe mit langen Klingen an den Fingern (Katzenkrallen).
//   Zustand: fig.zustand.krallen = 0/1, fig.zustand.brilleY (Brille hochgeschoben, 0..14).
//   FARBEN: siehe FK.
// erstelleKaya(stil,{x,y,massstab})  ≈1,62 m · Posen: stehen, uebergeben (reicht ein gerolltes Papier nach vorn)
//   Merkmale: sehr blasse Haut, lange hellblonde Wellen bis zur Taille, große sanfte blaue Augen mit langen Wimpern, Augenringe (krank), kleine Nase, Muttermal, zartes Nachthemd mit Spitze und Schleife. FARBEN: FKaya.
import { baueMensch, satz, mischen, hose, schuh, huefteFuellen, sanft, B, kurve, ellipse, TINTE, MUND, GES } from './hilf_eastblue_plus.js';

export const FK = {
  haut: 0xecc9aa, hautS: 0xc08c68, hautL: 0x7e4a30, hautH: 0xfce6d0, nagel: 0xf3d3c0,
  anzug: 0x20202a, hemd: 0xf4f2ec, krawatte: 0x17161c, haar: 0x15141b, haarG: 0x5a5f80, brille: 0xc9a14a, stahl: 0xc3cad6, braue: 0x1a1820, mund: 0x5a1c24, zunge: 0xd9605e, zahn: 0xf6f4ee,
};
const CK = { haut: satz(FK.haut, { s: FK.hautS, l: FK.hautL, g: FK.hautH, r: 0xdcae88 }), anzug: satz(FK.anzug, { s: 0x0b0b10, r: 0x34364c, l: 0x4a4e68, g: 0x6a7090 }), hemd: satz(FK.hemd, { s: 0xb6b9c9, r: 0xd8dae4, l: 0x7c8198, g: 0xffffff }),
  krawatte: satz(FK.krawatte, { s: 0x08080c, r: 0x2c2e40, l: 0x4a4e68, g: 0x6a7090 }), handschuh: satz(0x16151b, { s: 0x07070a, r: 0x2e3048, l: 0x50546c, g: 0x80869e }), schuh: satz(0x15141a, { s: 0x07070a, r: 0x34364a, l: 0x50546c, g: 0x9aa0b8 }) };
CK.haar = satz(FK.haar, { s: 0x07070a, r: 0x2c2e48, l: FK.haarG, g: FK.haarG });

const GESK = { ...GES, laecheln: { mund: 'zu', auge: 'normal', offen: 0.62, zorn: 0.15, hoch: -0.1 } };

function kuroSpec() {
  const S = {
    name: 'kuro', hoehe: 1.88, F: FK, C: CK, dim: { bein: 1.0, torso: 1.02, arm: 1.0, sw: 0.9, hw: 0.88, dik: 0.96 }, handGr: 1.18, fingerDick: 0.9, haarHoch: 26, ges: GESK,
    zustand: { krallen: 0, brilleY: 0 }, nullZustand: { krallen: 0, brilleY: 0 }, beinHautSichtbar: false,
    kopf: { KG: 1.02, um: [[0, -4], [15, -2], [32, 12], [48, 40], [60, 80], [67, 120], [69, 156], [65, 198], [42, 226], [0, 233]], lippeB: 4, lippeF: FK.mund, keineLachfalten: false,
      ohr: [[64, 132], [76, 140], [85, 130], [83, 108], [74, 92], [65, 94]],
      auge: { x: 31, y: 117, ek: 0.74, braueB: 5.6, braueF: FK.braue, braueAb: 24, iris: [0x15161c, 0x3a4150, 0x7c879c] } },
    arm: { farbe: CK.anzug, laenge: 1, manschette: CK.hemd },
    handC: (c) => (c.Z.krallen ? CK.handschuh : CK.haut), handschuh: (c) => !!c.Z.krallen, handLinie: FK.hautL,
    haarHinten(c) {
      const { T, H, straehne, Z } = c, h = ([u, v]) => H([u - c.si * 30, v]);
      const l = [[[-50, 172], [-92, 120], 36, 0.1], [[-54, 130], [-84, 70], 32, 0.08], [[50, 172], [92, 122], 36, -0.1], [[54, 130], [86, 72], 32, -0.08]];
      const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 128, 74, 98).map(h)], c.C.haar, { kontur: 6, d: 8, schraff: false });
      void r; void Z;
    },
    kopfDetails(c, l, r) {
      const { T, G, Z } = c, g = (q, v = 0) => q.map((p) => G(p, v));
      l([[-58, 82], [-50, 54], [-32, 34], [-14, 24]], 3, FK.hautL, { a: 0.4, e: 0.4 });                // eingefallene Wange
      l([[58, 82], [50, 54], [32, 34], [14, 24]], 3, FK.hautL, { a: 0.4, e: 0.4 });
      for (const s of [-1, 1]) { l([[s * 40, 98], [s * 31, 94], [s * 21, 97]], 3.6, 0x8a5a68, { a: 0.5, e: 0.5 }); l([[s * 38, 91], [s * 29, 88], [s * 20, 90]], 2.4, FK.hautL, { a: 0.4, e: 0.4 }); }   // Augenringe
      T.linie(g([[-3, 118], [-6, 100], [-9, 84], [-6, 74], [5, 76]], 8), 4.2, TINTE, { ref: r, a: 0.1, e: 0.3 });   // lange gerade Nase
      T.linie(g([[10, 78], [14, 83]], 8), 2.6, FK.hautL, { ref: r });
      l([[-15, 46], [0, 49], [15, 46]], 2.4, FK.hautL, { a: 0.3, e: 0.3 });                              // Philtrum-Schatten
      // Brille: zwei kleine runde Gläser mit dünnem Goldrand, schiebt sich mit brilleY nach oben
      const by = (Z.brilleY ?? 0), cy = 117 + by, bg = [];
      for (const s of [-1, 1]) {
        const ring = Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [s * 31 + Math.cos(a) * 25, cy + Math.sin(a) * 22]; });
        T.linie(g(ring, 6), 3.2, FK.brille, { a: 1, e: 1 });
        T.linie(g([[s * 31 - 14, cy + 15], [s * 31 - 4, cy + 20], [s * 31 + 6, cy + 21]], 6), 3, 0xffffff, { a: 0.5, e: 0.2 });   // Glanz im Glas
        T.linie(g([[s * 56, cy + 2], [s * 78, cy + 6]], 6), 2.6, FK.brille);                              // Bügel
      }
      T.linie(g([[-8, cy + 6], [0, cy + 10], [8, cy + 6]], 6), 2.6, FK.brille);                          // Steg
      void bg;
    },
    haarVorn(c) {
      const { T, H, straehne, C } = c, h = ([u, v, e]) => H([u + c.si * 14, v, e]);
      // zurückgekämmte Haarkappe, Haaransatz mit „Geheimratsecken“, Seitenscheitel
      const kappe = kurve([[-70, 166, 1], [-66, 214], [-40, 246], [0, 258], [40, 246], [68, 214], [72, 166, 1], [60, 190], [40, 196], [24, 214], [8, 196], [-14, 184], [-38, 190], [-56, 184]].map(h));
      const strn = [[[-62, 216], [-70, 160], 22, 0.1], [[64, 216], [74, 160], 22, -0.1], [[-30, 244], [-60, 190], 24, 0.08], [[10, 252], [-10, 196], 24, 0.1]];
      const r = T.form([kappe, ...strn.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h))], C.haar, { kontur: 4, d: 7, schraff: false });
      for (const [a, b] of [[[-50, 236], [-46, 200]], [[-20, 250], [-16, 206]], [[10, 252], [8, 212]], [[36, 244], [34, 208]], [[58, 226], [56, 194]]]) T.linie([a, [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2], b].map(h), 2.6, FK.haarG, { ref: r, a: 0.7, e: 0.7 });
      T.linie([[-60, 214], [-34, 244], [-6, 254]].map(h), 5, FK.haarG, { ref: r, a: 0.4, e: 0.4 });
      T.falte(r, [[8, 250], [20, 224], [16, 196]].map(h), 7, C.haar);                                         // Scheitel
      const ls = straehne([30, 226], [46, 160], 20, -0.12, 2).map(h); T.form([ls], C.haar, { kontur: 3.6, d: 5, schraff: false });    // Seitensträhne in die Stirn
    },
    huefte(c) { huefteFuellen(c, CK.anzug); },
    beinKleid(c, s) { hose(c, s, { farbe: CK.anzug, weite: 1.0, fin: 38, knie: 46, umschlag: null }); },
    schuh(c, s, fp, r) { schuh(c, s, fp, r, { farbe: CK.schuh, schaft: 0, spitze: 8 }); },
    rumpfKleid(c) {
      const { T, R, sp, C, S: SS } = c; void SS;
      // Hemd (Dreieck zwischen den Revers), Krawatte, Jackett mit Revers
      const hemd = T.form([kurve(R([[-64, 1400, 1], [64, 1400, 1], [34, 1200], [10, 1000], [-10, 1000], [-34, 1200]]))], C.hemd, { d: 12, kontur: 5 });
      T.falte(hemd, R([[-30, 1160], [-26, 1100], [-22, 1040]]), 7, C.hemd);
      const kr = T.form([kurve(R([[-14, 1346], [14, 1346], [12, 1330], [24, 1130], [0, 1060], [-24, 1130], [-12, 1330]]))], C.krawatte, { d: 8, kontur: 5, schraff: false });
      T.linie(R([[-6, 1350], [-12, 1220], [-6, 1120]]), 3, CK.krawatte.g, { ref: kr, a: 0.5, e: 0.4 });
      const kn = T.form([kurve(R([[-9, 1346], [9, 1346], [8, 1328], [-8, 1328]]))], C.krawatte, { d: 6, kontur: 5, schraff: false }); void kn;
      for (const s of [-1, 1]) {
        const jp = [[s * 40, 1418, 1], [s * 92, 1398], [s * 154, 1370], [s * 194, 1328], [s * 196, 1250], [s * 182, 1160], [s * 160, 1066], [s * 150, 990], [s * 156, 920, 1], [s * 72, 880, 1], [s * 16, 884, 1], [s * 4, 990], [s * 16, 1060], [s * 30, 1130], [s * 58, 1210], [s * 76, 1300], [s * 62, 1380]];
        const r = T.form([kurve(R(jp))], C.anzug, { d: 17 });
        T.falte(r, R([[s * 172, 1240], [s * 146, 1200], [s * 124, 1150]]), 12, C.anzug); T.falte(r, R([[s * 158, 1080], [s * 130, 1050], [s * 112, 1000]]), 11, C.anzug); T.falte(r, R([[s * 120, 940], [s * 94, 926]]), 9, C.anzug);
        const lap = T.form([kurve(R([[s * 62, 1380, 1], [s * 112, 1362], [s * 90, 1300], [s * 54, 1236], [s * 30, 1130], [s * 16, 1060], [s * 10, 1130], [s * 24, 1210], [s * 40, 1300]]))], C.anzug, { d: 7, kontur: 5, schraff: false });
        T.linie(R([[s * 70, 1366], [s * 64, 1300], [s * 42, 1230]]), 2.6, CK.anzug.g, { ref: lap, a: 0.5, e: 0.2 });
        T.linie(R([[s * 110, 1090], [s * 130, 1090], [s * 126, 1076]]), 3, CK.anzug.l, { ref: r, a: 1, e: 1 });          // Brusttasche
        if (s > 0) T.flaeche([ellipse(...R([[10, 1010]])[0].slice(0, 2), 6, 6)], { farbe: 0x3a3d52, kontur: 2.4 });
      }
    },
    POSEN: {
      stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [100, B]).stelle('R', [-100, B]).greife('L', [212, 846], 0.06).greife('R', [-206, 850], -0.06); Z.hand.L = 'locker'; },
      brille_schieben(fig, Z, K) {
        K.becken.position.set(4, fig.hueftHoehe + 20, 0); K.brust.rotation.z = -0.04; K.hals.rotation.z = 0.04; K.kopf.rotation.z = 0.05; Z.brilleY = 11;
        fig.stelle('L', [96, B]).stelle('R', [-96, B]).greife('L', [212, 846], 0.06);
        const k = fig.ort('kopf').p; fig.greife('R', [k[0] - 112, k[1] + 70], 0.45, { knick: -1 }); sanft(K, 'R'); Z.arm.R = 'vor'; Z.hand.R = 'locker';
      },
      krallen_bereit(fig, Z, K) {
        Z.krallen = 1; K.becken.position.set(28, fig.hueftHoehe - 36, 0); K.bauch.rotation.z = -0.1; K.brust.rotation.z = -0.14; K.hals.rotation.z = 0.08; K.kopf.rotation.z = 0.1;
        fig.stelle('L', [150, B]).stelle('R', [-120, B]);
        fig.greife('L', [400, 1260], 2.3, { knick: -1 }); fig.greife('R', [-350, 1230], -2.3, { knick: 1 }); Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.hand.L = 'krallen'; Z.hand.R = 'krallen';
      },
      am_boden(fig, Z, K) {                                                  // geschlagen: sitzt auf dem Boden, Beine nach vorn, stützt sich mit der linken Hand hinten ab
        K.becken.position.set(-250, 150, 0); K.becken.rotation.z = 0.1; K.bauch.rotation.z = 0.08; K.brust.rotation.z = 0.12; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.12;
        fig.stelle('L', [560, B], 0.9, 1).stelle('R', [450, B], 0.9, 1); Z.bein.L = 1; Z.bein.R = 0;
        fig.greife('L', [-440, 120], 0.4, { knick: -1 }); Z.arm.L = 'vor'; fig.greife('R', [-90, 250], 0.2); Z.arm.R = 'vor'; Z.hand.L = 'offen'; Z.hand.R = 'locker';
      },
    },
  };
  S.handNach = (c, X, info) => {
    const { Z, T } = c; if (!Z.krallen || !info?.P) return;
    const { P, fi, g } = info;
    fi.forEach((f, i) => {
      const a = f[3], b = f[2], dx = a[0] - b[0], dy = a[1] - b[1], n = Math.hypot(dx, dy) || 1, u = [dx / n, dy / n], L = (i === 0 ? 150 : 190) - i * 5, w = 6.5;
      const base = [a[0] + u[0] * 4, a[1] + u[1] * 4], tip = [a[0] + u[0] * L + 2, a[1] + u[1] * L], nrm = [-u[1], u[0]];
      const poly = kurve([[base[0] + nrm[0] * w, base[1] + nrm[1] * w], [base[0] + u[0] * L * 0.4 + nrm[0] * w * 0.9, base[1] + u[1] * L * 0.4 + nrm[1] * w * 0.9], tip, [base[0] + u[0] * L * 0.4 - nrm[0] * w * 0.9, base[1] + u[1] * L * 0.4 - nrm[1] * w * 0.9], [base[0] - nrm[0] * w, base[1] - nrm[1] * w]].map(P));
      const r = T.form([poly], satz(FK.stahl, { s: 0x8890a4, r: 0xe0e6f0, l: 0x5a6074, g: 0xffffff }), { d: 4, kontur: 4, schraff: false });
      T.linie([[base[0] + u[0] * 16, base[1] + u[1] * 16], [base[0] + u[0] * L * 0.8, base[1] + u[1] * L * 0.8]].map(P), 2, 0xffffff, { ref: r, a: 0.8, e: 0.3 });
      const m = P([base[0], base[1], 0]); void m; void g;
    });
  };
  return S;
}
export const GRENZEN_KURO = {};
export const POSEN = kuroSpec().POSEN;
export function erstelleKuro(stil, o = {}) {
  const { krallen = false, ...rest } = o, S = kuroSpec(); S.zustand.krallen = krallen ? 1 : 0;
  const fig = baueMensch(stil, S, { ...rest });
  fig.hoehe = 1.88; return fig;
}

// ================= Kaya =================
export const FKaya = {
  haut: 0xf6dcc8, hautS: 0xd9a98c, hautL: 0x946048, hautH: 0xfff0e2, nagel: 0xf6d6cc, haar: 0xf0cf6a, haarS: 0xc59a38, haarL: 0x8a6420, haarG: 0xfff0a8, braue: 0xb68a3a,
  kleid: 0xeef0fa, spitze: 0xffffff, schleife: 0xd8a2c8, band: 0xb4c4e8, mund: 0x8a2c3c, zunge: 0xd9605e, zahn: 0xfbfaf5, papier: 0xf3e6c0,
};
const CKa = { haut: satz(FKaya.haut, { s: FKaya.hautS, l: FKaya.hautL, g: FKaya.hautH, r: 0xeec2a4 }), haar: satz(FKaya.haar, { s: FKaya.haarS, l: FKaya.haarL, g: FKaya.haarG, r: 0xd8b04c }),
  kleid: satz(FKaya.kleid, { s: 0xa9b0d0, r: 0xd0d6ee, l: 0x7d86ad, g: 0xffffff }), schleife: satz(FKaya.schleife, {}), papier: satz(FKaya.papier, { s: 0xc8b480, l: 0x8a7440 }) };
function kayaSpec() {
  const S = {
    name: 'kaya', hoehe: 1.62, F: FKaya, C: CKa, dim: { bein: 0.93, torso: 0.93, arm: 0.9, sw: 0.66, hw: 0.82, dik: 0.7 }, handGr: 1.0, fingerDick: 0.78, haarHoch: 20, ges: { ...GES, laecheln: { mund: 'klein', auge: 'normal', offen: 0.8, zorn: -0.3, hoch: 0.45 } },
    zustand: { papier: 0 }, nullZustand: { papier: 0 }, torsoX: 0.78, fuss: { groesse: 0.86 }, beinHautSichtbar: true,
    kopf: { KG: 0.98, um: [[0, -6], [18, -4], [38, 10], [54, 40], [64, 80], [70, 118], [72, 156], [68, 198], [44, 228], [0, 235]], lippeB: 4, lippeF: FKaya.mund, keineLachfalten: true,
      ohr: [[66, 128], [77, 136], [85, 127], [83, 106], [74, 92], [66, 94]], auge: { x: 34, y: 112, ek: 0.98, braueB: 4.6, braueF: FKaya.braue, braueAb: 31, iris: [0x1c3c78, 0x4f86c8, 0xb8e0f4] } },
    arm: { farbe: CKa.kleid, laenge: 1, breite: 0.9, manschette: satz(0xffffff, { s: 0xd4d8ea, l: 0x9aa0c4 }) },
    haarHinten(c) {
      const { T, H, straehne, C } = c, h = ([u, v]) => H([u - c.si * 30, v]);
      const l = [[[-60, 170], [-124, 60], 52, 0.18], [[-64, 130], [-134, -80], 54, 0.14], [[-60, 96], [-124, -200], 58, 0.12], [[-48, 70], [-96, -330], 54, 0.08],
        [[60, 170], [126, 62], 52, -0.18], [[64, 130], [136, -80], 54, -0.14], [[60, 96], [126, -200], 58, -0.12], [[48, 70], [98, -330], 54, -0.08], [[0, 100], [0, -380], 120, 0.0]];
      const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ...l.slice(0, 8).map(([b, t, wd]) => ellipse(...h(t).slice(0, 2), wd * 0.46, wd * 0.46)), ellipse(0, 124, 86, 98).map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
      for (const [a, b] of [[[-84, 90], [-100, -60]], [[-70, 50], [-86, -200]], [[84, 92], [102, -70]], [[74, 40], [90, -210]], [[0, 40], [0, -300]]]) T.linie([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2], b].map(h), 3.4, FKaya.haarL, { ref: r, a: 0.7, e: 0.2 });
    },
    kopfDetails(c, l, r) {
      const { T, G } = c, g = (q, v = 0) => q.map((p) => G(p, v));
      for (const s of [-1, 1]) { l([[s * 44, 90], [s * 34, 86], [s * 24, 89]], 3.4, 0xa86a86, { a: 0.5, e: 0.5 }); for (const [u, v] of [[48, 74], [40, 70], [54, 68], [30, 72]]) l([[s * u, v], [s * u + 1.2, v + 1.2]], 2, FKaya.hautL, { a: 0.7, e: 0.7 }); }   // Augenringe, Sommersprossen
      T.linie(g([[-2, 100], [-5, 88], [-7, 80], [-2, 76], [5, 77]], 8), 3.4, TINTE, { ref: r, a: 0.1, e: 0.3 });
      l([[-26, 52], [-22, 51]], 3.6, FKaya.hautL, { a: 1, e: 1 });                                       // Muttermal
      for (const s of [-1, 1]) l([[s * 52, 136], [s * 60, 138], [s * 66, 132]], 2.4, 0x2a1a14, { a: 0.8, e: 0.4 });   // Wimpernspitzen
    },
    haarVorn(c) {
      const { T, H, straehne, C } = c, h = ([u, v, e]) => H([u + c.si * 14, v, e]);
      const v = [[[-76, 200], [-90, 126], 26, 0.08], [[76, 200], [92, 128], 26, -0.08],
        [[-52, 214], [-62, 156], 28, 0.1], [[-24, 220], [-30, 160], 28, 0.1], [[4, 220], [12, 154], 26, -0.08], [[32, 216], [44, 158], 26, -0.1], [[58, 208], [70, 154], 26, -0.1]];
      const polys = v.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h));
      for (const [b, t, wd] of v) polys.push(ellipse(...h(t).slice(0, 2), wd * 0.5, wd * 0.46));                  // runde Strähnenspitzen: weiche Kanten
      polys.push(kurve([[-88, 166, 1], [-94, 204], [-76, 240], [-36, 258], [0, 262], [36, 258], [76, 240], [94, 204], [88, 166, 1], [64, 196], [28, 208], [0, 200], [-28, 208], [-64, 196]].map(h)));
      const r = T.form(polys, C.haar, { kontur: 3.6, d: 7, schraff: false });
      for (const [a, b] of [[[-86, 170], [-94, 100]], [[86, 172], [96, 104]], [[-40, 200], [-48, 160]], [[0, 204], [8, 156]], [[44, 200], [54, 158]]]) T.linie([a, b].map(h), 3.2, FKaya.haarL, { ref: r });
      T.linie([[-66, 236], [-30, 254], [4, 258]].map(h), 6, FKaya.haarG, { ref: r, a: 0.5, e: 0.5 });
      // lange Locken über den Schultern nach vorn
      for (const s of [-1, 1]) { const lk = straehne([s * 74, 90], [s * 112, -170], 40, s * 0.14, 1).map((p) => c.P(p)), tp = c.P([s * 112, -170]); const rr = T.form([lk, ellipse(tp[0], tp[1], 22, 22)], C.haar, { kontur: 4.6, d: 8, schraff: false }); T.linie([[s * 78, 70], [s * 100, -40], [s * 112, -130]].map((p) => c.P(p)), 3, FKaya.haarL, { ref: rr, a: 0.8, e: 0.2 }); }
    },
    rumpfKleid(c) {
      const { T, R, C } = c;
      const kl = [[-124, 1356, 1], [-60, 1380], [60, 1380], [124, 1356, 1], [150, 1240], [128, 1100], [112, 980], [190, 800], [230, 500], [262, 250, 1], [130, 232], [0, 238], [-130, 232], [-262, 250, 1], [-230, 500], [-190, 800], [-112, 980], [-128, 1100], [-150, 1240]];
      const r = T.form([kurve(R(kl))], C.kleid, { d: 20 });
      for (const [u, o, b] of [[-130, 900, 14], [-60, 880, 13], [10, 900, 14], [80, 880, 13], [140, 900, 14], [-200, 700, 13], [190, 700, 13], [-20, 640, 12], [70, 560, 12]]) T.falte(r, R([[u, o], [u * 1.12, (o + 300) / 2], [u * 1.22, 280]]), b, C.kleid);
      // Spitze: Saum und Ausschnitt
      T.linie(R([[-262, 262], [-190, 246], [-100, 256], [0, 250], [100, 256], [190, 246], [262, 262]]), 7, 0xffffff, { ref: r, a: 0.9, e: 0.9 });
      for (let i = -9; i <= 9; i++) { const u = i * 28; T.flaeche([[...R([[u - 12, 244], [u, 222], [u + 12, 244]])].map(([a, b]) => [a, b])], { farbe: 0xffffff, kontur: 2.4 }); }
      T.linie(R([[-124, 1352], [-70, 1330], [0, 1322], [70, 1330], [124, 1352]]), 6, 0xffffff, { ref: r, a: 0.9, e: 0.9 });
      T.linie(R([[-60, 1380], [-30, 1344], [0, 1334], [30, 1344], [60, 1380]]), 3, FKaya.hautL, { a: 0.3, e: 0.3 });
      // Taillenband und Schleife
      const bd = T.form([kurve(R([[-118, 1010, 1], [118, 1010, 1], [112, 970, 1], [-112, 970, 1]]))], satz(FKaya.band), { d: 8, kontur: 5, schraff: false }); void bd;
      const sc = (s) => T.form([kurve(R([[0, 992], [s * 30, 1030], [s * 76, 1040], [s * 70, 988], [s * 78, 940], [s * 30, 954]]))], CKa.schleife, { d: 8, kontur: 5, schraff: false });
      sc(-1); sc(1); T.form([ellipse(...R([[0, 992]])[0].slice(0, 2), 15, 15)], CKa.schleife, { d: 4, kontur: 5, schraff: false });
    },
    handNach(c, X, info) {
      const { Z, T } = c; if (!Z.papier || X !== 'R' || !info?.P) return;
      const P = info.P, pa = (q) => q.map(P);
      const r = T.form([kurve(pa([[-120, 40, 1], [120, 40, 1], [120, 76, 1], [-120, 76, 1]]))], CKa.papier, { d: 8, kontur: 5, schraff: false });
      T.linie(pa([[-100, 58], [100, 58]]), 2.4, 0x8a7440, { ref: r, a: 0.8, e: 0.8 }); T.linie(pa([[-110, 62], [-110, 74]]), 3, 0xc8b480, { ref: r });
      T.linie(pa([[-30, 40], [-30, 76]]), 5, 0xb8232a, { ref: r, a: 1, e: 1 });                              // rotes Siegelband
    },
    POSEN: {
      stehen(fig, Z, K) { K.kopf.rotation.z = 0.03; K.brust.rotation.z = 0.02; fig.stelle('L', [90, B]).stelle('R', [-84, B]).greife('L', [176, 800], 0.1).greife('R', [-170, 806], -0.08); Z.hand.L = 'locker'; Z.arm.L = 'hinter'; },
      uebergeben(fig, Z, K) {
        K.becken.position.set(10, fig.hueftHoehe + 21, 0); K.brust.rotation.z = -0.08; K.hals.rotation.z = 0.04; K.kopf.rotation.z = 0.08;
        fig.stelle('L', [96, B]).stelle('R', [-84, B]);
        fig.greife('R', [-330, 1060], 1.0, { knick: 1 }); sanft(K, 'R'); Z.arm.R = 'vor'; Z.hand.R = 'offen'; Z.papier = 1; fig.greife('L', [150, 880], 0.1);
      },
    },
  };
  return S;
}
export function erstelleKaya(stil, o = {}) { return baueMensch(stil, kayaSpec(), o); }
export const POSEN_KAYA = kayaSpec().POSEN;
export { sanft, mischen, MUND };
