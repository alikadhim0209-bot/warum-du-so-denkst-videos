import * as THREE from 'three';
import { Kamera } from './folge.js';
import { Ort } from './aussen_basis.js';
import { Moewe, landung, putzt, beleidigt, flatter, ruck } from './moewe_tier.js';
export async function build(R, plan, q) {
  const o = new Ort(R, { stimmung: 'tag', schatten: 4 }), cam = new Kamera(40); const bo = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8cf9a })); bo.receiveShadow = true; o.scene.add(bo); o.fokus = new THREE.Vector3(0, 0, 0);
  const g = new Moewe({ art: q?.get?.('art') || 'gerda' }); o.scene.add(g.g); const B = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.07), new THREE.MeshStandardMaterial({ color: 0xc98a3a }));
  const s = q?.get?.('s') || 'posen', m = g.mass;
  const PO = [[{}, [0.3, .45, 1.35]], [{}, [1.35, .55, .25]], [{ braue: 1, lid: .4 }, [.9, .6, .9]], [{ gang: 'watschelt', weg: .05 }, [0, .4, 1.4]], [{ gang: 'watschelt', weg: .13 }, [.2, .4, 1.4]], [{ flug: 1, fa: [.5, 0], beine: 'flug' }, [1.2, .8, 1.3]], [{ flug: 1, fa: [-.4, .1], beine: 'greift', nick: .1 }, [.4, .6, 2.]], [putzt(1, 1), [.3, .5, 1.35]],
    [beleidigt(.1), [-.8, .5, 1.1]], [{ neig: .6, dreh: -.5, lid: 0, brauenhoch: 1, braue: -.3 }, [.6, .6, 1.]], [{ auf: 1, kopf: .3, braue: 1 }, [.5, .5, 1.1]], [{ dreh: -1.2 }, [.1, .6, .9]], [{ kopf: -.9, vor: .05, hoch: -.16 }, [.3, .5, 1.3]], [{ flug: .5 }, [.5, .6, 1.6]], [{ beine: 'landung', flug: 1, nick: .7, fa: [.7, .2], schwanz: 1, y: .2 }, [1.5, .5, .9]], [{ flug: 1, fa: [.16, -.1], beine: 'flug' }, [0, 2.2, .2]]];
  return { duration: 20, scene: o.scene, shot(s, t) { this.zeige(t); return this; }, frames: (t) => [{ szene: { id: 'a' }, alpha: 1, dx: 0, dy: 0, zieh: 0 }], look: { ...o.look, line: .66, far: 130, bloom: .42, thick: 1.2 }, cam, zeige(t) {
    let p, k; if (s === 'posen') { [p, k] = PO[Math.round(t) % PO.length]; cam.stelle([[0, k.map((v) => v * m * 1.05), [0.03 * m, (p.y || 0) + .36 * m, 0], 40]], 0, { wackeln: 0 }); if (p.beine === 'greift') g.fuesse.add(B); else g.schnabel.add(B); B.visible = p.beine === 'greift'; }
    else if (s === 'nah') { p = [{}, { braue: 1, lid: .45, blick: [.5, 0] }, { braue: -.5, lid: 0, brauenhoch: 1, blick: [0, .5] }, { lid: .6, blick: [-.8, 0], braue: .2 }][Math.round(t) % 4]; const K = [[.9, .62, .5], [1., .6, .05], [.5, .62, .8], [.15, .62, .8]][Math.round(t) % 4]; cam.stelle([[0, K.map((v) => v * m), [.17 * m, .59 * m, 0], 26]], 0, { wackeln: 0 }); }
    else if (s === 'gang') { const w = t * .3; p = { x: -.6 + w, gang: 'watschelt', weg: w }; cam.stelle([[0, [0, .5, 2.1], [0, .35, 0], 42]], 0, { wackeln: 0 }); }
    else if (s === 'land') { p = landung(t, 0, 1.1, [-2, 1.3, -.8], [0, 0, 0]); cam.stelle([[0, [1.2, .6, 2.2], [-.2, .5, 0], 48]], 0, { wackeln: 0 }); }
    else { p = { y: .5, ...flatter(t, 2) }; cam.stelle([[0, [1.5, 1.1, 1.9], [0, .9, 0], 50]], 0, { wackeln: 0 }); }
    g.zeige(p, t); o.zeige(t, cam);
  } };
}
