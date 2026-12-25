// film.js – Bewegungsbeispiel für jede Figur mit derselben Bedienung. Alles hängt nur an t (kein Zufall, kein Gedächtnis).
const weich = (q) => { q = Math.min(1, Math.max(0, q)); return q * q * (3 - 2 * q); };
const ARM = ['oberarm_L', 'unterarm_L', 'hand_L'], LIDER = [0.25, 1.55, 2.78, 3.0];              // Blinzeln unregelmäßig, beim Blickwechsel fast immer
/** Stehen, winken, Arm senken, zur Seite schauen und erschrecken. */
export function film(fig, t) {
  const auf = (v) => weich((t - 0.4 - v) / 0.55) * (1 - weich((t - 2.2 - v) / 0.6)), z = fig.zustand, K = fig.knochen;
  const fk = auf(0), sorge = weich((t - 2.95) / 0.3), atem = Math.sin(t * 2.2), last = Math.sin(t * 0.9);      // last = Gewicht wandert von Bein zu Bein
  fig.pose('stehen');
  K.becken.position.x += 10 * last - 14 * fk; K.becken.position.y -= 3 + 2 * atem; K.becken.rotation.z += 0.018 * last;
  K.brust.rotation.z += -0.022 * last + 0.05 * fk + 0.05 * sorge; fig.stelle('R', [-78, 80]).stelle('L', [96, 80]);   // Füße bleiben fest, Knie gleichen aus
  fig.greife('R', [-150 + 6 * last, 738 + 4 * atem], -0.08 + 0.03 * atem).greife('L', [150 + 6 * last, 738 + 4 * atem], 0.08);
  const a = ARM.map((k) => K[k].rotation.z);                                                       // Winkel im Stand
  fig.greife('L', [318 + 30 * Math.sin(t * 9), 1330], 2.95 - 0.22 * Math.sin(t * 9 - 0.7), -1);     // Winkel beim Winken, Hand zieht nach
  ARM.forEach((k, i) => { const b = K[k].rotation.z, d = Math.atan2(Math.sin(b - a[i]), Math.cos(b - a[i])); K[k].rotation.z = a[i] + d * auf(i * 0.07); });   // Schulter zuerst, dann Ellbogen, dann Hand
  z.hand = { L: 1 - 2 * auf(0.05), R: 1 }; z.finger = { L: 0.35 - 0.35 * auf(0.12) + 0.05 * Math.sin(t * 9 - 1.2) * fk, R: 0.35 + 0.05 * Math.sin(t * 1.3) + 0.35 * sorge };
  z.dreh = 0.18 - 0.4 * weich((t - 2.78) / 0.35); z.blick = [0.25 - 0.75 * weich((t - 2.7) / 0.14) + 0.04 * Math.sin(Math.floor(t * 2.3) * 12.9), 0];   // Augen zuerst, dann Kopf
  z.atem = atem; z.wind = 0.6 * Math.sin(t * 1.7) + 0.3 * Math.sin(t * 4.1);
  K.kopf.rotation.z += 0.05 * fk * Math.sin(t * 4.5) + 0.03 * last - 0.05 * sorge;
  if (sorge > 0) fig.gesicht('ruhig', 'angst', sorge); else fig.gesicht('ruhig', 'froh', weich((t - 0.3) / 0.35) * (1 - weich((t - 2.4) / 0.4)));   // Gefühl kommt vor der Bewegung
  fig.lider(Math.min(1, ...LIDER.map((b) => Math.abs(t - b) / 0.09))); fig.aktualisiere();
}
