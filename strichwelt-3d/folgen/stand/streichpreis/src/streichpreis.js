// Folge "streichpreis": Kalle und der Fernseher, der nie 1.000 Euro gekostet hat
import './streichpreis_kamera.js';
import { folge } from './folge.js';
import { teil1 } from './streichpreis_1.js';
const lade = async (n) => { try { return await import(`./streichpreis_${n}.js`); } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 60, bloom: 0.34, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).sort((a, b) => a.ab - b.ab).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look }; } }; } })), F = folge(R, plan, S);
  // Haken-Schrift in den ersten 2 Sekunden
  F.ueber = (x, t) => { const e = Math.min(1.95, plan.an('Kalle', 3) - 0.3); if (t >= e) return; const u = Math.min(1, t / 0.12 + 0.55); x.globalAlpha = Math.min(1, (e - t) / 0.15); x.translate(540, 285); x.rotate(-0.035); x.scale(u, u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const z = (s, y, g, f) => { x.font = `900 ${g}px "Libre Franklin"`; x.lineWidth = 30; x.strokeStyle = '#17131c'; x.strokeText(s, 0, y); x.fillStyle = f; x.fillText(s, 0, y); }; z('DIESER PREIS', -62, 124, '#ffffff'); z('IST GELOGEN', 74, 136, '#ffd21f'); };
  return F;
}
