// Helfer nur fuer Teil D (Kapitel 22 bis 24). const _d = require('./_d'); const D = _d(H);
//   D.umarmung(k, { n: 'papast', wert: 37 }, { n: 'du13', wert: 37 }, { mitte, achse, laken: 1, abdruck: 1 })  fertige Umarmung, beide Gesichter frei, Arm liegt tief
//   D.haltung(tEin) -> { papa, du }: gleiche Haltung als Keyframes fuer H.falten (letzter Schritt landet bei tEin): H.falten(k, zeiten, { zu: .72, papa: { n, ...h.papa }, du: { n, ...h.du } })
//   D.mitTafel(H): ab da zeichnet jede Klassen-Einstellung das volle Tafelbild (Eimer, Rahmen, 66 + 8 ... 37) hinter die Figuren, sobald die Tafel im Blick liegt.
//     Aus fuer Nahbilder: scharf[0] < 1 oder { tafel: 0 }
const ORT = [-.45, 3.385, 1.7];
const mitTafel = H => { const S0 = H.S; H.S = (at, f, fn, o = {}) => { const { tafel, ...r } = o, an = f.startsWith('klasse.') && tafel !== 0 && !(o.scharf && o.scharf[0] < 1);
  S0(at, f, an ? k => { if ([-2.03, 1.13].every(x => [1.07, 2.33].every(z => k.p3(x, 3.385, z).z > .3))) H.tafel(k, 'voll', { ort: ORT }); fn(k); } : fn, r); }; return H; };
module.exports = H => {
  const ARM = { L: [.04, .9, 'open', 0, 'front', undefined, .9], R: [.05, .5, 'relax', 0, 'front', undefined, .7] }, ARMR = { R: ARM.L, L: ARM.R };
  const PAPA = { tilt: 10, kopf: -55, lean: 0 }, DU = { tilt: -12, kopf: 20, crouch: .2, lean: -3 };
  // Achse quer, a = Papa links im Bild. Steht er rechts (Kamera von hinten): { um: 1 } spiegelt Arm und Kopf
  const seite = um => ({ papa: { ...PAPA, arms: um ? ARMR : ARM, kopf: um ? 55 : -55 }, du: { ...DU, kopf: um ? -20 : 20 } });
  const umarmung = (k, a, b, o = {}) => { const { um, ...r } = o, s = seite(um); return H.umarmung(k, { emo: 'calm', ...s.papa, ...a }, { emo: 'calm', ...s.du, ...b }, 1, { zu: .72, ...r }); };
  const haltung = (t, o = {}) => { const s = seite(o.um), kf = (x, z = 0) => [[0, z], [t - .1, z], [t + .35, x]]; return {
    papa: { arms: [[0, H.HALT()], [t - .1, s.papa.arms]], tilt: kf(10, 3), kopf: kf(s.papa.kopf), lean: 0 },
    du: { tilt: kf(-12, -3), kopf: kf(s.du.kopf), crouch: kf(.2), lean: kf(-3) } }; };
  return { mitTafel, umarmung, haltung, ARM, PAPA, DU };
};
