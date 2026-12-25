// buehne.js – Renderer, Szene, Kamera 9:16, Farbraum, Schatten.
// Registriert window.zeichneBild(n) fuer render.mjs (Bild fuer Bild, deterministisch).
import * as THREE from 'three';
import { FPS, bildZuZeit } from './zeit.js';

const params = new URLSearchParams(location.search);

/**
 * erstelleBuehne({ breite, hoehe, fov, hintergrund })
 * URL-Parameter: ?vorschau=1 -> halbe Aufloesung; ?render=1 -> keine Live-Schleife.
 * Visual Quality Engine (12.12.2026, opt-in): ?qualitaet=PREVIEW|STANDARD|HIGH|CINEMATIC oder opt.qualitaet.
 *   Ohne beides wird visual_quality.js nicht geladen und alles bleibt exakt wie vorher. Anleitung: LIESMICH.md.
 */
export function erstelleBuehne(opt = {}) {
  const vorschau = params.get('vorschau') === '1' || opt.vorschau === true;
  const qWunsch = params.get('qualitaet') ?? opt.qualitaet ?? null;
  const qualitaet = qWunsch && !/^(aus|0|off|nein)$/i.test(qWunsch) ? String(qWunsch).toUpperCase() : null;
  const faktor = vorschau ? 0.5 : 1;
  const breite = Math.round((opt.breite ?? 1080) * faktor);
  const hoehe = Math.round((opt.hoehe ?? 1920) * faktor);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true, // noetig fuer toDataURL nach dem Rendern
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(1);
  renderer.setSize(breite, hoehe, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opt.belichtung ?? 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // r187: PCFSoft entfernt, PCF ist weich (shadow.radius)
  renderer.shadowMap.autoUpdate = true;
  document.body.style.margin = '0';
  document.body.style.background = '#111';
  renderer.domElement.style.height = '100vh';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.margin = '0 auto';
  document.body.appendChild(renderer.domElement);

  const szene = new THREE.Scene();
  szene.background = new THREE.Color(opt.hintergrund ?? 0x9cc7e8);

  const kamera = new THREE.PerspectiveCamera(opt.fov ?? 40, breite / hoehe, 0.05, 2000);
  kamera.position.set(0, 1.6, 6);

  const gl = renderer.getContext();
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unbekannt';

  const buehne = {
    THREE, renderer, szene, kamera, breite, hoehe, vorschau, faktor, fps: FPS, gpu,
    _fn: null,
    qualitaet, vq: null,
    /** Visual Quality Engine laden (nur wenn qualitaet gesetzt, sonst null). Liefert die Engine (vq.welt, vq.fokus …). */
    qualitaetLaden() {
      if (!qualitaet) return Promise.resolve(null);
      this._vqLaden ??= import('./visual_quality.js')
        .then((m) => m.aktiviereQualitaet(this, { profil: qualitaet, v2: opt.vq2 ?? null }))
        .then((vq) => (this.vq = vq));
      return this._vqLaden;
    },
    /** fn(t, n) wird pro Bild vor dem Rendern aufgerufen. */
    registriere(fn) {
      this._fn = fn;
      window.zeichneBild = async (n) => {
        const t = bildZuZeit(n, FPS);
        await this._fn(t, n);
        if (this.vq) this.vq.render(szene, kamera, n);
        else renderer.render(szene, kamera);
        return true;
      };
      window.bildInfo = { breite, hoehe, fps: FPS, gpu, vorschau };
      if (qualitaet) {
        window.bildInfo.qualitaet = qualitaet;
        window.bereit = false;
        this.qualitaetLaden().then((vq) => {
          vq.bereiteSzene(szene); // Aufnahmen mit dem Zustand direkt nach dem Aufbau
          window.bereit = true;
          if (params.get('render') !== '1') this._live();
        }).catch((e) => console.error('[VQ] ' + (e?.stack || e)));
        return;
      }
      window.bereit = true;
      if (params.get('render') !== '1') this._live();
    },
    // Nur zum Anschauen im normalen Browser (nicht beim Rendern).
    _live() {
      const start = performance.now();
      const dauer = Number(params.get('sekunden') ?? 5);
      const schleife = () => {
        const t = ((performance.now() - start) / 1000) % dauer;
        window.zeichneBild(Math.floor(t * FPS));
        requestAnimationFrame(schleife);
      };
      requestAnimationFrame(schleife);
    },
  };
  return buehne;
}

// Alle Meshes einer Gruppe werfen/empfangen Schatten.
export function schattenAn(obj, werfen = true, empfangen = true) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = werfen;
      o.receiveShadow = empfangen;
    }
  });
  return obj;
}
