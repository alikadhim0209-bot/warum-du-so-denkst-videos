// Horror-Baukasten: Figur + Ort + Stil + Gesicht + Haltung frei mischen
import * as M from './maschine.js'; import { baueWelt } from './welten.js'; import { PAARE, LOOKS, HAENGEN } from './paare.js';
const { THREE } = M, $ = (i) => document.getElementById(i), sin = Math.sin;
const FIGUR = ['Der Nachbar', 'Die Nachtschwester', 'Der Hausmeister', 'Das Regenmädchen', 'Der Tankwart', 'Die Gesichtslose', 'Der Schaffner', 'Die Braut', 'Der Clown', 'Die Oma', 'Der Ertrunkene', 'Der Lange', 'Die Puppe', 'Der Chirurg', 'Der Hotelpage', 'Der Verängstigte', 'Die Lehrerin', 'Die Vogelscheuche', 'Der Schlafwandler', 'Die Kassiererin'];
const ORT = ['Treppenhaus', 'Krankenhausflur', 'Heizungskeller', 'Bushaltestelle', 'Tankstelle', 'U-Bahn', 'Nachtzug', 'Friedhof', 'Rummelplatz', 'Wohnzimmer', 'Steg am See', 'Wald', 'Dachboden', 'OP-Saal', 'Hotelflur', 'Jugendzimmer', 'Klassenzimmer', 'Maisfeld', 'Badezimmer', 'Supermarkt'];
const GESICHT = [['Typisch', null], ['Ruhig', {}], ['Lächeln', { grinsen: .6 }], ['Zu breites Grinsen', { grinsen: 1.05, zaehne: .7, weit: .8 }], ['Angst', { angst: 1, weit: .9, offen: .3 }], ['Wut', { wut: 1, schmal: .3 }], ['Traurig', { traurig: 1, angst: .4 }], ['Schrei', { schrei: 1, weit: 1, angst: .6 }], ['Zähne zeigen', { zaehne: 1, wut: .6 }], ['Starrer Blick', { weit: 1 }], ['Augen zu', { blinzeln: 1 }]];
const von = (f) => PAARE.find((p) => p.f === f).pose;
const HALTUNG = [['Typisch', null], ['Arme hängen', HAENGEN], ['Kopf schief', von('klara')], ['Greift nach dir', von('schlafwandler')], ['Arme verschränkt', von('jonas')], ['Hände gefaltet', von('braut')], ['Zeigt nach oben', von('lehmann')], ['Hand auf der Brust', von('schaffner')], ['Arme ausgebreitet', von('sackmann')], ['Gebeugt', { ...HAENGEN, Spine: [14, 0, 0], Spine1: [12, 0, 0], Neck: [-6, 0, 8], Head: [-8, 0, 12] }]];
const AUGEN = [1.64, 1.69, 1.8, 1.28, 1.99, 1.74, 2.36, 1.66, 1.67, 1.37, 1.69, 2.73, 1.23, 1.95, 1.55, 1.56, 1.9, 2.16, 1.65, 1.55];   // Augenhoehe je Figur in Metern
const LK = PAARE.map((p) => p.l), TABS = [['f', 'Figur'], ['o', 'Ort'], ['l', 'Stil'], ['m', 'Gesicht'], ['h', 'Haltung']], ANZ = { f: 20, o: 20, l: 20, m: GESICHT.length, h: HALTUNG.length };
let z = { f: 0, o: 0, l: 0, m: 0, h: 0 }, tab = 'f'; const heil = (s) => { for (const k in ANZ) if (Number.isInteger(s?.[k]) && s[k] >= 0 && s[k] < ANZ[k]) z[k] = s[k]; };
try { heil(JSON.parse(localStorage.getItem('baukasten'))); } catch { }
const name = { f: (i) => FIGUR[i], o: (i) => ORT[i], l: (i) => LOOKS[LK[i]].name, m: (i) => GESICHT[i][0], h: (i) => HALTUNG[i][0] };

// ---- Bedienung
const nav = document.querySelector('nav'), wahl = $('wahl');
nav.innerHTML = TABS.map(([k, t]) => `<button role="tab" id="tab-${k}" data-k="${k}">${t}</button>`).join('');
function liste() {
  nav.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', b.dataset.k === tab)); const bilder = 'fol'.includes(tab);
  wahl.innerHTML = Array.from({ length: ANZ[tab] }, (_, i) => `<button data-i="${i}" id="w-${tab}-${i}" class="${bilder ? '' : 'text'}">${bilder ? `<b style="background-image:url(./bilder/wahl-${tab}.jpg);background-position:${(i % 5) * 25}% ${Math.floor(i / 5) * 100 / 3}%"></b>` : ''}<span>${name[tab](i)}</span></button>`).join(''); mark(true);
}
function mark(hin) { wahl.querySelectorAll('button').forEach((b) => { const an = +b.dataset.i === z[tab]; b.setAttribute('aria-pressed', an); if (an && hin) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }); $('jetzt').textContent = `${name.f(z.f)}, ${name.o(z.o)}, ${name.l(z.l)}`; }
nav.onclick = (e) => { const b = e.target.closest('button'); if (b) { tab = b.dataset.k; liste(); } };
nav.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const i = TABS.findIndex((t) => t[0] === tab); tab = TABS[(i + d + 5) % 5][0]; liste(); $('tab-' + tab).focus(); } };
wahl.onclick = (e) => { const b = e.target.closest('button'); if (b) setze({ [tab]: +b.dataset.i }); };
$('zufall').onclick = () => { const r = (n) => Math.floor(Math.random() * n); setze({ f: r(20), o: r(20), l: r(20), m: r(ANZ.m), h: r(ANZ.h) }, true); };
$('passend').onclick = () => setze({ o: z.f, l: z.f, m: 0, h: 0 }, true);
function setze(neu, heim) { const alt = z; z = { ...z, ...neu }; try { localStorage.setItem('baukasten', JSON.stringify(z)); } catch { } if (heim || alt.f !== z.f || alt.o !== z.o) heimwaerts(); mark(!!heim); bauen(); }

// ---- Buehne
const buehne = $('buehne'), txt = document.querySelector('#warten span'), balken = document.querySelector('#warten i'); let ma, welt = null, ort = -1, fig = null, figNr = -1, lauf = 0, guete = 1, stil = -1; const kam = new THREE.PerspectiveCamera(40, 1, .1, 120), vorrat = new Map(), sicht = { g: 0, n: 0, zoom: 1 }; let ziel = null, hart = []; const strahl = new THREE.Raycaster();
const heimwaerts = () => Object.assign(sicht, { g: 0, n: 0, zoom: 1 });
try { ma = new M.Maschine($('c'), { w: 540, h: 960 }); } catch { txt.textContent = 'Dieses Gerät kann hier leider kein 3D anzeigen.'; }
function groesse() { if (!ma) return; const b = buehne.getBoundingClientRect(); if (b.width < 2) return; const d = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, Math.sqrt(1.5e6 / (b.width * b.height * d * d))) * d * guete; ma.groesse(Math.max(2, Math.round(b.width * k)), Math.max(2, Math.round(b.height * k))); kam.aspect = b.width / b.height; offen = true; }
let offen = true; const ro = new ResizeObserver(groesse); ro.observe(buehne);
async function hole(nr) {
  if (vorrat.has(nr)) { const f = vorrat.get(nr); vorrat.delete(nr); vorrat.set(nr, f); return f; }
  const a = await fetch(`./modelle/${PAARE[nr].f}.glb`); if (!a.ok) throw Error(a.status); const l = a.body.getReader(), teile = []; let n = 0;
  for (;;) { const { done, value } = await l.read(); if (done) break; teile.push(value); n += value.length; balken.style.width = Math.min(96, n / 26000) + '%'; txt.textContent = `${FIGUR[nr]} kommt … ${(n / 1e6).toFixed(1).replace('.', ',')} MB`; }
  const f = await M.ladeFigur('', await new Blob(teile).arrayBuffer()); vorrat.set(nr, f); if (vorrat.size > 4) { const [k, w] = vorrat.entries().next().value; vorrat.delete(k); if (w !== fig) weg(w.obj); } return f;
}
const weg = (o) => o.traverse((m) => { m.geometry?.dispose(); for (const q of [m.material].flat()) if (q) { q.map?.dispose(); q.dispose(); } if (m.isLight) m.shadow?.map?.dispose(); });
async function bauen() {
  if (!ma) return; const nr = ++lauf; let f = fig;
  if (figNr !== z.f) { $('warten').hidden = false; try { f = await hole(z.f); } catch { if (nr === lauf) txt.textContent = 'Die Figur konnte nicht geladen werden. Bitte noch einmal antippen.'; return; } if (nr !== lauf) return; }
  $('warten').hidden = true; if (ort !== z.o) { const alt = welt; if (fig) fig.obj.removeFromParent(); welt = baueWelt(PAARE[z.o].o); if (alt) weg(alt.s); ort = z.o; }
  if (fig && fig !== f) fig.obj.removeFromParent(); fig = f; figNr = z.f; welt.s.add(f.obj);
  if (stil !== z.l) { const { name: _, ...l } = LOOKS[LK[z.l]]; ma.look(l); stil = z.l; }
  // Kamera des Ortes, an die Groesse der Figur angepasst
  const DRAUSSEN = [3, 4, 7, 8, 10, 11, 17], mass = DRAUSSEN.includes(z.o) ? 1 : Math.min(1, 2.38 / (f.info.hoehe || 1.8)); f.obj.scale.setScalar(mass); f.obj.updateMatrixWorld(true);
  const c = PAARE[z.o].cam, h = AUGEN[z.f] * mass, hP = AUGEN[z.o], k = Math.max(.72, Math.min(1.3, h / hP)), p = [c.p[0] * k, c.p[1] * h / hP, c.p[2] * k], q = [c.z[0] * k, c.z[1] * h / hP, c.z[2]];
  hart = []; welt.s.updateMatrixWorld(true); welt.s.traverse((o) => { let e = o; while (e && e !== f.obj) e = e.parent; if (!e && o.isMesh && !['glas', 'licht'].includes(o.material.userData?.art) && !o.material.transparent) hart.push(o); });
  ziel = { q: new THREE.Vector3(...q), p: new THREE.Vector3(...p), fov: c.fov }; offen = true;
}
const kopf = new THREE.Vector3(), ruhig = matchMedia('(prefers-reduced-motion: reduce)');
function bildAn(t) {
  const P = z.h ? HALTUNG[z.h][1] : PAARE[z.f].pose, m = { ...(z.m ? GESICHT[z.m][1] : PAARE[z.f].mimik) }, r = ruhig.matches ? 0 : 1, p = { ...P }, plus = (k, v) => (p[k] = (p[k] || [0, 0, 0]).map((x, i) => x + v[i] * r));
  plus('Spine1', [sin(t * 1.5) * .8, 0, sin(t * .5) * .5]); plus('Head', [sin(t * .7) * 1.4, sin(t * .43) * 2.4, sin(t * .31) * 1.8]); for (const s of ['Left', 'Right']) plus(s + 'Arm', [sin(t * 1.5 + .6) * .7, 0, 0]);
  // Kamera um die Figur
  const v = ziel.p.clone().sub(ziel.q).multiplyScalar(sicht.zoom).applyAxisAngle(new THREE.Vector3(0, 1, 0), sicht.g); v.y += sicht.n * v.length(); if (sicht.g || sicht.n || sicht.zoom > 1) { const l = v.length(); strahl.set(ziel.q, v.clone().normalize()); strahl.near = .35; strahl.far = l; const t = strahl.intersectObjects(hart, false)[0]; if (t) v.setLength(Math.max(.55, t.distance - .22)); }   // Kamera bleibt vor Waenden
  kam.position.copy(ziel.q).add(v); kam.position.y = Math.max(.12, kam.position.y); kam.fov = ziel.fov; kam.lookAt(ziel.q); kam.updateProjectionMatrix();
  fig.pose(p); const H = fig.knochen.Head; if (H) { H.updateWorldMatrix(true, false); kopf.copy(kam.position); H.worldToLocal(kopf); kopf.y -= .06; const g = Math.max(-24, Math.min(24, Math.atan2(kopf.x, kopf.z) * 57.3)), hh = Math.max(-14, Math.min(14, Math.atan2(kopf.y, Math.hypot(kopf.x, kopf.z)) * 57.3)); if (kopf.z > 0) for (const a of ['Auge_L', 'Auge_R']) if (fig.knochen[a]) fig.drehe(a, -hh, g, 0); }
  const b = t % 4.3; if (r && !m.blinzeln && b < .17) m.blinzeln = 1 - Math.abs(b - .085) / .085; fig.mimik(m); welt.zeit(t);
}
let vor = 0, summe = 0, zahl = 0;
function schleife(ms) {
  requestAnimationFrame(schleife); if (!ma || !ziel || !fig || document.hidden) return; if (ruhig.matches && !offen) return; const d = ms - vor; if (d < 30) return; vor = ms; offen = false; bildAn(ms / 1000); ma.zeichne(welt.s, kam, ruhig.matches ? 1.3 : ms / 1000);
  if (d < 1500) { summe += d; if (++zahl === 24) { const s = summe / 24; summe = zahl = 0; if (s > 62 && guete > .45) { guete *= .8; groesse(); } } }
}
requestAnimationFrame(schleife);
// ---- Drehen und Zoomen
const finger = new Map(); let weite = 0;
buehne.onpointerdown = (e) => { buehne.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); weite = 0; };
buehne.onpointermove = (e) => { const a = finger.get(e.pointerId); if (!a) return; const n = [e.clientX, e.clientY]; finger.set(e.pointerId, n); offen = true;
  if (finger.size === 1) { sicht.g = Math.max(-1.1, Math.min(1.1, sicht.g - (n[0] - a[0]) * .006)); sicht.n = Math.max(-.3, Math.min(.45, sicht.n + (n[1] - a[1]) * .003)); } else { const [p, q] = [...finger.values()], w = Math.hypot(p[0] - q[0], p[1] - q[1]); if (weite) zoom(weite / w); weite = w; } };
buehne.onpointerup = buehne.onpointercancel = (e) => { finger.delete(e.pointerId); weite = 0; };
const zoom = (k) => { sicht.zoom = Math.max(.36, Math.min(1.35, sicht.zoom * k)); offen = true; };
buehne.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
$('c').addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('warten').hidden = false; txt.textContent = 'Die 3D-Ansicht wurde angehalten. Bitte die Seite neu laden.'; });
// ---- Bild speichern (nur wo Claude Downloads erlaubt)
(async () => { const dl = await window.claude?.use?.('downloads'); if (!dl || !ma) return; const b = $('bild'); b.hidden = false; b.onclick = async () => {
  if (!fig) return; b.disabled = true; const a = kam.aspect; let blob; try { ma.groesse(1080, 1920); kam.aspect = 1080 / 1920; const t = performance.now() / 1000; bildAn(t); ma.zeichne(welt.s, kam, t); blob = await new Promise((r) => $('c').toBlob(r, 'image/png')); } finally { kam.aspect = a; groesse(); }
  try { await dl.save({ filename: `${PAARE[z.f].f}-${PAARE[z.o].o}-${LK[z.l]}.png`, data: blob }); b.textContent = 'Gespeichert'; } catch { b.textContent = 'Nicht gespeichert'; } b.disabled = false; setTimeout(() => (b.textContent = 'Bild speichern'), 2200); }; })();
const start = (s) => { heil(s?.z); if (s?.tab in name) tab = s.tab; liste(); bauen(); window.fertig = () => !!(fig && ziel); };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ z, tab })); hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
