// Schaufenster fuer die Innenraeume: ?s=<name>  (nur zum Testen; Folgen binden orte_innen.js ein)
import * as THREE from 'three';
import { Kamera, spur, klemm, weich } from './folge.js';
import * as O from './orte_innen.js';
import { Figure } from './figure.js';
import { LOOK } from './cast.js';
import * as W from './world.js';
// Platzhalterfigur: Hueftpunkt [x,y,z], nur zum Pruefen der Massstaebe
export function puppe(look, pose, p, { s = 1, dreh = 0 } = {}) { const f = new Figure(LOOK[look] || look, { scale: s }); f.pose(pose); f.plane.position.y = -(1500 - 1027) * (1.36 / 1000); f.g.position.set(...p); f.g.rotation.y = dreh; f.g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return f.g; }
const boss = () => puppe('boss', { legs: false, armL: [[-150, 60], [-60, 130]], armR: [[150, 60], [70, 130]], face: { mouth: 'smirk' } }, [0, 0.5, 0.1]);
const S = {};
S.buero = (R, q) => { const b = O.buero(R, { art: q.get('art') || 'versicherung', stimmung: q.get('st') || undefined }); b.scene.add(boss()); const k = b.kameras; return { ...b, bild: (t, c) => { b.zeige(t, c, { klapp: klemm((t - 2) / 0.3), hoerer: weich(1.2, 1.6, t), bilder: q.get('art') === 'dmv' ? 30 + t * 4 : undefined }); const K = q.get('k'); c.stelle(K ? [[0, ...k[K]]] : [[0, ...k.weit], [1, ...k.nah], [3, ...k.nah]], t); } }; };
// Cockpit: ?s=cockpit&typ=limo&k=seite&st=day
const FIG = { limo: 'dale', hell: 'kid', sport: 'dale', kombi: 'lady', taxi: 'dale' };
S.cockpit = (R, q) => {
  const typ = q.get('typ') || 'limo', k = q.get('k') || 'seite', b = O.cockpit(R, { typ, blick: k.startsWith('seite') ? 'seite' : k, stimmung: q.get('st') || (typ === 'kombi' ? 'rain' : 'day'), dashcam: typ === 'kombi' });
  if (k !== 'fahrer' && k !== 'tacho' && k !== 'zaehler' && k !== 'dashcam') { const p = b.punkte.huefte, f = puppe(FIG[typ], { legs: false, armL: [[60, 60], [150, 40]], armR: [[90, 60], [190, 30]], face: { mouth: 'smirk' } }, p, { dreh: k === 'vorn' ? Math.PI / 2 : 0.35 }); b.gruppe.add(f); }
  return { ...b, bild: (t, c) => { const e = q.get('cam')?.split(',').map(Number), K = e ? [O.ort(e[0], e[1], e[2]), O.ort(e[3], e[4], e[5]), e[6]] : b.kameras[k]; if (q.get('regen')) b.regenW = +q.get('regen'); c.stelle([[0, ...K]], t, { rollen: e?.[7] || 0 }); b.zeige(t, c, { tempo: 20 + t * 14, strecke: q.get('str') != null ? +q.get('str') : t * 12, km: q.get('km') ? (u) => +q.get('km') - u * +(q.get('kr') || 0) : typ === 'taxi' ? (u) => 312000 - u * u * 9000 : undefined, wischer: q.get('wi') ? 1 : 0, lenk: +(q.get('lenk') || 0), airbag: typ === 'hell' ? 1 : 0, riss: typ === 'hell' ? 1 : 0, warnung: typ === 'hell' ? 'CHECK AIRBAG' : '' }); } };
};
// Nahaufnahmen: ?s=nah&was=foto&k=gerade&st=tag
S.nah = (R, q) => { const was = q.get('was') || 'strafzettel', liegt = q.get('tisch'), skizze = was === 'skizze', b = O.nahaufnahme(R, { was: skizze ? 'eigen' : was, zeichne: skizze ? O.zeichne.huegelskizze({ v: +(q.get('v') || 50) }) : undefined, haltung: liegt ? 'tisch' : 'hand', stift: was === 'notiz' && liegt, stimmung: q.get('st') || 'tag', grund: q.get('grund') || undefined, inhalt: was === 'foto' ? { tempo: '112 MPH' } : undefined }); return { ...b, bild: (t, c) => { c.stelle([[0, ...b.kameras[q.get('k') || 'gerade']]], t); b.zeige(t, c, { inhalt: skizze || was === 'notiz' ? t / 2 : was === 'karte' ? 9 : undefined }); } }; };
// Gericht: ?s=gericht&k=richter
S.gericht = (R, q) => { const b = O.gericht(R, { stimmung: q.get('st') || 'tag' }), P = b.punkte, A = { legs: false, armL: [[60, 60], [150, 40]], armR: [[90, 60], [190, 30]], face: { mouth: 'flat' } }; b.gruppe.add(puppe('boss', A, P.richter), puppe('kid', A, P.zeuge, { dreh: P.zeugeDreh })); P.polizisten.forEach((e) => b.gruppe.add(puppe('cop', A, e.p, { dreh: e.dreh }))); const d = puppe('dale', { armL: [[60, 60], [150, 40]], armR: [[90, 60], [190, 30]], face: { mouth: 'smirk' } }, P.angeklagter, { dreh: q.get('k') === 'angeklagter' ? PI2 : 0.2 }); d.position.y = 0.643; b.gruppe.add(d); return { ...b, bild: (t, c) => { c.stelle([[0, ...b.kameras[q.get('k') || 'richter']]], t); b.zeige(t, c, { schlaege: [0.5, 1.2, 1.7], tuer: klemm(t / 2) }); } }; };
const PI2 = Math.PI;
// Wohnzimmer: ?s=wohn&k=weit&u=0.5&a=0.4
S.wohn = (R, q) => { const b = O.wohnzimmer(R, { stimmung: q.get('st') || 'abend', leiter: !!q.get('leiter') }); b.gruppe.add(puppe('dale', { legs: false, armL: [[60, 60], [150, 40]], armR: [[90, 60], [190, 30]], face: { mouth: 'smirk' } }, b.punkte.sofa)); return { ...b, bild: (t, c) => { c.stelle([[0, ...b.kameras[q.get('k') || 'weit']]], t); b.zeige(t, c, { tapete: q.get('u') != null ? +q.get('u') : t / 4, abziehen: +(q.get('a') || 0) }); } }; };
// Papierwelt: ?s=papier&k=weit&u=1&d=1 ; k=fahrt folgt der Kurve
S.papier = (R, q) => { const b = O.papierwelt(R, { fax: !!q.get('fax') }), auto = O.modellauto(b.U, 0xf2b81c); auto.scale.setScalar(1.6); b.gruppe.add(auto); return { ...b, bild: (t, c) => { const s = q.get('sp') != null ? +q.get('sp') : t, k = b.kurve(s), u = q.get('u') != null ? +q.get('u') : 1; auto.position.set(...k.p); auto.rotation.set(0, 0, k.winkel); const K = q.get('k') || 'weit'; c.stelle([[0, ...(K === 'fahrt' ? b.mitfahrt(s) : b.kameras[K])]], t); b.zeige(t, c, { wachstum: u, druck: q.get('d') != null ? +q.get('d') : 1, stempel: q.get('st') ? [1, 1, 0.42, 0] : undefined }); } }; };
S.fax = (R, q) => { const b = O.nahaufnahme(R, { haltung: 'tisch', was: 'eigen', b: 0.01, h: 0.4, zeichne: () => {}, unterlage: { farbe: 0x4a5670 } }); b.teile.blatt.visible = false; const f = O.faxgeraet(b.U); f.rotation.x = Math.PI / 2; f.position.set(-0.03, 0.05, -0.018); b.gruppe.add(f); return { ...b, bild: (t, c) => { c.stelle([[0, [-0.2, -0.62, 0.55], [0, -0.03, 0.03], 38]], t); b.zeige(t, c, {}); f.userData.setze({ papier: t / 2, blinkt: 1 }); } }; };
S.fotowand = (R, q) => { const b = O.fotowand(R, {}); return { ...b, bild: (t, c) => { c.stelle([[0, ...b.kameras[q.get('k') || 'weit']]], t); b.zeige(t, c, { bilder: 38 + t, durchbiegen: t / 3 }); } }; };
export async function build(R, plan, q) { if (q.get('dbg')) { const a = THREE.Object3D.prototype.add; THREE.Object3D.prototype.add = function (...k) { if (k.some((x) => !x?.isObject3D)) console.log("STAPEL " + new Error("add").stack.split("\n").slice(2,5).join(" | ")); return a.apply(this, k); }; }
  const n = q.get('s') || 'buero', o = S[n](R, q), cam = new Kamera(); cam.ruhe = 0;
  return { duration: 6, frames: () => [{ szene: n, alpha: 1, dx: 0, dy: 0, zieh: 0 }], shot: (id, t) => { o.bild(t, cam); return { scene: o.scene, cam, look: o.look }; } };
}
export { S };
