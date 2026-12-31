// Kurzfilm "Auto auf dem Uni-Dach". Zusammenbau nach KAMERAPLAN.md (24 Einstellungen, alle Grenzen haengen an Woertern).
// Fertig gebaut: Lage A von Nr. 1 (bildA), Nr. 8 (bildB), Nr. 23 (bildC). Alle anderen zeigen die Totale mit richtigem Zustand als Platzhalter.
// Pruefhilfe: --q "lang=de&test=figuren" (auch totale, bildA, bildB, bildC)
import { folge } from './folge.js';
import { bildA, bildB, bildC, figuren, totale } from './dach_test.js';
import { zeiten, frageschild } from './dach_hilfe.js';

// Schnittliste [Name, Beginn in s, Bau, Zusaetze]
export function schnitte(plan) {
  const T = zeiten(plan), v = 0.08, a = (w, n) => plan.an(w, n), e = (w, n) => plan.ende(w, n);
  return [
    ['herausschuss', 0, bildA, { ueber: (c, t) => frageschild(c, t) }],
    ['platz', T.dach - v], ['reihum', T.wer - v], ['fensterzu', T.niemand - v], ['muede', T.muede - v], ['ohnein', T.ohnein - v], ['leiter', T.polizei - v],
    ['zerren', T.zerrt, bildB], ['muetzenflug', a('kommt nur')], ['gelandet', T.landet - 0.12], ['bogenflug', T.stand - v], ['durchsauto', T.schaut - v], ['ahnt', T.ahnt - v],
    ['raffer', T.tage - v], ['koffer', T.fliegen - v], ['schritte', T.nacht - v], ['kissen', e('auf der Treppe!') + 0.4], ['tuerauf', T.keiner - 2.4], ['keinerda', T.keiner - v], ['kiste', T.kiste - v], ['ausderkiste', e('Nur eine Kiste.') + 0.5],
    ['champagner', T.champagner - v], ['glueckwunsch', T.glueck - v * 0.7, bildC], ['draussen', T.draussen - v],
  ];
}
export async function build(R, plan, q) {
  const test = new URLSearchParams(location.search).get('test');
  if (test) return folge(R, plan, [{ id: test, ab: 0, bau: { figuren, totale, bildA, bildB, bildC }[test] }]);
  return folge(R, plan, schnitte(plan).map(([id, ab, bau = totale, mehr = {}]) => ({ id, ab, bau, ...mehr })));
}
