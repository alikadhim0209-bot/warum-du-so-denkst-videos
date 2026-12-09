import { W, H } from '../engine.js';
import { figure, crawl, POSE, LOOK } from './rig.js';
function at(ctx, x, y, s, fn, flip) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (flip ? -1 : 1), -s); fn(); ctx.restore(); }
export const TEST = { rigtest: (ctx, t) => {
  ctx.fillStyle = '#4a5563'; ctx.fillRect(0, 0, W, H);
  const s = 300, y1 = 620, y2 = 1240, y3 = 1860;
  at(ctx, 130, y1, s, () => figure(ctx, { ...POSE.stand(t, 'f'), t, head: { brow: 0 } }, LOOK.cop));
  at(ctx, 360, y1, s, () => figure(ctx, { ...POSE.walk(t * 6, 's', 1), t }, LOOK.cop2));
  at(ctx, 600, y1, s, () => figure(ctx, { ...POSE.aim(t, 0), t, flash: 1 }, LOOK.cop));
  at(ctx, 880, y1, s, () => figure(ctx, { ...POSE.aimBack(t), t }, LOOK.cop));
  at(ctx, 130, y2, s, () => figure(ctx, { ...POSE.walk(t * 9, 's', 1.7), t, head: { open: 1, brow: -1 } }, LOOK.cop));
  at(ctx, 380, y2, s, () => figure(ctx, { ...POSE.stand(t, 'f'), t, head: { brow: -0.6, smile: 0 } }, LOOK.lena));
  at(ctx, 620, y2, s, () => figure(ctx, { ...POSE.stand(t, 'f'), t, neck: 0.5, mouth: 0.3 }, LOOK.lena));
  at(ctx, 880, y2, s, () => figure(ctx, { ...POSE.stand(t, 'f'), t, neck: 1, mouth: 1, blood: 1 }, LOOK.lena));
  at(ctx, 150, y3, s, () => figure(ctx, { ...POSE.walk(t * 8, 'f', 1.7), t, neck: 1, mouth: 1 }, LOOK.lena));
  at(ctx, 420, y3, s, () => crawl(ctx, t, { blood: 1 }));
  at(ctx, 680, y3, s, () => figure(ctx, { ...POSE.walk(t * 6, 's', 1), t, neck: 1, mouth: 1 }, LOOK.lena));
  at(ctx, 900, y3, s, () => figure(ctx, { ...POSE.kneel('f'), t, head: { brow: -1, tears: 1 } }, LOOK.lena));
  at(ctx, 980, y1 + 0, 200, () => figure(ctx, { ...POSE.stand(t, 'b'), t }, LOOK.lena));
} };
