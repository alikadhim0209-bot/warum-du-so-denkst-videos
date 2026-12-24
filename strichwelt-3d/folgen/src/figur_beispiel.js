// Beispiel aus doc_figur.md: eine kleine Szene mit Gehen, Zeigen, Sprechen, Auto, Menge und Ich-Haenden
import * as THREE from 'three';
import { folge, Kamera } from './folge.js';
import * as W from './world.js';
import { makeCar } from './car.js';
import { Figur, Ding, LOOKS, PASSANTEN, SCHRITT, menge, insAuto, posenspur, mische, redet, plappert, IchHaende } from './figur.js';

function strasse(R, plan) {
  const S = new THREE.Scene(), k = W.sky(S, 'day', R), cam = new Kamera();
  S.add(W.highway('day'));
  const dale = new Figur(LOOKS.dale), cop = new Figur(LOOKS.polizist);
  S.add(dale.g, cop.g);
  cop.g.position.set(1.1, 0, 0);
  const auto = makeCar('coupe', 0x3a7fd0, {});
  auto.position.set(0, 0, -2.4);
  S.add(auto);
  const fahrer = insAuto(auto, LOOKS.kumpel, 'fahrer');
  const leute = menge(PASSANTEN, [[-3, -4.2], [-2.1, -4.6, 'winkt'], { x: 3.2, z: -4.4, nach: dale.g }]);
  S.add(leute.g);
  const hut = new Ding({ hut: 'polizei' }), ich = new IchHaende({ licht: 'tag' });
  S.add(hut.g, ich.g);
  return {
    scene: S, cam, look: k.M.look,
    zeige(t) {
      cam.stelle([[0, [0, 1.5, 6.4], [0, 1.0, 0], 38]], t);
      // Dale geht herein: Weg bestimmt die Laufphase, die Fuesse rutschen nicht
      const x = Math.min(-0.5, -2.6 + t * 1.1), geht = x < -0.5;
      dale.g.position.x = x;
      dale.zeige(geht ? { haltung: 'geht', laufphase: (x + 2.6) / SCHRITT.geht, brille: 'auf' }
        : posenspur([[0, { haltung: 'steht', brille: 'auf' }], [2.0, { haltung: 'reicht', haelt: 'kuchen', brille: 'hoch', gesicht: 'dreist' }, 0.25], [3.2, { haltung: 'fassungslos', schweiss: 0.8 }, 0.15]], t), cam, t);
      cop.zeige({ haltung: 'zeigt', nach: dale.g, gesicht: 'streng', sprechen: t > 2.4 ? plappert(t) : 0, hut: t > 3 ? null : undefined, haelt: { l: { was: 'klemmbrett' } } }, cam, t);
      hut.g.position.set(1.1, 1.75 + Math.max(0, t - 3) * 1.2, 0);
      hut.zeige({ sichtbar: t > 3, dreh: (t - 3) * 5 }, cam, t);
      fahrer.zeige({ gesicht: 'schreck', schaut: cam }, cam, t);
      leute.zeige(cam, t);
      ich.zeige(t > 2.8 ? { r: { ziel: [0.55, -0.55], haelt: { was: 'telefon', winkel: 0.1 } } } : {}, cam, t);
    },
  };
}
export async function build(R, plan) { return folge(R, { dauer: 5 }, [{ id: 'strasse', ab: 0, bau: strasse }]); }
