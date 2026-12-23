// figur_juro.js – JURO HALL, eigene Figur für Ani.Verse (Stil 3 Comic).
// Merkmale: kupferrote, vom Wind nach rechts gewehte Haare mit EINER weißen Strähne · petrolblauer langer Mantel mit
// Kupfersaum, Ärmel hochgekrempelt · senfgelber Schal · Hall-Mal (3 Klangringe) an der linken Wange, links taub ·
// Sommersprossen, Zahnlücke, schiefe Nase · Kupferklammer am rechten Ohr · drei Glöckchen am Gürtel ·
// Waffe: mannshohe Stimmgabel aus Messing.
import { THREE, teil, linie, oval, gruppe, kurve, dunkler } from './form2d.js';

export const FARBEN = { haut: '#EDBE95', hautS: '#C98F67', haar: '#CB5F2B', haarS: '#93401F', straehne: '#F3EDE2', mantel: '#1F7276', mantelS: '#134C52', futter: '#D08A4A',
  schal: '#E5AC34', schalS: '#B47C1E', hemd: '#EFE6D2', hose: '#54443B', stiefel: '#2B2422', leder: '#8A552F', messing: '#DDA944', messingS: '#A06F22', auge: '#2E9C94', mal: '#B4472F' };
const F = FARBEN, KW = 4.6; // Konturbreite

/** Eingeprägter Schriftzug (Markenzeichen) – liegt als Prägung in der Lederfläche */
export function praegung(T, x, y, b, zeilen, dreh = 0) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [dx, dy, f] of [[3, 4, 'rgba(255,214,160,.55)'], [-2, -2, 'rgba(35,14,4,.95)'], [0, 0, 'rgba(66,34,14,1)']]) {
    g.fillStyle = g.strokeStyle = f; g.lineWidth = 7;
    g.font = 'italic 700 92px Georgia, "DejaVu Serif", serif'; g.fillText(zeilen[0], 256 + dx, 135 + dy);
    g.font = '700 104px Georgia, "DejaVu Serif", serif'; g.fillText(zeilen[1], 256 + dx, 265 + dy);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 90 + dx, 265 + dy); g.lineTo(256 + s * 195 + dx, 265 + dy); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(b, b * 0.75), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: T.ref, stencilFunc: THREE.EqualStencilFunc }));
  m.position.set(x, y, 0); m.rotation.z = dreh; m.renderOrder = T.ebene * 1e6 + 7e5; T.gr.add(m); return m;
}

export function finger(gr, x, y, laenge, dicke, winkel, ebene, nagel = true, knick = 0.12, H = F) {
  const g = gruppe(gr, x, y); g.rotation.z = winkel; const d = dicke / 2, L = laenge, k = L * knick;
  const T = teil(g, [[-d, -2], [-d * 1.08 + k * .4, L * .45], [-d * .8 + k, L * .9], [k, L], [d * .8 + k, L * .9], [d * 1.08 + k * .4, L * .45], [d, -2]], { farbe: H.haut, ebene, kontur: 2.1, schatten: [1.6, 1], schattenFarbe: H.hautS });
  linie(T, [[-d * .6 + k * .3, L * .36], [d * .7 + k * .3, L * .36]], { b: .8, farbe: '#7A4227' }); linie(T, [[-d * .6 + k * .7, L * .67], [d * .7 + k * .7, L * .67]], { b: .8, farbe: '#7A4227' });
  if (nagel) teil(g, oval(k, L * .87, d * .5, d * .62), { fertig: true, farbe: '#F8DCC4', ebene, kontur: 0 });
  return g;
}

function kopf(eltern) {
  const k = gruppe(eltern, 0, -224, 0.27), w = 13, E = 8;
  // Haare hinten
  const hh = gruppe(k);
  teil(hh, [[-150, -130, 1, .1], [-205, -175, 1, -.1], [-168, -215, 1, .05], [-225, -275, 1, -.1], [-170, -320, 1], [0, -420, 1], [180, -330, 1, .1], [262, -262, 1, -.12], [186, -232, 1, .1], [236, -160, 1, -.12], [160, -140, 1], [120, -60, 1], [-120, -60, 1]], { farbe: F.haarS, ebene: E - 3, kontur: w });
  // Ohren (sitzen außen an der Seitenkontur)
  for (const s of [-1, 1]) {
    const T = teil(k, [[s * 140, -205], [s * 172, -222], [s * 190, -190], [s * 180, -145], [s * 158, -112], [s * 138, -120]], { farbe: F.haut, ebene: E - 1, kontur: w, schatten: s > 0 ? [14, 8] : [5, 10], schattenFarbe: F.hautS });
    linie(T, [[s * 156, -196], [s * 174, -196], [s * 172, -160], [s * 158, -140]], { b: 5, farbe: '#7A3F24' }); linie(T, [[s * 154, -172], [s * 164, -165], [s * 156, -150]], { b: 4, farbe: '#7A3F24' });
  }
  // Kupferklammer am hörenden Ohr
  for (const y of [-196, -176]) teil(k, [[-196, y - 7], [-176, y - 9], [-164, y - 4], [-164, y + 6], [-178, y + 6], [-196, y + 7]], { farbe: '#D98442', ebene: E + 1, kontur: 6, schatten: [0, 4] });
  // Gesicht: kantig, V-förmig zum Kinn
  const G = teil(k, [[-40, 2], [0, 6], [40, 2], [98, -52], [138, -116], [152, -205], [152, -300], [112, -372], [0, -400], [-112, -372], [-152, -300], [-152, -205], [-138, -116], [-98, -52]], {
    farbe: F.haut, ebene: E, kontur: w, schraffur: [30, 14], schraffAbstand: 13, schraffBreite: 4.2, schraffWinkel: .85,
    flecken: [{ p: [[152, -240, 1], [128, -200], [120, -120], [86, -62], [44, -22], [0, -4], [60, 20, 1], [170, -60, 1]], farbe: F.hautS },
      { p: [[-160, -330, 1], [-120, -292, 1], [-92, -318, 1], [-58, -262, 1], [-28, -318, 1], [30, -236, 1], [62, -318, 1], [104, -250, 1], [128, -300, 1], [160, -300, 1], [150, -420, 1], [-150, -420, 1]], farbe: F.hautS, alpha: .75 }] });
  // Glanz auf Stirn und Wange, Sommersprossen
  linie(G, [[-122, -150], [-112, -120], [-94, -98]], { b: 9, farbe: '#FBDDBF', spitz: .7, stufe: 4 });
  for (const [x, y, r] of [[-104, -146, 4], [-88, -134, 3.4], [-74, -147, 3.8], [-92, -156, 2.6], [-58, -136, 3], [46, -139, 3.6], [60, -150, 3], [70, -132, 3.8], [84, -146, 2.8], [34, -152, 2.6]])
    teil(k, oval(x, y, r, r * .85, 0, 12), { fertig: true, farbe: '#B56A41', ebene: E, kontur: 0 });
  // Hall-Mal: drei Klangringe, die vom tauben Ohr über die Wange laufen
  for (const [r, b] of [[30, 9], [52, 7.5], [74, 6]]) linie(G, Array.from({ length: 9 }, (_, i) => { const a = 1.9 + i / 8 * 1.55; return [158 + Math.cos(a) * r, -158 + Math.sin(a) * r * 1.15]; }), { b, farbe: F.mal, spitz: .8, stufe: 7 });
  // Nase: einmal gebrochen, kleiner Knick + Kerbe
  linie(G, [[13, -204], [6, -182], [17, -166], [20, -140], [26, -120], [10, -112]], { b: 7 }); linie(G, [[-12, -112], [-4, -108]], { b: 5 });
  teil(k, [[20, -160, 1], [40, -112, 1], [14, -108, 1]], { farbe: F.hautS, ebene: E, kontur: 0 }); linie(G, [[-4, -186], [22, -178]], { b: 4, farbe: F.mal });
  // Augen: offen / halb / zu
  const zust = { offen: gruppe(k), halb: gruppe(k), zu: gruppe(k) }, iris = [];
  for (const s of [-1, 1]) {
    const x = s * 68, X = d => x + s * d;
    const A = teil(zust.offen, [[X(-35), -178, 1], [X(-16), -199], [X(14), -205], [X(38), -191, 1], [X(20), -173], [X(-10), -170]], { farbe: '#FAF7F0', ebene: E, kontur: 0, flecken: [{ p: [[X(-44), -176], [X(-14), -204], [X(18), -208], [X(44), -190], [X(44), -225], [X(-44), -225]], farbe: '#BFC4C6' }] });
    const ig = gruppe(zust.offen); iris.push(ig);
    const st = { fertig: true, ebene: E, kontur: 0 };
    const I = (p, farbe) => { const T = teil(ig, p, { ...st, farbe }); ig.children.at(-1).material.stencilWrite = true; ig.children.at(-1).material.stencilRef = A.ref; ig.children.at(-1).material.stencilFunc = THREE.EqualStencilFunc; ig.children.at(-1).material.stencilZPass = THREE.KeepStencilOp; ig.children.at(-1).renderOrder = E * 1e6 + 6.5e5 + iris.length * 10 + ig.children.length; return T; };
    I(oval(x + 3, -189, 19, 20), '#12302F'); I(oval(x + 3, -188, 16, 17), F.auge); I(oval(x + 3, -184, 11, 9), '#6CCBC0'); I(oval(x + 3, -189, 7.5, 8.5), '#0b0b0d'); I(oval(x - 4, -196, 5, 5), '#ffffff');
    const L = { gr: zust.offen, ebene: E };
    linie(L, [[X(-40), -174], [X(-16), -200], [X(14), -207], [X(47), -190]], { b: 14, spitz: .75, stufe: 8 }); linie(L, [[X(34), -199], [X(56), -200]], { b: 7, stufe: 8 });
    linie(L, [[X(-14), -165], [X(10), -165], [X(26), -172]], { b: 4, farbe: '#7A3F24', stufe: 8 }); linie(L, [[X(-24), -216], [X(6), -223], [X(34), -213]], { b: 4, farbe: '#7A3F24', stufe: 8 });
    for (const [z, dy] of [['halb', 0], ['zu', 14]]) { const H = { gr: zust[z], ebene: E }; if (z === 'halb') teil(zust[z], [[X(-32), -178, 1], [X(38), -186, 1], [X(18), -170], [X(-10), -167]], { farbe: '#FAF7F0', ebene: E, kontur: 0 }), teil(zust[z], oval(x + 3, -178, 14, 8), { fertig: true, farbe: F.auge, ebene: E, kontur: 0 });
      linie(H, [[X(-38), -178 + dy * .3], [X(-10), -186 + dy * 1.4], [X(16), -188 + dy * 1.4], [X(46), -186 + dy * .5]], { b: 12, spitz: .75, stufe: 8 }); linie(H, [[X(-20), -212], [X(6), -218], [X(32), -210]], { b: 4, farbe: '#7A3F24', stufe: 8 }); }
  }
  // Brauen
  const br = [-1, 1].map(s => { const g = gruppe(k, s * 68, -240); linie({ gr: g, ebene: E }, s < 0 ? [[-46, 2], [-14, -14], [36, 8]] : [[-36, 2], [12, -20], [48, -8]], { b: 13, spitz: .8, stufe: 8 }); return g; });
  // Münder
  const m = {}; const neu = n => (m[n] = gruppe(k));
  { const g = neu('grinsen'), T = teil(g, [[-56, -80, 1], [0, -72], [68, -94, 1], [54, -58], [12, -38], [-32, -50]], { farbe: '#FCFAF4', ebene: E + .3, kontur: 8, flecken: [{ p: [[-60, -56], [0, -52], [60, -70], [60, -20], [-60, -20]], farbe: '#D5D8DC' }] });
    for (const [x, a] of [[-36, -78], [-18, -75], [26, -80], [43, -86]]) linie(T, [[x, a], [x + 1, a + 40]], { b: 2.6, farbe: '#8d9096' });
    teil(g, [[1, -76, 1], [10, -77, 1], [9, -56, 1], [2, -55, 1]], { farbe: '#3a1416', ebene: E + .3, kontur: 0 }); // Zahnlücke
    linie(T, [[-50, -61], [0, -53], [58, -74]], { b: 2.6, farbe: '#8d9096' }); linie(G, [[66, -106], [80, -92], [76, -76]], { b: 5 }); linie(G, [[-60, -92], [-68, -78]], { b: 5 }); linie(G, [[-12, -20], [10, -17], [26, -22]], { b: 4, farbe: '#7A3F24' }); }
  { const g = neu('zu'); linie({ gr: g, ebene: E + .3 }, [[-40, -66], [0, -62], [44, -74]], { b: 8, stufe: 8 }); }
  { const g = neu('offen'), T = teil(g, [[-40, -80, 1], [0, -84], [44, -84, 1], [36, -44], [0, -30], [-30, -42]], { farbe: '#5E1A1E', ebene: E + .3, kontur: 8, flecken: [{ p: [[-50, -96], [50, -96], [42, -70], [-38, -68]], farbe: '#FCFAF4' }, { p: oval(4, -34, 26, 14), farbe: '#D0635C' }] }); linie(T, [[4, -84], [4, -68]], { b: 7, farbe: '#3a1416' }); }
  // Haare vorn: vom Wind nach rechts geweht, spitze weiche Strähnen
  const hv = gruppe(k);
  const H = teil(hv, [[-156, -214, 1, .06], [-182, -330, 1, .1], [-232, -372, 1, .12], [-160, -404, 1, .12], [-186, -468, 1, .16], [-92, -458, 1, .12], [-82, -528, 1, .2], [22, -480, 1, .14], [76, -556, 1, .16], [118, -474, 1, .12], [214, -520, 1, .14], [196, -428, 1, .12], [298, -430, 1, .12], [206, -350, 1, .1], [278, -318, 1, .12], [164, -278, 1, .04], [156, -214, 1, .06], [138, -296, 1, .08],
    [118, -262, 1, .14], [84, -322, 1, .1], [46, -248, 1, .16], [-4, -326, 1, .1], [-42, -274, 1, .14], [-78, -330, 1, .08], [-112, -284, 1, .1], [-134, -318, 1, .06]], {
    farbe: F.haar, ebene: E + 2, kontur: w, schraffur: [34, 26], schraffAbstand: 13, schraffBreite: 4, schraffWinkel: -.5,
    flecken: [{ p: [[60, -330, 1, .1], [196, -520, 1], [320, -440, 1], [280, -240, 1], [130, -200, 1]], farbe: F.haarS, alpha: .8 }, { p: [[-160, -200, 1], [-134, -330, 1, .1], [-76, -352, 1], [0, -350, 1], [80, -346, 1], [150, -320, 1], [160, -200, 1]], farbe: F.haarS, alpha: .55 }] });
  for (const p of [[[-150, -330], [-170, -368], [-206, -376]], [[-122, -344], [-138, -410], [-168, -450]], [[-70, -350], [-84, -430], [-78, -500]], [[-20, -348], [-10, -420], [20, -462]], [[52, -350], [52, -440], [72, -520]], [[96, -350], [130, -430], [194, -496]], [[126, -330], [190, -390], [270, -420]], [[144, -300], [196, -320], [250, -316]]]) linie(H, p, { b: 6, farbe: '#7C3216' });
  // weiße Strähne
  teil(hv, [[-40, -276, 1, .12], [-72, -350, 1, .13], [-52, -440, 1, .1], [26, -474, 1, .06], [72, -548, 1, -.1], [44, -452, 1, -.16], [-14, -400, 1, -.12], [-16, -336, 1, -.08]], { farbe: F.straehne, ebene: E + 2, kontur: 0, schatten: [10, 4], schattenFarbe: '#C9C0B4', linien: [{ p: [[-40, -290], [-46, -360], [-24, -430], [36, -474]], b: 5, farbe: '#A79C8F' }] });
  linie(H, [[-40, -276], [-68, -326], [-68, -384], [-52, -440], [-16, -462], [26, -476], [70, -544]], { b: 6, farbe: '#7C3216', stufe: 8, spitz: .5 }); linie(H, [[-40, -276], [-20, -320], [-18, -376], [-10, -404], [20, -432], [44, -454], [70, -540]], { b: 6, farbe: '#7C3216', stufe: 8, spitz: .5 });
  linie(H, [[-140, -366], [-122, -402], [-94, -424]], { b: 11, farbe: '#F6A772', spitz: .5, stufe: 7 }); linie(H, [[96, -424], [120, -440]], { b: 10, farbe: '#F6A772', spitz: .5, stufe: 7 });
  const f = { k, hv, hh, br, iris };
  f.lider = v => { zust.offen.visible = v < .35; zust.halb.visible = v >= .35 && v < .75; zust.zu.visible = v >= .75; };
  f.mund = n => { for (const x in m) m[x].visible = x === n; };
  f.blick = (x, y) => iris.forEach(g => g.position.set(x, y, 0));
  f.lider(0); f.mund('grinsen'); return f;
}

function gloeckchen(gr, x, y, s, ebene) {
  const g = gruppe(gr, x, y, s); linie({ gr: g, ebene }, [[0, -9], [0, 2]], { b: 2.4, spitz: 0, stufe: 0 });
  const T = teil(g, [[-3, 0], [3, 0], [7, 6], [8, 15], [12, 20, 1], [-12, 20, 1], [-8, 15], [-7, 6]], { farbe: F.messing, ebene, kontur: 3, schatten: [4, 1], schattenFarbe: F.messingS }); linie(T, [[-4, 5], [-5, 14]], { b: 1.8, farbe: '#FFF1C4' });
  teil(g, oval(0, 22, 3, 3), { fertig: true, farbe: F.messingS, ebene: ebene - .1, kontur: 2.4 }); return g;
}

export function stimmgabel(gr, x, y, ebene) {
  const g = gruppe(gr, x, y);
  const Z = teil(g, [[-26, -345, 1], [-14, -345, 1], [-14, -215], [-8, -196], [0, -190], [8, -196], [14, -215], [14, -345, 1], [26, -345, 1], [26, -212], [20, -186], [7, -170], [6, -150, 1], [6, 372, 1], [-6, 372, 1], [-6, -150, 1], [-7, -170], [-20, -186], [-26, -212]], { farbe: F.messing, ebene, kontur: KW, schatten: [4, 0], schattenFarbe: F.messingS, schraffur: [6, 0], schraffAbstand: 5, schraffBreite: 1.2, schraffWinkel: .5 });
  linie(Z, [[-22.5, -338], [-22.5, -225], [-17, -196]], { b: 2.6, farbe: '#FFF3CB' }); linie(Z, [[17.5, -338], [17.5, -225]], { b: 2, farbe: '#FFF3CB' }); linie(Z, [[-3.4, -140], [-3.4, 360]], { b: 1.8, farbe: '#FFF3CB', spitz: .3 });
  for (const y0 of [-318, -306, -294]) { linie(Z, [[-26, y0], [-14, y0]], { b: 1.6, farbe: '#6B4511', spitz: 0 }); linie(Z, [[14, y0], [26, y0]], { b: 1.6, farbe: '#6B4511', spitz: 0 }); }
  teil(g, oval(0, -160, 11, 7), { fertig: true, farbe: '#C6742F', ebene: ebene + .1, kontur: 3, schatten: [3, 3] });
  const W = teil(g, [[-8, -112, 1], [8, -112, 1], [8.5, -8, 1], [-8.5, -8, 1]], { farbe: '#6E3B22', ebene: ebene + .1, kontur: 3.4, schatten: [4, 0] }); for (let i = 0; i < 9; i++) linie(W, [[-9, -104 + i * 11], [9, -98 + i * 11]], { b: 1.8 });
  teil(g, oval(0, 376, 10, 10), { fertig: true, farbe: '#C6742F', ebene: ebene + .1, kontur: 3.6, schatten: [4, 3] });
  return g;
}

export function erstelleJuro(eltern, { x = 540, y = 1050, s = 2, stab = true } = {}) {
  const fig = { g: gruppe(eltern, x, y, s) }, g = fig.g;
  // Boden-Schatten
  teil(g, oval(30, 384, 150, 11), { fertig: true, farbe: '#000000', ebene: .1, kontur: 0 }); g.children.at(-1).material.opacity = .16;
  const r = fig.rumpf = gruppe(g, 0, 0);
  // --- Schal-Enden wehen hinter dem Rücken nach rechts
  const s1 = fig.schal1 = gruppe(r, 34, -204), s2 = fig.schal2 = gruppe(r, 30, -196);
  teil(s2, [[0, -8, 1], [40, 4], [76, 0], [116, 22, 1], [104, 28, 1], [112, 42, 1], [70, 26], [34, 30], [0, 14, 1]], { farbe: F.schalS, ebene: .5, kontur: KW, schraffur: [3, 8], schraffAbstand: 5 });
  const S1 = teil(s1, [[0, -10, 1], [38, -16], [78, -34], [128, -30, 1], [118, -20, 1], [132, -10, 1], [116, -4, 1], [122, 6, 1], [82, -6], [42, 16], [0, 14, 1]], { farbe: F.schal, ebene: .6, kontur: KW, schatten: [3, 8], schattenFarbe: F.schalS });
  linie(S1, [[8, -2], [44, -4], [84, -20], [112, -20]], { b: 2, farbe: '#7C5210' }); for (const q of [0, 6]) linie(S1, [[100 + q, -36], [104 + q, -2]], { b: 2.6, farbe: '#C4502C', spitz: 0 });
  // --- Mantel hinten
  const mh = fig.mantelHinten = gruppe(r, 0, -20);
  const MH = teil(mh, [[-62, -166], [0, -196], [62, -166], [58, -90], [50, -10], [84, 90], [104, 196, 1], [62, 208], [20, 200], [-24, 210], [-96, 198, 1], [-80, 90], [-50, -10], [-58, -90]], { farbe: F.mantelS, ebene: 1, kontur: KW });
  for (const a of [-60, -22, 16, 58]) linie(MH, [[a * .5, 40], [a, 200]], { b: 2.2 });
  // --- Beine
  const bein = (sx) => {
    const b = gruppe(g, sx * 24, 10), a = sx < 0 ? 1 : -1; // Spreizung
    const X = v => sx * v;
    const T = teil(b, [[X(-22), -22, 1], [X(26), -24], [X(35), 20], [X(37), 80], [X(32), 150], [X(34), 200], [X(31), 250, 1], [X(1), 250, 1], [X(-2), 190], [X(-4), 140], [X(-14), 60], [X(-22), 22, 1]], { farbe: F.hose, ebene: 2, kontur: KW, schatten: [9, 2], schraffur: [14, 3], schraffAbstand: 5.5, schraffBreite: 1.4, randlicht: '#8B7668' });
    for (const p of [[[X(-10), 40], [X(10), 34], [X(26), 40]], [[X(0), 148], [X(16), 158], [X(30), 152]], [[X(2), 172], [X(14), 168], [X(30), 176]], [[X(-14), 20], [X(-2), 34]], [[X(6), 60], [X(12), 110], [X(10), 134]], [[X(4), 214], [X(18), 222], [X(30), 216]]]) linie(T, p, { b: 2 });
    // Knieflicken mit Naht
    if (sx > 0) { teil(b, [[2, 128, 1], [28, 126, 1], [30, 158, 1], [4, 160, 1]], { farbe: '#7A5A45', ebene: 2.1, kontur: 1.6, schatten: [4, 3] }); for (let i = 0; i < 5; i++) { linie({ gr: b, ebene: 2.2 }, [[5 + i * 5, 125], [5 + i * 5, 131]], { b: 1.2, farbe: '#E8D9B8', spitz: 0 }); linie({ gr: b, ebene: 2.2 }, [[6 + i * 5, 156], [6 + i * 5, 162]], { b: 1.2, farbe: '#E8D9B8', spitz: 0 }); } }
    // Stiefel: Schaft bis unters Knie, am Knöchel schmaler, runde Spitze, Absatz
    const st = teil(b, [[X(-5), 206, 1], [X(38), 204, 1], [X(38), 250], [X(31), 304], [X(33), 326], [X(50), 348], [X(54), 366], [X(50), 373, 1], [X(-3), 373, 1], [X(-5), 350], [X(1), 322], [X(0), 290], [X(-6), 250]], { farbe: F.stiefel, ebene: 3, kontur: KW, schatten: [8, 3], schattenFarbe: '#171213', randlicht: '#9A8579', randBreite: 2 });
    linie(st, [[X(-4), 364], [X(20), 361], [X(54), 363]], { b: 2.4, farbe: '#7d6a60' }); linie(st, [[X(26), 338], [X(40), 344], [X(50), 354]], { b: 1.8, farbe: '#7d6a60' });
    teil(b, [[X(-7), 202, 1], [X(40), 200, 1], [X(41), 216, 1], [X(-7), 218, 1]], { farbe: F.leder, ebene: 3.1, kontur: 3, schatten: [2, 6] });
    for (let i = 0; i < 6; i++) { const yy = 232 + i * 16, m = i === 5 ? 18 : 16; linie(st, [[X(m - 9), yy], [X(m + 9), yy + 8]], { b: 2.2, farbe: '#D9B98C', spitz: 0 }); linie(st, [[X(m + 9), yy], [X(m - 9), yy + 8]], { b: 2.2, farbe: '#D9B98C', spitz: 0 }); }
    return b;
  };
  fig.beinL = bein(-1); fig.beinR = bein(1);
  // --- Oberkörper: Haut, dann Leinenhemd mit offenem Ausschnitt
  const br = fig.brust = gruppe(r, 0, 0);
  const H = teil(br, [[-28, -240, 1], [28, -240, 1], [30, -212], [46, -196], [40, -120], [36, -40], [-36, -40], [-40, -120], [-46, -196], [-30, -212]], { farbe: F.haut, ebene: 4, kontur: KW, flecken: [{ p: [[-30, -226], [30, -226], [40, -192], [0, -180], [-40, -192]], farbe: F.hautS }] });
  linie(H, [[-4, -176], [-30, -184], [-46, -190]], { b: 2.4, farbe: '#7A3F24' }); linie(H, [[4, -176], [30, -184], [46, -190]], { b: 2.4, farbe: '#7A3F24' }); linie(H, [[0, -170], [1, -120]], { b: 2.4, farbe: '#7A3F24' });
  linie(H, [[-34, -130], [-18, -122], [-2, -126]], { b: 2.6, farbe: '#7A3F24' }); linie(H, [[34, -130], [18, -122], [3, -126]], { b: 2.6, farbe: '#7A3F24' }); 
  const LH = teil(br, [[-50, -206, 1], [-22, -190, 1], [-3, -104, 1], [3, -104, 1], [24, -190, 1], [50, -206, 1], [60, -120], [48, -30, 1], [-48, -30, 1], [-60, -120]], { farbe: F.hemd, ebene: 4.5, kontur: 3, schatten: [7, 3], schattenFarbe: '#C9BA9B', schraffFelder: [{ p: [[-44, -190, 1], [-22, -190, 1], [-30, -40, 1], [-50, -40, 1]], abstand: 6, b: 1.1 }] });
  for (const p of [[[-4, -102], [-6, -70], [-2, -34]], [[-28, -86], [-14, -74], [-6, -76]], [[26, -92], [12, -76], [4, -78]], [[-26, -52], [-12, -46], [0, -52]], [[24, -56], [12, -46]]]) linie(LH, p, { b: 1.8, farbe: '#6E5A3C' });
  for (const y0 of [-150, -134, -118]) { const d = (-104 - y0) * .24; linie({ gr: br, ebene: 4.6 }, [[-d - 2, y0], [d + 2, y0 + 7]], { b: 2, farbe: F.leder, spitz: 0 }); }
  // --- Gürtel, Schnalle, Tasche mit Markenzeichen, Glöckchen
  const G = teil(r, [[-49, -34, 1], [0, -29], [49, -34, 1], [50, -12, 1], [0, -7], [-50, -12, 1]], { farbe: F.leder, ebene: 5, kontur: 3.6, schatten: [2, 6], schraffur: [4, 9], schraffAbstand: 4.5, schraffBreite: 1.1 });
  linie(G, [[-46, -30], [0, -25], [46, -30]], { b: 1.4, farbe: '#D29A63' });
  teil(r, [[-13, -33, 1], [13, -33, 1], [13, -6, 1], [-13, -6, 1]], { farbe: F.messing, ebene: 5.2, kontur: 3, schatten: [4, 4], schattenFarbe: F.messingS }); teil(r, oval(0, -19.5, 6, 6), { fertig: true, farbe: '#6E3B22', ebene: 5.3, kontur: 2 });
  fig.glocken = [[-40, -2], [-28, 2], [-17, 1]].map(([a, b], i) => gloeckchen(r, a, b, [1, .85, .7][i], 7.2));
  const ta = fig.tasche = gruppe(r, 32, -8); const TA = teil(ta, [[-17, -4, 1], [21, -6, 1], [23, 28], [17, 36], [-14, 37], [-19, 30]], { farbe: F.leder, ebene: 7.2, kontur: 3.6, schatten: [4, 4], schraffur: [6, 6], schraffAbstand: 4.5, schraffBreite: 1 });
  linie(TA, [[-18, 6], [2, 11], [22, 4]], { b: 2 }); praegung(TA, 1.5, 22, 34, ['ani.verse', '22']);
  // --- Mantel vorn
  const vl = fig.mantelL = gruppe(r, -40, -30), vr = fig.mantelR = gruppe(r, 40, -30);
  const optM = { farbe: F.mantel, ebene: 6, kontur: KW, schatten: [10, 3], schattenFarbe: F.mantelS, schraffur: [16, 5], schraffAbstand: 5.5, schraffBreite: 1.5 };
  const VL = teil(vl, [[14, -186, 1], [-14, -176], [-34, -158], [-28, -100], [-11, -10], [-32, 70], [-60, 190, 1], [-34, 202], [2, 196, 1], [6, 100], [4, 0], [16, -60], [22, -110]], optM);
  const VR = teil(vr, [[-14, -186, 1], [14, -176], [34, -158], [28, -100], [11, -10], [36, 66], [78, 176, 1], [48, 198], [14, 200, 1], [4, 100], [-3, 0], [-14, -60], [-20, -110]], optM);
  for (const [T, s] of [[VL, 1], [VR, -1]]) {
    linie(T, s > 0 ? [[-2, 192], [2, 100], [0, 0], [12, -60], [17, -110], [0, -172]] : [[17, 196], [8, 100], [1, 0], [-10, -60], [-15, -110], [0, -172]], { b: 5, farbe: F.futter, spitz: .15 });
    linie(T, s > 0 ? [[-62, 182], [-34, 194], [2, 188]] : [[80, 168], [48, 190], [14, 192]], { b: 5, farbe: F.futter, spitz: 0 });
    for (const p of [[[-10, 0], [-22, 90], [-34, 170]], [[-6, 40], [-10, 120], [-14, 176]], [[-14, -20], [-2, -8], [6, -12]], [[-18, -40], [-4, -26]], [[-20, -92], [-6, -76], [6, -82]]]) linie(T, p.map(q => [q[0] * s + (s < 0 && q[1] > 60 ? 6 : 0), q[1]]), { b: 2.4 });
  }
  linie(VL, [[-28, -150], [-23, -100], [-13, -40]], { b: 3, farbe: '#5FB3B0', spitz: .9 }); linie(VL, [[-22, 60], [-40, 130]], { b: 3, farbe: '#5FB3B0' });
  // --- Kragen + Schalwickel
  for (const s of [-1, 1]) teil(r, [[s * 22, -220, 1], [s * 46, -214], [s * 56, -196, 1], [s * 32, -166, 1], [s * 20, -186]], { farbe: F.mantel, ebene: 7.4, kontur: 3.6, schatten: s > 0 ? [5, 3] : [2, 4], schattenFarbe: F.mantelS });
  const W = teil(r, [[-42, -226], [-20, -238], [20, -238], [44, -226], [50, -208], [34, -194], [0, -186], [-34, -194], [-50, -208]], { farbe: F.schal, ebene: 7.6, kontur: KW, schatten: [6, 7], schattenFarbe: F.schalS, schraffur: [10, 9], schraffAbstand: 5, schraffBreite: 1.3 });
  for (const p of [[[-46, -212], [-10, -200], [30, -204], [48, -214]], [[-34, -224], [0, -212], [36, -220]], [[-20, -196], [6, -192], [28, -198]]]) linie(W, p, { b: 2.2, farbe: '#7C5210' });
  // --- Arme
  const arm = (s) => {
    const a = gruppe(r, s * 62, -178), e = gruppe(a, 0, 82), h = gruppe(e, 0, 71, 1.16), eb = s < 0 ? 9 : 11, X = v => s * v;
    const O = teil(a, [[X(-14), -10], [X(2), -20], [X(17), -10], [X(22), 14], [X(20), 44], [X(17), 78], [X(-15), 80], [X(-19), 44], [X(-17), 14]], { farbe: F.mantel, ebene: eb, kontur: KW, schatten: [9, 2], schattenFarbe: F.mantelS, schraffur: [14, 3], schraffAbstand: 5.5, schraffBreite: 1.4 });
    for (const p of [[[X(-15), 20], [X(-6), 34], [X(-4), 50]], [[X(16), 24], [X(8), 40]], [[X(-14), 62], [X(0), 56], [X(14), 62]], [[X(-10), 2], [X(-2), 14]]]) linie(O, p, { b: 2.2 });
    linie(O, s < 0 ? [[-15, 0], [-17, 24], [-14, 48]] : [[-9, -6], [-12, 14]], { b: 3, farbe: '#5FB3B0' });
    const U = teil(e, [[X(-12), -8], [X(13), -8], [X(18), 12], [X(15), 34], [X(9), 66], [X(8), 78, 1], [X(-8), 78, 1], [X(-9), 60], [X(-15), 30], [X(-15), 8]], { farbe: F.haut, ebene: eb - .4, kontur: KW, schatten: [6, 1], schattenFarbe: F.hautS, schraffur: [9, 1], schraffAbstand: 4.6, schraffBreite: 1.2 });
    linie(U, [[X(-6), 6], [X(-4), 26], [X(-7), 40]], { b: 1.8, farbe: '#7A3F24' }); linie(U, [[X(4), 10], [X(6), 30]], { b: 1.6, farbe: '#7A3F24' });
    // Leinenbandage am Unterarm
    const B = teil(e, [[X(-13), 38, 1], [X(14), 36, 1], [X(9.5), 70, 1], [X(-9.5), 70, 1]], { farbe: F.hemd, ebene: eb - .3, kontur: 3, schatten: [5, 1], schattenFarbe: '#C9BA9B' }); for (let i = 0; i < 5; i++) linie(B, [[-14, 42 + i * 7], [14, 37 + i * 7]], { b: 1.6, farbe: '#6E5A3C', spitz: .3 });
    // Umschlag mit Futterfarbe
    const C = teil(e, [[X(-19), -14, 1], [X(20), -15, 1], [X(22), 3], [X(0), 8], [X(-20), 4]], { farbe: F.futter, ebene: eb + .1, kontur: 3.8, schatten: [6, 3] }); linie(C, [[X(-19), -5], [X(0), -1], [X(21), -6]], { b: 1.8 });
    return { a, e, h };
  };
  const L = arm(-1), R = arm(1); fig.armL = L; fig.armR = R;
  // Hand links im Bild: locker hängend
  { const h = L.h, eb = 9.4; for (const [x0, l, w, d] of [[-9, 20, .12, 6.4], [-3.4, 23, .06, 6.8], [2.8, 22, 0, 6.8], [8.4, 18, -.08, 6]]) finger(h, x0, 20, l, d, w, eb, false, .16);
    const P = teil(h, [[-8.5, -2, 1], [8.5, -2, 1], [13, 10], [12, 25], [0, 28], [-12, 25], [-12, 10]], { farbe: F.haut, ebene: eb + .1, kontur: 3.2, schatten: [4, 2], schattenFarbe: F.hautS });
    for (const x0 of [-8, -2.6, 3, 8.4]) linie(P, [[x0 - 2, 23], [x0, 20], [x0 + 2, 23]], { b: 1.3, farbe: '#7A3F24' }); linie(P, [[-4, 6], [-5, 17]], { b: 1, farbe: '#B27950' }); linie(P, [[1.5, 6], [2, 17]], { b: 1, farbe: '#B27950' }); finger(h, 9, 7, 21, 7.6, -.32, eb + .2, false, .1); }
  // Hand rechts im Bild: umschließt den Stab
  fig.griff = gruppe(R.h, 0, 14); { const h = fig.griff, eb = 11.4; h.rotation.z = 0;
    const P = teil(h, [[-17, -16], [-5, -17], [5, -13], [5, 14], [-6, 17], [-17, 12], [-20, 0]], { farbe: F.haut, ebene: 9.6, kontur: 3.2, schatten: [2, 5], schattenFarbe: F.hautS });
    for (let i = 0; i < 4; i++) { const yy = -13.5 + i * 8.4, T = teil(h, [[-10, yy - 4.2], [6, yy - 4.4], [13, yy - 3], [14.5, yy + 1], [12, yy + 4], [2, yy + 4.4], [-10, yy + 4]], { farbe: F.haut, ebene: eb, kontur: 2.3, schatten: [1, 2.2], schattenFarbe: F.hautS }); linie(T, [[-1, yy - 3], [0, yy + 2]], { b: 1.1, farbe: '#7A3F24' }); }
    teil(h, [[-12, -18], [-2, -27], [8, -26], [10, -20], [0, -17], [-6, -11]], { farbe: F.haut, ebene: eb + .1, kontur: 2.4, schatten: [1, 2], schattenFarbe: F.hautS }); teil(h, [[2, -25.5], [8, -24.5], [8.4, -21], [3, -21]], { farbe: '#F8DCC4', ebene: eb + .1, kontur: 0 }); }
  if (stab) fig.stab = stimmgabel(r, 0, 0, 10);
  fig.kopf = kopf(r);
  // --- Bewegung
  fig.pose = { aL: .16, eL: -.1, aR: -.5, eR: -.42 };
  fig.aktualisiere = (t, wind = 1) => {
    const A = Math.sin(t * 2.0944), w = q => Math.sin(t * 3.4 - q) * .5 + Math.sin(t * 5.3 - q * 1.7) * .25;
    fig.brust.position.y = r.position.y = A * 1.1; fig.brust.position.y = 0; g.children[0].position.y = 0;
    L.a.rotation.z = fig.pose.aL + A * .012; L.e.rotation.z = fig.pose.eL + A * .014; L.h.rotation.z = -.05 + A * .02; R.a.rotation.z = fig.pose.aR; R.e.rotation.z = fig.pose.eR;
    const o = new THREE.Vector3(0, 14, 0); R.h.updateWorldMatrix(true, false); r.updateWorldMatrix(true, false); o.applyMatrix4(R.h.matrixWorld).applyMatrix4(r.matrixWorld.clone().invert());
    if (fig.stab) { fig.stab.position.set(o.x, -r.position.y, 0); } fig.griff.rotation.z = -(R.a.rotation.z + R.e.rotation.z);
    fig.kopf.k.rotation.z = Math.sin(t * 1.1) * .018 * wind; fig.kopf.k.position.y = -224 + A * .7;
    fig.kopf.hv.rotation.z = w(0) * .02 * wind; fig.kopf.hh.rotation.z = w(.6) * .035 * wind;
    s1.rotation.z = w(.2) * .12 * wind; s1.scale.y = 1 + w(1.4) * .14 * wind; s2.rotation.z = w(1.1) * .13 * wind; s2.scale.x = 1 + w(2) * .05 * wind;
    mh.rotation.z = w(.5) * .02 * wind; vl.rotation.z = w(.9) * .018 * wind; vr.rotation.z = -.02 * wind + w(.3) * .026 * wind;
    fig.glocken.forEach((q, i) => q.rotation.z = w(i * .8) * .16 * wind); fig.tasche.rotation.z = w(1.6) * .03 * wind;
    const bl = t % 3.4; fig.kopf.lider(bl > 2.9 && bl < 3.1 ? (Math.abs(bl - 3) < .045 ? 1 : .5) : 0);
  };
  fig.aktualisiere(0); return fig;
}
