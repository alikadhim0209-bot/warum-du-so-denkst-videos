// Folge 8, Teil C: Rueckblende R.hand (Kapitel 19, wieder in Kapitel 21 mit Ring um KOSCHEL).
//     const R = require('./_rueck_c')(H);
//     Z([10, 'rutschen'], 'RU.t_einst', k => R.hand(k, { ring: 1 }), { off: .45, mood: 'pause', weg: R.WEG });      so in 21: stumm, alles steht schon, DU tief entspannt
// Immer Fahrt RU.t_einst. phase:  'fahrt'  Gondel rollt, KOSCHEL geht nebenher, noch keine Hand
//                                 'hin'    KOSCHEL streckt ab hin (s) die Hand aus, DU sieht sie nur an
//                                 'zu'     DU greift ab zu (s) hin, Druck bei zu + .4, noch kein Punkt
//                                 'danach' (Standard) Haende geloest, KOSCHELs rechte grau, DUs rechte pink, alle drei ruhig, KOSCHEL geht noch schritt Sekunden mit
// nah: 1 = fuer Fahrt RU.t_hand (Kapitel 19: Haende gross vor dem Gelaender), KOSCHEL steht dann etwas weiter rechts
// Weitere Werte: x0 = Ort der Gondel bei t 0 (m), v = Tempo (m/s), ring: 1 | { t0 }, du / edda / koschel = zusaetzliche Werte je Figur, ton: 0
module.exports = H => {
  const { A, RE, LI, sitzhoehe, SCHOSS } = H, RUHT = [.18, .93, 'relax'], WEG = [.1, .7, 'lin'];
  const Y = 5.0, Z0 = .3, DX = .48, KO = [1.24, -1.02]; // KOSCHEL relativ zur Gondelmitte
  const hand = (k, o = {}) => {
    const { phase = 'danach', x0 = { fahrt: -1.35, hin: -.75, zu: -.3, danach: .1 }[phase], v = .16, hin = .15, zu = .1, schritt = 1.1, ring, ton = 1, nah } = o, t = k.wt, x = x0 + v * t;
    const q = u => Math.max(0, Math.min(1, u)), g = u => { u = q(u); return u * u * (3 - 2 * u); }, lauf = phase === 'danach' ? Math.min(t, schritt) : t, kx = x0 + v * lauf + KO[0] + (nah ? (phase === 'hin' ? .34 - .2 * g((t - .6) / 1.4) : .07) : 0), ky = Y + KO[1], mix = (a, b, u) => a.map((w, i) => typeof w === 'number' ? w + (b[i] - w) * u : u > .4 ? b[i] : w);
    if (ring) H.ring(k, [kx, ky], typeof ring === 'object' ? ring : {});
    const uk = phase === 'hin' ? g((t - hin) / .4) : phase === 'zu' ? 1 : 0, ud = phase === 'zu' ? g((t - zu) / .4) : 0, sch = phase === 'zu' && t > zu + .4 && t < zu + .75 ? Math.sin((t - zu - .4) / .35 * Math.PI * 4) * .06 : 0;
    const armK = phase === 'danach' ? [-.06, .5, 'relax', 0, 'front', undefined, .62] : mix([.18, .93, 'relax', 0, 'front', undefined, .12], [-.12, (nah ? -.1 : .04) + sch, 'open', 0, 'front', undefined, .98], uk), schoss = [...SCHOSS[RE]], armD = phase === 'danach' ? [.02, .5, 'open', 0, 'front', undefined, .62] : mix(schoss, [nah ? -.22 : -.12, (nah ? .58 : .4) + sch, 'open', 0, 'front', undefined, .98], ud);
    const ruhig = phase === 'danach', geht = phase !== 'danach' || t < schritt;
    const G = H.gondel(k, [x, Y, Z0], [
      { n: 'eddaf', x: -DX, blick: -78, talk: false, ...(ruhig ? { emo: 'calm', look: [.1, .1] } : { emo: 'neutral', look: [.75, .1] }), ...(o.edda || {}) },
      { n: 'du14', x: DX, blick: -62, arms: { [RE]: armD, [LI]: SCHOSS[LI] }, ...(ruhig ? { emo: 'calm', leucht: 'koschel', look: [.15, -.05] } : { emo: 'neutral', look: [.8, .1], ...(nah ? { lean: 12 * ud } : {}) }), ...(o.du || {}) },
    ], { lampe: 'gruen', buegel: ring || o.buegel !== undefined ? (o.buegel === undefined ? 1 : o.buegel) : ruhig ? k.kf([[0, 0], [.55, 0], [.95, 1, 'io']]) : 0, schwing: .4 });
    const ko = A(k, 'koschel', [kx, ky, 0], phase === 'danach' ? 158 : 166, { talk: false, dick: .9, legs: geht ? 'walk' : 'stand', freq: geht ? 1.1 : undefined, arms: { [RE]: armK, [LI]: RUHT }, emo: ruhig ? 'doest' : 'happy', look: [-.2, .1], ...(ruhig ? { grau: 1 } : {}), ...(o.koschel || {}) });
    if (ton && phase === 'zu') k.sfx('pop', zu + .4, .3);
    return { edda: G[0], du: G[1], koschel: ko, mitte: [kx, ky], x };
  };
  return { hand, WEG };
};
