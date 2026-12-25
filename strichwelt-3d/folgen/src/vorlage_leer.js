// LEERE STARTFASSUNG fuer eine fertige Geschichte (nimmt werkzeug/neue_folge.sh, wenn neue_geschichten/KURZ.text.json da ist):
// die Hauptfigur dieser Folge steht in der Welt, die Kamera steigt auf. Damit sieht man sofort, ob Aussehen, Stimme und Untertitel stimmen.
// Danach Szene fuer Szene durch die echten Einstellungen ersetzen: Aufbau wie src/vorlage.js, fertige Beispiele in stand/.
import { folge, Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { Figur, LOOKS } from './figur.js';
import { kran } from './fahrten.js';

function vorstellung(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'tag' }); fernwelt(o, { ort: 'vorstadt' }); leben(o, { ort: 'vorstadt', sperre: [[-6, 6, 0, 8]] });
  const held = new Figur(LOOKS.dale, { licht: 'tag' }), cam = new Kamera(50); held.g.position.set(0, 0, 2.4); o.scene.add(held.g); // LOOKS.dale = Hauptfigur dieser Folge
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    kran(cam, [0, 1.1, 2.4], t, { t0: 1.2, t1: 6, richtung: -12, dreh: -20, nah: 4.2, weit: 27, tief: 1.6, hoch: 11, blickweit: 60 });
    held.zeige({ haltung: t < 2.5 ? 'winkt' : 'inhueften', gesicht: 'dreist' }, cam, t); o.zeige(t, cam);
  } };
}
export async function build(R, plan, q) { return folge(R, plan, [{ id: 'vorstellung', ab: 0, bau: vorstellung }]); }
