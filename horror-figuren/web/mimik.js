// Gefuehle: jede Emotion ist eine Mischung einzelner Gesichtsmuskeln (siehe bau/figur.py MUSKELN).
// Schluessel ohne _l/_r gelten fuer beide Seiten. p = Kopfhaltung [nicken, drehen, neigen], hals = Neck, b = Blick [seite, hoehe]
const E = (name, m, p, b, o = {}) => ({ name, m, p: p || [0, 0, 0], b: b || [0, 0], ...o });
export const EMO = {
  ruhig: E('Ruhig', { press: .1 }),
  freude: E('Freude', { laecheln: 1.15, breit: .4, spalt: .35, oberlippe: .25, kneif: .35, b_hoch: .35 }, [-3, 0, 4]),
  lachen: E('Lachen', { laecheln: 1.5, breit: .7, oberlippe: .7, kiefer: .55, lid: 1, kneif: .4, b_hoch: .5, b_aussen: .3 }, [-11, 0, 6]),
  erleichtert: E('Erleichtert', { laecheln: .7, spalt: .3, kiefer: .12, lid: .55, b_innen: .9 }, [-6, 0, -5], [0, 4]),
  hoffnung: E('Hoffnung', { b_innen: 1.2, auf: .5, laecheln: .5, spalt: .35, kiefer: .06 }, [-6, 0, 3], [0, 6]),
  stolz: E('Stolz', { laecheln: .7, press: .5, lid: .22, b_hoch: .3, kinn_hoch: .15 }, [-9, 4, 0], [0, -6]),
  zwinkern: E('Zwinkern', { lid_l: 1, kneif_l: .4, laecheln_l: 1.3, laecheln_r: .4, breit_l: .4, b_hoch_r: .8, b_runter_l: .4 }, [2, -6, 7]),
  verliebt: E('Verträumt', { laecheln: .8, lid: .3, b_innen: .7, b_hoch: .3, spalt: .2 }, [-3, 6, 9], [5, 6]),
  falsch: E('Falsches Lächeln', { laecheln: 1.2, breit: 1.0, oberlippe: .75, unterlippe: .2, spalt: .3, auf: .7, b_innen: 1.1 }, [0, 0, 3]),
  spott: E('Spott', { laecheln_l: 1.3, breit_l: .5, press: .3, lid: .25, b_hoch_l: 1.1, b_runter_r: .5 }, [-4, 8, -5], [-6, -2]),
  boese: E('Böses Grinsen', { laecheln: 1.6, breit: .9, oberlippe: .65, spalt: .3, b_runter: 1.4, b_aussen: .7, kneif: .3, n_blaeh: .5 }, [9, 0, 0], [0, 7]),
  irre: E('Irre', { laecheln: 1.7, breit: 1.1, oberlippe: .95, unterlippe: .5, kiefer: .28, auf: 1.8, b_hoch_l: 1.3, b_runter_r: .9, n_kraus: .4 }, [5, 0, 13], [0, 3]),
  traurig: E('Traurig', { b_innen: 1.5, lid: .28, kinn_hoch: .35, hals: .5, unterlippe: .5 }, [9, 0, 5], [0, -9]),
  weinen: E('Weinen', { b_innen: 1.7, b_runter: .35, lid: .5, kneif: .7, ecke_runter: .75, unterlippe: .5, stuelp: .3, kinn_hoch: .3, n_hoch: .5, traene: 1, kiefer: .1 }, [8, 0, -6], [0, -6]),
  schluchzen: E('Schluchzen', { b_innen: 1.9, b_runter: .5, lid: .9, kneif: .7, breit: .6, ecke_runter: .8, oberlippe: .55, kiefer: .4, n_hoch: .8, traene: 1, hals: .5 }, [-5, 0, 8]),
  verzweifelt: E('Verzweifelt', { b_innen: 1.9, b_runter: .3, auf: .5, ecke_runter: .7, spalt: .4, kiefer: .25, traene: .8 }, [-5, 0, -7], [0, 5]),
  flehen: E('Flehen', { b_innen: 1.8, b_hoch: .4, auf: .8, spalt: .35, kiefer: .12, stuelp: .4, traene: .6 }, [6, 0, 5], [0, 9]),
  schmerz: E('Schmerz', { b_runter: 1.2, b_innen: .8, lid: .95, kneif: 1, breit: .9, oberlippe: .9, unterlippe: .4, spalt: .5, n_kraus: .8, n_hoch: .8 }, [4, 9, 10]),
  nervoes: E('Nervös', { b_innen: 1.0, press: .8, breit_l: .5, auf: .4, kinn_hoch: .2 }, [4, 5, 0], [11, 0]),
  angst: E('Angst', { b_innen: 1.6, b_hoch: .7, auf: 1.3, breit: .55, ecke_runter: .35, spalt: .4, kiefer: .12, n_blaeh: .6, hals: .5 }, [-2, 0, -4]),
  panik: E('Panik', { b_innen: 1.9, b_hoch: 1.0, auf: 2.0, breit: .8, ecke_runter: .7, unterlippe: .4, kiefer: .5, n_blaeh: 1, hals: 1 }, [-7, 0, 5]),
  schreck: E('Schreck', { b_hoch: 1.7, auf: 2.1, kiefer: .55, spitz: .35, n_blaeh: .6 }, [-9, 0, 0]),
  schrei: E('Schrei', { b_innen: 1.6, b_hoch: .5, b_runter: .4, auf: .8, kiefer: 1.08, breit: .7, oberlippe: .6, unterlippe: .6, n_hoch: .6, hals: 1 }, [-13, 0, 3]),
  erstaunt: E('Erstaunt', { b_hoch: 1.5, auf: 1.2, kiefer: .32, spitz: .45 }, [-4, 0, 3]),
  verwirrt: E('Verwirrt', { b_hoch_l: 1.5, b_runter_r: 1.0, kneif_r: .4, spalt: .2, breit_r: .5, ecke_runter_r: .3 }, [1, -5, 11]),
  nachdenklich: E('Nachdenklich', { b_runter: .7, b_hoch_l: .6, press: .5, spitz: .4, breit_r: .4 }, [-4, 9, 4], [-12, 12]),
  misstrauen: E('Misstrauen', { b_runter: 1.1, b_hoch_r: .7, kneif: .9, press: .6, breit_l: .3 }, [5, -13, 5], [10, 0]),
  lauern: E('Lauern', { b_runter: 1.0, kneif: .55, lid: .12, press: .3, laecheln_l: .4 }, [14, 0, 0], [0, 13]),
  konzentriert: E('Konzentriert', { b_runter: .9, kneif: .45, press: .55 }, [6, 0, 0]),
  entschlossen: E('Entschlossen', { b_runter: 1.2, press: .9, kinn_hoch: .3, n_blaeh: .7, auf: .2 }, [4, 0, 0]),
  genervt: E('Genervt', { lid: .38, b_hoch_r: .6, b_runter_l: .4, ecke_runter: .15, breit: .4, press: .6 }, [-5, 7, 8], [-7, 13]),
  verachtung: E('Verachtung', { laecheln_r: .8, oberlippe_r: .8, n_hoch_r: .8, lid: .32, b_hoch_r: .5, b_runter_l: .5, press: .3 }, [-10, -9, -4], [5, -7]),
  ekel: E('Ekel', { oberlippe: 1.3, n_kraus: 1.4, n_hoch: 1.2, b_runter: 1.1, kneif: .8, ecke_runter: .5, unterlippe: .4 }, [-5, 11, -7]),
  wut: E('Wut', { b_runter: 1.8, auf: .6, n_blaeh: 1.2, n_kraus: .8, press: .9, kinn_hoch: .3, breit: .3 }, [8, 0, 0], [0, 5]),
  raserei: E('Raserei', { b_runter: 2.0, b_aussen: .5, auf: .9, n_blaeh: 1.2, n_kraus: 1.3, n_hoch: .8, oberlippe: 1.3, unterlippe: .9, breit: .8, kiefer: .55, hals: 1 }, [5, 0, 0], [0, 3]),
  drohen: E('Drohen', { b_runter: 1.7, n_kraus: .7, n_hoch_l: .8, oberlippe_l: 1.0, spalt: .5, kneif: .3 }, [10, 0, -6], [0, 8]),
  muede: E('Müde', { lid: .55, b_innen: .4, spalt: .15, kiefer: .06, ecke_runter: .1 }, [8, 0, 8], [0, -8]),
};
const PAARIG = new Set(['lid', 'auf', 'kneif', 'b_innen', 'b_aussen', 'b_hoch', 'b_runter', 'n_blaeh', 'n_hoch', 'laecheln', 'breit', 'ecke_runter', 'oberlippe']);
// legt eine Mischung m in out; k = Staerke
export function mische(out, m, k = 1) { for (const q in m) { const v = m[q] * k; if (PAARIG.has(q)) { out[q + '_l'] = (out[q + '_l'] || 0) + v; out[q + '_r'] = (out[q + '_r'] || 0) + v; } else out[q] = (out[q] || 0) + v; } return out; }
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function gesicht(name, k = 1) { const e = EMO[name]; if (!e) throw new Error('Gefuehl? ' + name); const h = e.p.map((x) => x * k); return { m: grenzen(mische({}, e.m, k)), pose: { Head: h.map((x) => x * .7), Neck: h.map((x) => x * .3), Auge_L: [-e.b[1] * k, e.b[0] * k, 0], Auge_R: [-e.b[1] * k, e.b[0] * k, 0] }, b: e.b.map((x) => x * k) }; }
// verhindert unmoegliche Kombinationen (Lid ganz zu + weit offen, Lippen gepresst + Mund offen)
export function grenzen(m) {
  for (const s of ['_l', '_r']) { const z = m['lid' + s] = cl(m['lid' + s] || 0); m['auf' + s] = (m['auf' + s] || 0) * (1 - z); m['kneif' + s] = cl(m['kneif' + s] || 0, 0, 1) * (1 - z * .8); }
  const o = cl((m.kiefer || 0) / .35); m.press = (m.press || 0) * (1 - o); m.kiefer = cl(m.kiefer || 0, 0, 1.4); return m;
}
