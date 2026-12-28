// Kern: Zeitleiste + Kulissen + Kamera + Pause-Look + Shot-Sprache. Jedes Bild ist eine reine Funktion der Zeit.
const fs = require('fs'), path = require('path');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const R = require('./rig'), PROPS = require('./props'), FX = require('./fx'), F3 = require('./fahrt'), MUND = require('./mund'), V4 = require('./version4'); // F3: Version 2, echte Kamera
const ROOT = path.join(__dirname, '..');
const W = 1920, H = 1080, PW = 2112, PH = 1188, OX = (PW - W) / 2, OY = (PH - H) / 2, FPS = require('./bildrate'), LEBEN = process.env.LEBEN ? process.env.LEBEN === '1' : FPS === 60;
GlobalFonts.registerFromPath(path.join(ROOT, 'fonts/LilitaOne.ttf'), 'Lilita');
GlobalFonts.registerFromPath(path.join(ROOT, 'fonts/Baloo2-ExtraBold.ttf'), 'Baloo');

// ---------- Hilfen ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const EASE = {
  lin: x => x, io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, out: x => 1 - Math.pow(1 - x, 3), in: x => x * x * x,
  fall: x => x * x, steig: x => 1 - (1 - x) * (1 - x), // Schwerkraft: frei fallen (immer schneller) und hochfliegen (immer langsamer)
  back: x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2), hold: x => x < 1 ? 0 : 1,
  bounce: x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; },
};
const isKf = v => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number';
// Zahlen-Keyframes: [[t, wert, 'ease'], ...] oder [[t, x, y, ..., 'ease'], ...]  (ease gilt fuer den Weg ZU diesem Punkt)
function kf(list, t, def = 'io') {
  const val = k => { const e = k.slice(1).filter(v => typeof v === 'number'); return e.length === 1 ? e[0] : e; };
  if (t <= list[0][0]) return val(list[0]);
  for (let i = 1; i < list.length; i++) if (t < list[i][0]) {
    const a = list[i - 1], b = list[i], e = typeof b[b.length - 1] === 'string' ? b[b.length - 1] : def;
    const u = (EASE[e] || EASE.io)((t - a[0]) / Math.max(1e-6, b[0] - a[0])), A = val(a), B = val(b);
    return Array.isArray(A) ? A.map((v, j) => v + (B[j] - v) * u) : A + (B - A) * u;
  }
  return val(list[list.length - 1]);
}
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// ---------- Kulissen ----------
const plates = new Map();
async function loadPlate(name) {
  const key = name; if (plates.has(key)) return plates.get(key);
  const b = path.join(ROOT, 'build/plates', name);
  const file = fs.existsSync(b + '.jpg') ? b + '.jpg' : fs.existsSync(b + '_prev.jpg') ? b + '_prev.jpg' : null;
  const p = { name, anchors: {}, v: new Map() };
  if (file) {
    p.img = await loadImage(file); p.anchors = JSON.parse(fs.readFileSync(b + '.json')).anchors;
    const fg = b + '_fg.png', fp = b + '_fg_prev.png';
    if (fs.existsSync(fg)) p.fg = await loadImage(fg); else if (fs.existsSync(fp)) p.fg = await loadImage(fp);
  } else console.error('!! Kulisse fehlt:', name);
  plates.set(key, p); return p;
}
let lru = [];
function variant(p, layer, frozen, blur, tint) { // vorberechnet: Unschaerfe, Pause-Look, Farbton
  const key = p.name + '|' + layer + '|' + (frozen ? 1 : 0) + '|' + (blur || 0) + '|' + (tint || '');
  let c = p.v.get(key);
  if (c) return c;
  c = createCanvas(PW, PH); const x = c.getContext('2d'); const img = layer === 'fg' ? p.fg : p.img;
  if (!img) { x.fillStyle = '#8fb8d8'; x.fillRect(0, 0, PW, PH); }
  else { if (blur) x.filter = `blur(${blur}px)`; const m = blur && layer !== 'fg' ? blur * 2 : 0; x.drawImage(img, -m, -m, PW + 2 * m, PH + 2 * m); x.filter = 'none'; }
  if (tint) { x.globalCompositeOperation = layer === 'fg' ? 'source-atop' : 'multiply'; if (layer === 'fg') x.globalAlpha = .5; x.fillStyle = tint; x.fillRect(0, 0, PW, PH); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
  if (frozen) {
    const d = x.getImageData(0, 0, PW, PH), q = d.data;
    for (let i = 0; i < q.length; i += 4) {
      const r = q[i], g = q[i + 1], b = q[i + 2], l = .3 * r + .55 * g + .15 * b, k = .14;
      q[i] = (l * .66 + 22) * (1 - k) + r * k; q[i + 1] = (l * .82 + 38) * (1 - k) + g * k; q[i + 2] = Math.min(255, (l * .92 + 66) * (1 - k) + b * k);
    }
    x.putImageData(d, 0, 0);
  }
  p.v.set(key, c); lru.push([p, key]);
  if (lru.length > 14) { const [a, k] = lru.shift(); a.v.delete(k); }
  return c;
}

// ---------- Zeitleiste + Shots ----------
function loadEpisode(ep) {
  const tl = JSON.parse(fs.readFileSync(path.join(ROOT, 'build', ep, 'timeline.json')));
  const cast = require(path.join(ROOT, ep, 'cast.js'));
  const chapters = []; for (const l of tl.lines) { let c = chapters.find(c => c.id === l.ch); if (!c) chapters.push(c = { id: l.ch, lines: [] }); c.lines.push(l); }
  const norm = s => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
  const find = (c, from, word, n = 1) => { // from: Startzeit (global)
    const genau = word[0] === '=', roh = w => w.replace(/[^A-Za-zÄÖÜäöüß0-9]/g, ''), q = genau ? roh(word) : norm(word); let hits = [], k = n; // '=Wort': ganzes Wort, Gross/Klein genau
    for (const l of c.lines) for (const w of l.words) if (w[1] >= from - .02 && (genau ? roh(w[0]) === q : norm(w[0]).startsWith(q))) { hits.push(w); if (--k === 0) return w; }
    throw new Error(`Wort "${word}" (${n}.) nicht gefunden in ${c.id} ab ${from.toFixed(2)}`);
  };
  const shots = [];
  chapters.forEach((c, ci) => {
    const suche = d => fs.existsSync(d) && fs.readdirSync(d).filter(f => f.endsWith('.js')).find(f => f.replace(/^\d+_|\.js$/g, '') === c.id), d1 = path.join(ROOT, ep, 'shots'), d3 = process.env.SHOTS3D || path.join(ROOT, ep, 'shots3d'), f3 = process.env.V2 === '1' && suche(d3); // V2=1: Kapitel aus shots3d/ gehen vor
    const f = f3 || suche(d1), dir = f3 ? path.resolve(d3) : d1;
    const start = ci ? c.lines[0].t0 - .24 : 0; c.t0 = start;
    const add = [];
    if (f) {
      const S = (at, set, opt, fn) => {
        if (typeof opt === 'function') { fn = opt; opt = {}; }
        const [ln, word, nth] = Array.isArray(at) ? at : [at];
        const l = c.lines[ln - 1]; if (!l) throw new Error(`${c.id}: Zeile ${ln} gibt es nicht`);
        let t = word ? find({ id: c.id, lines: [l] }, 0, word, nth || 1)[1] - .06 : l.t0 - (opt.lead === undefined ? .12 : opt.lead);
        if (opt.off) t += opt.off;
        add.push({ ch: c, line: ln, t0: t, set, opt, fn, id: `${c.id}#${add.length + 1}` });
      };
      require(path.join(dir, f))(S, { ...R, P: PROPS, rnd, clamp, EASE, kf });
    }
    if (!add.length) add.push({ ch: c, line: 1, set: 'wohnzimmer_a', opt: {}, fn: k => k.text('(' + c.id + ')', { at: [960, 500], size: 90 }), id: c.id + '#0' });
    add[0].t0 = start;
    for (let i = 1; i < add.length; i++) if (add[i].t0 <= add[i - 1].t0 + .2) throw new Error(`${add[i].id}: Shot beginnt vor/zu dicht nach dem vorigen (${add[i].t0.toFixed(2)} / ${add[i - 1].t0.toFixed(2)})`);
    shots.push(...add);
  });
  shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : tl.total; s.i = i; s.d = s.t1 - s.t0; });
  return { ep, tl, cast, chapters, shots, find };
}

// ---------- Kontext, den jeder Shot bekommt ----------
class K {
  constructor(E, shot) { this.E = E; this.shot = shot; this.d = shot.d; this.rec = null; this.R = R; this.P = PROPS; this.W = W; this.H = H; this.R = R; }
  // --- Zeitpunkte (lokal zum Shot) ---
  w(word, n = 1) { return this.E.find(this.shot.ch, this.shot.t0 - .1, word, n)[1] - this.shot.t0; }
  we(word, n = 1) { return this.E.find(this.shot.ch, this.shot.t0 - .1, word, n)[2] - this.shot.t0; }
  l(n) { const l = this.shot.ch.lines[n - 1]; return l.t0 - this.shot.t0; }
  le(n) { const l = this.shot.ch.lines[n - 1]; return l.t1 - this.shot.t0; }
  // --- feste Angaben (gelten fuer den ganzen Shot, unabhaengig von k.t) ---
  cam(list) { if (this.rec) this.rec.cam = typeof list[0] === 'number' ? [[0, ...list]] : list; }
  freeze(v, o = {}) { if (this.rec) { this.rec.freeze = v === true ? [[-9, 999]] : v; this.rec.fo = o; } }
  shake(t0, dur = .4, amp = 16) { if (this.rec) this.rec.shakes.push([t0, dur, amp]); }
  hand(amp = 5, tempo = 1) { if (this.rec) this.rec.hand = [amp, tempo]; }   // Kamera wie aus der Hand: amp Bildpunkte, dauernd weich
  blur(px) { if (this.rec) this.rec.blur = px; }
  tint(c, amb) { if (this.rec) { this.rec.tint = c; this.rec.amb = amb; } }
  sfx(name, t = 0, vol = 1, o = {}) { if (typeof t === 'string') t = this.at(t); if (this.rec) this.rec.sfx.push({ name, t, vol, ...o }); }
  flash(t0, dur = .25, c = '#ffffff', a = .85) { if (this.rec) this.rec.flash.push([t0, dur, c, a]); }
  trans(kind, dur) { if (this.rec) this.rec.trans = [kind, dur || .3]; }
  mood(name) { if (this.rec) this.rec.mood = name; }
  // --- echte Physik (PHYSIK.md): Meter und Sekunden, g = 9,81 ---
  get fall() { const f = (h, t0 = 0) => Math.max(0, h - 4.905 * Math.max(0, this.t - t0) ** 2); f.dauer = h => Math.sqrt(h / 4.905); return f; }
  sprung(h, t0 = 0) { const z = Math.max(0, this.t - t0); return Math.max(0, Math.sqrt(19.62 * h) * z - 4.905 * z * z); }
  wurf([x0, h0], [x1, h1], t0 = 0, dauer = .8) { const z = Math.min(dauer, Math.max(0, this.t - t0)); return [x0 + (x1 - x0) * z / dauer, h0 + ((h1 - h0) / dauer + 4.905 * dauer) * z - 4.905 * z * z]; }
  ball(h, anteil = .55, t0 = 0) { let z = this.t - t0, d = Math.sqrt(h / 4.905); if (z <= d) return this.fall(h, t0); z -= d; for (h *= anteil; h > .005; h *= anteil) { d = 2 * Math.sqrt(h / 4.905); if (z < d) return Math.sqrt(19.62 * h) * z - 4.905 * z * z; z -= d; } return 0; }
  pendel(laenge, winkel, t0 = 0, daempf = .5) { const z = this.t - t0; return z < 0 ? winkel : winkel * Math.exp(-daempf * z) * Math.cos(Math.sqrt(9.81 / laenge) * z); }
  hopSfx(t0, t1, freq, vol = .5) { for (let n = Math.ceil(t0 * freq); n / freq <= t1; n++) this.sfx('hop', n / freq, vol); }
  // --- Animation ---
  kf(list, ease) { return kf(list, this.t, ease); }
  wkf(list, ease) { return kf(list, this.wt, ease); }
  on(a, b = 1e9) { return this.t >= a && this.t < b; }
  p01(a, b, ease = 'io') { return EASE[ease](clamp((this.t - a) / (b - a))); }
  // --- Orte ---
  a(name) { // Anker: 'mitte' | 'mitte>rechts@.4' | [x,y] | [x,y,ppm] | {x,y,ppm}
    if (Array.isArray(name)) return { x: name[0], y: name[1], ppm: name[2] || 330 };
    if (this.q3 && typeof name === 'string') { const p = this.p3(name); return { x: p.x, y: p.y, ppm: p.ppm }; }
    if (typeof name === 'object') return { ppm: 330, ...name };
    const m = name.match(/^(\w+)>(\w+)@([\d.]+)$/);
    if (m) { const p = this.a(m[1]), q = this.a(m[2]), u = +m[3]; return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, ppm: 1 / (1 / p.ppm + (1 / q.ppm - 1 / p.ppm) * u) }; }
    const v = this.plate.anchors[name];
    if (!v) { if (this.plate.img) throw new Error(`${this.shot.id}: Anker "${name}" fehlt in ${this.plate.name} (${Object.keys(this.plate.anchors)})`); return { x: 960, y: 940, ppm: 330 }; }
    return v;
  }
  _at(at, tt) {
    if (Array.isArray(at) && Array.isArray(at[0])) { // Keyframes: [[t,'anker'|[x,y,ppm],'ease'],...]
      const l = at; if (tt <= l[0][0]) return this.a(l[0][1]);
      for (let i = 1; i < l.length; i++) if (tt < l[i][0]) { const p = this.a(l[i - 1][1]), q = this.a(l[i][1]), u = (EASE[l[i][2] || 'io'])((tt - l[i - 1][0]) / Math.max(1e-6, l[i][0] - l[i - 1][0])); return { x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, ppm: 1 / (1 / p.ppm + (1 / q.ppm - 1 / p.ppm) * u) }; }
      return this.a(l[l.length - 1][1]);
    }
    return this.a(at);
  }
  // --- Version 2: Kamerafahrt (Shot-Option fahrt), siehe engine/fahrt.js ---
  weg(v) { if (this.rec) this.rec.weg = v; }                              // Lauf der Kamera: [u0, u1, ease] oder [[t, u, ease], ...]
  schaerfe(m, px = 6) { if (this.rec) this.rec.schaerfe = m ? [m, px] : null; } // scharf bei m Metern, Hintergrund bis px weich
  p3(x, y, z) { if (!this.q3) throw new Error(this.shot.id + ': p3/welt nur in Shots mit { fahrt }'); return F3.projekt(this.q3.kam, x === undefined ? [0, 0, 0] : typeof x === 'string' || Array.isArray(x) ? F3.ortWelt(this, x, this.wt) : [x, y, z || 0]); } // Weltpunkt -> { x, y, z, ppm }
  // Mundstellung jetzt: eigene Laute der Figur (o.laute, Shot-Zeit), sonst die Zeile, die ihre Stimme gerade spricht (engine/laute.py)
  mund(o, sp, talk, tt) {
    if (o.laute) return MUND.werte(o.laute, tt); if (o.talk === false) return null; if (typeof o.talk === 'number' || isKf(o.talk)) return MUND.ausEnv(talk); if (!sp.voice) return null;
    let r = null; for (const l of this.shot.ch.lines) if (l.sp === sp.voice && this.T > l.t0 - .3 && this.T < l.t1 + .4) { const m = l.laute ? MUND.werte(l.laute, this.T) : l === this.E.active ? MUND.ausEnv(talk) : null; if (m && (!r || m.an > r.an)) r = m; } return r;
  }
  // --- Figur ---
  actor(name, o = {}) {
    const sp = o.sp ? { ...this.E.cast[name], ...o.sp } : this.E.cast[name]; if (!sp) throw new Error('Figur fehlt in cast.js: ' + name);
    const free = o.free === undefined ? !!sp.free : o.free, tt = free ? this.t : this.wt, frozen = this.frozen && !free;
    const num = (v, d) => v === undefined ? d : isKf(v) ? kf(v, tt) : v;
    const disc = v => { if (!isKf(v)) return [v, null, 1, 1e9]; let i = 0; while (i + 1 < v.length && tt >= v[i + 1][0]) i++; return [v[i][1], i ? v[i - 1][1] : null, i ? clamp((tt - v[i][0]) / .2) : 1, tt - v[i][0]]; };
    const p3 = this.q3 && o.welt !== undefined ? F3.stand(this, o, tt, 1.5) : null; if (p3 && (o.blick !== undefined || o.zu !== undefined)) o = { ...o, dreh: F3.drehung(this, o, p3, tt) };
    const p = p3 || this._at(o.at || [960, 940, 330], tt), dx = num(o.dx, 0), dy = num(o.dy, 0);
    const B = Object.assign({}, R.BUILDS[sp.build || 'teen'], sp.dims || {}), s = (sp.h || B.h) * p.ppm / R.unitsTall(B) * num(o.s, 1);
    const [emo, , , ea] = disc(o.emo || 'neutral'), [arms, arms2, ak] = disc(o.arms || 'down'), [legs, legs2, lk] = disc(o.legs || (sp.chair ? 'amputeesit' : 'stand'));
    let talk = 0;
    if (o.talk === undefined || o.talk === true) { const T = this.T, l = this.E.active; if (l && l.sp === sp.voice && !frozen) talk = l.env[Math.floor((T - l.t0) * this.E.tl.fps_env)] || 0; } else if (typeof o.talk === 'number' || isKf(o.talk)) talk = num(o.talk, 0);
    const [back] = disc(o.back || false);
    const st = { emo, arms, arms2, armsK: EASE.out(ak), legs, legs2, legsK: EASE.io(lk), talk, back, yaw: num(o.yaw, 0), pitch: num(o.pitch, 0), look: isKf(o.look) ? kf(o.look, tt, 'out') : o.look || [0, 0],
      lean: num(o.lean, 0), tilt: num(o.tilt, 0), rot: num(o.rot, 0), crouch: num(o.crouch, 0), freq: num(o.freq, undefined), squash: num(o.squash, 0) + (ea < .16 && isKf(o.emo) ? Math.sin(ea / .16 * Math.PI) * .035 : 0),
      seat: o.seat, beine: o.beine, kipp: o.kipp, dangle: o.dangle, swing: o.swing, noidle: frozen || o.noidle, noblink: frozen || o.noblink, freezeFace: frozen, behind: o.behind, mid: o.mid, front: o.front, overHead: o.overHead };
    if (process.env.RUHIG === '1' && o.ruhig === undefined && !this.q3) o = { ...o, ruhig: true }; // Uebergangsfassung: alte Shots mit neuer, ruhiger Figur
    if (LEBEN && o.leben === undefined && (this.q3 || o.ruhig)) o = { ...o, leben: true, ruhig: o.ruhig === undefined ? true : o.ruhig }; // ab Folge 11: ENGINE.md, "Version 3: Bewegung"
    const v2 = o.dreh !== undefined || o.kopf !== undefined || !!o.ruhig; // Version 2: siehe ENGINE.md
    if (v2) st.nah = o.nah;
    if (v2 && (o.neu === undefined ? LEBEN : o.neu)) { st.neu = 1; st.mund = frozen ? null : this.mund(o, sp, talk, tt); } // ab Folge 11: Mund je Laut, fuenf Finger, Lider (ENGINE.md, "Version 4")
    if (v2) require('./rig2').spiel(st, o, { seed: sp.seed, neu: sp.koerper2, tt, kf, isKf, ort: p3 ? F3.schritte(this, o, p3, p3.ppm / s) : isKf(o.dx) || Array.isArray(o.at) && Array.isArray(o.at[0]) ? t => { const q = this._at(o.at || [960, 940, 330], t); return [q.x + (isKf(o.dx) ? kf(o.dx, t) : o.dx || 0), q.y, s * q.ppm / p.ppm]; } : null });
    const [hold] = disc(o.hold || null);
    if (st.neu) V4.vorbereiten(this, o, sp, st, { p3, p, s, dx, dy, tt, num, hold, B, kf });
    else if (hold) { st.held = {}; for (const side of ['L', 'R']) if (hold[side]) { const h = hold[side], nm = typeof h === 'string' ? h : h.p, ho = typeof h === 'string' ? {} : h; st.held[side] = { under: ho.under !== false, draw: (c, ang) => { c.save(); c.translate(ho.x || 0, ho.y || 0); if (ho.follow) c.rotate(ang - Math.PI / 2); if (ho.rot) c.rotate((isKf(ho.rot) ? kf(ho.rot, tt) : ho.rot) * Math.PI / 180); c.scale(ho.s || 1, ho.s || 1); PROPS.draw(c, nm, ho, tt); c.restore(); } }; } }
    if (v2 && sp.chair && o.chair !== false) { const wa = num(o.wheel, 0), b0 = st.behind, n0 = st.nah; if (st.seat === undefined) st.seat = 168; st.behind = (c, i) => { PROPS.stuhl(c, i.dreh, wa, o, 'hinten'); if (b0) b0(c, i); }; st.nah = (c, i) => { PROPS.stuhl(c, i.dreh, wa, o, 'vorn'); if (n0) n0(c, i); }; }
    else if (sp.chair && o.chair !== false) { const wa = num(o.wheel, 0), b0 = st.behind, f0 = st.front; if (st.seat === undefined) st.seat = 168; st.behind = (c, i) => { PROPS.chairBack(c, st.yaw, wa, o); if (b0) b0(c, i); }; st.front = (c, i) => { PROPS.chairFront(c, st.yaw, wa, o); if (f0) f0(c, i); }; }
    if (p3) { // Tafel in der Welt: Schatten, Verdeckung, Schaerfe macht F3.setzen
      const keep = R.Look.freeze; let r; if (free) R.Look.freeze = 0; R.Look.strich = F3.strich(s, o.strich);
      F3.setzen(this, p3, c => { c.save(); c.scale(s * (o.flip ? -1 : 1), s); r = R.drawChar(c, sp, st, tt + (o.phase || 0)); c.restore(); }, { dx, dy, alpha: o.alpha === undefined ? undefined : num(o.alpha, 1), schatten: o.shadow === false ? 0 : num(o.schatten, 1), schlag: o.schlag, breit: o.breit || (sp.chair && o.chair !== false ? .42 : .3) * clamp((sp.h || B.h) / 1.7, .6, 1.3), dick: o.dick === undefined && sp.chair && o.chair !== false ? .4 : o.dick, tiefe: o.tiefe, weich: o.weich, licht: o.licht, unten: o.unten, kontakt: o.kontakt, ton: o.ton, umriss: o.umriss }); R.Look.freeze = keep; R.Look.strich = 1;
      if (!r) r = R.drawChar(createCanvas(4, 4).getContext('2d'), sp, st, tt + (o.phase || 0));
      const cn = Math.cos(p3.nei), sn = Math.sin(p3.nei), W3 = q => { const a = q[0] * s * (o.flip ? -1 : 1), b = dy + q[1] * s * p3.ys; return [p.x + dx + a * cn - b * sn, p.y + a * sn + b * cn]; };
      return { x: p.x + dx, y: p.y + dy, z: p3.z, s, ppm: p.ppm, head: W3(r.head), hip: W3(r.hip), neck: W3(r.neck), handL: W3(r.handL), handR: W3(r.handR), ...(st.neu ? { spitzeL: W3(r.spitzeL || r.handL), spitzeR: W3(r.spitzeR || r.handR), ruck: r.ruck, W: W3 } : {}), top: W3([0, -R.unitsTall(B)])[1], r: B.hr * s, tempo: (r.tempo || 0) * s, nah: r.nah, dreh: st.dreh, scheitel: p.y + dy - (p.y + dy - W3(r.head)[1] + B.hr * s) * (1 - (st.squash || 0)) }; // scheitel: echte Hoehe des Kopfes ohne Haare, mit Hocke und Stauchen (top ist nur die Ruhehoehe)
    }
    const c = this.ctx; c.save();
    const keep = R.Look.freeze; if (free) R.Look.freeze = 0;
    if (o.alpha !== undefined) c.globalAlpha = num(o.alpha, 1);
    if (o.shadow !== false) FX.shadow(c, p.x + dx, p.y + 2, (sp.chair && o.chair !== false ? 1.5 : 1) * B.tw * s * .92 * clamp(1 - Math.abs(dy) / 900, .4, 1), clamp(1 - Math.abs(dy) / 700, .25, 1) * (o.shadowA || 1));
    c.translate(p.x + dx, p.y + dy); c.scale(s * (o.flip ? -1 : 1), s);
    const r = R.drawChar(c, sp, st, tt + (o.phase || 0));
    c.restore(); R.Look.freeze = keep;
    const W2 = q => [p.x + dx + q[0] * s * (o.flip ? -1 : 1), p.y + dy + q[1] * s];
    return { x: p.x + dx, y: p.y + dy, s, ppm: p.ppm, head: W2(r.head), hip: W2(r.hip), neck: W2(r.neck), handL: W2(r.handL), handR: W2(r.handR), ...(st.neu ? { spitzeL: W2(r.spitzeL || r.handL), spitzeR: W2(r.spitzeR || r.handR), ruck: r.ruck, W: W2 } : {}), top: p.y + dy - R.unitsTall(B) * s, r: B.hr * s, tempo: (r.tempo || 0) * s, nah: r.nah };
  }
  // --- Requisite: k.prop('ball', {at, dx, dy, s, rot, flip, free, alpha, shadow, ...eigene Werte}) ; 400 Einheiten = 1 m am Ort `at`
  prop(name, o = {}) {
    const tt = o.free ? this.t : this.wt, num = (v, d) => v === undefined ? d : isKf(v) ? kf(v, tt) : v;
    if (this.q3 && o.welt !== undefined) { // Requisite in der Welt; schatten: 0..1 (Standard 1), hoch = Meter ueber dem Punkt
      const p = F3.stand(this, o, tt, 1), hoch = num(o.hoch, 0), s = p.ppm / 400 * num(o.s, 1), dx = num(o.dx, 0), dy = num(o.dy, 0) - hoch * p.ppm * p.ys, q = {}; for (const i in o) q[i] = isKf(o[i]) && i !== 'welt' && typeof o[i][0][1] === 'number' ? kf(o[i], tt) : o[i];
      if (o.blick !== undefined || o.zu !== undefined) { const d = F3.drehung(this, o, p, tt); q.dreh = isKf(d) ? kf(d, tt) : d; }
      const keep = R.Look.freeze; if (o.free) R.Look.freeze = 0; R.Look.strich = F3.strich(s, o.strich);
      F3.setzen(this, p, c => { c.save(); if (o.rot !== undefined) c.rotate(num(o.rot, 0) * Math.PI / 180); c.scale(s * (o.flip ? -1 : 1), s); PROPS.draw(c, name, q, tt); c.restore(); }, { dx, dy, alpha: o.alpha === undefined ? undefined : num(o.alpha, 1), schatten: num(o.schatten, 1), schlag: o.schlag, breit: o.breit || .16, dick: o.dick === undefined ? .06 : o.dick, tiefe: o.tiefe, weich: o.weich, licht: o.licht, wand: o.wand, weit: o.weit, gross: o.gross, unten: o.unten, kontakt: o.kontakt, ton: o.ton, umriss: o.umriss }); R.Look.freeze = keep; R.Look.strich = 1;
      return { x: p.x + dx, y: p.y + dy, z: p.z, s, ppm: p.ppm };
    }
    const p = this._at(o.at || [960, 540, 400], tt), s = p.ppm / 400 * num(o.s, 1), c = this.ctx, dx = num(o.dx, 0), dy = num(o.dy, 0);
    const keep = R.Look.freeze; if (o.free) R.Look.freeze = 0;
    c.save(); if (o.alpha !== undefined) c.globalAlpha = num(o.alpha, 1);
    if (o.shadow) FX.shadow(c, p.x + dx, p.y + 2, o.shadow * s, o.shadowA || 1);
    c.translate(p.x + dx, p.y + dy); if (o.rot !== undefined) c.rotate(num(o.rot, 0) * Math.PI / 180); c.scale(s * (o.flip ? -1 : 1), s);
    const q = {}; for (const i in o) q[i] = isKf(o[i]) && i !== 'at' && typeof o[i][0][1] === 'number' ? kf(o[i], tt) : o[i];
    PROPS.draw(c, name, q, tt); c.restore(); R.Look.freeze = keep;
    return { x: p.x + dx, y: p.y + dy, s };
  }
  // freies Zeichnen in Weltkoordinaten: k.draw((ctx, tt) => {...})
  draw(fn, free) { const keep = R.Look.freeze; if (free) R.Look.freeze = 0; this.ctx.save(); fn(this.ctx, free ? this.t : this.wt); this.ctx.restore(); R.Look.freeze = keep; }
  fg() { if (this.plate.fg) this.ctx.drawImage(variant(this.plate, 'fg', this.frozen, this.rec0.blurFg || 0, this.rec0.tint), -OX, -OY); }
  // Text im Bild (Bildschirmkoordinaten, ohne Kamera)
  text(str, o = {}) { const t = this.t; this.hud.push(c => FX.text(c, str, o, t)); }
  // Text in der Welt (Schild, Sprechblase): mit Kamera
  bubble(str, o = {}) { const keep = R.Look.freeze; if (o.free) R.Look.freeze = 0; FX.bubble(this.ctx, str, o, this.t); R.Look.freeze = keep; }
  screen(fn) { this.hud.push(c => { c.save(); fn(c, this.t); c.restore(); }); }
  sprung(...a) { return V4.sprung(...a); } // Sprung mit echter Schwerkraft: k.sprung(t0, von, bis, hoch) -> { welt, t1, spitze }
  fx(name, o = {}) { const tt = o.free === false ? this.wt : (o.free || !this.frozen ? this.t : this.wt), c = this.ctx; if (!FX[name]) throw new Error('FX fehlt: ' + name); const keep = R.Look.freeze; if (o.free) R.Look.freeze = 0; c.save(); FX[name](c, o, tt, this); c.restore(); R.Look.freeze = keep; }
}

// ---------- Ausgabe eines Bildes ----------
function recOf(E, s) {
  if (s.rec) return s.rec;
  const k = new K(E, s); k.rec = { cam: null, freeze: [], fo: {}, shakes: [], sfx: [], flash: [], blur: s.opt.blur || 0, tint: s.opt.tint, amb: s.opt.amb };
  k.ctx = createCanvas(8, 8).getContext('2d'); k.t = 0; k.wt = 0; k.T = s.t0; k.plate = plates.get(s.set) || { anchors: {}, name: s.set }; if (s.opt.fahrt) k.q3 = F3.leer(s); k.hud = []; k.frozen = false; k.rec0 = k.rec; k.EASE = EASE; E.active = null;
  s.fn(k); return s.rec = k.rec;
}
function wtOf(rec, t) { let w = t; for (const [a, b] of rec.freeze) { const A = Math.max(0, a); if (t > A) w -= Math.min(t, b) - A; } return Math.max(0, w); }
const WIPE = .42, UNWIPE = .2;
function camAt(rec, t, d) {
  let [cx, cy, z] = rec.cam ? (rec.cam.length === 1 ? [rec.cam[0][1], rec.cam[0][2], rec.cam[0][3] * (1 + .025 * clamp(t / Math.max(d, 1)))] : kf(rec.cam, t)) : [960, 540, 1.015 + .035 * clamp(t / Math.max(d, 1))];
  z = Math.max(z, W / PW + .001);
  for (const [t0, dur, amp] of rec.shakes) if (t >= t0 && t < t0 + dur) { const q = 1 - (t - t0) / dur; cx += Math.sin(t * 71) * amp * q; cy += Math.cos(t * 83) * amp * q; }
  const hw = W / 2 / z, hh = H / 2 / z;
  return [clamp(cx, -OX + hw, W + OX - hw), clamp(cy, -OY + hh, H + OY - hh), z];
}
function world(E, s, ctx, t, frozen, hud) {
  const rec = s.rec, plate = plates.get(s.set), k = new K(E, s);
  k.t = t; k.T = s.t0 + t; k.wt = wtOf(rec, t); k.ctx = ctx; k.plate = plate; k.hud = hud; k.frozen = frozen; k.rec0 = rec; k.p = clamp(t / s.d);
  const q3 = s.opt.fahrt ? k.q3 = F3.rahmen(s, s.t0 + t, module.exports) : null; k.EASE = EASE;
  const [cx, cy, z] = q3 ? F3.kamera2d(module.exports, rec, t, s.d) : camAt(rec, t, s.d); k.camNow = [cx, cy, z];
  R.Look.freeze = frozen ? 1 : 0; R.Look.amb = rec.amb || null;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
  if (q3) ctx.drawImage(F3.hintergrund(q3, frozen, rec.tint), 0, 0); else ctx.drawImage(variant(plate, 'bg', frozen, rec.blur, rec.tint), -OX, -OY);
  s.fn(k); ctx.restore(); R.Look.freeze = 0; R.Look.amb = null;
  if (frozen) FX.motes(ctx, k.t + s.t0);
  return k;
}
function drawShot(E, s, ctx, t) {
  const rec = recOf(E, s); let mode = 0, wipe = null; // mode 1 = Pause
  for (const [a, b] of rec.freeze) { if (t >= a && t < b) { mode = 1; if (a > 0 && t < a + WIPE) wipe = { p: (t - a) / WIPE, on: 1 }; } if (t >= b && t < b + UNWIPE && b < s.d) wipe = { p: (t - b) / UNWIPE, on: 0 }; }
  const T = s.t0 + t; E.active = null; for (const l of s.ch.lines) if (T >= l.t0 && T < l.t1) E.active = l;
  let hud = [];
  if (!wipe) world(E, s, ctx, t, !!mode, hud);
  else if (wipe.on) {
    const k = world(E, s, ctx, t, false, []); hud = [];
    const o = rec.fo.from ? rec.fo.from : [960, 620], [cx, cy, z] = k.camNow, X = (o[0] - cx) * z + W / 2, Y = (o[1] - cy) * z + H / 2, r = EASE.io(wipe.p) * 2300 + 4;
    ctx.save(); ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.clip(); world(E, s, ctx, t, true, hud); ctx.restore();
    ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.strokeStyle = 'rgba(220,245,255,.9)'; ctx.lineWidth = 16 * (1 - wipe.p) + 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(X, Y, r + 26, 0, 7); ctx.strokeStyle = 'rgba(160,220,255,.4)'; ctx.lineWidth = 26; ctx.stroke();
  } else { world(E, s, ctx, t, false, hud); ctx.save(); ctx.globalAlpha = .55 * (1 - wipe.p); ctx.fillStyle = '#dff4ff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  for (const [a, d, c, al] of rec.flash) if (t >= a && t < a + d) { ctx.save(); ctx.globalAlpha = al * (1 - (t - a) / d); ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (s.opt.vig !== 0) FX.vignette(ctx, s.opt.vig || .22);
  for (const f of hud) f(ctx);
}
let tmp = null, pan = null;
function frame(E, ctx, T) {
  let i = E.shots.findIndex(s => T < s.t1); if (i < 0) i = E.shots.length - 1;
  const s = E.shots[i], t = Math.max(0, T - s.t0); recOf(E, s);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  drawShot(E, s, ctx, t);
  const tr = s.rec.trans;
  if (tr && t < tr[1] && i) {
    const u = t / tr[1];
    if (tr[0] === 'fade') { ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#0d0a24'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    else if (tr[0] === 'white') { ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    else if (tr[0] === 'iris') { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); const ir = EASE.out(u) * 1130 + 1; ctx.moveTo(960 + ir, 540); ctx.arc(960, 540, ir, 0, Math.PI * 2, true); ctx.closePath(); ctx.fillStyle = '#1d1050'; ctx.fill('evenodd'); ctx.restore(); }
    else { // whip | up | dissolve: letztes Bild des vorigen Shots
      if (!tmp) tmp = createCanvas(W, H); const x = tmp.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); drawShot(E, E.shots[i - 1], x, E.shots[i - 1].d + (LEBEN ? t : -.01)); // ab Folge 11 laeuft das alte Bild im Uebergang weiter
      if (tr[0] === 'reiss') { // Reissschwenk: beide Bilder nebeneinander, Kamera reisst nach rechts, Bewegungsunschaerfe aus der echten Geschwindigkeit
        if (!pan) pan = createCanvas(W, H); const q = pan.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.drawImage(ctx.canvas, 0, 0); const E5 = v => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); }, h = .5 / FPS / tr[1] * 1.5, n = 14;
        ctx.save(); for (let j = 0; j < n; j++) { const e = E5(u + ((j + .5) / n - .5) * 2 * h); ctx.globalAlpha = 1 / (j + 1); ctx.drawImage(tmp, -e * W, 0); ctx.drawImage(pan, (1 - e) * W, 0); } ctx.restore(); }
      else if (tr[0] === 'dissolve') { ctx.save(); ctx.globalAlpha = 1 - EASE.io(u); ctx.drawImage(tmp, 0, 0); ctx.restore(); }
      else { const c2 = createCanvas(W, H); c2.getContext('2d').drawImage(ctx.canvas, 0, 0); const e = EASE.io(u), v = tr[0] === 'up'; ctx.drawImage(tmp, v ? 0 : -e * W, v ? -e * H : 0); ctx.drawImage(c2, v ? 0 : (1 - e) * W, v ? (1 - e) * H : 0); }
    }
  }
  return s;
}
// art: undefined = alle Fahrtbilder der Shots berechnen, { zeiten: [...] } = nur diese Sekunden, { grob: true } = nur Stuetzbild (Fehlertest), { ohne: true } = keine
async function preload(E, shots, art = {}) {
  if (global.WARTE) await Promise.all(global.WARTE); // Bilder, die eine Folge selbst laedt (z. B. ep02 _ep2.js: Schwan)
  const L = shots || E.shots; for (const s of new Set(L.filter(s => !s.opt.fahrt).map(s => s.set))) await loadPlate(s);
  const L3 = L.filter(s => s.opt.fahrt); if (!L3.length || art.ohne) return;
  if (art.grob) await F3.grobLaden(E, L3); else F3.vorbereiten(E, L3, module.exports, art.zeiten);
}
module.exports = { F3, W, H, FPS, loadEpisode, preload, frame, drawShot, recOf, loadPlate, plates, variant, kf, rnd, EASE, clamp, camAt, createCanvas, ROOT };
