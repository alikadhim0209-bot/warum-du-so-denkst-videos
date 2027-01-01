// Folge "moewe": gemeinsame Bausteine an einer Stelle
import * as THREE from 'three';
export { THREE }; export { canvasTex, newId, mesh, mat, rng } from './engine.js';
import { Kamera, klemm } from './folge.js'; import { fliege as fl } from './fahrten.js';
export { klemm, weich, stoss, misch, Kamera, spur, zitter } from './folge.js';
export { tafel, Bau, tusche, vielfach } from './aussen_bau.js';
export { Figur, LOOKS, variante, redet, mische, posenspur, SCHRITT } from './figur.js';
export { effekt } from './effekte.js';
export const V = THREE.Vector3;
export const licht = (o, st, x = {}) => ({ ton: '#ffffff', seite: -1, stufe: { sat: o.look.sat, con: o.look.con, lift: o.look.lift }, ...x });
export const schnitte = (cam, L, t, o = { wackeln: 0.007 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; fl(cam, L[i][1], t, { ...o, ...(L[i][2] || {}) }); return i; };
export const haken = (ctx, t, B, t0, t1, text, y = 0.12) => { if (t < t0 || t > t1) return; const u = klemm((t - t0) / 0.12), s = 1.07 - 0.07 * u * (2 - u), a = klemm((t1 - t) / 0.12) * (t0 <= 0 ? 1 : klemm(0.35 + (t - t0) / 0.1)), g = B * 0.098, H = (B * 16) / 9; ctx.save(); ctx.globalAlpha = a; ctx.translate(B / 2, H * y); ctx.scale(s, s); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; text.forEach(([z, f, k = 1], i) => { ctx.font = `900 ${g * k}px "Libre Franklin"`; ctx.lineWidth = g * 0.24; ctx.strokeStyle = '#14101c'; const yy = (i - (text.length - 1) / 2) * g * 1.12; ctx.strokeText(z, 0, yy); ctx.fillStyle = f; ctx.fillText(z, 0, yy); }); ctx.restore(); };
export { fl as fliege };
