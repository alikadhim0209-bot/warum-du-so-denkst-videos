// Posen der Strichfigur. Alles in Kopfradien, y nach oben. Arme im Rumpfsystem (Ursprung Hueftunterkante, Schulter bei 1.55, Kopfmitte bei 2.7),
// Beine und Huefte im Bodensystem (Ursprung am Boden zwischen den Fuessen). Jede Pose schaut nach rechts; fuer links wird gespiegelt.
import { TAU, kl, mi, we } from './figur_mal.js';
export const ARM = 1.98, BEIN = 2.145, HOCH = 2.1, SCHULTER = 1.55, KOPF = 2.7;
const si = Math.sin, co = Math.cos;

// (q, t, p): q = 0 frontal .. 1 ganz zur Seite; r = Arm rechts im Bild, l = links. Eintrag: h Hand, e Ellbogenrichtung, form Handform, w Haltwinkel, vor = vor dem Kopf
export const ARME = {
  haengt: (q, t) => ({ r: { h: [0.84 + 0.02 * si(t * 1.7), -0.2], e: [1, -0.2] }, l: { h: [-0.84 - 0.02 * si(t * 1.7 + 1), -0.22], e: [-1, -0.2] } }),
  locker: (q, t) => ({ r: { h: [0.95, 0.22 + 0.03 * si(t * 2)], e: [1, -0.1] }, l: { h: [-0.78, 0.04], e: [-1, 0] } }),
  geht: (q, t, p) => { const a = p.lauf * TAU; return { r: { h: [mi(0.82, 0.22 + 0.85 * co(a + Math.PI), q), 0.22 + 0.2 * (1 - Math.abs(si(a)))], e: [mi(1, -0.7, q), -0.7] }, l: { h: [mi(-0.82, 0.0 + 0.85 * co(a), q), 0.22 + 0.2 * (1 - Math.abs(si(a)))], e: [mi(-1, -0.7, q), -0.7] } }; },
  rennt: (q, t, p) => { const a = p.lauf * TAU; return { r: { h: [mi(0.8, 0.45 + 0.95 * co(a + Math.PI), q), 1.12 + 0.45 * co(a + Math.PI) + 0.3 * (1 - q) * si(a)], e: [-0.6, -1] }, l: { h: [mi(-0.8, 0.25 + 0.95 * co(a), q), 1.12 + 0.45 * co(a) - 0.3 * (1 - q) * si(a)], e: [-0.6, -1] } }; },
  schoss: () => ({ r: { h: [0.36, 0.32], e: [1, -0.3] }, l: { h: [-0.34, 0.32], e: [-1, -0.3] } }),
  amsteuer: (q, t) => ({ r: { h: [mi(0.52, 1.42, q), 1.32 + 0.015 * si(t * 13)], e: [mi(0.6, 0.2, q), -1] }, l: { h: [mi(-0.52, 1.28, q), 1.02 + 0.015 * si(t * 13)], e: [mi(-0.6, -0.1, q), -1] } }),
  zeigt: (q, t, p) => { const w = p.zeigwinkel ?? 0.12, R = 1.9; return { r: { h: [0.52 + R * co(w), SCHULTER + R * si(w)], e: [0.2, -1], form: 'finger', fw: w }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }; },
  zeigthoch: (q, t) => ({ r: { h: [1.5, 2.85 + 0.05 * si(t * 6)], e: [1, -0.8], form: 'finger', fw: Math.PI / 2 }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }),
  winkt: (q, t) => ({ r: { h: [1.72 + 0.26 * si(t * 11), 2.72 - 0.06 * co(t * 22)], e: [1, -0.9], form: 'offen', fw: Math.PI / 2 - 0.4 * si(t * 11) }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }),
  haendehoch: (q, t) => ({ r: { h: [1.52, 3.3 + 0.05 * si(t * 9)], e: [1, 0.1], form: 'offen', fw: 1.4 }, l: { h: [-1.52, 3.3 + 0.05 * si(t * 9 + 2)], e: [-1, 0.1], form: 'offen', fw: 1.75 } }),
  inhueften: () => ({ r: { h: [0.74, 0.5], e: [1, 0.35] }, l: { h: [-0.74, 0.5], e: [-1, 0.35] } }),
  verschraenkt: (q, t) => ({ r: { h: [-0.42, 1.08], e: [0.7, -1] }, l: { h: [0.44, 1.2 + 0.01 * si(t * 2)], e: [-0.7, -1] } }),
  haeltvor: (q) => ({ r: { h: [mi(0.4, 1.05, q), 1.0], e: [0.8, -0.8] }, l: { h: [mi(-0.4, 0.75, q), 0.92], e: [-0.8, -0.8] } }),
  traegt: (q) => ({ r: { h: [mi(0.52, 1.0, q), 0.85], e: [1, -0.3] }, l: { h: [mi(-0.52, 0.9, q), 0.72], e: [-1, -0.3] } }),
  haelt: (q, t) => ({ r: { h: [1.3, 1.15 + 0.02 * si(t * 2)], e: [0.5, -1] }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }),
  haelthoch: (q, t) => ({ r: { h: [1.72, 2.2 + 0.03 * si(t * 3)], e: [1, -0.8] }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }),
  reicht: () => ({ r: { h: [1.92, 1.5], e: [0.2, -1] }, l: { h: [-0.8, 0.05], e: [-1, -0.2] } }),
  haeltauf: (q, t) => ({ r: { h: [1.6, 1.15 + 0.05 * si(t * 8)], e: [0.2, -1], form: 'schale', fw: 0 }, l: { h: [-0.74, 0.5], e: [-1, 0.35] } }),
  telefoniert: (q, t) => ({ r: { h: [1.13, 2.45], e: [1, -1], vor: true, w: -0.16 }, l: { h: [-1.12, 1.32 + 0.12 * si(t * 4.3)], e: [-0.6, -1] } }),
  jubelt: (q, t) => ({ r: { h: [1.42 + 0.05 * si(t * 13), 3.3 + 0.22 * si(t * 13)], e: [1, 0] }, l: { h: [-1.42 - 0.05 * si(t * 13), 3.3 + 0.22 * si(t * 13 + 0.5)], e: [-1, 0] } }),
  faellt: (q, t) => ({ r: { h: [1.55 + 0.25 * si(t * 17), 2.3 + 0.45 * co(t * 17)], e: [0.4, -1], form: 'offen', fw: 0.9 }, l: { h: [-1.55 - 0.25 * si(t * 17 + 2), 2.3 + 0.45 * co(t * 17 + 2)], e: [-0.4, -1], form: 'offen', fw: 2.2 } }),
  fliegt: (q, t) => ({ r: { h: [1.25, 3.05 + 0.06 * si(t * 9)], e: [1, 0], form: 'offen', fw: 1.2 }, l: { h: [-1.2, 2.75 + 0.06 * si(t * 9 + 1)], e: [-1, 0], form: 'offen', fw: 1.9 } }),
  schultert: (q, t) => ({ r: { h: [1.42, 1.32 + 0.05 * si(t * 5)], e: [0.4, -1], form: 'schale', fw: 0.2 }, l: { h: [-1.42, 1.32 + 0.05 * si(t * 5)], e: [-0.4, -1], form: 'schale', fw: Math.PI - 0.2 }, hoch: 0.12 }),
  fassungslos: (q, t) => ({ r: { h: [0.93, 2.42 + 0.015 * si(t * 21)], e: [1, -0.4], vor: true, lang: 1.1 }, l: { h: [-0.93, 2.42 + 0.015 * si(t * 23)], e: [-1, -0.4], vor: true, lang: 1.1 } }),
  haareraufen: (q, t) => ({ r: { h: [0.78, 3.42 + 0.03 * si(t * 19)], e: [1, 0], vor: true, lang: 1.45 }, l: { h: [-0.78, 3.42 + 0.03 * si(t * 17)], e: [-1, 0], vor: true, lang: 1.45 } }),
  haeltnacken: () => ({ r: { h: [0.82, 1.98], e: [1, -0.4], vor: true }, l: { h: [-0.84, -0.16], e: [-1, -0.2] } }),
  salutiert: () => ({ r: { h: [0.92, 3.0], e: [1, 0], vor: true, form: 'finger', fw: 2.75, lang: 1.25 }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }),
  aufsherz: () => ({ r: { h: [0.02, 1.36], e: [1, -0.6] }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }),
  haendereiben: (q, t) => ({ r: { h: [0.12 + 0.1 * si(t * 12), 1.12], e: [1, -0.6] }, l: { h: [-0.12 + 0.1 * si(t * 12 + Math.PI), 1.02], e: [-1, -0.6] } }),
  betet: () => ({ r: { h: [0.08, 1.42], e: [1, -0.8] }, l: { h: [-0.1, 1.38], e: [-1, -0.8] } }),
  klatscht: (q, t) => { const u = 0.16 + 0.3 * Math.abs(si(t * 12)); return { r: { h: [u, 1.4], e: [1, -0.8] }, l: { h: [-u, 1.4], e: [-1, -0.8] } }; },
  denkt: () => ({ r: { h: [0.16, 1.84], e: [0, -1], vor: true, lang: 0.72 }, l: { h: [0.12, 0.98], e: [-1, -0.6], lang: 0.9 } }),
  kratztkopf: (q, t) => ({ r: { h: [0.72 + 0.06 * si(t * 18), 3.5], e: [1, 0], vor: true, lang: 1.45 }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }),
  schiebt: () => ({ r: { h: [1.75, 1.42], e: [0.1, -1] }, l: { h: [1.55, 1.08], e: [0, -1] } }),
  zieht: (q, t) => ({ r: { h: [1.55, 0.95 + 0.04 * si(t * 9)], e: [0.2, -1] }, l: { h: [1.25, 0.72 + 0.04 * si(t * 9)], e: [0, -1] } }),
  trinkt: (q, t, p) => { const u = p.trink ?? we(0, 0.4, (t * 0.35) % 1) * (1 - we(0.55, 0.8, (t * 0.35) % 1)); return { r: { h: [mi(0.95, 0.42, u), mi(1.25, 2.0, u)], e: [1, -0.9], vor: true, w: -0.75 * u }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }; },
  isst: (q, t) => ({ r: { h: [0.4, 1.95 + 0.06 * si(t * 9)], e: [1, -0.9], vor: true }, l: { h: [-0.84, -0.16], e: [-1, -0.2] } }),
  schreibt: (q, t) => ({ r: { h: [0.36 + 0.09 * si(t * 13) + 0.05 * si(t * 3), 1.12 + 0.03 * si(t * 17)], e: [1, -0.6] }, l: { h: [-0.32, 0.95], e: [-1, -0.6] } }),
  liest: (q, t) => ({ r: { h: [0.5, 1.06], e: [1, -0.3], lang: 0.86 }, l: { h: [-0.5, 1.04], e: [-1, -0.3], lang: 0.86 } }),
  haemmert: (q, t) => { const u = Math.max(0, si(t * 8)); return { r: { h: [mi(1.55, 0.95, u), mi(0.75, 2.6, u)], e: [1, -0.6], w: mi(1.5, -0.4, u) }, l: { h: [0.95, 0.55], e: [0, -1] } }; },
  daumen: (q, t) => ({ r: { h: [1.32, 1.85], e: [0.7, -1], form: 'daumen', fw: Math.PI / 2 }, l: { h: [-0.74, 0.5], e: [-1, 0.35] } }),
  drehtfinger: (q, t) => ({ r: { h: [1.25 + 0.14 * co(t * 14), 2.2 + 0.14 * si(t * 14)], e: [1, -0.8], form: 'finger', fw: Math.PI / 2 }, l: { h: [-0.74, 0.5], e: [-1, 0.35] } }),
  kleinzeigen: () => ({ r: { h: [1.12, 1.72], e: [0.8, -1], form: 'klein', fw: 0.5 }, l: { h: [-0.74, 0.5], e: [-1, 0.35] } }),
  dirigiert: (q, t) => ({ r: { h: [1.45 + 0.2 * si(t * 5), 2.2 + 0.55 * si(t * 5)], e: [1, -0.6] }, l: { h: [-1.45 - 0.2 * si(t * 5), 2.2 + 0.55 * si(t * 5)], e: [-1, -0.6] } }),
  tanzt: (q, t) => ({ r: { h: [1.3, 1.75 + 1.0 * si(t * 8)], e: [1, -0.6] }, l: { h: [-1.3, 1.75 - 1.0 * si(t * 8)], e: [-1, -0.6] } }),
  daumenguertel: () => ({ r: { h: [0.42, 0.52], e: [1, 0] }, l: { h: [-0.42, 0.52], e: [-1, 0] } }),
  hintermkopf: () => ({ r: { h: [0.7, 2.9], e: [1, 0.3], vor: false, lang: 1.2 }, l: { h: [-0.7, 2.9], e: [-1, 0.3], vor: false, lang: 1.2 } }),
  geigt: (q, t) => ({ r: { h: [1.15 + 0.35 * si(t * 5), 1.75 + 0.1 * si(t * 5)], e: [1, -0.8], vor: true, w: -1.35 }, l: { h: [-1.35, 1.95], e: [-0.3, -1], vor: true } }),
  schirm: (q, t) => ({ r: { h: [0.98, 1.5], e: [0.8, -1] }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }),
  aufbauch: (q, t) => ({ r: { h: [0.3, 0.75 + 0.02 * si(t * 2)], e: [-1, 0.2] }, l: { h: [-0.2, 0.6 + 0.02 * si(t * 2)], e: [-1, 0] } }),
  arm: () => ({ r: { h: [1.5, 0.95], e: [0.4, 1] }, l: { h: [-0.84, -0.2], e: [-1, -0.2] } }),
};

// (q, t, p) -> h Huefte, neig Rumpfneigung (+ = nach rechts), fr/fl Fuesse, kr/kl Knierichtung, hebr/hebl Fusskippen, dreh Gesamtdrehung, kopf [dx, dy, Neigung]
const stehf = (q) => ({ fr: [mi(0.36, 0.3, q), 0], fl: [mi(-0.36, -0.24, q), 0], kr: [mi(0.6, 1, q), 0], kl: [mi(-0.6, 1, q), 0] });
export const BEINE = {
  steht: (q, t) => ({ h: [0, HOCH + 0.012 * si(t * 2.1)], ...stehf(q) }),
  breit: (q, t) => ({ h: [0, HOCH - 0.14], fr: [0.72, 0], fl: [-0.72, 0], kr: [1, 0], kl: [-1, 0] }),
  standspiel: (q, t) => ({ h: [0.05, HOCH - 0.02], neig: -0.03, fr: [0.5, 0], fl: [-0.18, 0], kr: [1, 0], kl: [-0.4, 0] }),
  geht: (q, t, p) => {
    const a = p.lauf * TAU, f = (b) => [q * 0.8 * co(b) + 0, Math.max(0, -si(b)) * mi(0.42, 0.34, q)];
    const A = f(a), B = f(a + Math.PI);
    return { h: [0, HOCH - 0.1 + 0.1 * Math.abs(si(a))], neig: 0.07 * q + 0.035 * si(a) * (1 - q), fr: [A[0] + 0.26 * (1 - q), A[1]], fl: [B[0] - 0.26 * (1 - q), B[1]], kr: [mi(0.5, 1, q), 0.2], kl: [mi(-0.5, 1, q), 0.2], hebr: 0.5 * co(a) * q, hebl: -0.5 * co(a) * q, kopf: [0, 0, 0.03 * si(a)] };
  },
  rennt: (q, t, p) => {
    const a = p.lauf * TAU, f = (b) => [q * 1.25 * co(b) - 0.1 * q, Math.max(0.0, 0.1 - 0.95 * si(b)) * (0.55 + 0.45 * (co(b) < 0 ? 1 : 0.6))];
    const A = f(a), B = f(a + Math.PI);
    return { h: [0, HOCH - 0.16 + 0.24 * Math.abs(si(a))], neig: 0.32 * q, fr: [A[0] + 0.3 * (1 - q), A[1]], fl: [B[0] - 0.3 * (1 - q), B[1]], kr: [mi(0.4, 1, q), 0.4], kl: [mi(-0.4, 1, q), 0.4], hebr: 0.9 * co(a) * q, hebl: -0.9 * co(a) * q };
  },
  hinkt: (q, t, p) => {
    const a = p.lauf * TAU, s = si(a);
    return { h: [0, HOCH - 0.16 - 0.14 * Math.max(0, s)], neig: 0.13 * q + 0.1 * Math.max(0, s) + 0.05 * (1 - q), fr: [mi(0.3, 0.45 + 0.4 * co(a), q), Math.max(0, -s) * 0.16], fl: [mi(-0.32, -0.3 - 0.35 * co(a), q), 0], kr: [mi(0.5, 1, q), 0.2], kl: [mi(-0.6, 1, q), 0.2], hebr: 0.25, kopf: [0, 0, 0.12] };
  },
  sitzt: (q, t, p) => {
    const y = p.sitz;
    return { h: [0, y], neig: -0.05 * q, sitz: true, fr: [mi(0.42, Math.min(1.75, 0.95 + Math.max(0, 1.6 - y)), q), 0], fl: [mi(-0.42, Math.min(1.5, 0.75 + Math.max(0, 1.6 - y)), q), 0], kr: [mi(1, 0.7, q), 1], kl: [mi(-1, 0.7, q), 1] };
  },
  sitztamsteuer: (q, t, p) => {
    const y = p.sitz;
    return { h: [0, y], neig: -0.08 * q, sitz: true, fr: [mi(0.4, 1.62, q), Math.min(0.12, y - 0.4)], fl: [mi(-0.4, 1.36, q), Math.min(0.02, y - 0.5)], kr: [mi(1, 0.4, q), 1], kl: [mi(-1, 0.4, q), 1], hebr: 0.5, hebl: 0.45 };
  },
  sitztboden: (q, t) => ({ h: [0, 0.06], neig: -0.12 * q, sitz: true, fr: [mi(1.2, 1.95, q), 0.02], fl: [mi(-1.2, 1.7, q), 0.02], kr: [0.6, 1], kl: [mi(-0.6, 0.6, q), 1], hebr: 1.2, hebl: 1.2 }),
  gelehnt: (q, t) => ({ h: [-0.35, 1.72], neig: -0.24, fr: [0.95, 0], fl: [0.55, 0], kr: [0.5, 1], kl: [0.5, 1], kopf: [0, 0, 0.12] }),
  lehnt: (q, t) => ({ h: [0, HOCH - 0.06], neig: -0.17, fr: [0.62, 0], fl: [0.4, 0], kr: [0.6, 1], kl: [0.6, 1], hebr: 0.2, kopf: [0, 0, 0.08] }),
  kniet: (q, t) => ({ h: [0, 1.2], neig: 0.1 * q, fr: [mi(0.6, 0.82, q), 0], fl: [mi(-0.5, -0.95, q), 0.12], kr: [0.7, 1], kl: [mi(-0.6, 0.2, q), -1], hebl: -1.35, knie: true }),
  hockt: (q, t) => ({ h: [0, 0.86], neig: 0.12 * q, fr: [mi(0.45, 0.5, q), 0], fl: [mi(-0.45, 0.1, q), 0], kr: [1, 0.7], kl: [mi(-1, 1, q), 0.7] }),
  springt: (q, t, p) => { const u = Math.abs(si(t * 6.5)); return { h: [0, HOCH + 0.7 * u - 0.1], fr: [0.45, 0.62 * u], fl: [-0.45, 0.62 * u + 0.05], kr: [1, 0.4], kl: [-1, 0.4], hebr: -0.7 * u, hebl: -0.7 * u, stauch: 0.35 * (u - 0.45) }; },
  faellt: (q, t) => ({ h: [0, HOCH + 0.4], fr: [0.95 + 0.25 * si(t * 15), 0.75 + 0.3 * co(t * 15)], fl: [-0.85 + 0.25 * si(t * 15 + 2), 0.65 + 0.3 * co(t * 15 + 2)], kr: [0.4, 1], kl: [-0.4, 1], neig: 0, dreh: 0.25 * si(t * 3), hebr: 0.4, hebl: 0.4 }),
  fliegt: (q, t) => ({ h: [0, 1.9], fr: [0.45, 0.0 + 0.12 * si(t * 8)], fl: [-0.35, 0.25 - 0.12 * si(t * 8)], kr: [0.2, 1], kl: [-0.5, 1], dreh: 1.2 * q, hebr: -1.1, hebl: -1.1 }),
  liegt: (q, t) => ({ h: [-0.85, 0.74], neig: 1.5, fr: [-2.95, 0.3], fl: [-2.98, 0.06], kr: [0, 1], kl: [0, 1], hebr: 1.4, hebl: 1.4, liegt: true, kopf: [0, 0, -0.1] }),
  liegtlaessig: (q, t) => ({ h: [-0.6, 0.72], neig: 1.05, fr: [-2.6, 0.1], fl: [-2.1, 0.0], kr: [0, 1], kl: [0, 1], hebr: 1.0, hebl: 0.2, liegt: true, kopf: [0, 0, -0.45] }),
  schwebt: (q, t) => ({ h: [0, HOCH + 0.12 * si(t * 2.6)], fr: [0.4, 0.1 + 0.1 * si(t * 2.6 + 1)], fl: [-0.34, 0.25 + 0.1 * si(t * 2.6 + 2)], kr: [0.8, 0.3], kl: [-0.8, 0.3], hebr: -0.6, hebl: -0.6 }),
  tanzt: (q, t) => ({ h: [0.18 * si(t * 8), HOCH - 0.08 - 0.08 * Math.abs(si(t * 8))], neig: -0.1 * si(t * 8), fr: [0.42, Math.max(0, si(t * 8)) * 0.35], fl: [-0.42, Math.max(0, -si(t * 8)) * 0.35], kr: [1, 0.2], kl: [-1, 0.2], kopf: [0, 0, 0.14 * si(t * 8)] }),
  tritt: (q, t, p) => { const u = p.tritt ?? Math.max(0, si(t * 5)); return { h: [-0.05, HOCH - 0.04], neig: -0.16 * u, fr: [mi(0.3, 1.55, u), mi(0, 0.75, u)], fl: [-0.2, 0], kr: [0.5, 1], kl: [1, 0], hebr: 0.9 * u }; },
  schleicht: (q, t, p) => { const a = p.lauf * TAU, b = BEINE.geht(q, t, p); return { ...b, h: [0, HOCH - 0.32], neig: 0.24 * q, fr: [b.fr[0], b.fr[1] * 1.5], fl: [b.fl[0], b.fl[1] * 1.5], kopf: [0.06, -0.05, 0] }; },
  buecktsich: (q, t) => ({ h: [-0.25, HOCH - 0.12], neig: 0.85, fr: [0.24, 0], fl: [-0.3, 0], kr: [1, 0], kl: [1, 0], kopf: [0, 0, -0.35] }),
  beugtvor: (q, t) => ({ h: [-0.12, HOCH - 0.06], neig: 0.42, fr: [0.34, 0], fl: [-0.3, 0], kr: [1, 0], kl: [1, 0], kopf: [0, 0, -0.2] }),
  versinkt: (q, t, p) => ({ h: [0, p.sinkt ?? 1.0], fr: [0.3, (p.sinkt ?? 1) - HOCH], fl: [-0.3, (p.sinkt ?? 1) - HOCH], kr: [0.6, 0], kl: [-0.6, 0] }),
};

// Gesamthaltungen: Arme + Beine (+ passende Requisite/Gesicht als Vorgabe). sig = Richtung, wenn keine angegeben ist (0 frontal, 1 rechts)
export const HALTUNGEN = {
  steht: ['haengt', 'steht'], wartet: ['locker', 'standspiel'], breit: ['inhueften', 'breit'],
  geht: ['geht', 'geht', { sig: 1 }], rennt: ['rennt', 'rennt', { sig: 1 }], schleicht: ['haendereiben', 'schleicht', { sig: 1 }],
  sitzt: ['schoss', 'sitzt'], sitztamsteuer: ['amsteuer', 'sitztamsteuer', { sig: 1 }], sitztboden: ['locker', 'sitztboden', { sig: 1 }], gelehnt: ['hintermkopf', 'gelehnt', { sig: 1 }],
  kniet: ['haeltvor', 'kniet', { sig: 1 }], hockt: ['haeltvor', 'hockt', { sig: 1 }], buecktsich: ['haeltvor', 'buecktsich', { sig: 1 }], beugtvor: ['haengt', 'beugtvor', { sig: 1 }],
  zeigt: ['zeigt', 'steht', { sig: 0.4 }], zeigthoch: ['zeigthoch', 'steht'], winkt: ['winkt', 'steht'], haendehoch: ['haendehoch', 'steht'], inhueften: ['inhueften', 'steht'], verschraenkt: ['verschraenkt', 'steht'],
  haeltvor: ['haeltvor', 'steht'], traegt: ['traegt', 'steht'], haelt: ['haelt', 'steht'], haelthoch: ['haelthoch', 'steht'], reicht: ['reicht', 'steht', { sig: 0.5 }], haeltauf: ['haeltauf', 'steht', { sig: 0.4 }],
  telefoniert: ['telefoniert', 'steht', { haelt: 'telefon' }], jubelt: ['jubelt', 'springt', { augen: 'strahlend', mund: 'grinsen' }], faellt: ['faellt', 'faellt', { augen: 'weit', mund: 'schrei' }], fliegt: ['fliegt', 'fliegt', { sig: 1, augen: 'weit', mund: 'schrei' }], schwebt: ['fliegt', 'schwebt'],
  liegt: ['aufbauch', 'liegt', { sig: 1 }], liegtlaessig: ['hintermkopf', 'liegtlaessig', { sig: 1 }], hinkt: ['haeltnacken', 'hinkt', { sig: 1, augen: 'gekniffen', mund: 'schrei' }], schultert: ['schultert', 'steht', { brauen: 'hoch' }], fassungslos: ['fassungslos', 'steht', { augen: 'weit', mund: 'staunen' }], haareraufen: ['haareraufen', 'steht', { augen: 'weit', mund: 'schrei' }],
  haeltnacken: ['haeltnacken', 'steht'], salutiert: ['salutiert', 'steht'], aufsherz: ['aufsherz', 'steht'], haendereiben: ['haendereiben', 'steht'], betet: ['betet', 'steht'], klatscht: ['klatscht', 'steht'], denkt: ['denkt', 'steht'], kratztkopf: ['kratztkopf', 'steht'],
  schiebt: ['schiebt', 'schleicht', { sig: 1 }], zieht: ['zieht', 'lehnt', { sig: 1 }], trinkt: ['trinkt', 'steht', { haelt: 'becher' }], isst: ['isst', 'steht'], schreibt: ['schreibt', 'steht'], liest: ['liest', 'steht'], haemmert: ['haemmert', 'steht', { sig: 0.7 }],
  lehnt: ['verschraenkt', 'lehnt', { sig: 0.6 }], daumen: ['daumen', 'steht'], drehtfinger: ['drehtfinger', 'steht'], kleinzeigen: ['kleinzeigen', 'steht'], dirigiert: ['dirigiert', 'steht'], tanzt: ['tanzt', 'tanzt'], tritt: ['inhueften', 'tritt', { sig: 0.8 }], daumenguertel: ['daumenguertel', 'breit'], geigt: ['geigt', 'steht'], schirm: ['schirm', 'steht', { haelt: 'regenschirm' }], versinkt: ['haengt', 'versinkt'],
};

const spiegeln = (v) => v && [-v[0], v[1]];
// loest eine Pose zu Zahlen auf (Kopfradien, Bodensystem). s = Richtung -1..1
export function stellung(p, t, s) {
  const H = HALTUNGEN[p.haltung || 'steht'] || (console.log('Haltung unbekannt: ' + p.haltung), HALTUNGEN.steht), dir = s < 0 ? -1 : 1, q = Math.min(1, Math.abs(s)), pp = { ...p, lauf: p.laufphase ?? t * (/(rennt)/.test(p.haltung + p.beine) ? 2.1 : 1.15), sitz: p.sitz };
  const armname = p.arme && typeof p.arme === 'object' ? { r: p.arme.r || H[0], l: p.arme.l || H[0] } : { r: p.arme || H[0], l: p.arme || H[0] };
  const hole = (n) => (ARME[n] || (console.log('Armpose unbekannt: ' + n), ARME.haengt))(q, t, pp);
  let Ar = hole(armname[dir < 0 ? 'l' : 'r']), Al = armname.r === armname.l ? Ar : hole(armname[dir < 0 ? 'r' : 'l']);
  // bei getrennten Posen: einhaendige Posen liefern ihre Haupthand (r) fuer die gewuenschte Seite
  let R = Ar.r, L = Al.l, hoch = Math.max(Ar.hoch || 0, Al.hoch || 0);
  if (armname.r !== armname.l && p.arme && typeof p.arme === 'object') { const ln = dir < 0 ? 'r' : 'l'; if (p.arme[ln]) L = { ...Al.r, h: spiegeln(Al.r.h), e: spiegeln(Al.r.e), fw: Al.r.fw === undefined ? undefined : Math.PI - Al.r.fw, w: -(Al.r.w || 0) }; }
  if (p.seite && p.seite * dir < 0) { const a = { ...R, h: spiegeln(R.h), e: spiegeln(R.e), fw: R.fw === undefined ? undefined : Math.PI - R.fw, w: -(R.w || 0) }, b = { ...L, h: spiegeln(L.h), e: spiegeln(L.e), fw: L.fw === undefined ? undefined : Math.PI - L.fw, w: -(L.w || 0) }; R = b; L = a; }
  const b = (BEINE[p.beine || H[1]] || (console.log('Beinpose unbekannt: ' + p.beine), BEINE.steht))(q, t, pp);
  const S = {
    h: [...b.h], neig: b.neig || 0, dreh: b.dreh || 0, stauch: b.stauch || 0, sitz: b.sitz ? 1 : 0, liegt: b.liegt ? 1 : 0, hoch, kopf: b.kopf || [0, 0, 0],
    r: { h: R.h, e: R.e, form: R.form, fw: R.fw, w: R.w || 0, vor: R.vor, lang: R.lang || 1 }, l: { h: L.h, e: L.e, form: L.form, fw: L.fw, w: L.w || 0, vor: L.vor, lang: L.lang || 1 },
    fr: b.fr, fl: b.fl, kr: b.kr, kl: b.kl, hebr: b.hebr || 0, hebl: b.hebl || 0, zeh: [q > 0.35 ? 1 : 1, q > 0.35 ? 1 : -1], zehq: q,
  };
  if (dir < 0) {
    const m = (A) => ({ ...A, h: spiegeln(A.h), e: spiegeln(A.e), fw: A.fw === undefined ? undefined : Math.PI - A.fw, w: -A.w });
    [S.r, S.l] = [m(S.l), m(S.r)];
    S.h = spiegeln(S.h); S.neig *= -1; S.dreh *= -1; S.kopf = [-S.kopf[0], S.kopf[1], -S.kopf[2]];
    [S.fr, S.fl] = [spiegeln(S.fl), spiegeln(S.fr)]; [S.kr, S.kl] = [spiegeln(S.kl), spiegeln(S.kr)]; [S.hebr, S.hebl] = [S.hebl, S.hebr]; S.zeh = [-S.zeh[1], -S.zeh[0]];
  }
  return S;
}
const dreh2 = ([x, y], a) => [x * co(a) + y * si(a), y * co(a) - x * si(a)]; // a > 0 kippt nach rechts
// Rumpfpunkt -> Bodensystem
export const rumpfpunkt = (S, p) => { const q = dreh2([p[0] * (1 - 0.35 * S.stauch), p[1] * (1 + 0.5 * S.stauch)], S.neig); return [S.h[0] + q[0], S.h[1] + q[1]]; };
const seitenwahl = (a, b, e) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, v = (-dy / d) * e[0] + (dx / d) * e[1]; return v < 0 ? -1 : 1; };
// Punkte fest ausrechnen (Haende, Fuesse, Gelenkseiten)
export function festigen(S, d) {
  const F = { h: S.h, neig: S.neig, dreh: S.dreh, stauch: S.stauch, sitz: S.sitz, liegt: S.liegt, zeh: [...S.zeh], zehq: S.zehq, hebr: S.hebr, hebl: S.hebl };
  F.kopf = rumpfpunkt(S, [S.kopf[0], KOPF - S.hoch * 0.6 + S.kopf[1]]); F.kopfneig = S.neig * 0.55 + S.kopf[2];
  for (const [k, g] of [['r', 62], ['l', -62]]) {
    // von hinten tauschen die Schultern die Bildseite; Haende vor dem Bauch verschwinden dann hinter dem Rumpf
    const rueck = co(d) < -0.15, w = ((rueck ? -g : g) * Math.PI) / 180 + d, a = S[k];
    F['s' + k] = rumpfpunkt(S, [0.6 * si(w), SCHULTER + S.hoch]); F['fern' + k] = rueck ? (Math.abs(a.h[0]) < 0.66 ? 1 : 0) : co(w) < -0.12 ? 1 : 0;
    F['h' + k] = rumpfpunkt(S, a.h); const e = dreh2(a.e, S.neig); F['e' + k] = seitenwahl(F['s' + k], F['h' + k], e);
    F['form' + k] = a.form; F['fw' + k] = a.fw === undefined ? undefined : a.fw - S.neig; F['w' + k] = a.w; F['vor' + k] = a.vor ? 1 : a.vor === false ? -1 : 0; F['al' + k] = a.lang || 1;
    const hu = rumpfpunkt(S, [(k === 'r' ? 0.32 : -0.32) * mi(1, Math.abs(co(d)), 0.7) , S.sitz ? 0.22 : 0.1]); F['b' + k] = hu; F['f' + k] = [...S['f' + k]]; F['k' + k] = seitenwahl(hu, S['f' + k], S['k' + k]);
  }
  return F;
}
export function mischen(A, B, u) {
  if (u <= 0) return A; if (u >= 1) return B;
  const M = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[k], b = B[k]; M[k] = typeof a === 'number' && typeof b === 'number' ? mi(a, b, u) : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => mi(v, b[i], u)) : u < 0.5 ? a : b; }
  return M;
}
export function gesamtdrehung(F, a) {
  if (!a) return F;
  const m = [F.h[0], F.h[1] + 1.1], D = (p) => { const q = dreh2([p[0] - m[0], p[1] - m[1]], a); return [q[0] + m[0], q[1] + m[1]]; };
  const G = { ...F }; for (const k of ['h', 'kopf', 'sr', 'sl', 'hr', 'hl', 'br', 'bl', 'fr', 'fl']) G[k] = D(F[k]);
  G.neig += a; G.kopfneig += a; G.gesdreh = a; for (const k of ['fwr', 'fwl']) if (G[k] !== undefined) G[k] -= a; G.wr += a; G.wl += a;
  return G;
}
