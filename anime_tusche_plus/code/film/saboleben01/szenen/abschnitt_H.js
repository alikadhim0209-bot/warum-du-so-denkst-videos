// abschnitt_H.js – sammelt die Szenen H01 bis H06. Jede Szene steht in ihrer eigenen Datei sz_<ID>.js
// und exportiert dort `export const szene = { id, von, bis, ut, stark, ein, baue(b) }`.
// Eine fehlende oder kaputte Datei wird übersprungen (Meldung in der Konsole), die anderen laufen weiter.
// Nur einzelne Szenen laden:  --param "o=nur:H;sz:H01"  (mehrere: sz:H01,H06). Die Zeit bleibt Filmzeit.
const IDS = ['H01', 'H02', 'H03', 'H04', 'H05', 'H06'];
const wahl = /(?:^|;)sz:([A-Z0-9,]+)/.exec(new URLSearchParams(location.search).get('o') ?? '')?.[1]?.split(',');
export const szenen = [];
for (const id of IDS) {
  if (wahl && !wahl.includes(id)) continue;
  try { szenen.push((await import(`./sz_${id}.js`)).szene); }
  catch (e) { console.error(`abschnitt_H.js: sz_${id}.js fehlt oder hat einen Fehler: ` + (e?.stack ?? e)); }
}
