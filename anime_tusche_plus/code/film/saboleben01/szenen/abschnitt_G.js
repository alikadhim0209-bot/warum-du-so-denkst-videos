// abschnitt_G.js – sammelt die Szenen G01 bis G06. Jede Szene steht in ihrer eigenen Datei sz_<ID>.js
// und exportiert dort `export const szene = { id, von, bis, ut, stark, ein, baue(b) }`.
// Eine fehlende oder kaputte Datei wird übersprungen (Meldung in der Konsole), die anderen laufen weiter.
// Nur einzelne Szenen laden:  --param "o=nur:G;sz:G01"  (mehrere: sz:G01,G06). Die Zeit bleibt Filmzeit.
const IDS = ['G01', 'G02', 'G03', 'G04', 'G05', 'G06'];
const wahl = /(?:^|;)sz:([A-Z0-9,]+)/.exec(new URLSearchParams(location.search).get('o') ?? '')?.[1]?.split(',');
export const szenen = [];
for (const id of IDS) {
  if (wahl && !wahl.includes(id)) continue;
  try { szenen.push((await import(`./sz_${id}.js`)).szene); }
  catch (e) { console.error(`abschnitt_G.js: sz_${id}.js fehlt oder hat einen Fehler: ` + (e?.stack ?? e)); }
}
