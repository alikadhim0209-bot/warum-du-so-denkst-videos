import { THREE, V, box, mat } from '../lib.js';
import { Figure, LOOK, POSE } from '../char.js';
export async function build(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); R.setSize(1080, 1920, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x1a2230);
  const cam = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.05, 300);
  sc.add(new THREE.HemisphereLight(0x8fa0c8, 0x20222a, 1.2)); const d = new THREE.DirectionalLight(0xffffff, 2); d.position.set(2, 5, 4); d.castShadow = true; sc.add(d);
  box(sc, 20, 0.1, 20, 0x39404a, 0, -0.05, 0);
  const F = ['cop', 'cop2', 'lena', 'kid', 'lena', 'lena', 'cop', 'lena', 'cop', 'lena', 'lena', 'cop2'].map((k) => new Figure(LOOK[k], sc));
  return { frame(s, t) {
    const P = [POSE.stand(t), { ...POSE.walk(t * 6, 1) }, { ...POSE.stand(t), brow: -0.3 }, POSE.stand(t), { ...POSE.stand(t), n: 0.5, mouth: 0.5 }, { ...POSE.walk(t * 9, 1.6), n: 1, mouth: 1, blood: 1 },
      POSE.aim(0.8, null), { ...POSE.crawl(t * 8), n: 1, mouth: 1 }, POSE.aim(0, t * 5), { ...POSE.kneel(), tears: 1, brow: -0.8, mouth: 0.3 }, { ...POSE.stand(t), n: 1, mouth: 1, burn: 0.9 }, { ...POSE.lie(), blood: 1, blink: 1 }];
    F.forEach((f, i) => { f.at((i % 4 - 1.5) * 1.1, 0, -Math.floor(i / 4) * 2.2, [0, 1.57, 0, 0, 0, 0.6, 1.57, 0.5, 1.57, 0, 0, 0][i]).set(P[i]); });
    const v = s.name === 'hallFar' ? [V(0, 1.55, 1.6), V(0.55, 1.5, 0)] : [V(0, 2.6, 5.4), V(0, 0.9, -2.2)];
    cam.position.copy(v[0]); cam.lookAt(v[1]); R.render(sc, cam);
  } };
}
