// node lacht-titel.js <build> <aus-1.jpg> <aus-2.jpg>: Titelbilder. 1: Idee 4 (Saengerin, zweiter Mund, ohne Text). 2: Idee 7 (Haende am Gesicht, Mund am Hals, drei Worte)
process.env.FILM = 'lacht'; const seite = require('./lacht-seite.js'), fs = require('fs'); const [, , B, a1, a2] = process.argv;
seite(B, 1, async (p) => { for (const [n, aus] of [[1, a1], [2, a2]]) { const b = await p.evaluate(async (n) => {
  window.ohneSchrift = true; await window.schau({ t: n < 2 ? 66.42 : 104.45, ohne: 1 });
  const o = document.getElementById('o'), G = o.getContext('2d'), W = o.width, H = o.height, g = G.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(4,8,20,.35)'); g.addColorStop(.15, 'rgba(4,8,20,0)'); g.addColorStop(.68, 'rgba(4,8,20,0)'); g.addColorStop(1, 'rgba(4,8,20,.8)'); G.fillStyle = g; G.fillRect(0, 0, W, H);
  const T = (s, x, y, z, f) => { G.font = `800 ${z}px Mont`; G.textAlign = 'center'; G.textBaseline = 'middle'; G.lineJoin = 'round'; G.lineWidth = z * .16; G.strokeStyle = 'rgba(0,0,0,.92)'; G.strokeText(s, x, y); G.fillStyle = f; G.fillText(s, x, y); };
  if (n > 1) { T('LACH', W / 2, H - 500, 190, '#fff'); T('NICHT MIT', W / 2, H - 315, 160, '#ff3b35'); } return o.toDataURL('image/jpeg', .93).split(',')[1]; }, n); fs.writeFileSync(aus, Buffer.from(b, 'base64')); } }).then(() => process.exit(0));
