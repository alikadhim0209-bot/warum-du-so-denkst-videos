// Seiten-Teil: Untertitel, Kapitel-Pille, Titelkarten und Einblendungen (DOM + 2D-Canvas) ueber dem 3D-Bild.
import { build } from '/scene.js';

const $ = (id) => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const outBack = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
let api, tl;
const draw = $('draw').getContext('2d');

window.setup = async (timeline) => {
  tl = timeline;
  await Promise.all([document.fonts.load('92px Anton'), ...[500, 700, 800].map((w) => document.fonts.load(`${w} 40px Inter`))]);
  await document.fonts.ready;
  api = await build({ canvas: $('gl'), timeline });
  return true;
};

function uiHtml(items) {
  let h = '';
  for (const it of items) {
    if (it.type === 'card') {
      const k = clamp(it.k ?? 1);
      if (k <= 0) continue;
      const s = (0.55 + 0.45 * outBack(k)) * (it.scale ?? 1);
      h += `<div class="card${it.box ? ' box' : ''}" style="left:${(it.x * 1920).toFixed(1)}px;top:${(it.y * 1080).toFixed(1)}px;opacity:${Math.min(1, k * 2.5).toFixed(3)};` +
        `transform:translate(-50%,-50%) scale(${s.toFixed(4)}) rotate(${it.rot ?? 0}deg)">` +
        `<div class="t" style="font-size:${it.size ?? 150}px;color:${it.color ?? '#FFD23F'}">${esc(it.text)}</div>` +
        (it.sub ? `<div class="s">${esc(it.sub)}</div>` : '') + '</div>';
    } else if (it.type === 'label') {
      h += `<div class="lbl" style="left:${it.x.toFixed(1)}px;top:${it.y.toFixed(1)}px;opacity:${clamp(it.k ?? 1).toFixed(3)};font-size:${it.size ?? 30}px;color:${it.color ?? '#fff'}">${esc(it.text)}</div>`;
    } else if (it.type === 'list') {
      h += `<div class="list" style="left:${it.x * 1920}px;top:${it.y * 1080}px">`;
      it.items.forEach((li, i) => {
        const k = clamp(li.k);
        h += `<div class="it" style="opacity:${Math.min(1, k * 2.5).toFixed(3)};transform:scale(${(0.7 + 0.3 * outBack(k)).toFixed(4)})"><div class="n">${i + 1}</div>${esc(li.text)}</div>`;
      });
      h += '</div>';
    }
  }
  return h;
}

window.renderFrame = (t) => {
  const shot = tl.shots.find((s) => t >= s.start && t < s.end) || tl.shots[tl.shots.length - 1];
  const lt = t - shot.start;
  draw.clearRect(0, 0, 1920, 1080);
  const items = api.update(t) || [];
  for (const it of items) if (it.type === 'draw') { draw.save(); it.fn(draw); draw.restore(); }
  $('ui').innerHTML = uiHtml(items);

  // Kapitel-Pille
  $('pill').style.display = shot.label ? 'block' : 'none';
  if (shot.label) $('pill').textContent = shot.label;
  // Titelkarte
  const ti = $('title');
  if (shot.kind === 'titel') {
    const k = clamp(lt / 0.3), out = clamp((shot.end - t) / 0.2);
    ti.style.display = 'flex'; ti.style.opacity = Math.min(1, k * 1.5, out).toFixed(3);
    ti.querySelector('.a').textContent = shot.titel[0];
    ti.querySelector('.b').textContent = shot.titel[1];
    ti.querySelector('.b').style.fontSize = Math.min(170, 1560 / (0.44 * shot.titel[1].length)).toFixed(0) + 'px';
    ti.querySelector('.b').style.transform = `scale(${(0.8 + 0.2 * outBack(clamp((lt - 0.12) / 0.35))).toFixed(4)})`;
    ti.querySelector('.bar').style.transform = `scaleX(${clamp((lt - 0.05) / 0.4).toFixed(3)})`;
  } else ti.style.display = 'none';
  // Untertitel: aktuelles Wort gelb
  const c = tl.captions.find((c) => t >= c.start && t < c.end);
  if (!c || shot.kind === 'titel') $('cap').innerHTML = '';
  else {
    let cur = 0;
    c.words.forEach((w, i) => { if (t >= w.t - 0.04) cur = i; });
    $('cap').innerHTML = c.words.map((w, i) => `<span${i === cur ? ' class="on"' : ''}>${esc(w.w)}</span>`).join(' ');
  }
  // Auf- und Abblende
  $('fade').style.opacity = Math.max(1 - clamp(t / 0.6), clamp((t - (tl.duration - 0.9)) / 0.7)).toFixed(3);
  return true;
};
window.pageReady = true;
