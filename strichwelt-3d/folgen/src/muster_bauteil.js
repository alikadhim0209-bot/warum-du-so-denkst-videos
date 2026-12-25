// MUSTER: ein eigenes Bauteil fuer eine Folge (Klappstand mit Regal, Markise und Schild) und ein Schild auf einem Autodach.
// Ansehen:  cd arbeit/KURZ/src && python3 bild.py . muster_bauteil 0,0.6,1,1.4,2.2,4 ../muster.jpg --w 360
// Fuer eine Folge: Klasse nach KURZ_hilfe.js kopieren und umbauen. Erklaerung: doc_bauteil.md
import * as THREE from 'three';
import { Bau, tafel } from './aussen_bau.js';
import { markise } from './aussen_stadt.js';
import { folge, Kamera, klemm, weich } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS } from './figur.js';
import { fliege } from './fahrten.js';

// federt ueber das Ziel hinaus und beruhigt sich: u 0..1 -> 0..1
export const feder = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u * u * u));

export class Klappstand {
  // W = Werkstoffe des Orts (o.W): so passt das Teil von selbst zu Licht und Wetter. Vorn = +z, Boden y = 0, Masse in Metern
  constructor(W, { b = 2.2, h = 2.1, schild = ['LIMO', '1 EURO'], c = 0xe8a82a } = {}) {
    this.g = new THREE.Group();
    const gelenk = (p, eltern = this.g) => { const q = new THREE.Group(); q.position.set(...p); eltern.add(q); return q; }; // Drehpunkt = Scharnier
    // 1. festes Teil: alles, was sich NICHT gegeneinander bewegt, in EINEN Bau (schnell, jede Kiste behaelt ihre Tuschelinie)
    const T = new Bau(W);
    T.kasten('farbe', [b, 0.07, 0.8], [0, 0.95, 0.4], { c: 0xa87848 });              // Theke: [breit, hoch, tief], Mittelpunkt, Farbe
    T.kasten('farbe', [b, 0.9, 0.06], [0, 0.46, 0.74], { c: 0x5a3a2a });
    this.g.add(T.fertig());
    // 2. bewegliches Teil: eigenes Gelenk, Bau relativ zum Scharnier
    this.wand = gelenk([0, 0.95, 0]); const R = new Bau(W);
    R.kasten('farbe', [b, h, 0.06], [0, h / 2, 0], { c: 0xffe6b4 });
    for (const y of [0.45, 1.0]) { R.kasten('farbe', [b - 0.1, 0.05, 0.3], [0, y, 0.17], { c: 0x7a4e2c });
      for (let i = 0; i < 6; i++) R.rohr('glanz', 0.06, 0.05, 0.24, [-b / 2 + 0.3 + (i * (b - 0.6)) / 5, y + 0.15, 0.18], { c: [0xffd23a, 0xff8a2a, 0x8ad03a][i % 3], n: 14 }); } // rohr: Radius unten, oben, Hoehe
    this.wand.add(R.fertig());
    // 3. Gelenk am Gelenk: die Markise haengt an der Wand und bewegt sich mit
    this.dach = gelenk([0, h, 0.03], this.wand); const M = new Bau(W); markise(M, 0, 0, 0, b + 0.2, 0.9, 0.32, c); this.dach.add(M.fertig());
    // 4. Schild: Zeilen [Text, Groesse, Farbe]; der Kasten dahinter gibt ihm Dicke und Linie. Zwei Flaechen nie genau aufeinander
    this.schild = gelenk([0, h + 0.05, 0.05], this.wand); const K = new Bau(W); K.kasten('farbe', [b, 0.78, 0.08], [0, 0.39, -0.05], { c: 0x7a1418 });
    const t = tafel(b - 0.06, 0.72, [[schild[0], 1.3, '#fff'], [schild[1], 0.9, '#ffe04a']], { grund: '#c8242c', rand: '#fff', leucht: 0.35 }); t.position.set(0, 0.39, 0.005); this.schild.add(K.fertig(), t);
  }
  // u 0..1 laeuft gleichmaessig; die Teile klappen versetzt. Alles nur aus u berechnen, nichts merken
  zeige(u) {
    const teil = (von, bis) => feder(klemm((u - von) / (bis - von)));
    this.wand.rotation.x = 1.5 * (1 - teil(0, 0.6)); this.dach.rotation.x = 1.8 * (1 - teil(0.3, 0.85)); this.schild.scale.set(1, Math.max(0.001, teil(0.45, 1)), 1); return this;
  }
}

function probe(R, plan, S) {
  const o = vorstadt(R, { stimmung: 'tag' }); fernwelt(o, { ort: 'vorstadt' }); leben(o, { ort: 'vorstadt', sperre: [[-8, 8, 0, 9]] });
  const stand = new Klappstand(o.W); stand.g.position.set(-0.5, 0.05, 6.8); stand.g.rotation.y = Math.PI + 0.25;      // Gehweg der Vorstadt y = 0,05; vorn (+z) zeigt nach der Drehung zur Strasse
  const a = new Fahrzeug('kombi', { farbe: 0xf2b428, schild: 'LIMO 1' });
  // am Auto befestigen: an einen Ankerpunkt haengen, dann faehrt, nickt und federt es mit (Namen in doc_auto.md). Tafeln zeigen nach +z, die Kamera steht bei -z: umdrehen
  const dach = tafel(1.1, 0.42, [['FRISCH', 1, '#fff']], { grund: '#1f5fc0', rand: '#fff', leucht: 0.3 }); dach.position.set(0, 0.3, 0); dach.rotation.y = Math.PI; a.punkt('dach').add(dach);
  const held = new Figur(LOOKS.dale, { licht: 'tag' }); held.g.position.set(1.15, 0.05, 6.3); o.scene.add(stand.g, a.g, held.g);
  const cam = new Kamera(50);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = -8 + 5.2 * weich(0, 2.2, t); a.g.position.set(x, 0, 2.6); a.zeige({ strecke: x }, t); stand.zeige(klemm((t - 0.4) / 1.3));
    fliege(cam, [[0, [0.2, 2.2, -6.4], [-1.3, 1.9, 6.4], 50], [4, [-0.8, 2.7, -7.6], [-1.6, 2.2, 6.4], 50]], t);
    held.zeige({ haltung: t < 1.3 ? 'zeigt' : 'jubelt', nach: stand.g, gesicht: t < 1.3 ? 'dreist' : 'freude' }, cam, t); o.zeige(t, cam);
  } };
}
export async function build(R) { return folge(R, { dauer: 5 }, [{ id: 'muster', ab: 0, bau: probe }]); }
