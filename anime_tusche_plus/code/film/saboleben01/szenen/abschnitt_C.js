// abschnitt_C.js – sammelt die Szenen C01 bis C06. Jede Szene steht in ihrer eigenen Datei sz_<ID>.js
// und exportiert dort `export const szene = { id, von, bis, ut, stark, ein, baue(b) }`.
// Eine fehlende oder kaputte Datei wird übersprungen (Meldung in der Konsole), die anderen laufen weiter.
// Nur einzelne Szenen laden:  --param "o=nur:C;sz:C01"  (mehrere: sz:C01,C06). Die Zeit bleibt Filmzeit.
const IDS = ['C01', 'C02', 'C03', 'C04', 'C05', 'C06'];
const wahl = /(?:^|;)sz:([A-Z0-9,]+)/.exec(new URLSearchParams(location.search).get('o') ?? '')?.[1]?.split(',');
export const szenen = [];
for (const id of IDS) {
  if (wahl && !wahl.includes(id)) continue;
  try { szenen.push((await import(`./sz_${id}.js`)).szene); }
  catch (e) { console.error(`abschnitt_C.js: sz_${id}.js fehlt oder hat einen Fehler: ` + (e?.stack ?? e)); }
}
