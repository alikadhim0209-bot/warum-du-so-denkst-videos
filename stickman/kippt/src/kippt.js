// Folge "kippt" (Die Buehne kippt): Zusammenbau. Kameraplan: ../KAMERAPLAN.md. Figuren: kippt_figur.js, Pappkoenig: kippt_koenig.js, Welt, Physikzahlen und zustand(t): kippt_hilfe.js.
// Stand: die drei Kernbilder (kippt_test.js) stehen an ihren Zeiten, dazwischen zeigt eine Totale den Zustand der Geschichte. --q test=figuren: Aufstellung.
import { folge } from './folge.js';
import { bild0, turmbild, keilbild, totale, figuren } from './kippt_test.js';
import { frageschild } from './kippt_hilfe.js';

export async function build(R, plan, q) {
  if (q?.get('test') === 'figuren') return folge(R, plan, [{ id: 'figuren', ab: 0, bau: figuren }]);
  const an = (w, n) => plan.an(w, n) - 0.06;
  const L = [
    { id: 'bild0', ab: 0, bau: bild0, ueber: (c, t) => frageschild(c, t, undefined, { y: 150 }) },
    { id: 'totale1', ab: an('Die ist schief'), bau: totale },
    { id: 'totale2', ab: an('Und was sucht'), bau: totale },
    { id: 'totale3', ab: an('Links zu tief'), bau: totale },
    { id: 'turm', ab: plan.an('Nur noch die Triangel') + 0.5, bau: turmbild },
    { id: 'totale4', ab: plan.ende('Nur noch die Triangel') + 2.0, bau: totale },
    { id: 'keil', ab: an('Mein Türkeil'), bau: keilbild },
    { id: 'totale5', ab: an('Keil weg'), bau: totale },
  ];
  return folge(R, plan, L);
}
