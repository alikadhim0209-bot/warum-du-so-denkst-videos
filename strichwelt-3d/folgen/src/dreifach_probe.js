// Probe fuer dreifach.js: dieselbe Lage, drei Fassungen.  Q="quer=1" W=1920 TIMES=0.5,2,3.5 node render.js dreifach_probe out
import { folge, Kamera, weich } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { Figur, LOOKS } from './figur.js';
import { fliege } from './fahrten.js';
import { dreifach, balken } from './dreifach.js';
const X0 = 3.2; // neben dem Briefkasten
const lage = (stimmung, pose) => (R, plan, S) => {
  const o = vorstadt(R, { stimmung }); fernwelt(o, { ort: 'vorstadt' }); const f = new Figur(LOOKS.dale, { licht: 'tag' }), cam = new Kamera(38); o.scene.add(f.g); f.g.position.set(X0, 0.14, 7.6);
  return { scene: o.scene, look: { line: 0.66, far: 130, bloom: 0.5, thick: 1.2, ...o.look }, cam, zeige(t) { fliege(cam, [[0, [X0 + 0.7, 1.6, 2.2], [X0, 1.35, 7.6], 40], [2.5, [X0, 1.6, 1.5], [X0, 1.4, 7.6], 40], [5, [X0 - 0.6, 1.7, 0.8], [X0, 1.45, 7.6], 40]], t); f.zeige(pose(t, cam), cam, t); o.zeige(t, cam); } };
};
export async function build(R) {
  const B = balken({ namen: ['STRENG', 'ALLES ERLAUBT', 'RUHIG'], was: 'SELBSTVERTRAUEN', marke: [[0, 'ALTER 12'], [2.6, 'ALTER 18']], stand: [[0, [50, 50, 50]], [1, [50, 50, 50]], [1.8, [38, 72, 55]], [3, [38, 72, 55]], [3.8, [61, 40, 64]]] });
  return folge(R, { dauer: 5 }, [dreifach({ id: 'drei', ab: 0, balken: B, fassungen: [
    lage('tag', (t) => ({ haltung: 'steht', gesicht: 'schreck', arme: 'haengt' })),
    lage('sonnenuntergang', (t, cam) => ({ haltung: 'jubelt', nach: cam, gesicht: 'freude' })),
    lage('morgen', (t, cam) => ({ haltung: 'winkt', nach: cam, gesicht: 'frech' }))] })]);
}
