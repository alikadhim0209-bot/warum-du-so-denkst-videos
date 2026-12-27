// abschnitt_F.js – sammelt die Szenen F01 bis F06. Jede Szene steht in ihrer eigenen Datei sz_<ID>.js
// und exportiert dort `export const szene = { id, von, bis, ut, stark, ein, baue(b) }`.
// Eine fehlende oder kaputte Datei wird übersprungen (Meldung in der Konsole), die anderen laufen weiter.
// Nur einzelne Szenen laden:  --param "o=nur:F;sz:F01"  (mehrere: sz:F01,F06). Die Zeit bleibt Filmzeit.
const IDS = ['F01', 'F02', 'F03', 'F04', 'F05', 'F06'];
const wahl = /(?:^|;)sz:([A-Z0-9,]+)/.exec(new URLSearchParams(location.search).get('o') ?? '')?.[1]?.split(',');
export const szenen = [];
for (const id of IDS) {
  if (wahl && !wahl.includes(id)) continue;
  try { szenen.push((await import(`./sz_${id}.js`)).szene); }
  catch (e) { console.error(`abschnitt_F.js: sz_${id}.js fehlt oder hat einen Fehler: ` + (e?.stack ?? e)); }
}
