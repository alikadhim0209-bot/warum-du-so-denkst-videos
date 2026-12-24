// Akt 2: Dales Fahrdienst: LATE?, Braut, Chirurg, Flieger; Lichthupe; Anschnallen; Einsteigen in den Flieger ueber Ohio
import * as THREE from 'three';
import { Kamera, klemm, weich, spur, stoss, zitter } from './folge.js';
import { autobahn, vorstadt, tafel } from './orte_aussen.js';
import { cockpit } from './orte_innen.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, Ding, IchHaende, LOOKS, posenspur, redet, variante } from './figur.js';
import { imWagen, bewegung } from './helfer.js';
import { effekt, requisite } from './effekte.js';
import { V, welt, buehne, imCockpit, Huete, bogen, u01, puls, feder, COP, DALE, DALEB, flugzeug, bahn3d, dachschild, BRAUT, CHIRURG, STEWARDESS, schleier, mundschutz, amKopf } from './blitzer_hilfe.js';

const MED = { text: 'SAFEST DRIVER', r: 0.42 };
export const szenen = (plan) => {
  const an = (w, n) => plan.an(w, n), T4 = an('so the next') - 0.06, T4b = an('late') - 0.06, tA = an('bride'), tB = an('surgeon'), tC = an('guy'), T4c = an('plane') - 0.12, T5 = an('a buddy') - 0.1;
  return [
    { id: 'fahrdienst', ab: T4, rein: { art: 'blende', dauer: 0.3 }, bau(R, plan, S) {
      const o = vorstadt(R, { stimmung: 'nachmittag', kreuzung: false }), W = o.scene, cam = new Kamera(), a = new Fahrzeug('limo', { schild: 'IM SLOW', glasFront: 0.35, glasSeite: 0.4 }); W.add(a.g);
      const ds = dachschild(); a.punkt('dach').add(ds); const d = new Figur(DALEB, { licht: 'tag' }), dw = imWagen(a, DALEB, 'fahrer', { licht: 'tag' }), br = new Figur(BRAUT, { licht: 'tag' }), ch = new Figur(CHIRURG, { licht: 'tag' }), gu = new Figur(LOOKS.fahrgast, { licht: 'tag' }); W.add(d.g, br.g, ch.g, gu.g);
      const brI = imWagen(a, BRAUT, 'hintenL', { licht: 'tag' }), chI = imWagen(a, CHIRURG, 'hintenR', { licht: 'tag' }), guI = imWagen(a, LOOKS.fahrgast, 'beifahrer', { licht: 'tag' });
      const fl = flugzeug({ seite: 1 }); W.add(fl); const zug = bahn3d(); W.add(zug); const X0 = -12, XA = 1.2, XB = 12, XC = 24.5;
      const tw = an('week') + 0.12, sA = tA + 0.26, sB = tB + 0.42, sC = an('left') + 0.02, los = sC + 0.16;
      const x = (t) => (t < T4b ? X0 : spur([[T4b - 0.05, XA - 22, 'linear'], [T4b + 0.42, XA - 1.4, 'linear'], [tA - 0.1, XA, 'raus'], [sA + 0.12, XA], [tB - 0.12, XB, 'sanft'], [sB + 0.1, XB], [tC - 0.06, XC, 'sanft'], [los, XC], [los + 0.5, XC + 16, 'rein']], t));
      const q = effekt.reifenqualm({ quelle: [(t) => [x(t) - 1.5, 0, 1.2], (t) => [x(t) - 1.5, 0, 2.9]], t0: T4b, t1: T5, art: 'zart' }), rm = effekt.staub({ ort: [X0, 1.5, 2], t0: tw, groesse: 0.4, n: 8 }), sg = effekt.glanz({ ort: [X0 + 0.45, 2.0, 1.7], t0: tw + 0.05, groesse: 0.5 }), rs = effekt.geldregen({ ort: [X0, 0, 0.5], breite: 5, tiefe: 3, hoehe: 4.5, sorte: 'konfetti', n: 260, t0: T4 - 1.5, t1: T4 + 0.3 }); W.add(q.g, rm.g, sg.g, rs.g); const tl = effekt.tempolinien({ art: 'bild', staerke: 0.7 }); W.add(tl.g);
      const sog = (t, s, ort) => { const u = u01(t, s, s + 0.2), X = x(t); return { u, p: new V().lerpVectors(ort, new V(X - 0.75, 0.25, 2.3), u * u), da: u < 1 }; };
      return { scene: W, look: o.look, cam, zeige(t) {
        const X = x(t), v = (x(t + 0.02) - x(t - 0.02)) / 0.04, b = bewegung(x, t), A = t < T4b, C = t >= T4c, B = !A && !C; o.mische('sonnenuntergang', weich(tB, T5, t) * 0.95);
        const hieb = t - tw, fed = hieb > 0 ? -0.09 * Math.exp(-hieb * 6) * Math.cos(hieb * 20) : 0, ld = (s) => (t > s ? -0.07 * Math.exp(-(t - s) * 7) * Math.cos((t - s) * 22) : 0);
        a.g.position.set(X, 0, 2); a.zeige({ strecke: X, licht: 1, nick: B || C ? Math.max(-0.05, Math.min(0.06, b.g * 0.0006)) : 0, federn: fed + ld(sA + 0.2) + ld(sB + 0.2) + ld(sC + 0.12), tuerHR: B ? puls(t, tA - 0.05, sA + 0.24, 0.09) + puls(t, tB - 0.05, sB + 0.22, 0.09) : C ? 0 : 0, tuerFR: C ? puls(t, T4c - 1, sC + 0.16, 0.08) : 0, bremslicht: b.brems }, t);
        if (A) cam.stelle([[T4, [X0 + 2.3, 1.35, -2.9], [X0 + 0.35, 1.5, 1.1], 47], [T4b, [X0 + 1.7, 1.45, -2.4], [X0 + 0.3, 1.58, 1.1], 44]], t, { schlag: 0.9 * stoss(t, tw, 0.35, 9) });
        else if (B) { const g = klemm(v / 45, -1, 1); cam.stelle([[T4b, [X + 2.3 - 1.4 * g, 1.42, 7.5], [X - 0.85 + 0.8 * g, 1.4, 3.1], 49 + 12 * g], [T4c, [X + 1.9 - 1.4 * g, 1.45, 7.2], [X - 0.8 + 0.8 * g, 1.42, 3.1], 47 + 12 * g]], t, { wackeln: 0.01 + 0.04 * Math.abs(g), schlag: 0.4 * stoss(t, sA + 0.2, 0.25, 9) + 0.4 * stoss(t, sB + 0.2, 0.25, 9) }); }
        else cam.stelle([[T4c, [XC + 5.4, 0.62, 4.5], [XC - 0.2, 2.55, 2.7], 62], [los, [XC + 5.0, 0.6, 4.3], [XC - 0.2, 2.7, 2.7], 62], [T5, [XC + 5.6, 0.75, 4.3], [XC + 1.6, 2.2, 2.0], 64]], t, { wackeln: 0.02, schlag: 0.8 * stoss(t, los + 0.12, 0.4, 8) });
        // 4a
        const zu = weich(tw - 0.1, tw, t), aus = weich(tw - 0.55, tw - 0.12, t), dh = a.punkt('dach'); ds.position.set(0.05, 0, 0); if (A && t < tw) { const p = new V(X0 + 0.85 - 0.35 * aus, 1.0 + 1.25 * aus, 0.2).lerp(new V(X0 + 0.05, 1.45, 2.0), zu); a.g.updateWorldMatrix(true, true); ds.position.copy(dh.worldToLocal(p)); } ds.rotation.z = A && t < tw ? 0.25 * (1 - zu) : A ? 0.06 * Math.exp(-hieb * 5) * Math.sin(hieb * 25) : 0; ds.an(t > tw + 0.12 ? (hieb < 0.5 && Math.sin(hieb * 45) < 0 ? 0.1 : 1) : 0);
        d.g.position.set(X0 + 0.95, 0, 0.45); const griff = new V(); ds.updateWorldMatrix(true, false); ds.getWorldPosition(griff); const hl = griff.clone().add(new V(0.42, 0.22, -0.13)), hr = griff.clone().add(new V(-0.42, 0.22, -0.13));
        d.zeige(t < tw + 0.25 ? { sichtbar: A, haltung: 'steht', richtung: -0.25, gesicht: { augen: 'strahlend', brauen: 'wuetend', mund: 'grinsen' }, brille: 'auf', medaille: MED, hand: { l: hl, r: hr }, stoss: hieb > 0 ? -0.35 * Math.exp(-hieb * 8) : 0.2 * aus, neigung: -0.1 * zu } : { sichtbar: A, haltung: 'steht', hand: { r: [0.62, 1.42] }, handform: { r: 'daumen' }, arme: { l: 'inhueften' }, richtung: 0.1, schaut: cam, gesicht: 'frech', brille: 'auf', medaille: MED }, cam, t);
        dw.zeige({ sichtbar: !A, brille: 'auf', gesicht: C && t < sC ? 'staunt' : { augen: 'strahlend', brauen: 'wuetend', mund: 'grinsen' }, medaille: MED, wind: -0.5, nick: C && t < sC ? -0.35 : 0, lenk: 0.1 * Math.sin(t * 8) }, cam, t);
        // Fahrgaeste
        const g1 = sog(t, sA, new V(XA - 1.15, 0, 4.3)), g2 = sog(t, sB, new V(XB - 1.15, 0, 4.3)), g3 = sog(t, sC, new V(XC + 1.05, 0, 4.25));
        br.g.position.copy(g1.p); br.zeige({ sichtbar: B && g1.da, ...(g1.u > 0 ? { haltung: 'fliegt', gesicht: 'schreck', dreh: 0.9 * g1.u, stoss: 0.5 } : { haltung: 'rennt', nach: new V(X, 1, 2), schaut: cam, gesicht: { augen: 'weit', brauen: 'traurig', mund: 'schrei' }, arme: 'haendehoch', versatz: [0, 0.05 * Math.abs(Math.sin(t * 16))] }), vorne: schleier(-0.5 - 0.5 * g1.u, t) }, cam, t);
        ch.g.position.copy(g2.p); ch.zeige({ sichtbar: B && g2.da, ...(g2.u > 0 ? { haltung: 'fliegt', gesicht: 'schreck', dreh: 0.9 * g2.u } : { haltung: 'telefoniert', richtung: 0.2, schaut: cam, uhr: 'l', gesicht: { augen: 'weit', brauen: 'hoch', mund: 'zu' }, arme: { l: 'winkt', r: 'telefoniert' }, schweiss: 1, versatz: [0, 0.03 * Math.abs(Math.sin(t * 14))] }), vorne: mundschutz(0.3) }, cam, t);
        gu.g.position.copy(g3.p); const flX = spur([[tC, XC - 46, 'linear'], [T5 + 0.3, XC + 30, 'linear']], t), flY = spur([[tC, 10.5], [T5 + 0.3, 17]], t);
        gu.zeige({ sichtbar: (B && t > tB + 0.3 && g3.da) || (C && g3.da), ...(g3.u > 0 ? { haltung: 'fliegt', gesicht: 'schreck', dreh: -0.9 * g3.u } : { haltung: 'zeigt', zeigwinkel: 1.15, richtung: C ? 0.35 : 0.5, nick: -0.4, gesicht: { augen: 'weit', brauen: 'traurig', mund: 'schrei' }, haelt: { l: { was: 'koffer', gross: 1.1 } }, wind: 0.7 * puls(t, T4c + 0.1, T5, 0.2), schweiss: 0.7 }) }, cam, t);
        brI.zeige({ sichtbar: t > sA + 0.2, gesicht: v > 5 ? 'panik' : 'schreck', haltung: 'sitzt', arme: v > 5 ? 'haendehoch' : 'schoss', vorne: schleier(-0.3, t) }, cam, t); chI.zeige({ sichtbar: t > sB + 0.2, gesicht: v > 5 ? 'panik' : 'staunt', haltung: 'sitzt', vorne: mundschutz(0) }, cam, t); guI.zeige({ sichtbar: t > sC + 0.2, gesicht: 'panik', haltung: 'sitzt', arme: 'haendehoch' }, cam, t);
        // Brautschleppe klemmt in der Tuer und flattert hinterher
        zug.visible = !A; if (t < sA + 0.2) zug.lege((u) => [g1.p.x - 0.1 - 4.5 * u, 0.55 * (1 - u) ** 3 + 0.05 + g1.p.y * (1 - u), g1.p.z + 0.1 + 0.12 * Math.sin(u * 6), 0.35 + 0.85 * u, 0.04]); else { const zugv = klemm(Math.abs(v) / 14); zug.lege((u) => { const L = 4.5 + 5 * klemm(t - sA, 0, 1); return [X - 0.85 - L * u, 0.55 + (0.45 * zugv - 0.42 * (1 - zugv)) * Math.min(1, u * 3) + (0.1 + 0.55 * u) * (0.35 + 0.65 * zugv) * Math.max(0, Math.sin(t * 17 - u * 9) * 0.5 + 0.35), 3.02 + 0.5 * u * Math.sin(t * 11 - u * 7) * (0.3 + 0.7 * zugv), 0.3 + 0.8 * Math.min(1, u * 2.2), 0.06]; }, [0, 0.35, 0.94]); }
        fl.visible = B || C; fl.position.set(flX, flY, C ? 5.5 : 4); fl.rotation.z = 0.13; fl.zeigt(t);
        tl.zeige(t, cam); tl.g.visible = B && Math.abs(v) > 18; for (const e of [q, rm, sg, rs]) e.zeige(t, cam); o.zeige(t, cam);
      } };
    } },
  ];
};
