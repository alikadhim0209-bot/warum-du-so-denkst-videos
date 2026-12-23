# Mira Hall (12) – Figur für Ani.Verse, Video „Wärst du als Juro Hall geboren“

- **Rolle:** Juros große Schwester, beste Glockengießerin von Glockenfels. Hört am Ton, ob jemand lügt. Der Stille Graf nimmt ihr die Stimme (Abschnitt B).
- **Aussehen:** rundes Kindergesicht, große honigfarbene Augen, eine Braue hochgezogen, Muttermal unter dem Auge, Sommersprossen, Ruß auf der Wange. Kastanienrote Haare, langer Zopf über der Schulter mit gelbem Band (gleiches Gelb wie Juros Schal), Messing-Schutzbrille im Haar.
- **Kleidung:** hellblaue Bluse, moosgrüner Rock, Gießerschürze mit Bronzespritzern, kleine Stimmgabel und Pinsel in der Tasche („ani.verse 22“ eingeprägt), ein gerutschter Wollstrumpf, Stiefel mit Holzsohle.
- **In den Händen:** Hammer im zu großen Gießerhandschuh, Glöckchen am Ohr.
- **Stimme:** noch keine.
- **Verfahren:** Three.js, flach 2D. Farbliste steht oben in `flach2d/figur_mira.js`.
- **Einbauen:** `erstelleMira(szene, { x, y, s, ebene })`. Gleiches `y` und `s` wie Juro = gleicher Boden, richtige Größe.
- **Ebenen:** Mira belegt 0–90. Steht sie vor einer anderen Figur: `ebene: 100`. Der Vordergrund der Welt muss darüber liegen (siehe `probe_szene_mira.html`).
- **Bewegen:** `fig.pose` (aL, eL, aR, eR, kopf), `fig.laeuten` 0–1, `fig.kopf.mund('laecheln'|'grinsen'|'offen'|'schrei'|'zu')`, `.lider(0–1)`, `.blick(x, y)`, `.br` (Brauen), `fig.aktualisiere(t, wind)`.
- **Probebild:** `node render.mjs probe_mira.html aus.png "ansicht=ganz"` (auch `kopf`; `paar` = Größenvergleich mit Juro als Erwachsenem).
- **Fehlt noch:** Mira mit 27 für den Schluss (Abschnitt H).
