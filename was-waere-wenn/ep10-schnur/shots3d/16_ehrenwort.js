// Kapitel 16 ehrenwort: Flur bei Nacht. Drei Versprechen, dreimal nichts. Kein Zupp.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 16), { Z } = H; require('./_teil_c')(S, T, H);
  const TUER = [3.5, 1.34, 0], PLATZ = { welt: [2.98, 1.02, 0], blick: -42, z: .36 };
  // linke Hand (Bildseite R) liegt vorn auf dem Knie, damit man die Schnuere am Gelenk sieht
  const KNIE = { L: [.02, .62, 'relax', 0, 'front', undefined, .45], R: [-.12, .5, 'relax', 0, 'front', undefined, .82] };
  // Faden geht unter der Tuer durch; die vier anderen fallen zum Boden und laufen den Flur hinunter, links aus dem Bild
  const lauf = i => ({ nach: [-2.5, .1 + i * .13, .015], ueber: [[2.75, .5 + i * .07, .015], [1.0, .3 + i * .1, .015]], enden: ['knoten', 'leer'], verliert: undefined });
  const SCHNUR = { faden: { nach: [3.5, 1.36, .02], ueber: [[3.2, 1.1, .03]], enden: ['fluse', 'leer'] }, runden: lauf(0), pferd: lauf(1), leine: lauf(2), jule: lauf(3) };
  const hocker = k => k.prop('e10_hocker', { welt: [PLATZ.welt[0], PLATZ.welt[1] + .14, 0] });
  const DU = (k, o = {}) => { hocker(k); return H.sitz(k, 'du12p', PLATZ, { arms: KNIE, schnuere: SCHNUR, ...o }); };

  Z('1', 'TU.n_tot', k => { DU(k, { look: [.3, 0], pitch: .2 }); }, { mood: 'pause' });
  Z('1.vor', 'TU.n_du', k => { DU(k, { kopf: [[0, -6], [.2, -6], [.9, 14]], lean: 5, emo: 'neutral', look: [.6, 0] }); }, { weg: .5 });
  Z('2', 'TU.n_du', k => { DU(k, { kopf: 14, lean: 5, emo: [[0, 'curious'], ['2.komm', 'determined']], look: [.7, -.1] }); }, { weg: .5, cam: [960, 500, 1.14] });
  H.bild('2.wirklich', k => H.handgelenke(k, { n: 1, wer: 'du12p', ort: '#8d86b8', schnuere: H.buch(16, null, k).filter(q => q.hand === 'links') }));
  Z('3', 'TU.n_du', k => { DU(k, { kopf: 8, emo: 'determined', look: [.6, -.1], arms: { L: [-.52, .2, 'open', 0, 'front', undefined, .3], R: [-.12, .5, 'relax', 0, 'front', undefined, .82] } }); }, { weg: .5 });
  Z('4', 'TU.n_tot', k => { hocker(k); H.du(k, [2.98, 1.0, .38], -48, { emo: 'determined', arms: { L: [.3, .8, 'open', 0, 'front', undefined, .3], R: [-.34, .3, 'open', 0, 'front', undefined, .6] }, dy: [[0, -4], [.25, 0, 'out']], schnuere: SCHNUR }); k.sfx('creak', .05, .2); }, { weg: [.3, .6, 'lin'] });
  // tippt auf eine Uhr, die nicht da ist: das nackte rechte Gelenk, nur der Faden
  H.bild('4.Mit', k => H.handgelenk(k, { wer: 'du12p', seite: 'rechts', ort: '#8d86b8', finger: 'tippt', fingerWer: 'du12p', schnuere: H.buch(16, null, k).filter(q => q.hand === 'rechts') }));
  Z('4$', 'TU.n_du', k => { DU(k, { kopf: 6, emo: 'smug', look: [.6, 0], noblink: true }); }, { weg: .5 });
  Z('5', 'TU.n_spalt', k => { const t = k.t, g = Math.max(0, t - .3); k.prop('e10c_fuesse', { welt: [3.42, 1.33, 0], schatten: 0, x: Math.min(.3, g * .4), a: k.kf([[0, 1], [.5, 1], [Math.max(.7, k.d - .2), 0]]) }); }, { weg: .5 });
  Z('5.Licht', 'TU.n_spalt0', k => { k.sfx('click', 0, .2); }, { weg: .5 });
  Z('6', 'TU.n_du0', k => { DU(k, { noblink: true, kopf: [[0, 14], [.3, 14], [1.0, -8]], emo: [[0, 'neutral'], ['6.ohne', 'smug']], look: [[0, .5, 0], [.4, .5, 0], [.8, -.25, .1]] }); }, { weg: .5, mood: 'schleich' });
  Z('6.Um', 'TU.n_tot0', k => { hocker(k); H.du(k, [2.5, .6, 0], -60, { emo: 'determined', noblink: true, legs: 'stand', crouch: [[0, .5], [.1, .5], [.6, 0]], arms: { L: [.16, .8, 'open', 0, 'front', undefined, .4], R: [-.3, .32, 'open', 0, 'front', undefined, .6] }, schnuere: SCHNUR }); });
  // vier Knoten links, einer nach dem anderen gezaehlt; rechts am Bildrand der Faden, unbeachtet
  H.bild('6.Vorher', k => { const a = k.at('6.anderen'), L = H.buch(16, null, k), v = L.filter(q => q.hand === 'links').map((q, i) => { const u = (k.t - a - i * .2) / .28; return { ...q, dick: 1 + (u > 0 && u < 1 ? Math.sin(u * Math.PI) * .55 : 0) }; }); H.voll(k, 'e10_gelenk', { wer: 'du12p', ort: '#6f74ad', beide: { L: v, R: L.filter(q => q.hand === 'rechts').map(q => ({ ...q, ende: 'fluse' })) }, tt: k.t }); for (let i = 0; i < 4; i++) k.sfx('click', a + i * .2, .25); }, { cam: [[0, 800, 540, 1.2], [4, 760, 540, 1.32]] });
};
