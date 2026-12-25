// abschnitt_O.js – Abschnitt O = O1 (bis Satz 182, anderer Agent) + O2 (ab Satz 183, Paket 8b). O1 wird nur eingebunden, wenn die Datei da ist.
export const szenen = [];
const lade = async (name) => {
  const url = new URL(name, import.meta.url);
  let da = false;
  try { da = (await fetch(url, { method: 'HEAD' })).ok; } catch { da = false; }
  if (!da) { console.warn('abschnitt_O.js: ' + name + ' fehlt noch – wird übersprungen'); return; }
  try { const m = await import(url.href); szenen.push(...m.szenen); } catch (e) { console.error('abschnitt_O.js: Fehler in ' + name + ':', e); }
};
await lade('./abschnitt_O1.js');
await lade('./abschnitt_O2.js');
