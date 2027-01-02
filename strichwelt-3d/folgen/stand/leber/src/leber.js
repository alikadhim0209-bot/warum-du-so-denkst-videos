// Folge "leber": Gregor wiegt Kalbsleber als Obst
import './leber_kamera.js';
import { folge } from './folge.js';
const lade = async (n) => { try { return await import(`./leber_${n}.js`); } catch (e) { console.log('FEHLER in Teil ' + n + ': ' + (e.stack || e.message)); return {}; } };
const t1 = await lade(1), t2 = await lade(2), t3 = await lade(3), alle = [t1.teil1, t2.teil2, t3.teil3].filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 90, bloom: 0.3, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: 1.2 }; } }; } })), F = folge(R, plan, S), alt = F.ueber.bind(F);
  // Haken-Schrift in den ersten 2 Sekunden
  F.ueber = (x, t, B, Hh) => { const e = Math.min(1.95, plan.an('Und drückt') - 0.1); if (t >= e) return alt(x, t, B, Hh); const u = Math.min(1, 0.9 + t); x.save(); x.globalAlpha = Math.min(1, (e - t) / 0.15); x.translate(540, 190); x.rotate(-0.025); x.scale(u, u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const z = (s, y, g, f) => { x.font = `900 ${g}px "Libre Franklin"`; x.lineWidth = 30; x.strokeStyle = '#17131c'; x.strokeText(s, 0, y); x.fillStyle = f; x.fillText(s, 0, y); }; z('DIESER KNOPF', -56, 112, '#ffffff'); z('KOSTET 208.000 €', 58, 92, '#ffd21f'); x.restore(); };
  return F;
}
