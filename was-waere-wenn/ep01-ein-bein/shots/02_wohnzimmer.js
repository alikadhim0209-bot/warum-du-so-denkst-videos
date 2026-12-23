// Kapitel 2 – Wohnzimmer (Muster-Kapitel). S(ab-wo, kulisse, [optionen], k => {...})
module.exports = (S, { P, EASE }) => {
  const KEKS = { p: 'cookie', s: 1.7, y: -16 };
  const tisch = (k, o = {}) => { k.prop('table', { at: 'rechts', dx: -90, w: 430, hh: 170, cloth: '#fff1d6', shadow: 210 }); k.prop('cake', { at: 'rechts', dx: -150, dy: -160, squash: o.squash }); k.prop('cookies', { at: 'rechts', dx: 30, dy: -164, n: o.n === undefined ? 5 : o.n }); };
  const opaFenster = (k, o = {}) => k.actor('opa', { at: 'fenster', dx: 105, free: false, yaw: -.28, hold: { R: { p: 'cup', steam: 1 } }, arms: { R: [-.3, .28, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }, ...o });

  // 1 Rueckblick: Baby sitzt gross im Bild
  S(1, 'wohnzimmer_c', { blur: 5 }, k => {
    k.trans('iris', .5); k.mood('gemuetlich'); k.cam([[0, 960, 640, 1.25], [k.d, 960, 660, 1.5]]);
    k.actor('du1', { at: [960, 1010, 640], legs: 'sitfloor', arms: [[0, 'lap'], [1.2, 'cheer'], [2.2, 'lap'], [k.w('kostet'), 'shrug']], emo: [[0, 'happy'], [1.2, 'joy'], [2.4, 'curious'], [k.w('kostet'), 'confused'], [k.w('vierzehn'), 'deadpan']], tilt: [[k.w('kostet') - .2, 0], [k.w('kostet') + .2, 9]] });
    k.text('1 JAHR ALT', { at: [960, 150], size: 120, t0: k.w('eins') - .1, t1: k.w('eins') + 1.4, color: '#ffd23e', rot: -3 }); k.sfx('pop', k.w('eins') - .1);
  });
  // 2 Totale: wer ist da
  S(2, 'wohnzimmer_a', k => {
    k.cam([[0, 960, 560, 1.02], [k.w('Mama') - .1, 960, 560, 1.06], [k.w('Mama') + .4, 640, 560, 1.5], [k.w('Papa') - .1, 660, 560, 1.52], [k.w('Papa') + .35, 1060, 600, 1.5], [k.w('Opa') - .15, 1070, 600, 1.52], [k.w('Opa') + .4, 1520, 580, 1.92], [k.d, 1540, 575, 2.02]]);
    opaFenster(k);
    k.actor('mama', { at: 'links', dx: 225, yaw: .5, emo: 'strain', arms: { R: [.7, -.25, 'grip'], L: [.9, -.1, 'open'] }, hold: { R: { p: 'jug', y: -40, rot: [[0, -6], [1, 7], [2, -8], [3, 6], [4, -7], [5, 6], [6, -6], [7, 6], [8, -6]] } }, lean: [[0, -3], [1, 4], [2, -4], [3, 4], [4, -4], [5, 4], [6, -3], [8, 3]] });
    k.actor('papa', { at: 'rechts', dx: -520, yaw: .4, emo: [[0, 'neutral'], [k.w('Papa'), 'star']], arms: { R: [.8, .08, 'grip', 0, 'front'], L: [.1, .7, 'open', 0, 'front'] }, hold: { R: { p: 'fork', y: -40, s: 1.3 } } });
    tisch(k);
    k.prop('dog', { at: 'vorne', dx: -640, dy: -120, s: .72, mode: 'stand', shadow: 120 });
  });
  // 3 Baby zieht sich hoch
  S(3, 'wohnzimmer_c', k => {
    const st = k.w('stehst'); k.cam([[0, 800, 640, 1.35], [st, 800, 620, 1.5], [k.d, 800, 600, 1.55]]);
    k.actor('du1', { at: 'sofa', dx: 90, dy: 60, s: 1.55, legs: [[0, 'sitfloor'], [.7, 'crouch'], [st - .1, 'stand']], arms: [[0, 'reachL'], [st - .1, 'balance'], [k.w('allerersten'), 'cheer']], emo: [[0, 'determined'], [.6, 'strain'], [st, 'surprised'], [k.w('allerersten'), 'star']], yaw: [[0, -.6], [st - .2, -.4], [st + .1, 0]], lean: [[0, -8], [st, 5], [st + .5, -5], [st + 1, 3], [st + 1.5, 0]] });
    k.sfx('streng', .5, .6); k.sfx('ding', st, .7); k.fx('burst', { x: 850, y: 560, t0: k.w('allerersten'), n: 30 }); k.sfx('tada', k.w('allerersten') + .3, .6);
  });
  // 4 Mama ruft
  S(4, 'wohnzimmer_a', { blur: 4 }, k => {
    k.cam([[0, 800, 520, 1.5], [k.d, 830, 510, 1.62]]);
    k.actor('papa', { at: 'mitte', dx: 330, yaw: -.6, emo: 'surprised', arms: { R: [.05, .46, 'grip', 0, 'front'], L: [.1, .7, 'open', 0, 'front'] }, hold: { R: { p: 'fork', y: -40, s: 1.3 } } });
    k.actor('mama', { at: 'mitte', dx: -190, yaw: [[0, 0], [.5, .5], [1.4, -.4]], emo: 'joy', arms: { R: [.75, -.55, 'grip'], L: [.95, .05, 'point'] }, hold: { R: { p: 'jug', y: -40, rot: [[0, 0], [.6, 28], [1.2, -14], [1.9, 34]] } }, dy: [[0, 0], [.2, -30, 'out'], [.4, 0, 'in'], [1.1, 0], [1.3, -34, 'out'], [1.5, 0, 'in']] });
    k.prop('milk', { at: 'mitte', dx: 62, dy: -571, dir: 1, len: 120, k: [[0, 0], [1.5, 0], [1.9, 1]] });
  });
  // 5 Bein hoch -> Pause
  const chaos = (k, frozen) => { // Milch, Hund und Torte in der Luft
    opaFenster(k, { emo: 'neutral' });
    k.actor('papa', { at: 'rechts', dx: -300, yaw: -.5, emo: 'shocked', arms: 'up' });
    tisch(k);
    k.actor('mama', { at: 'links', dx: 420, yaw: .5, emo: 'shocked', arms: { R: [.8, -.2, 'open'], L: [.7, -.5, 'open'] }, lean: 8 });
    k.prop('jug', { at: 'mitte', dx: -50, dy: -640, rot: 105, s: 1 });
    k.prop('milk', { at: 'mitte', dx: 25, dy: -628, dir: 1, len: 150, k: 1 });
    k.prop('dog', { at: 'rechts', dx: -105, dy: -325, s: .8, mode: 'jump' });
  };
  S(5, 'wohnzimmer_c', k => {
    const h = k.w('hebst') + .15; k.freeze([[h, 99]], { from: [800, 900] });
    k.cam([[0, 800, 620, 1.4], [h, 800, 620, 1.46], [k.d, 800, 560, 1.12]]);
    k.prop('milk', { at: [1330, 300, 300], dx: [[0, 520], [h, 0, 'out']], dir: -1, len: 260, k: [[0, 0], [h * .5, 0], [h, 1]] }); k.prop('jug', { at: [1370, 270, 300], dx: [[0, 520], [h, 0, 'out']], dy: [[0, 60], [h * .6, -60, 'out'], [h, 0, 'in']], rot: [[0, 60], [h, -100]] });
    k.prop('dog', { at: [420, 700, 230], dx: [[0, -520], [h, 20]], dy: [[0, 120], [h, -110]], mode: 'jump' });
    k.actor('du1', { at: 'sofa', dx: 90, dy: 60, s: 1.55, legs: [[0, 'stand'], [h - .1, 'high']], arms: [[0, 'hips'], [h - .1, 'balance']], emo: [[0, 'proud'], [h, 'star'], [h + .9, 'curious']], look: [[0, 0, 0], [h + .8, 0, 0], [h + 1, 1, -.5]] });
  });
  // 6 Stille: Totale, alles haengt. (Easter Egg: Opas Kaffee dampft weiter, er blinzelt)
  S(6, 'wohnzimmer_a', k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.02], [k.d, 1010, 540, 1.12]]); chaos(k);
    k.prop('steam', { at: 'fenster', dx: 152, dy: -330, s: .75, free: true });
    k.actor('du1', { at: 'links', dx: 60, dy: 40, s: 1.5, legs: 'high', arms: 'balance', emo: [[0, 'curious'], [1.2, 'surprised']], look: [[0, 0, 0], [.6, 1, -.4], [1.6, .6, .2]], yaw: .4 });
  });
  // 7a Milch / Hund nah
  S(7, 'wohnzimmer_a', { blur: 3 }, k => {
    k.freeze(true); const d = k.w('Hund'); k.cam([[0, 1060, 490, 1.6], [d - .1, 1075, 485, 1.66], [d + .35, 1390, 590, 1.8], [k.d, 1400, 600, 1.92]]); chaos(k);
    k.actor('du1', { at: [560, 975, 500], legs: 'high', arms: 'balance', yaw: .5, emo: [[0, 'surprised'], [1.1, 'curious'], [d + .3, 'joy']], look: [[0, .8, -1], [d - .2, .8, -1], [d, 1, 0]], tilt: [[0, 0], [.4, -8], [d - .2, -8], [d + .2, 6]] });
  });
  // 7b Huepfen quer durchs Zimmer
  S([7, 'Du'], 'wohnzimmer_a', k => {
    k.freeze(true); const e = k.w('Keksteller') + .5, z = k.w('setzt') + .25; k.cam([[0, 760, 600, 1.15], [e, 1330, 650, 1.35], [k.d, 1440, 700, 1.6]]); chaos(k);
    k.hopSfx(0, e, 2.6); k.sfx('thud', z + .1, .6);
    k.actor('du1', { at: [[0, [560, 975, 500]], [e, [1610, 975, 440], 'lin']], legs: [[0, 'hop'], [e, 'oneleg'], [z, 'sitfloor']], freq: 2.6, yaw: [[0, .8], [e, .8], [e + .3, -.25]], arms: [[0, 'balance'], [e, 'reachL'], [z, 'eat']], emo: [[0, 'joy'], [e, 'star'], [z, 'happy']], hold: [[0, null], [e + .15, { L: KEKS }], [z, { R: KEKS }]] });
  });
  // 8 Es geht weiter: Platsch
  S(8, 'wohnzimmer_a', k => {
    const a = .5, b = k.w('Hund') + .75; k.cam([[0, 960, 500, 1.6], [b - .85, 985, 490, 1.72], [b - .4, 1420, 610, 1.45], [b, 1430, 620, 1.5], [k.d, 1430, 625, 1.56]]); k.shake(a, .35, 16); k.shake(b, .4, 22);
    k.sfx('splat', a); k.sfx('splat', b); k.sfx('bark', b + .5, .6);
    opaFenster(k);
    k.actor('mama', { at: 'links', dx: 420, yaw: .5, emo: 'shocked', arms: { L: [.7, -.45, 'open'], R: [.55, .3, 'open'] } });
    k.actor('papa', { at: 'rechts', dx: -300, yaw: [[0, -.4], [a, 0]], emo: [[0, 'shocked'], [a, 'ko'], [a + .7, 'annoyed']], arms: [[0, 'up'], [a, 'shrug'], [b - .85, 'down']], overHead: c => { if (k.t > a) { c.translate(0, -122); P.draw(c, 'splash', { k: 1.2 }, 0); } } });
    if (k.t < a) k.prop('milk', { at: 'mitte', dx: [[0, 25], [a, 105, 'lin']], dy: [[0, -690], [a, -650, 'in']], dir: 1, len: 170 });
    tisch(k, { squash: k.t > b ? .62 : 0, n: 4 });
    k.prop('dog', { at: 'rechts', dx: [[b - .85, -105], [b - .4, -115], [b, -150, 'lin']], dy: [[b - .85, -325], [b - .4, -420, 'out'], [b, -215, 'in']], alpha: k.t > b - .85 ? 1 : 0, s: .8, mode: k.t < b ? 'jump' : 'stand', rot: 0 });
    k.fx('burst', { x: 1330, y: 640, t0: b, n: 26, shape: 'drop', colors: ['#ff8fb1', '#f7c98a', '#ffffff'], v: 700 }); k.fx('impact', { x: 1185, y: 330, t0: a, s: 1.1, color: '#bfe6ff' });
    k.actor('du1', { at: [1610, 975, 440], legs: 'sitfloor', arms: 'eat', emo: [[0, 'happy'], [b, 'surprised'], [b + .35, 'happy']], look: [[b - .4, 0, 0], [b - .2, -1, -.4]], hold: { R: KEKS }, yaw: -.25 });
  });
  // 9 Papa
  S(9, 'wohnzimmer_a', { blur: 6 }, k => {
    k.cam([[0, 960, 470, 1.62], [k.d, 960, 460, 1.76]]);
    k.actor('papa', { at: [960, 1000, 420], yaw: [[0, 0], [k.w('nicht'), -.6], [k.w('drüben'), .6]], emo: 'confused', arms: [[0, 'scratch'], [k.w('drüben') - .3, 'pointL']], overHead: c => { c.translate(0, -122); P.draw(c, 'splash', { k: 1.2 }, 0); } });
  });
  // 10 Opa hebt die Tasse
  S(10, 'wohnzimmer_b', k => {
    const h = k.w('hebt') + .1; k.cam([[0, 960, 560, 1.05], [h, 960, 540, 1.2], [k.d, 975, 520, 1.42]]);
    k.actor('opa', { at: 'opa', free: false, yaw: [[0, -.28], [h, -.15]], emo: [[0, 'deadpan'], [k.w('Nur', 2), 'smug']], hold: { R: { p: 'cup', steam: 1 } }, arms: [[0, { R: [-.3, .34, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }], [h, { R: [-.3, .2, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }]], look: [-.6, .5] });
    k.text('2 cm', { at: [1330, 560], size: 90, t0: k.w('Zwei'), t1: k.w('Zwei') + 1.3, color: '#ffd23e', rot: 4 }); k.sfx('tick', k.w('Zwei'), .7);
  });
  S(11, 'wohnzimmer_b', { blur: 3 }, k => {
    k.cam([[0, 960, 480, 1.6], [k.d, 960, 475, 1.72]]);
    k.actor('opa', { at: 'opa', free: false, yaw: -.15, emo: 'smug', hold: { R: { p: 'cup', steam: 1 } }, arms: { R: [-.3, .2, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }, look: [-.5, .4] });
  });
  S(12, 'wohnzimmer_c', k => {
    k.cam([[0, 960, 600, 1.12], [k.d, 980, 610, 1.32]]);
    k.actor('du1', { at: 'mitte', dy: 30, s: 1.3, legs: 'sitfloor', arms: [[0, 'eat'], [k.w('jeden'), 'shrug']], hold: [[0, { R: KEKS }], [k.w('jeden'), null]], emo: [[0, 'curious'], [k.w('jeden'), 'deadpan']], look: [.7, -.4], yaw: .4 });
  });
};
