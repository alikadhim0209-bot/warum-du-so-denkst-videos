// Prueft das Zusammenspiel: Figur im Fahrzeug, Ort, Effekt
import { folge, Kamera, weich, stoss } from './folge.js';
import { stadt, vorstadt } from './orte_aussen.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS } from './figur.js';
import { imWagen, bewegung } from './helfer.js';
import * as effekt from './effekte.js';
export async function build(R) {
  return folge(R, { dauer: 4 }, [
    { id: 'a', ab: 0, bau(R, plan, S) {
      const o = stadt(R, { stimmung: 'tag' }), cam = new Kamera(48), a = new Fahrzeug('limo', { schild: 'PAYLTR', glasFront: .35, glasSeite: .4 }), d = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' }), c = new Figur(LOOKS.polizist || LOOKS.cop || Object.values(LOOKS)[9], { licht: 'tag' });
      o.scene.add(a.g, c.g); c.g.position.set(1.6, 0.14, 6.1);
      const x = (t) => -8 + 8 * weich(0, 1.2, t) ;
      return { scene: o.scene, look: o.look, cam, zeige(t) { const b = bewegung(x, t); a.g.position.set(b.x, 0, 4.15); a.zeige({ strecke: b.x, nick: b.nick, bremslicht: b.brems, licht: 1 }, t);
        cam.stelle([[0, [6.5, 1.5, 0.4], [0, 1.1, 4.4], 48], [2, [4.4, 1.5, 1.2], [0.4, 1.05, 4.7], 44]], t);
        d.zeige({ gesicht: 'dreist' }, cam, t); c.zeige({ haltung: 'zeigt', nach: a.g, gesicht: 'wuetend' }, cam, t); o.zeige(t, cam); } };
    } },
    { id: 'b', ab: 2, rein: { art: 'reiss' }, bau(R, plan, S) {
      const o = vorstadt(R, { stimmung: 'sonnenuntergang' }), cam = new Kamera(48), a = new Fahrzeug('kombi', { schild: 'SLOW', glasFront: .35, glasSeite: .4 }), d = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'abend' }), g = new Fahrzeug('sport', { glasFront: .35, glasSeite: .4 }), e = imWagen(g, LOOKS.dale, 'fahrer', { licht: 'abend' });
      o.scene.add(a.g, g.g);
      return { scene: o.scene, look: o.look, cam, zeige(T) { const t = T - 2, x = -4 + 6 * t; a.g.position.set(x, 0, 2); g.g.position.set(x - 7, 0, 2); a.zeige({ strecke: x, licht: 1 }, t); g.zeige({ strecke: x, licht: 1 }, t);
        cam.stelle([[0, [x + 1.6, 1.4, -2.2], [x + 0.1, 1.15, 1.6], 50], [1.2, [x + 1.2, 1.4, -2.0], [x + 0.1, 1.15, 1.6], 50], [1.3, [x - 4, 1.2, -1.8], [x - 7, 1.0, 1.6], 46]], t); d.zeige({ gesicht: 'frech', lenk: 0.2 * Math.sin(t * 5) }, cam, t); e.zeige({ gesicht: 'strahlend', brille: 'auf' }, cam, t); o.zeige(t, cam); } };
    } }]);
}
