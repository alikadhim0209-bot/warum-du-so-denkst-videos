// Stickman (neu) 104 "Er war das Lineal": Drehbuch 104-bruecke-lineal. Stand: drei Szenen fuer die Testbilder (Bild 0, 5, 21), Rest folgt nach KAMERAPLAN.md
import { folge } from './folge.js';
import { aufprall, ganzebruecke, hook } from './bruecke_1.js';
import { praesident } from './bruecke_5.js';
export async function build(R, plan) {
  return folge(R, plan, [
    { id: 'aufprall', ab: 0, bau: aufprall, ueber: hook('Nochmal hinlegen!', plan.an('Kopf runter') - 0.1) },
    { id: 'ganzebruecke', ab: plan.an('Für die ganze Brücke') - 0.06, bau: ganzebruecke },
    { id: 'praesident', ab: plan.an('Der Präsident ist das') - 0.06, bau: praesident },
  ]);
}
