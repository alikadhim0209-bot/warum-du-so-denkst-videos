// Folge "marathon", Satz 1 und 2: Felix rennt, ein Laeufer ueberholt ihn im Auto; fuenf Blicke voraus
import * as B from './marathon_buehne.js';
import { marke, feld, feldort } from './marathon_dinge.js';
import { anAuto } from './fahrten.js';
const { V, PI, klemm, weich, misch, schnitte, land, stadion, strecke, gerade, FELIX, FRED, TOM, SITZ, nr, posenspur } = B, S = Math.sin;
const K = { hosebis: 0.42, fransen: 1 };
export const mit = (cam, x, z, k, t, o = {}) => anAuto(cam, { p: [x, 0, z], r: 0 }, k, t, { wackeln: 0.006, ...o });
export const teil = (plan) => {
  const A = (w, n) => plan.an(w, n), tStr = A('In Straßenschuhen'), tHose = A('mit abgeschnittener'), tBauch = A('und leerem'), tGer = A('Und gerade'), tAuto = A('Im Auto'), t32 = A('Zweiunddreißig Männer'), t18 = A('Achtzehn kommen'), tHund = A('Einer wird'), tSchn = A('Einer trinkt'), tSchl = A('Und einer legt'), tBest = A('Und das Beste'), t3 = A('Das ist Felix');
  return [
    { id: 'auf', ab: 0, bau: (R) => land(R, 'm_mittag').szene((t, s) => {
      const v = 2.75, X = (q) => -40 + v * q, x = X(t), vorn = t < tStr ? 0 : t < tGer - 0.1 ? 1 : 2;
      if (vorn === 0) mit(s.cam, x, 0, [[0, [4.6, 1.25, 2.3], [-0.9, 1.32, -0.35], 40], [tStr, [3.7, 1.35, 1.7], [-0.8, 1.35, -0.1], 38]], t);
      else if (vorn === 1) mit(s.cam, x, 0, [[tStr, [1.6, 0.4, 3.2], [0.05, 0.22, 0.6], 34], [tHose, [1.8, 0.6, 3.2], [0.05, 0.48, 0.6], 35], [tBauch, [1.9, 1.0, 3.3], [0.05, 0.95, 0.6], 36], [tGer, [2.2, 1.2, 3.6], [0.0, 1.2, 0.6], 38]], t);
      else mit(s.cam, x, 0, [[tGer - 0.1, [4.6, 1.75, 4.6], [-1.1, 1.15, -0.6], 42], [tAuto - 0.6, [4.3, 1.62, 3.9], [0.3, 1.2, -0.7], 40], [t32, [4.0, 1.5, 3.4], [0.55, 1.22, -0.8], 40]], t);
      const k = t < tStr ? 0 : t, staunt = weich(tAuto - 0.35, tAuto - 0.15, t), dt = klemm((t - (tGer + 0.9)) / 0.4);
      s.lauf('felix', FELIX, { weg: gerade(0, 0.6), s: x }, { ...K, schaut: vorn === 1 && t > tBauch ? s.cam : vorn === 2 && dt > 0 && !(t > tAuto - 1.1 && t < tAuto - 0.45) ? new V(x + 2, 1.7, -2) : undefined, gesicht: staunt > 0.5 ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : t > tBauch && t < tGer ? { augen: 'offen', brauen: 'traurig', mund: 'wellig' } : { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, schweiss: 0.5 });
      [[12, -4.2, -1.6], [25, -6.4, 1.9], [17, -8.2, -0.2], [9, -10.4, -2.0], [28, -12.3, 1.2], [5, -15, -0.9], [30, -17.5, 0.9]].forEach(([n, dx, z], i) => s.lauf('n' + n, nr(n), { weg: gerade(dx, z - (vorn === 2 ? 0.0 : 0)), s: x * 1, ph: i * 0.37, lang: 1.62 + (i % 3) * 0.09 }, vorn === 2 && z < -1 ? { versatz: [0, 0] } : {}));
      // Auto: kommt von hinten auf der linken Fahrbahnseite, ueberholt auf "Und gerade"
      const ab = tGer - 0.4, dx = -13 + 14.4 * weich(ab, tAuto + 0.1, t) + 1.2 * klemm((t - tAuto) / 2), ax = x + dx; if (t > ab - 0.1) { s.auto(ax, -1.95, 0, { weg: ax }, [['fahrer', B.FAHRER, SITZ.fahrer, { haltung: 'sitztamsteuer' }], ['fred', FRED, SITZ.hinten, { arme: { r: t > tAuto - 1.6 ? 'winkt' : 'schoss', l: 'schoss' }, schaut: t > tAuto - 1.6 ? new V(x, 1.4, 1.2) : undefined, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' } }]]); s.staub({ ort: (q) => (q > ab ? [X(q) - 13 + 14.4 * weich(ab, tAuto + 0.1, q) + 1.2 * klemm((q - tAuto) / 2) - 1.5, 0, -1.9] : null), rate: 16, r1: 1.9, a: 0.55, streu: 0.6 }); }
      s.staub({ ort: (q) => [X(q) - 9, 0, 0], rate: 7, r1: 2.2, a: 0.28, streu: 2 }); s.staub({ ort: (q) => [X(q) - 0.2, 0, 0.6], rate: 5, r0: 0.12, r1: 0.5, a: 0.4, leben: 0.9, streu: 0.15 });
      marke(s, -40 + v * tAuto + 8.5, 0, -7.1);
    }) },
    { id: 'los', ab: t32 - 0.12, rein: { art: 'reissrechts', dauer: 0.3 }, bau: (R) => land(R, 'm_mittag').szene((t, s) => {
      // 32 Laeufer; auf "Achtzehn" bleiben 18 zurueck und setzen sich in den Staub
      const X = (q) => -14 + 3.0 * (q - t32), x = X(t), AUS = [14, 25, 9, 31, 12, 5, 17, 28, 1, 22, 11, 30, 8, 19, 4, 26, 15, 2];
      mit(s.cam, misch(x, X(t18 + 0.6) - 2, weich(t18 + 0.2, t18 + 1.6, t)), 0, [[t32 - 0.2, [7.5, 1.9, 2.4], [-4, 1.0, 0], 48], [t18, [8.6, 3.6, 4.4], [-3.4, 0.7, 0], 50], [tHund, [6.5, 8.2, 8.5], [-2.6, 0.2, -0.4], 52]], t);
      feld(s, t, { weg: x + 14, x0: -14, zu: (k, i, f) => { const j = AUS.indexOf(k); if (j < 0) return {}; const ts = t18 + 0.05 + j * 0.055; if (t < ts) return {}; const w0 = (X(ts) + 14) * f.v, u = klemm((t - ts) / 0.5), w = w0 + 1.1 * (1 - (1 - u) ** 2) ; if (t < ts + 0.42) return { weg: w }; return { weg: w, pose: { haltung: ['sitztboden', 'sitztboden', 'kniet', 'beugtvor'][j % 4], fuss: { r: undefined, l: undefined }, hand: undefined, laufphase: undefined, nach: undefined, richtung: j % 2 ? 0.7 : -0.7, versatz: [0, 0], gesicht: { augen: 'muede', brauen: 'traurig', mund: 'offen' }, schweiss: 0.9, nr: undefined } }; } });
      s.staub({ ort: (q) => [X(q) - 7, 0, 0], rate: 12, r1: 2.6, a: 0.34, streu: 2.6 });
    }) },
    { id: 'hund', ab: tHund, bau: (R) => land(R, 'm_mittag').szene((t, s) => {
      const v = 5.2, x = -66 + v * (t - tHund); mit(s.cam, x, 0, [[tHund, [3.4, 1.05, 4.6], [-0.9, 0.95, -0.4], 46], [tSchn, [4.2, 1.15, 3.6], [-0.5, 1.0, -0.3], 44]], t);
      s.lauf('n9', nr(9), { weg: gerade(0.5, 0), s: x, lang: 2.5 }, { gesicht: 'panik', schaut: undefined, schweiss: 1, neigung: 0.1 }); s.hunde([{ x: x - 1.5, z: -0.5, gang: 'rennt', weg: x, fell: 0, maul: 0.9, s: 1.2, ohr: 0.7 * S(t * 20) }, { x: x - 2.5, z: 0.75, gang: 'rennt', weg: x + 0.8, fell: 1, maul: 0.7, s: 1.1, saat: 2, ohr: 0.7 * S(t * 20 + 1) }]);
      s.staub({ ort: (q) => [-66 + v * (q - tHund) - 3, 0, 0.1], rate: 14, r1: 1.5, a: 0.45 }); }) },
    { id: 'schnaps', ab: tSchn, bau: (R) => land(R, 'm_spaet').szene((t, s) => {
      const u = t - tSchn, x = 232 + 0.75 * u; mit(s.cam, x, 0, [[tSchn, [3.0, 1.5, 3.4], [0.35, 1.2, 0], 40], [tSchl, [2.4, 1.45, 3.1], [0.35, 1.25, 0], 37]], t);
      s.lauf('tom', TOM, { weg: gerade(0, 0), s: x, art: 'wankt' }, { gesicht: { augen: 'muede', brauen: 'traurig', mund: 'wellig' }, schaut: new V(x + 0.9, 1.05, 0.1), neigung: 0.1 * S(t * 2.2), schweiss: 1 });
      s.lauf('helfer', B.HELFER1, { weg: gerade(1.15, -0.05), s: x, art: 'geht' }, { hand: { l: [-0.5, 1.02], r: [0.34, 0.8] }, griff: { l: { ding: flasche, b: 0.16 } }, schaut: new V(x, 1.4, 0), gesicht: { augen: 'offen', brauen: 'streng', mund: 'zu' } }); s.staub({ ort: (q) => [232 + 0.75 * (q - tSchn) - 1, 0, 0], rate: 4, r1: 1, a: 0.3 }); }) },
    { id: 'schlaf', ab: tSchl, bau: (R) => land(R, 'm_gold').szene((t, s) => {
      const u = t - tSchl, X = (q) => 128 + 3 * (q - tSchl); mitte(s, t, [[tSchl, [145.2, 0.6, 13.2], [143.75, 0.5, 15.8], 36], [tBest, [145.9, 0.85, 12.2], [143.5, 0.75, 15.8], 40]]);
      schuhe(s, t, 143.72, 15.9); }) },
    { id: 'foto', ab: tBest, bau: (R) => stadion(R).szene((t, s) => {
      // altes Gruppenbild: alle stehen still fuer den Fotografen, dann blitzt es
      const tb = A('wirklich') + 0.1, bl = t > tb ? Math.exp(-(t - tb) * 5) : 0; mitte(s, t, [[tBest, [-7.6, 1.5, 7.2], [-7, 1.25, 0], 42], [t3, [-6.6, 1.5, 6.0], [-7, 1.25, 0], 40]]);
      s.menge('volk', () => s.welt.orte, { jubel: 0.25, tuch: 0.3 }); const P = [[14, -9.6], [25, -8.9], [20, -8.1], [7, -7.35], [3, -6.5], [9, -5.7], [31, -4.9], [12, -4.1]], H = [[5, -9.2], [17, -8.5], [28, -7.7], [1, -6.95], [22, -6.1], [11, -5.3], [30, -4.5]];
      H.forEach(([n, x], i) => s.figur('n' + n, nr(n), x, -1.6, { haltung: 'steht', gier: 0.05 * S(i * 3), gesicht: 'neutral' }, t, 0.42)); s.ding('bank', (W) => { const b = new B.Bau(W); b.kasten('schalung', [6.4, 0.42, 0.6], [0, 0.21, 0], { c: 0xb98a54 }); return b.fertig(); }, [-6.85, 0, -1.6]);
      P.forEach(([n, x], i) => s.figur(n === 3 ? 'felix' : n === 7 ? 'fred' : n === 20 ? 'tom' : 'n' + n, nr(n), x, -0.2, { ...(n === 3 ? K : {}), haltung: ['inhueften', 'inhueften', 'steht', 'inhueften', 'winkt', 'steht', 'inhueften', 'steht'][i], gesicht: bl > 0.25 ? { augen: 'zu', brauen: 'hoch', mund: 'o' } : n === 3 ? 'freude' : n === 7 ? 'frech' : 'neutral', kopfneig: 0.05 * S(i * 2) }));
      const q = s.effekt('blitz', () => B.effekt.dampf({ ort: [-5.2, 2.35, 4.1], t0: tb, t1: tb + 0.15, groesse: 0.9, hoehe: 1.4 })); const g = s.ding('blitzkugel', (W) => { const b = new B.Bau(W); b.geo('leucht', new B.THREE.SphereGeometry(0.3, 14, 10), { c: 0xfff6dc, l: 5 }); return b.fertig(); }, [-5.2, 2.1, 4.1], 0, Math.max(0.001, bl)); }) },
  ];
};
export const flasche = (c) => { const { flaeche, kreis } = B; c.save(); c.translate(0.02, -0.1); B.malFlasche(c); c.restore(); };
const mitte = (s, t, k) => B.fliege(s.cam, k, t, { wackeln: 0.005 });
// Zwei Schuhe unter dem Baum (Felix liegt, nur Beine im Bild)
export const schuhe = (s, t, x, z) => { s.ding('beine', (W) => { const b = new B.Bau(W), c = 0x17111a; for (const k of [0, 1]) { const y = k ? 0.27 : 0.1, x1 = k ? 0.08 : 0.16; b.stange('farbe', 0.052, [-0.66, 0.13, k ? -0.1 : 0.1], [x1, y, k ? 0.06 : -0.04], { c, n: 12 }); b.rohr('farbe', 0.12, 0.13, 0.55, [-0.72, 0.14, k ? -0.1 : 0.1], { r: [0, 0, PI / 2 + (k ? 0.12 : 0)], c: 0xa88a5c, n: 16 }); b.geo('farbe', new B.THREE.SphereGeometry(1, 14, 10).scale(0.1, 0.19, 0.095), { p: [x1 + 0.05, y + 0.1, k ? 0.06 : -0.04], r: [0, 0, -0.25], c: 0x9a5c34 }); b.geo('farbe', new B.THREE.BoxGeometry(0.03, 0.36, 0.16), { p: [x1 + 0.15, y + 0.08, k ? 0.06 : -0.04], r: [0, 0, -0.25], c: 0x5a3a26 }); } return b.fertig(); }, [x, 0.02, z], [0.06 * S(t * 1.6), 0.25, 0]); };
