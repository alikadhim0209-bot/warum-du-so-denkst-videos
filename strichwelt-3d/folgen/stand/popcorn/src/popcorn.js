// Folge "popcorn": Ben will klein und zahlt sieben Euro (Koeder-Effekt)
import './popcorn_kamera.js';
import { folge } from './folge.js';
import { teil1 } from './popcorn_1.js';
import { teil2 } from './popcorn_2.js';
import { teil3 } from './popcorn_3.js';
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 60, bloom: 0.36, thick: 1.2 }, S = [teil1, teil2, teil3].flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look }; } }; } })), F = folge(R, plan, S);
  // Haken-Schrift in den ersten 2 Sekunden
  F.ueber = (x, t) => { const e = Math.min(1.95, plan.an('Eine Minute später') - 0.1); if (t >= e) return; const u = Math.min(1, t / 0.12 + 0.55); x.globalAlpha = Math.min(1, (e - t) / 0.15); x.translate(540, 250); x.rotate(-0.03); x.scale(u, u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const z = (s, y, g, f) => { x.font = `900 ${g}px "Libre Franklin"`; x.lineWidth = 30; x.strokeStyle = '#17131c'; x.strokeText(s, 0, y); x.fillStyle = f; x.fillText(s, 0, y); }; z('REINGELEGT', -62, 138, '#ffffff'); z('FÜR 50 CENT', 76, 138, '#ffd21f'); };
  return F;
}
