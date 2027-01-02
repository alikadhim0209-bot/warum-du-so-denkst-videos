// Folge "klopapier": Heinz zaehlt jedes Blatt (Schrumpfrolle)
import './klopapier_kamera.js';
import { folge } from './folge.js';
import * as H from './klopapier_hilfe.js';
import { teil1 } from './klopapier_1.js';
const lade = async (n) => { try { return await import(`./klopapier_${n}.js`); } catch (e) { console.log('FEHLER in Teil ' + n + ': ' + (e.stack || e.message)); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 110, bloom: 0.34, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } })), F = folge(R, plan, S);
  // Haken-Schrift in den ersten 2 Sekunden
  F.ueber = (x, t) => { const e = Math.min(1.95, plan.an('Und zählt jedes') + 0.15); if (t >= e) return; const u = Math.min(1, 0.86 + t); x.globalAlpha = Math.min(1, (e - t) / 0.15); x.translate(540, 235); x.rotate(-0.03); x.scale(u, u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const z = (s, y, g, f) => { x.font = `900 ${g}px "Libre Franklin"`; x.lineWidth = 30; x.strokeStyle = '#17131c'; x.strokeText(s, 0, y); x.fillStyle = f; x.fillText(s, 0, y); }; z('HIER STIMMT', -62, 136, '#ffffff'); z('WAS NICHT!', 76, 142, '#ffd21f'); };
  return F;
}
