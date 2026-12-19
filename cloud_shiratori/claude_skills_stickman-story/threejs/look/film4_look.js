// Look „film4“ (barber01 v7, Ali 14.12.2026, Visual Upgrade nach referenz_look/PLAN.md): baut auf film3 auf (film_look.js bleibt unverändert,
// film/film2/film3 bleiben abrufbar) und schaltet die Module des Plans zu:
//   1 material  material4.js  – prozedurale Oberflächen (Relief, Glanz, Spiegelung, Schmutz) je Objekt/Fläche
//   2 licht     licht4.js     – Umgebungsverdeckung (AO), weicher Bloom statt Ring-Kopien, Lampen ohne Ausbrennen, Himmelslicht
//   3 dichte    (Welt: welt_baukasten/deko/requisiten.py, hier nichts)
//   4 farbe     unten         – neutrale Grundbalance, kräftiges Grün/Blau, kein Gelbstich, moderate Sättigung
//   5 kamera    (regie.py des Videos, hier nur Tiefenunschärfe nur in Nahaufnahmen)
// Einschalten: node render_three.mjs ... --look film4   (Probe einzelner Stufen: ?stufe=1..5, Standard 5 = alles)
// Braucht in film.js die Haken LOOK.mat (gemalt/material) und LOOK.nachSzene (nach jedem Szenen-Render), Vorbild barber01\voll\three\film.js.
import { erstelle as basis } from './film_look.js';
import { materialModul } from './material4.js';
import { lichtModul } from './licht4.js';

export async function erstelle(ctx) {
  const STUFE = +(new URLSearchParams(location.search).get('stufe') || 5);
  const L = await basis(ctx, 'film3');
  L.name = 'film4'; L.stufe = STUFE;
  if (STUFE >= 1) L.mat = materialModul(ctx);
  if (STUFE >= 2) {
    const LI = lichtModul(ctx);
    const altPost = L.post, altBild = L.bild, altLicht = L.licht;
    L.post = fs => LI.post(altPost(fs));
    Object.assign(L.uniforms, LI.uniforms);
    L.nachSzene = (r, ziel, cam, post) => LI.rechne(r, ziel, cam, post);
    L.bild = (t, i, cam, b, LAMPEN, H, post) => { altBild(t, i, cam, b, LAMPEN, H, post); LI.bild(t, i, cam, b, LAMPEN, post); };
    L.licht = (Lc, b) => { altLicht(Lc, b); LI.licht(Lc, b); };
    L.setzeFiguren = f => LI.setzeFiguren(f);
  }
  if (STUFE >= 4) {                                     // Farbe: neutral, kräftig, ohne Gelbstich (Werte gemessen an den Referenzen, s. LIESMICH)
    const U = L.uniforms;
    U.lkSatt.value = 1.18; U.lkKontrast.value = .30;
    U.lkSchI.value.set(.99, 1.0, 1.01); U.lkSchA.value.set(1.0, 1.0, .99); U.lkHi.value.set(1.0, 1.0, .995);   // Schatten außen neutral statt violett
    U.lkLiftM.value = .962; U.lkLiftA.value.set(.026, .027, .031);
    const altLicht = L.licht;
    L.licht = (Lc, b) => { altLicht(Lc, b);
      // Gelbstich raus: Umgebungs- und Sonnenfarbe zur Mitte ziehen (Helligkeit bleibt), Himmel außen blauer
      const neutral = (v, k) => { const m = (v[0] + v[1] + v[2]) / 3; return v.map(x => m + (x - m) * k); };
      Lc.amb = neutral(Lc.amb, .6); Lc.sf = neutral(Lc.sf, .8);
      Lc.fig = neutral(Lc.fig, .85);
    };
  }
  if (STUFE >= 5) {                                     // Kamera: Tiefenunschärfe nur in Nahaufnahmen (Brennweite lang / Fokus nah)
    const altDof = L.dof;
    L.dof = b => { const k = b.kamera || {}, nah = Math.max(0, Math.min(1, ((k.brenn || 30) - 38) / 30)), insert = k.insert ? 1 : 0;
      return altDof(b) * (.45 + 1.6 * Math.max(nah, insert)); };
  }
  return L;
}
