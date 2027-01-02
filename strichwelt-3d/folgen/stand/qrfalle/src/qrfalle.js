// Folge "qrfalle": ein Aufkleber auf dem Parkautomaten, 1.900 Euro weg, und Oma Hildes Fingernagel
import './qrfalle_kamera.js';
import { folge } from './folge.js';
import { teil1 } from './qrfalle_1.js';
const lade = async (n) => { try { return await import(`./qrfalle_${n}.js`); } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.36, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).sort((a, b) => a.ab - b.ab).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look }; } }; } })), F = folge(R, plan, S);
  // Haken-Schrift in den ersten 2 Sekunden
  F.ueber = (x, t) => { const e = Math.min(1.95, plan.an('Parkautomaten') - 0.05); if (t >= e) return; const u = Math.min(1, t / 0.12 + 0.55); x.globalAlpha = Math.min(1, (e - t) / 0.15); x.translate(540, 290); x.rotate(-0.035); x.scale(u, u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const z = (s, y, g, f) => { x.font = `900 ${g}px "Libre Franklin"`; x.lineWidth = 30; x.strokeStyle = '#17131c'; x.strokeText(s, 0, y); x.fillStyle = f; x.fillText(s, 0, y); }; z('DIESEN CODE', -64, 124, '#ffffff'); z('NICHT SCANNEN', 68, 112, '#ffd21f'); };
  return F;
}
