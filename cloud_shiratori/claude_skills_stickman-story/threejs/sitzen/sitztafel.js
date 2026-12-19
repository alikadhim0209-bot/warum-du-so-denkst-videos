// Sitztafel (geknickt) – Alis Standard für JEDE sitzende 2D-Figur auf Bank, Stuhl, Sofa, Mauer … (Ali 12.12., rost01 v3 „perfekt“)
// Original: stickman-studio\productions\rost01\voll\three\film.js (knickGeo/setzeKnick), Python-Gegenstück: pipeline\studio\sitzen\sitz_knick.py
// Idee: die Figur-Tafel wird nicht flach vor die Sitzkante gestellt, sondern in 5 Bildzeilen gefaltet:
//   Füße/Unterschenkel senkrecht knapp VOR der Sitzkante, Oberschenkel waagrecht AUF der Sitzfläche, Rumpf senkrecht VOR der Lehne.
// So kreuzt kein Körperteil Sitz, Latten oder Lehne – aus jeder Kamerahöhe.
// Bildmaßstab der Figuren-PNG (1200×1600): 560 px = 1 m, Fußpunkt bei y = 1470 px (ggf. anpassen: PX_M, FUSS_PX, BILD_W, BILD_H).
import * as THREE from 'three';

export const PX_M = 560, FUSS_PX = 1470, BILD_W = 1200, BILD_H = 1600;

export function knickGeo() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(30), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(20), 2));
  const idx = []; for (let r = 0; r < 4; r++) { const a = r * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  g.setIndex(idx); return g;
}

// g: knickGeo(); q: [x, y, boden-z] der Figur; kn: aus sitz_knick.py {fy, kz, hy, hz, hi, ki}; zur: Drehung zur Kamera (rad)
// Weltachsen wie im Studio: z = oben, y = Tiefe (von der Kamera weg).
export function setzeKnick(g, q, kn, zur) {
  const rx = Math.cos(zur), ry = Math.sin(zur), L = (BILD_W / 2) / PX_M;
  const top = FUSS_PX / PX_M, unten = -(BILD_H - FUSS_PX) / PX_M;
  const z0 = q[2] || 0;
  const Z = [[unten, kn.fy, unten], [0, kn.fy, 0], [kn.ki, kn.fy, kn.kz], [kn.hi, kn.hy, kn.hz], [top, kn.hy, kn.hz + (top - kn.hi)]];
  const P = g.attributes.position.array, U = g.attributes.uv.array;
  Z.forEach(([h, y, z], r) => {
    for (let c = 0; c < 2; c++) {
      const sx = c ? L : -L, k = r * 2 + c;
      P[k * 3] = q[0] + rx * sx; P[k * 3 + 1] = y + ry * sx; P[k * 3 + 2] = z0 + z;
      U[k * 2] = c; U[k * 2 + 1] = ((BILD_H - FUSS_PX) + PX_M * h) / BILD_H;
    }
  });
  g.attributes.position.needsUpdate = true; g.attributes.uv.needsUpdate = true; g.computeBoundingSphere();
}
// Einbau: Mesh mit knickGeo() und Figuren-Textur (alphaTest .4, DoubleSide); Position/Rotation des Meshes = 0, alles steckt in der Geometrie.
// Schattenwerfer mit derselben Geometrie; Kontaktschatten unter den Füßen bei y = kn.fy.
