// Folge "pudding", Teil 2: Matte fuellen, Rico lacht, Erna am Morgen, der Aufprall
import { Kamera } from './folge.js';
import { anAuto } from './fahrten.js';
import { Rad } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
import { Figur, redet } from './figur.js';
import { wagen } from './pudding_1.js';
import * as H from './pudding_hilfe.js';
import { V, THREE, X0, MB, OPA, ERNA, RICO, klemm, weich, stoss, misch, effekt, requisite, schnitte, licht, W3 } from './pudding_hilfe.js';
const lache = (t) => 0.5 + 0.5 * Math.sin(t * 21); // Lachtakt

// ---------- 4: Glibber in die Matte, Rico lacht ----------
const glibber = (plan) => ({ id: 'glibber', ab: plan.an('Also') - 0.1, bau(R, plan, S) {
  const o = H.welt(R, 'tag'), li = licht(o, 'tag'), cam = new Kamera(46), a = wagen(), rico = new Figur(RICO, { licht: li }), opa = new Figur(OPA, { licht: li }), M = new H.Matte(o), e = H.eimer(o.W, 0xd8452e), st = new H.Strahl(), e2 = H.eimer(o.W), e3 = H.eimer(o.W, 0x3f9a58); o.scene.add(a.g, opa.g, rico.g, M.g, e, st.g, e2, e3);
  const tR = plan.an('Rico', 3) - 0.1, tK = plan.an('kaputt'), tP = plan.an('Pudding', 2) - 0.12, tO = plan.an('Opa sagt') - 0.1, tF = plan.an('Fahr') - 0.05, tFe = plan.ende('drüber'), CX = X0 - 4.6; e2.position.set(X0 - 1.5, 0, -0.55); e3.position.set(X0 + 1.55, 0, 1.0);
  const K1 = H.klecks(o, { ort: [X0 - 0.3, 0.2, -0.3], t0: S.ab + 0.5, n: 16, seed: 4, tempo: 1.2 });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    a.g.position.set(CX, 0, 2.05);
    const i = schnitte(cam, [[0, [[S.ab, [X0 + 1.9, 0.38, -2.3], [X0 - 0.95, 0.72, -0.2], 46], [tR, [X0 + 1.45, 0.5, -1.9], [X0 - 1.0, 0.84, -0.2], 46]]],
      [tR, [[tR, [X0 - 1.95, 1.15, -5.6], [X0 - 2.22, 0.95, 0.0], 50], [tP, [X0 - 2.15, 1.12, -5.0], [X0 - 2.26, 0.95, 0.0], 50]]],
      [tP, [[tP, [X0 - 1.7, 0.95, -2.2], [X0 - 2.98, 1.16, 0.1], 42], [tO, [X0 - 2.05, 1.05, -1.75], [X0 - 3.0, 1.22, 0.1], 42]]],
      [tO, [[tO, [X0 - 3.0, 1.0, -2.3], [X0 - 1.45, 1.12, -0.2], 42], [S.bis, [X0 - 2.55, 1.14, -1.75], [X0 - 1.45, 1.22, -0.2], 42]]]], t);
    // Opa giesst, stellt dann den Eimer ab
    const g = weich(tR - 0.35, tR + 0.1, t), v = 0.22 + 0.78 * weich(S.ab, tR - 0.1, t), k = 2.05 * (1 - g) + 0.05 * Math.sin(t * 5) * (1 - g); opa.g.position.set(X0 - 1.42, 0, -0.2); e.position.set(misch(X0 - 0.86, X0 - 1.1, g), misch(0.86, 0.0, weich(tR, tR + 0.01, t)), misch(-0.36, -0.75, g)); e.rotation.set(0, 0, -k); e.updateMatrixWorld(true); e.userData.inhalt.visible = false;
    const rand = e.localToWorld(new V(0.15, 0.3, 0)), bod = new V(X0 - 0.3, 0.1 + 0.15 * v, -0.32); st.zeige(rand, bod, 2, t, 1 - weich(tR - 0.35, tR - 0.02, t)); K1(t);
    M.zeige({ voll: v, wackel: 2.6 * (1 - g) + 0.5, berg: [{ x: -0.3, z: -0.32, r: 0.45 + 0.05 * Math.sin(t * 4), h: 0.12 * (1 - g), ring: 0.05 * (1 - g), w: 1.3 + 0.5 * Math.sin(t * 6) }] }, t);
    const hl = e.localToWorld(new V(-0.17, 0.1, 0)), hr = e.localToWorld(new V(0.03, -0.02, 0)), red = redet(plan, t, tF, tFe);
    opa.zeige({ haltung: 'steht', beine: 'breit', ...(i === 0 ? { nach: 0 } : { nach: rico.g }), ...(i === 0 ? { neigung: 0.13, hand: { l: { ziel: hl, vor: true, form: 'faust' }, r: { ziel: hr, vor: true, form: 'offen' } }, schaut: bod, gesicht: { augen: 'offen', brauen: 'frech', mund: 'laecheln' } }
      : { arme: i === 3 ? (t > tF + 0.5 ? { l: 'inhueften', r: 'inhueften' } : 'inhueften') : 'inhueften', schaut: i === 3 ? (t < tF + 0.75 ? rico.g : cam) : rico.g, sprechen: red, gesicht: i === 3 ? (t < tFe ? { augen: 'halb', brauen: 'normal', mund: 'laecheln' } : { augen: 'halb', brauen: 'frech', mund: 'laecheln' }) : { augen: 'halb', brauen: 'normal', mund: 'zu' }, kopfneig: 0.05 * Math.sin(t * 1.7) }) }, cam, t);
    // Rico
    const L = (t < tP ? 1 : 0.25) * weich(tR + 0.05, tR + 0.3, t), fr = redet(plan, t, tP, plan.ende('Sahne'));
    a.zeige({ strecke: CX, fensterFL: 1, zittern: 0.6, licht: 1 }, t);
    const bieg = weich(tK - 0.1, tK + 0.25, t) * (1 - weich(tP - 0.05, tP + 0.05, t)); rico.g.position.set(X0 - 3.0, 0, 0.1);
    rico.zeige({ sichtbar: i > 0, haltung: 'steht', beine: 'breit', nach: opa.g, arme: t < tP ? { l: 'aufbauch', r: t < tK ? 'zeigt' : 'aufbauch' } : t < plan.an('Und wo') ? { r: 'zeigt', l: 'inhueften' } : { r: 'haeltauf', l: 'haeltauf' }, gesicht: t < tP ? { augen: t > tR + 0.5 ? 'strahlend' : 'gross', brauen: 'hoch', mund: 'offen' } : i === 3 ? 'frech' : t < plan.an('Und wo') ? { augen: 'gross', brauen: 'hoch', mund: 'grinsen' } : { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, sprechen: t < tP ? 0.4 + 0.6 * lache(t) * L : fr, traenen: t > tK && t < tP ? 0.8 : 0, brille: 'hoch', neigung: -0.16 * L * (1 - bieg) * (t < tP ? 1 : 0) + 0.3 * bieg, schaut: t < tP + 0.6 ? opa.g : cam, kopfneig: 0.1 * L * Math.sin(t * 10.5) + 0.05 * Math.sin(t * 3), stoss: 0.3 * L * Math.sin(t * 21) }, cam, t);
    o.zeige(t, cam);
  } };
} });

// ---------- 5: Erna am Morgen ----------
const morgen = (plan) => ({ id: 'morgen', ab: plan.an('Am nächsten') - 0.1, bau(R, plan, S) {
  const o = H.welt(R, 'morgen'), li = licht(o, 'morgen'), cam = new Kamera(48), opa = new Figur(OPA, { licht: li }), erna = new Figur(ERNA, { licht: li }), M = new H.Matte(o), mo = H.mobil(o.W), to = H.torte(), kl = requisite('klappstuhl', {}); o.scene.add(opa.g, erna.g, M.g, mo.g, to, kl);
  const tG = plan.an('Ganz') - 0.1, tM = plan.an('Matte') - 0.0, tN = plan.an('nach', 1), tT = plan.an('Torte', 2) - 0.12, tS = plan.an('steht'), xM = (t) => t < tG ? X0 - 1 - 1.95 - 1.5 * (tG - t) : X0 - 1 - 0.42 - 0.52 + 0.5 * (t - tG) + 0.02; kl.position.set(X0 + 3.0, 0.05, 5.3); kl.rotation.y = Math.PI + 0.5;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xM(t), wz = 1.25, d = (dx, dz) => { const q = (x + dx - X0) / (MB / 2), im = klemm((1.12 - Math.abs(q)) * 5); return im; };
    const i = schnitte(cam, [[0, [[S.ab, [X0 + 5.0, 4.6, -6.6], [X0 - 2.3, 0.5, 2.0], 52], [tG, [X0 + 2.4, 2.2, -4.6], [X0 - 1.75, 0.75, 1.4], 50]]],
      [tG, [[tG, [X0 - 0.15, 0.98, -0.5], [X0 - 1.28, 0.3, 1.0], 40], [tT, [X0 + 0.45, 0.9, -0.35], [X0 - 0.16, 0.27, 1.0], 38]]],
      [tT, [[tT, [X0 + 2.7, 1.0, -1.1], [X0 + 0.05, 1.0, 1.2], 45], [S.bis, [X0 + 2.35, 1.05, -0.85], [X0 + 0.1, 1.06, 1.2], 45]]]], t);
    // Raeder druecken weich ein
    const RX = [0.42, -0.4], RZ = [0.27, -0.27], dl = []; const tief = RX.map((dx) => 0.125 * d(dx)); RX.forEach((dx, k) => RZ.forEach((dz) => tief[k] > 0.002 && dl.push({ x: x + dx - X0, z: wz + dz, rx: 0.2, rz: 0.13, tief: tief[k] * 1.0 })));
    M.zeige({ voll: 1, wackel: 0.8, dellen: dl }, t); const hoh = RX.map((dx) => { const h = Math.min(M.hoehe(x + dx, wz + RZ[0], t), M.hoehe(x + dx, wz + RZ[1], t)); return Math.max(0, h - 0.01); });
    mo.zeige(x, wz, x, t, hoh[0], hoh[1], 0.6); H.setzErna(erna, mo, { schaut: i === 0 ? undefined : i === 2 ? (t < tS ? to : cam) : undefined, gesicht: i === 2 ? (t < tS ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : 'freude') : { augen: 'gross', brauen: 'traurig', mund: 'wellig' }, kopfneig: 0.04 * Math.sin(t * 5), stoss: t > tS ? 0.35 * stoss(t, tS, 0.6, 3) : 0 }, cam, t);
    const k = W3(mo.korb); to.position.copy(k); to.rotation.set(0.015 * Math.sin(t * 9), 0, 0.03 * Math.sin(t * 6.5));
    opa.g.position.set(X0 + 3.0, 0.05, 5.34); opa.zeige({ haltung: 'sitzt', sitzhoehe: 0.42, nach: mo.g, haelt: { r: 'tasse' }, arme: { r: 'haelt', l: 'schoss' }, gesicht: 'zufrieden' }, cam, t);
    o.zeige(t, cam);
  } };
} });

// ---------- 6: der Aufprall ----------
export const ZL = 0.09; // Zeitlupe
const aufprall = (plan) => ({ id: 'aufprall', ab: plan.an('Dann') - 0.1, bau(R, plan, S) {
  const o = H.welt(R, 'morgen'), li = licht(o, 'morgen'), cam = new Kamera(48), a = wagen(), rico = imWagen(a, RICO, 'fahrer', { licht: li, kopf: 0.84 }), opa = new Figur(OPA, { licht: li }), M = new H.Matte(o), kl = requisite('klappstuhl', {}); o.scene.add(a.g, opa.g, M.g, kl); kl.position.set(X0 + 3.0, 0.05, 5.3); kl.rotation.y = Math.PI + 0.5;
  const raeder = ['vorderradL', 'vorderradR', 'hinterradL', 'hinterradR'].map((n) => { const r = new Rad({ r: 0.36, stil: 'sport' }); o.scene.add(r.g); return r; });
  const tV = plan.an('Vollgas') - 0.0, tL = plan.an('Er lacht') - 0.12, tP = plan.an('Und plötzlich') - 0.1, tH = plan.an('hart') - 0.05, tB = plan.ende('Stein') + 0.12, tAuf = tB + 1.55, tQ = tB + 0.68, RA = 1.38, V0 = 22;
  // Auto: bis tP echt schnell, dann Zeitlupe bis zum Kontakt (tH), dann Knall bei tB
  const xk = X0 - MB / 2 - 0.13 - RA + 0.02, xW = xk + 15.2, xf = (t) => t < tL ? X0 - 9.5 - V0 * (tL - t) : t < tP ? xk - 1.9 - V0 * (tP - t) : t < tH ? xk - 1.9 + 1.9 * ((t - tP) / (tH - tP)) : t < tB ? xk + 0.05 * (1 - Math.exp(-(t - tH) * 5)) : t < tAuf ? xk + 0.05 + 9.4 * ((t - tB) / (tAuf - tB)) : xk + 9.45 + 5.75 * (1 - (1 - klemm((t - tAuf) / 1.15)) ** 2);
  const yf = (t) => t < tB ? 0 : t < tAuf ? (() => { const u = (t - tB) / (tAuf - tB); return 1.5 * 4 * u * (1 - u) * (1 + 0.3 * (0.5 - u)) - 0.3 * u; })() : -0.3 + 0.16 * Math.abs(Math.sin((t - tAuf) * 9)) * Math.exp(-(t - tAuf) * 6);
  const nf = (t) => t < tB ? 0.05 * weich(tH, tB, t) : t < tAuf ? 0.3 * Math.sin(Math.PI * klemm((t - tB) / (tAuf - tB)) * 0.8 + 0.25) * (1 - 1.25 * klemm((t - tB) / (tAuf - tB))) : -0.05 * Math.exp(-(t - tAuf) * 5) * Math.cos((t - tAuf) * 20);
  const st0 = effekt.staub({ ort: [X0 - 1.2, 0.15, 2], t0: tB, n: 26, groesse: 1.6 }), sp0 = effekt.splitter({ ort: [X0 - 1.1, 0.35, 2], t0: tB, n: 60, v: [6, 5, 0], streu: 4, farben: ['#2456d8', '#15131a', '#c9ced6'] }), fu0 = effekt.funken({ ort: [X0 - 1.0, 0.3, 1.2], t0: tB, n: 90, richtung: [0.6, 0.8, -0.4], tempo: 6 }), st1 = effekt.staub({ ort: [xk + 9.4, 0.1, 2], t0: tAuf, n: 26, groesse: 1.7 }), fu1 = effekt.funken({ ort: (t) => [xf(t) - 1.7, 0.08, 1.2], t0: tAuf, dauer: 1.0, n: 170, richtung: [-0.8, 0.5, -0.5], tempo: 5 }), ra = effekt.rauch({ ort: [xW + 1.7, 0.8, 2], t0: tAuf + 0.9, art: 'grau', groesse: 0.55, hoehe: 2.2, dichte: 0.6 }), qu = effekt.reifenqualm({ quelle: [(t) => [xf(t) - 1.4, 0, 2.8], (t) => [xf(t) - 1.4, 0, 1.2]], t0: S.ab - 2, t1: tP, art: 'zart', groesse: 1.3 }); const E = [st0, sp0, fu0, st1, fu1, ra, qu]; for (const e of E) o.scene.add(e.g);
  const kopfz = new V();
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xf(t), y = yf(t), n = nf(t), weg = t >= tB; a.g.position.set(x, y, 2); a.g.rotation.set(0, 0, n); let i;
    if (t >= tL && t < tP) { i = 1; anAuto(cam, { p: [x, 0, 2], r: 0 }, [[tL, [2.15, 1.15, -0.95], [-0.1, 0.84, -0.36], 38], [tP, [1.75, 1.08, -0.7], [-0.1, 0.86, -0.36], 38]], t, { wackeln: 0.012 }); }
    else { const u = klemm((t - tB) / (tAuf - tB)); i = schnitte(cam, [[0, [[S.ab, [X0 - 7.4, 0.34, 0.1], [X0 - 30, 1.3, 2.3], 46], [tL, [X0 - 7.4, 0.3, 0.4], [X0 - 30, 1.25, 2.3], 46]]],
      [tP, [[tP, [X0 - 0.75, 0.3, -0.95], [X0 - 1.45, 0.36, 1.2], 44], [tH, [X0 - 0.55, 0.3, -0.75], [X0 - 1.15, 0.34, 1.2], 44], [tB, [X0 - 0.45, 0.32, -0.45], [X0 - 1.02, 0.32, 1.2], 44]]],
      [tB, [[tB, [X0 + 6.4, 0.42, -0.6], [X0 - 1.2, 1.0, 1.9], 48], [tQ, [X0 + 6.1, 0.36, -0.8], [X0 + 0.6, 1.5, 2.0], 48]], { schlag: 1.6 * stoss(t, tB, 0.6, 8) }],
      [tQ, [[tQ, [X0 + 3.4, 0.75, -7.4], [X0 + 2.5, 1.5, 2.6], 52], [tAuf, [X0 + 6.3, 0.72, -7.4], [X0 + 6.5, 1.3, 2.6], 52]]],
      [tAuf - 0.06, [[tAuf - 0.06, [xW + 4.4, 0.45, -1.2], [xW - 5.2, 0.72, 2.1], 46], [tAuf + 1.15, [xW + 4.0, 0.6, -1.3], [xW + 0.3, 0.68, 1.95], 46], [S.bis, [xW + 2.45, 0.98, 0.5], [xW - 0.1, 0.6, 1.66], 40]], { schlag: 1.5 * stoss(t, tAuf, 0.8, 7), ruheAus: true }]], t); }
    const zu = weg ? 1 : 0, lie = t >= tAuf, sp = t < tP ? x : xk + (x - xk);
    a.zeige({ strecke: sp, fensterFL: 1, licht: 1, zittern: lie ? 0 : 1, federn: t >= tH && !weg ? -0.05 * weich(tH, tB, t) : 0, nick: 0, ohneRad: weg ? ['vorderradL', 'vorderradR', 'hinterradL', 'hinterradR'] : [], dellen: { bug: weg ? 0.45 + (lie ? 0.25 : 0) : 0 }, stossstange: weg ? 1 : 0, qualm: 0 }, t);
    rico.zeige({ gesicht: t < tP - 0.05 ? { augen: 'strahlend', brauen: 'hoch', mund: 'offen' } : t < tAuf + 0.5 ? 'panik' : t < tAuf + 1.6 ? { augen: 'tot', brauen: 'keine', mund: 'wellig' } : { augen: 'gross', brauen: 'traurig', mund: 'klein' }, sprechen: t < tP ? 0.45 + 0.55 * lache(t) : undefined, wind: t < tAuf ? -1 : 0, brille: weg ? 'nase' : 'hoch', kopfneig: t < tP ? 0.12 * Math.sin(t * 10.5) : lie ? 0.16 * Math.sin((t - tAuf) * 5) * Math.exp(-(t - tAuf) * 0.8) : 0, stoss: lie ? 0.9 * stoss(t, tAuf, 0.8, 3) : 0.2 * Math.sin(t * 21) * (t < tP ? 1 : 0), schaut: lie && t > tAuf + 1.7 ? cam : undefined }, cam, t);
    // Raeder loesen sich beim Knall
    raeder.forEach((r, k) => { const s = t - tB, vo = k < 2, li_ = k % 2 === 0; r.g.visible = weg; if (!weg) return; const v = [vo ? 4.4 + k * 0.7 : 6.6 + k * 0.5, vo ? 3.4 : 2.4, li_ ? -0.9 - 0.25 * k : 0.7], w = H.wurf(Math.min(s, 6), 0.03, v, { boden: 0.0, g: 9.8, prall: 0.45, reib: 0.72 }), aus = Math.min(s, 3.4), xr = xk + (vo ? RA : -RA) + RA * 0 + w.x; r.g.position.set(xr, w.y, 2 + (li_ ? -0.86 : 0.86) + w.z); r.g.rotation.y = (li_ ? 0.25 : -0.3) * klemm(s); r.zeige({ strecke: w.x * 1.2 + s, eiern: klemm(s) * 0.7, kippen: weich(2.2 + k * 0.3, 2.8 + k * 0.3, s) }, t); });
    // Matte: hart beim Kontakt
    const h = weich(tH - 0.02, tH + 0.1, t) * (1 - weich(tB + 1.0, tB + 1.8, t)); M.zeige({ voll: 1, wackel: 0.8 * (1 - h), hart: h, lauf: klemm((t - tH) / (tB - tH) + 0.12), riss: [[xk + RA + 0.13, 2.86 - 0.0], [xk + RA + 0.13, 1.14]], dellen: [] }, t);
    // Opa mit Kaffee, ungeruehrt
    const wd = Math.exp(-Math.max(0, t - tB - 0.35) * 2) * (t > tB + 0.35 ? 1 : 0); opa.g.position.set(X0 + 3.0, 0.05, 5.34); opa.zeige({ haltung: 'sitzt', sitzhoehe: 0.42, richtung: t > tQ + 0.45 ? -0.5 : 0.4, haelt: { r: 'tasse' }, arme: { r: 'trinkt', l: 'schoss' }, trink: weich(tB - 0.2, tB + 0.2, t), wind: wd, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } }, cam, t);
    for (const e of E) e.zeige(t, cam); o.zeige(t, cam);
  } };
} });
export const teil2 = (plan) => [glibber(plan), morgen(plan), aufprall(plan)];
