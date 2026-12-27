// abschnitt_A.js – sammelt die Szenen A01 bis A06. Jede Szene steht in ihrer eigenen Datei sz_<ID>.js
// und exportiert dort `export const szene = { id, von, bis, ut, stark, ein, baue(b) }`.
// Eine fehlende oder kaputte Datei wird übersprungen (Meldung in der Konsole), die anderen laufen weiter.
// Nur einzelne Szenen laden:  --param "o=nur:A;sz:A01"  (mehrere: sz:A01,A06). Die Zeit bleibt Filmzeit.
const IDS = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06'];
const wahl = /(?:^|;)sz:([A-Z0-9,]+)/.exec(new URLSearchParams(location.search).get('o') ?? '')?.[1]?.split(',');
export const szenen = [];
for (const id of IDS) {
  if (wahl && !wahl.includes(id)) continue;
  try { szenen.push((await import(`./sz_${id}.js`)).szene); }
  catch (e) { console.error(`abschnitt_A.js: sz_${id}.js fehlt oder hat einen Fehler: ` + (e?.stack ?? e)); }
}
