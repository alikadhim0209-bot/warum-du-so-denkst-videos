// Kapitel 16 ehrenwort: Flur bei Nacht. Drei Versprechen, dreimal nichts. Kein Zupp.
module.exports = (S, T) => {
  const { P, line } = T;
  const H = require('./_h')(S, T, 16), { Z } = H; require('./_teil_c')(S, T, H);
  const TUER = [3.5, 1.34, 0], PLATZ = { welt: [2.98, 1.02, 0], blick: -42, z: .36 };
  // linke Hand (Bildseite R) liegt vorn auf dem Knie, damit man die Schnuere am Gelenk sieht
  const KNIE = { L: [.02, .74, 'relax', 0, 'front', undefined, .2], R: [-.12, .5, 'relax', 0, 'front', undefined, .82] };
  // Faden geht unter der Tuer durch; die vier anderen fallen zum Boden und laufen den Flur hinunter, links aus dem Bild
  const lauf = i => ({ nach: [-2.5, .1 + i * .13, .015], ueber: [[2.75, .5 + i * .07, .015], [1.0, .3 + i * .1, .015]], enden: ['knoten', 'leer'], verliert: undefined });
  const SCHNUR = { faden: { nach: [3.5, 1.36, .02], ueber: [[3.2, 1.1, .03]], enden: ['fluse', 'leer'] }, runden: lauf(0), pferd: lauf(1), leine: lauf(2), jule: lauf(3) };
  const VORNE = { faden: SCHNUR.faden }; ['runden', 'pferd', 'leine', 'jule'].forEach((n, i) => { VORNE[n] = { nach: [-2.5, -.35 + i * .13, .015], ueber: [[2.75 - i * .02, .2 + i * .07, .015], [1.0, -.1 + i * .1, .015]], enden: ['knoten', 'leer'], verliert: undefined }; });
  const hocker = k => k.prop('e10_hocker', { welt: [PLATZ.welt[0], PLATZ.welt[1] + .14, 0] });
  const vorn = r => { if (r.gel) r.gel.R.eb = 'vorn'; return r; }; // Knoten am linken Gelenk zeigen, auch wenn das Rig den fernen Arm nach hinten legt
  const DU = (k, o = {}) => { hocker(k); return vorn(H.sitz(k, 'du12p', PLATZ, { arms: KNIE, schnuere: SCHNUR, ...o })); };

  // Fuge unter Wand und Tuer (die Kulisse laesst dort eine blaue Linie durch); Bildpunkte der stehenden Kamera n_spalt
  const fuge = (k, tuer) => k.draw(c => { for (const p of [[[-10, 703], [194, 686]], [[300, 673], [320, 670]], [[514, 649], [536, 646]], ...(tuer ? [[[630, 634], [1232, 566]]] : [])]) line(c, p, 7, '#2b1a20'); });
  // Mamas Fuesse hinter der Tuer: folgen dem schraegen Spalt, gehen abwechselnd nach rechts hinaus
  const fuesse = k => k.draw(c => { const pt = u => [632 + 603 * u, 634 - 72 * u], T1 = k.d - .12, t = Math.max(0, (k.t - .15) / (T1 - .15)), schritt = (n, ph) => { const x = Math.min(1, t) * n + ph, g = Math.floor(x), f = x - g; return g + (f < .5 ? 0 : (f - .5) * 2); }, n = 3, w = .17; c.save(); c.beginPath(); c.moveTo(626, 590); c.lineTo(1238, 520); c.lineTo(1420, 900); c.lineTo(420, 960); c.closePath(); c.clip();
    for (const u0 of [.22 + schritt(n, 0) * .32, .47 + schritt(n, .5) * .32]) { if (u0 > .97) continue; const a = pt(u0), b = pt(u0 + w), z = (u0 - .5) * .25; const g = c.createLinearGradient(0, a[1], 0, a[1] + 230); g.addColorStop(0, 'rgba(38,18,30,.72)'); g.addColorStop(1, 'rgba(38,18,30,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(b[0] + 60 + z * 260, b[1] + 230); c.lineTo(a[0] - 40 + z * 260, a[1] + 230); c.closePath(); c.fill(); line(c, [[a[0] + 14, a[1] - 13], [b[0] - 14, b[1] - 13]], 30, '#2e1a26'); } c.restore(); });
  // vier Schnuere am tippenden Arm (kommt von rechts unten), im gleichen Takt wie die Hand in e10_gelenk
  P.reg('e10c_tipparm', (c, o) => { c.translate(-60, 40 + Math.abs(Math.sin(o.tt * 6)) * 26); c.scale(1.05, 1.05); ['orange', 'orange', 'gelb', 'orange'].forEach((f, i) => { const q = 392 + i * 40, m = [q + 40, q + 12]; H.strang(c, [[m[0] - 30, m[1] + 30], [m[0] - 70 + i * 16, m[1] + 170], [m[0] - 90 + i * 26, 760]], { farbe: f, dick: 1, w: 26 }); H.strang(c, [[m[0] - 72, m[1] + 72], [m[0] + 4, m[1] + 6], [m[0] + 76, m[1] - 76]], { farbe: f, dick: 1, w: 26 }); c.save(); c.translate(m[0] - 22, m[1] + 22); c.rotate(.78 + 1.57); H.kringel(c, 'knoten', f, 1, 26, 0, {}); c.restore(); }); });

  Z('1', 'TU.n_tot', k => { DU(k, { look: [.3, 0], pitch: .2 }); }, { mood: 'pause' });
  Z('1.vor', 'TU.n_du', k => { DU(k, { kopf: [[0, -6], [.2, -6], [.9, 14]], lean: 5, emo: 'neutral', look: [.6, 0] }); }, { weg: .5 });
  Z('2', 'TU.n_du', k => { DU(k, { kopf: 14, lean: 5, emo: [[0, 'curious'], ['2.komm', 'determined']], look: [.7, -.1] }); }, { weg: .5, cam: [960, 500, 1.14] });
  H.bild('2.wirklich', k => H.handgelenke(k, { n: 1, wer: 'du12p', ort: '#8d86b8', schnuere: H.buch(16, null, k).filter(q => q.hand === 'links') }));
  Z('3', 'TU.n_du', k => { DU(k, { kopf: 8, emo: 'determined', look: [.6, -.1], arms: { L: [-.52, .2, 'open', 0, 'front', undefined, .3], R: [-.12, .5, 'relax', 0, 'front', undefined, .82] } }); }, { weg: .5 });
  Z('4', 'TU.n_tot', k => { hocker(k); vorn(H.du(k, [2.98, 1.0, .38], -48, { emo: 'determined', arms: { L: [.3, .8, 'open', 0, 'front', undefined, .3], R: [-.34, .3, 'open', 0, 'front', undefined, .6] }, dy: [[0, -4], [.25, 0, 'out']], schnuere: SCHNUR })); k.sfx('creak', .05, .2); }, { weg: [.3, .6, 'lin'] });
  // tippt auf eine Uhr, die nicht da ist: das nackte rechte Gelenk, nur der Faden
  H.bild('4.Mit', k => { H.handgelenk(k, { wer: 'du12p', seite: 'rechts', ort: '#8d86b8', finger: 'tippt', fingerWer: 'du12p', schnuere: H.buch(16, null, k).filter(q => q.hand === 'rechts') }); H.voll(k, 'e10c_tipparm', { tt: k.t }); });
  Z('4$', 'TU.n_du', k => { DU(k, { kopf: 6, emo: 'smug', look: [.6, 0], noblink: true }); }, { weg: .5 });
  Z('5', 'TU.n_spalt', k => { fuge(k); fuesse(k); }, { weg: .5 });
  Z('5.Licht', 'TU.n_spalt0', k => { k.sfx('click', 0, .2); fuge(k, 1); }, { weg: .5 });
  Z('6', 'TU.n_du0', k => { DU(k, { noblink: true, kopf: [[0, 14], [.3, 14], [1.0, -8]], emo: [[0, 'neutral'], ['6.ohne', 'smug']], look: [[0, .5, 0], [.4, .5, 0], [.8, -.25, .1]] }); }, { weg: .5, mood: 'schleich' });
  Z('6.Um', 'TU.n_tot0', k => { hocker(k); vorn(H.du(k, [2.5, .6, 0], -60, { emo: 'determined', noblink: true, legs: 'stand', crouch: [[0, .5], [.1, .5], [.6, 0]], arms: { L: [-.2, .34, 'open', 0, 'front', undefined, .6], R: [.26, .82, 'relax', 0, 'front', undefined, .25] }, schnuere: VORNE })); });
  // vier Knoten links, einer nach dem anderen gezaehlt; rechts am Bildrand der Faden, unbeachtet
  H.bild('6.Vorher', k => { const a = k.at('6.anderen'), L = H.buch(16, null, k), v = L.filter(q => q.hand === 'links').map((q, i) => { const u = (k.t - a - i * .2) / .28; return { ...q, dick: 1 + (u > 0 && u < 1 ? Math.sin(u * Math.PI) * .55 : 0) }; }); H.voll(k, 'e10_gelenk', { wer: 'du12p', ort: '#6f74ad', beide: { L: v, R: L.filter(q => q.hand === 'rechts').map(q => ({ ...q, ende: 'fluse' })) }, tt: k.t }); for (let i = 0; i < 4; i++) k.sfx('click', a + i * .2, .25); }, { cam: [[0, 800, 540, 1.2], [4, 760, 540, 1.32]] });
};
