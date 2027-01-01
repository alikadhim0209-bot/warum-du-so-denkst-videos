// Lauffaehiges Beispiel zur Gebrauchsanleitung doc_innen.md: sechs kurze Einstellungen ueber folge()
//   python3 bild.py $PWD innen_beispiel 0.5,2.5,4.5,6.5,8.5,10.5 aus.jpg
import { folge, Kamera, weich, klemm } from './folge.js';
import { buero, gericht, wohnzimmer, cockpit, papierwelt, nahaufnahme, modellauto } from './orte_innen.js';
export function build(R, plan) {
  const an = (t, a, b) => klemm((t - a) / (b - a));
  return folge(R, { ...plan, dauer: 12 }, [
    { id: 'amt', ab: 0, bau(R) { const o = buero(R, { art: 'versicherung' }), cam = new Kamera(); return { ...o, cam, zeige(t) { cam.stelle([[0, ...o.kameras.weit], [1.2, ...o.kameras.nah]], t); o.zeige(t, cam, { hoerer: weich(0.4, 0.8, t), klapp: an(t, 1.2, 1.5) }); } }; } },
    { id: 'gericht', ab: 2, rein: { art: 'reiss' }, bau(R) { const o = gericht(R, { richter: 'JUDGE NO. 9' }), cam = new Kamera(); return { ...o, cam, zeige(t) { cam.stelle([[2, ...o.kameras.untersicht], [4, ...o.kameras.richter]], t); o.zeige(t, cam, { schlaege: [2.8, 3.2, 3.5] }); } }; } },
    { id: 'wohnen', ab: 4, bau(R) { const o = wohnzimmer(R, { stimmung: 'abend' }), cam = new Kamera(); return { ...o, cam, zeige(t) { cam.stelle([[4, ...o.kameras.sofa], [6, ...o.kameras.weit]], t); o.zeige(t, cam, { tapete: an(t, 4, 6) }); } }; } },
    { id: 'fahrt', ab: 6, bau(R) { const o = cockpit(R, { typ: 'taxi', blick: 'zaehler', stimmung: 'day', handy: null }), cam = new Kamera(); return { ...o, cam, zeige(t) { cam.stelle([[6, ...o.kameras.fahrer], [7.4, ...o.kameras.zaehler]], t); o.zeige(t, cam, { tempo: 88, strecke: (t - 6) * 30, km: (q) => 311990 + (q - 6) * 6 }); } }; } },
    { id: 'papier', ab: 8, bau(R) { const o = papierwelt(R), cam = new Kamera(), taxi = modellauto(o.U, 0xf2b81c); taxi.scale.setScalar(1.6); o.gruppe.add(taxi); return { ...o, cam, zeige(t) { const s = (t - 8) * 2.4, k = o.kurve(s); taxi.position.set(...k.p); taxi.rotation.z = k.winkel; cam.stelle([[8, ...o.mitfahrt(s)]], 8, { wackeln: 0 }); o.zeige(t, cam, { wachstum: (s + 0.4) / o.schritte }); } }; } },
    { id: 'zettel', ab: 10, rein: { art: 'blende' }, bau(R) { const o = nahaufnahme(R, { was: 'notiz', haltung: 'tisch', stift: true, inhalt: { zeilen: ['312,000 - 9,000', { t: '= 303,000', unter: true }, 'WHERE?'] } }), cam = new Kamera(); return { ...o, cam, zeige(t) { cam.stelle([[10, ...o.kameras.weit], [12, ...o.kameras.gerade]], t); o.zeige(t, cam, { inhalt: an(t, 10.1, 11.7), schreibt: true }); } }; } },
  ]);
}
