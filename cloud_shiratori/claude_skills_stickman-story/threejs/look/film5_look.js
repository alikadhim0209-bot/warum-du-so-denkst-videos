// Look „film5“ = CINEMATIC NATURAL 2.0 (Ali 14.12.2026). Baut auf film4 auf (film/film2/film3/film4 bleiben unverändert abrufbar)
// und rechnet Alis Farbprofil fest im Renderer, statt es nachträglich auf das fertige Bild zu legen:
//   1 Grundkurve   dunkle Mitten leicht ab, helle Mitten leicht auf, Lichter rollen weich aus (nichts brennt aus)
//   2 Teiltonung   Schatten kühl blau-grau, Mitten leicht warm, Lichter fast neutral (weiße Kleidung bleibt neutralweiß)
//   3 Grün         Wände 5–8 % weniger gesättigt und etwas tiefer, Orange/Rot (Haare) unangetastet
//   4 Helles       Weiß und helle Haut entgelbt (Blau leicht an), Haut bleibt cremefarben statt grau
//   5 Abschluss    Sättigung minimal an, Kontrast wie film4
// Kein zusätzliches Glühen: der Bloom von licht4 bleibt wie in film4. Kein Ortskontrast (das Einzelbild-Rezept
// cinematic_natural.py hat dafür unsharp; im Renderer übernimmt AO + Bloom aus licht4 diese Aufgabe).
// Einschalten: node render_three.mjs ... --look film5
// Einzelbild-Rezept zum Vergleichen: stickman-studio\productions\barber01\voll\cinematic_natural.py (Fassung 2.0)
import { erstelle as basis } from './film4_look.js';

// Werte an den Messstellen von barber01 p_1945 geeicht (Kittel, Gesicht, Haar, Wand grün, dunkelste Ecke).
export const CN = {
  schatten: [-0.022, -0.005, 0.032],   // kühles Blau-Grau in den Schatten
  mitten:   [0.016, 0.004, -0.012],    // leicht warmes Licht
  lichter:  [0.006, 0.002, -0.004],    // fast neutral -> Weiß bleibt Weiß
  gruenEnt: 0.16,                      // wie stark Grün Richtung Grau geht
  gruenTief: 0.60,                     // wie stark Grün abdunkelt (wirkt nur anteilig, je nach Grün-Anteil)
  hellBlau: 0.022, hellGruen: 0.004,   // Entgelben heller Flächen
  kinnGelb: 0.65,                      // Ali 14.12.: gelbliches Kinn/untere Gesichtshälfte der Figuren entgelben (nur Figurenmaske)
  rotSchutz: 0.13,                     // Orange/Rot (Haare) gegen das Entgelben schützen
  satt: 1.055,                         // Sättigung zum Schluss
};

const GLSL = `
  float cnKurve(float x){                                   // Stützpunkte 0/.014 .22/.198 .5/.522 .82/.858 1/.984
    if(x<.22) return mix(.014,.198,x/.22);
    if(x<.5)  return mix(.198,.522,(x-.22)/.28);
    if(x<.82) return mix(.522,.858,(x-.5)/.32);
    return mix(.858,.984,(x-.82)/.18); }
  vec3 cnGrade(vec3 c, float fig){
    c=vec3(cnKurve(clamp(c.r,0.,1.)),cnKurve(clamp(c.g,0.,1.)),cnKurve(clamp(c.b,0.,1.)));
    float l=dot(c,vec3(.2126,.7152,.0722));
    float ws=(1.-l)*(1.-l), wh=l*l, wm=max(0.,1.-ws-wh);    // Schatten / Mitten / Lichter
    c+=cnS*ws+cnM*wm+cnH*wh;
    float mx=max(max(c.r,c.g),c.b);                          // Grün gezielt: weniger satt und etwas tiefer
    float gr=clamp((c.g-max(c.r,c.b))/max(mx,1e-4),0.,1.);
    l=dot(c,vec3(.2126,.7152,.0722));
    c=mix(c,mix(c,vec3(l),cnGE)*cnGT,gr);
    float hell=smoothstep(.55,.95,dot(c,vec3(.2126,.7152,.0722)));   // Weiß und helle Haut entgelben
    c.b+=hell*cnHB; c.g+=hell*cnHG;
    float kg=fig*smoothstep(.55,.75,dot(c,vec3(.2126,.7152,.0722)))*smoothstep(.80,.90,c.g/max(c.r,1e-4));   // helles Creme-Gelb nur auf Figuren, nicht Orange/Gold
    c.b+=max(0.,min(c.r,c.g)-c.b)*cnKG*kg;
    mx=max(max(c.r,c.g),c.b);                                        // Orange/Rot bleibt kräftig
    float ro=clamp((c.r-max(c.g,c.b))/max(mx,1e-4),0.,1.);
    c.b-=ro*cnRS;
    l=dot(c,vec3(.2126,.7152,.0722));
    c=max(vec3(0.),mix(vec3(l),c,cnSat));
    return c; }`;

export async function erstelle(ctx) {
  const L = await basis(ctx);
  L.name = 'film5';
  const V3 = a => new ctx.THREE.Vector3(...a);
  Object.assign(L.uniforms, { cnS: { value: V3(CN.schatten) }, cnM: { value: V3(CN.mitten) }, cnH: { value: V3(CN.lichter) },
    cnGE: { value: CN.gruenEnt }, cnGT: { value: CN.gruenTief }, cnHB: { value: CN.hellBlau }, cnHG: { value: CN.hellGruen },
    cnKG: { value: CN.kinnGelb }, cnRS: { value: CN.rotSchutz }, cnSat: { value: CN.satt } });
  const alt = L.post;
  L.post = fs => alt(fs)
    .replace('vec3 lkGrade(vec3 c, vec2 v){',
      'uniform vec3 cnS,cnM,cnH; uniform float cnGE,cnGT,cnHB,cnHG,cnKG,cnRS,cnSat;' + GLSL + '\n  vec3 lkGrade(vec3 c, vec2 v){')
    .replace('col=lkGrade(clamp(col,0.,1.),v);', 'col=cnGrade(lkGrade(clamp(col,0.,1.),v),texture2D(lkMaskT,v).r);');
  return L;
}
