// Folge "kampfjet": Leo will einen Kampfjet mit Limo-Punkten bezahlen. Orte: Vorgarten (_1), Wohnzimmer (_2), Schule und Gericht (_3)
import './kampfjet_kamera.js';
import { folge } from './folge.js';
import { zeiten } from './kampfjet_hilfe.js';
import { gartenBau } from './kampfjet_1.js';
import { wohnBau } from './kampfjet_2.js';
import { schuleBau, gerichtBau } from './kampfjet_3.js';
export async function build(R, plan, q) {
  const z = zeiten(plan), T = { line: 0.66, far: 110, bloom: 0.34, thick: 1.2 }, G = (id, bau) => (ab) => ({ id, ab, bau: (...a) => { const o = bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } });
  const garten = G('garten', gartenBau), wohn = G('wohn', wohnBau), schule = G('schule', schuleBau), gericht = G('gericht', gerichtBau);
  const F = folge(R, plan, [garten(0), wohn(z.s2), schule(z.s4), wohn(z.s5), garten(z.s9), gericht(z.s17), schule(z.s19), gericht(z.s20), wohn(z.s21)]);
  F.ueber = (x, t) => {
    const z1 = (s, y, g, f) => { x.font = `900 ${g}px "Libre Franklin"`; x.lineWidth = 30; x.strokeStyle = '#17131c'; x.strokeText(s, 0, y); x.fillStyle = f; x.fillText(s, 0, y); }; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const e = Math.min(1.95, plan.an('bezahlt') - 0.02); if (t < e) { const u = Math.min(1, 0.86 + t); x.globalAlpha = Math.min(1, (e - t) / 0.15); x.translate(540, 235); x.rotate(-0.03); x.scale(u, u); z1('ER NIMMT DIE', -58, 122, '#ffffff'); z1('WERBUNG ERNST', 76, 104, '#ffd21f'); }
    else if ((t >= z.s4 && t < z.s5) || (t >= z.s19 && t < z.s20)) { x.translate(540, 150); x.fillStyle = '#e0412f'; x.beginPath(); x.roundRect(-190, -48, 380, 96, 20); x.fill(); x.font = '900 62px "Libre Franklin"'; x.fillStyle = '#ffffff'; x.fillText('WERBUNG', 0, 4); } };
  return F;
}
