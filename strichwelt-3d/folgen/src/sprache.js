// Zweite Sprachfassung: Der Film laeuft weiter in der englischen Zeit, die Bruecke <folge>.de.json {dauer, anker:[[tDeutsch,tFilm],...]} bildet die neue Sprecherzeit darauf ab.
// Aufruf ueber page.html?lang=de. Schrift im Bild wird ueber schilder_de.json {"ENGLISCH":"DEUTSCH","folge:ENGLISCH":"nur in dieser Folge"} ausgetauscht, ohne dass eine Szene geaendert werden muss.
// Monotone kubische Kurve durch die Anker (Fritsch/Carlson): kein Zuruecklaufen, keine Tempospruenge
export function bruecke(A) {
  const n = A.length, X = A.map((a) => a[0]), Y = A.map((a) => a[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) { const a = X[i] - X[i - 1], b = X[i + 1] - X[i], w1 = 2 * b + a, w2 = b + 2 * a; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
  return (t) => {
    if (t <= X[0]) return Y[0]; if (t >= X[n - 1]) return Y[n - 1];
    let i = 0; while (t >= X[i + 1]) i++;
    const h = X[i + 1] - X[i], u = (t - X[i]) / h, v = 1 - u;
    return (1 + 2 * u) * v * v * Y[i] + u * v * v * h * m[i] + u * u * (3 - 2 * u) * Y[i + 1] - u * u * v * h * m[i + 1];
  };
}
// Schrift im Bild austauschen; gesammelt wird jeder gemalte Text in window.schriften (zum Nachpruefen)
export function schilder(W = {}, folge = '') {
  const P = CanvasRenderingContext2D.prototype, S = (window.schriften = new Set()), de = (s) => W[folge + ':' + s] ?? (Object.hasOwn(W, s) ? W[s] : /^\D{0,3}\d{1,3}(,\d{3})+\D{0,3}$/.test(s) ? s.replace(/,/g, '.') : s), mess = P.measureText; let gemessen = null;
  P.measureText = function (s) { gemessen = String(s); return mess.call(this, de(gemessen)); };
  globalThis.uebersetzt = de; // fuer Texte, die Buchstabe fuer Buchstabe gemalt werden
  for (const f of ['fillText', 'strokeText']) {
    const alt = P[f];
    P[f] = function (s, x, y, max) {
      s = String(s); S.add(s); const z = de(s);
      if (z === s) return max === undefined ? alt.call(this, s, x, y) : alt.call(this, s, x, y, max);
      const a = mess.call(this, s).width, b = mess.call(this, z).width, platz = max ?? (gemessen === s ? b : a * 1.12), r = Math.min(1, platz / b), hoch = r < 0.72 ? r / 0.72 : 1;
      this.save(); this.translate(x, y); this.scale(r, hoch); alt.call(this, z, 0, 0); this.restore();
    };
  }
}
