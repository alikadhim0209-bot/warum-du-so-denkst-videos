// Folge "schwelle": Why Streets Started Fighting Back. Einstellungen in schwelle_1.js ... schwelle_6.js
import { folge } from './folge.js';
import { teil1 } from './schwelle_1.js';
import { teil2 } from './schwelle_2.js';
import { teil3 } from './schwelle_3.js';
import { teil4 } from './schwelle_4.js';
import { teil5 } from './schwelle_5.js';
import { teil6 } from './schwelle_6.js';
const TEILE = [teil1, teil2, teil3, teil4, teil5, teil6];
export async function build(R, plan, q) {
  // Der Renderer behaelt Look-Werte der vorigen Einstellung (die Papierskizze setzt z. B. far 60, thick 1.2). Darum bekommt jede Einstellung
  // alle Tuschewerte ausdruecklich, sonst haengt das Bild davon ab, wo ein Renderteil beginnt. Unter thick 1.19 fallen ab etwa 20 m
  // die Innenlinien weg (Abstand unter einem halben Bildpunkt), deshalb ueberall mindestens 1.2.
  // look je Bild neu lesen: o.mische() (Nebelabend -> Morgen in schwelle_5) aendert Farbkorrektur und Linien laufend
  const TUSCHE = { line: 0.66, far: 130, bloom: 0.5, thick: 1.2 }, tusche = (l = {}) => ({ ...TUSCHE, ...l, thick: Math.max(1.2, l.thick || 0) });
  const S = TEILE.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return tusche(o.look); } }; } })); const nur = q?.get('nur'); // ?nur=id baut nur eine Einstellung (Test)
  return folge(R, plan, nur ? S.filter((s) => s.id === nur) : S);
}
