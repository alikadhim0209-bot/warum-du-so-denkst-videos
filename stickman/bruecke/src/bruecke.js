// Stickman (neu) 104 "Er war das Lineal": Drehbuch 104-bruecke-lineal. Alle 24 Einstellungen; Zeiten haengen an den Woertern (bruecke.zeit.json).
// Nr. 1 bis 13 Nacht: bruecke_1.js (dort auch 2 und 3), Nr. 14 bis 24 Tag und Saal: bruecke_6.js (dort auch 4 und 5)
import { folge } from './folge.js';
import { einstellungen as nacht } from './bruecke_1.js';
import { einstellungen as tag } from './bruecke_6.js';
export async function build(R, plan) {
  const L = [...nacht, ...tag].map((s) => ({ ...s, ab: typeof s.ab === 'function' ? s.ab(plan) : s.ab })).sort((a, b) => a.ab - b.ab);
  if (L.length !== 24 || new Set(L.map((s) => s.id)).size !== 24) throw new Error('bruecke: es muessen 24 verschiedene Einstellungen sein, sind ' + L.map((s) => s.id));
  return folge(R, plan, L);
}
