// node ep01-ein-bein/thumb.js -> ep01-ein-bein/thumbnail.png (1920x1080)
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path');
const E = C.loadEpisode('ep01-ein-bein'), M = require('./shots/_markt').init({ ...R, P });
(async () => {
  const set = process.argv[2] || 'markt_b'; await C.loadPlate(set);
  const cv = C.createCanvas(1920, 1080), x = cv.getContext('2d'), ch = E.chapters.find(c => c.id === 'tragen');
  C.drawShot(E, { ch, t0: ch.lines[0].t0, d: 5, t1: 0, set, opt: { blur: 3, vig: .3 }, i: 0, id: 'thumb', fn: k => {
    k.freeze(true); k.cam([960, 540, 1]);
    k.prop('truckfront', { at: [1330, 900, 430], shadow: 700 });
    k.actor('brandt', { at: [1770, 1190, 470], emo: 'shocked', arms: 'cheer', yaw: -.3, noblink: true });
    k.actor('jule14', { at: [1060, 1230, 420], emo: 'laugh', arms: 'cheer', noblink: true });
    k.draw((c) => { const g = c.createRadialGradient(560, 620, 60, 560, 620, 640); g.addColorStop(0, 'rgba(255,236,150,.95)'); g.addColorStop(.45, 'rgba(255,214,90,.45)'); g.addColorStop(1, 'rgba(255,214,90,0)'); c.fillStyle = g; c.fillRect(-200, -200, 2400, 1500); }, true);
    k.actor('du14', { at: [470, 1030, 520], legs: 'oneleg', emo: 'smug', arms: { L: [.2, .5, 'fist', 0, 'front'], R: [.75, .1, 'open', 0, 'front'] }, yaw: .12, look: [.1, 0], noblink: true });
  } }, x, .8);
  // gelber Pfeil auf den gehobenen Fuss
  const pfeil = () => { x.beginPath(); x.moveTo(840, 700); x.lineTo(700, 832); x.lineTo(758, 890); x.lineTo(580, 906); x.lineTo(600, 730); x.lineTo(652, 784); x.lineTo(790, 652); x.closePath(); }; x.save(); x.lineJoin = 'round'; x.translate(+(process.argv[3] || 46), +(process.argv[4] || 14)); x.shadowColor = 'rgba(20,10,70,.45)'; x.shadowBlur = 20; x.shadowOffsetY = 10; pfeil(); x.lineWidth = 26; x.strokeStyle = '#1d0f5e'; x.stroke(); x.shadowColor = 'transparent'; pfeil(); x.fillStyle = '#ffd21e'; x.fill(); x.restore();
  // Pausenzeichen
  x.save(); x.translate(1690, 190); x.rotate(.06); x.shadowColor = 'rgba(20,10,70,.45)'; x.shadowBlur = 24; x.shadowOffsetY = 12; for (const d of [-1, 1]) { x.beginPath(); x.roundRect(d * 62 - 40, -120, 80, 240, 22); x.fillStyle = '#ffd21e'; x.fill(); } x.shadowColor = 'transparent'; x.lineWidth = 14; x.strokeStyle = '#1d0f5e'; for (const d of [-1, 1]) { x.beginPath(); x.roundRect(d * 62 - 40, -120, 80, 240, 22); x.stroke(); } x.restore();
  fs.writeFileSync(path.join(__dirname, 'thumbnail.png'), cv.toBuffer('image/png'));
})();
