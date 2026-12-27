// Einblendung „Teil 1/3“ als Bildfolge (90 Bilder = 3 s, durchsichtig, 1080×1920), Schrift wie die Untertitel.
// node baue_teil_schild.mjs <Zielordner>   → <Ziel>/t1/000.png … (die Ziffer vor dem Schrägstrich ist rot)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ziel = process.argv[2], wurzel = path.resolve(import.meta.dirname, '../../anime_tusche_plus/code');
const schrift = fs.readFileSync(wurzel + '/node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2').toString('base64');
const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const n of [1, 2, 3]) {
  fs.mkdirSync(`${ziel}/t${n}`, { recursive: true });
  await s.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${schrift})}body{margin:0;background:transparent}
    div{position:absolute;left:112px;top:300px;font:64px/72px A;color:#fff;-webkit-text-stroke:15px #111;paint-order:stroke fill;text-shadow:3px 4px 0 #111;white-space:nowrap}i{font-style:normal;color:#e8232a}</style><div>Teil <i>${n}</i>/3</div>`);
  await s.evaluate(() => document.fonts.ready);
  let fest = null;
  for (let i = 0; i < 90; i++) {                                    // kleiner Ruck beim Kommen und Gehen, wie ein Untertitel-Wort
    const g = i < 5 ? [0.6, 0.82, 1.0, 1.08, 1.04][i] : i > 86 ? [1.05, 0.8, 0.5][i - 87] : 1, d = `${ziel}/t${n}/${String(i).padStart(3, '0')}.png`;
    if (g === 1 && fest) { fs.copyFileSync(fest, d); continue; }
    await s.evaluate((g) => { document.querySelector('div').style.transform = `scale(${g})`; }, g);
    await s.screenshot({ path: d, omitBackground: true }); if (g === 1) fest = d;
  }
}
await b.close();
