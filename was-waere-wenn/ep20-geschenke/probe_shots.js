module.exports = (S, T) => {
  S(1, 'e20_haus_l', { fahrt: 'e20_haus_zettel_l' }, k => { k.weg([0, 1]); const f = k.p3('fenster_u'), g = k.p3('fenster_o'), c = k.ctx;
    const h = Math.hypot(f.x - g.x, f.y - g.y); c.save(); c.beginPath(); c.moveTo(f.x - h * 1.4, f.y + 1); c.lineTo(f.x + h * 1.4, f.y - h * .32); c.lineTo(f.x + h * 1.4, f.y - h * 4); c.lineTo(f.x - h * 1.4, f.y - h * 4); c.closePath(); c.clip();
    k.actor('du', { at: [f.x + h * .06, f.y + h * .78, h * 1.32], ruhig: true, dreh: 6, emo: 'shocked', arms: 'down', look: [.3, 1], pitch: .5, tilt: -6, schatten: 0, shadow: 0 }); c.restore(); });
  S(3, 'e20_zimmer_s', { fahrt: 'e20_zimmer_tot_s' }, k => { k.weg([0, 1]);
    k.actor('oma', { welt: 'oma', blick: -115, ruhig: true, emo: 'surprised', legs: 'sitfloor', arms: 'up', schatten: .5 });
    k.actor('du', { welt: 'du', blick: -72, ruhig: true, emo: 'deadpan', sp: { socken: 1 }, arms: 'down', legs: 'stand', look: [.8, .1] });
    k.actor('papa', { welt: 'papa', blick: -125, ruhig: true, emo: 'scared', legs: 'sitfloor', arms: { L: [.75, .5, 'open', 0, 'mid'], R: [.7, -.35, 'open', 0, 'mid'] }, schatten: .5 }); });
  S(4, 'e20_haus_z', { fahrt: 'e20_haus_nah_z' }, k => { k.weg([0, 1]); });
};
