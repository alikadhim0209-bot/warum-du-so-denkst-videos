// zeit.js – deterministische Zeitachse und Hilfsfunktionen.
// Bild n -> t = n / FPS. Keine Abhaengigkeit von requestAnimationFrame oder Uhrzeit.
// Zufall nur ueber zufall(seed): gleiches Bild = gleiches Ergebnis.

export const FPS = 30;

export function bildZuZeit(n, fps = FPS) {
  return n / fps;
}

export function zeitZuBild(t, fps = FPS) {
  return Math.round(t * fps);
}

// Seeded Zufall (mulberry32). Liefert eine Funktion () => [0,1).
export function zufall(seed = 1) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Glattes, deterministisches 1D-Rauschen (Wert-Rauschen), z. B. fuer Wind.
export function rauschen1d(x, seed = 0) {
  const h = (i) => {
    let v = Math.sin((i + seed * 17.13) * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return h(i) * (1 - u) + h(i + 1) * u; // 0..1
}

export const klemme = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, f) => a + (b - a) * f;
export const glatt = (a, b, x) => {
  const f = klemme((x - a) / (b - a));
  return f * f * (3 - 2 * f);
};
export const bruch = (x) => x - Math.floor(x);
export const grad = (g) => (g * Math.PI) / 180;

// Easing-Funktionen (Eingang 0..1, Ausgang 0..1)
export const easing = {
  linear: (x) => x,
  sanft: (x) => x * x * (3 - 2 * x),
  einAus: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  ein: (x) => x * x * x,
  aus: (x) => 1 - Math.pow(1 - x, 3),
};

// Strecke bei Anlauf/Auslauf: Geschwindigkeit steigt in tAn linear an,
// faellt in tAus linear ab. Liefert zurueckgelegten Anteil 0..1 fuer t in [0,dauer].
export function streckenAnteil(t, dauer, tAn = 0.5, tAus = 0.5) {
  t = klemme(t, 0, dauer);
  const vmax = 1 / (dauer - tAn / 2 - tAus / 2);
  let s;
  if (t < tAn) s = (0.5 * vmax * t * t) / tAn;
  else if (t <= dauer - tAus) s = 0.5 * vmax * tAn + vmax * (t - tAn);
  else {
    const r = dauer - t;
    s = 1 - (0.5 * vmax * r * r) / tAus;
  }
  return klemme(s);
}
