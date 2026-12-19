# -*- coding: utf-8 -*-
"""Baut die Look-Haken (film4/film5, Vorbild barber01\\voll\\three\\film.js) in film.js + render_three.mjs einer Produktion ein.
Ohne --look bleibt alles pixelgleich. Sicherung: film.js_vorlook5, render_three.mjs_vorlook5.
Aufruf: python look_einbau.py <produktion\\voll> [--pruefen]   (--pruefen: nur melden, welche Anker fehlen)"""
import sys, shutil
from pathlib import Path
V = Path(sys.argv[1]); NUR = "--pruefen" in sys.argv
F = [  # (Name, alt, neu) – jeder Anker muss genau einmal vorkommen
 ("gemalt-kopf", "function gemalt(art, wind = 0, wachs = '', wkey = '') {\n  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });",
  "function gemalt(art, wind = 0, wachs = '', wkey = '', mspec = null) {\n  const m = mspec ? LOOK.mat.neu(mspec) : new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });"),
 ("art-ersatz", "    }[art];", "    }[art] || 'vec3 a=diffuseColor.rgb;';"),
 ("cachekey", "  m.customProgramCacheKey = () => art + (wind > 0 ? 'w' + wind : '') + wachs + wkey;",
  "  if (mspec) m.onBeforeCompile = (alt => (sh, rr) => { alt(sh, rr); LOOK.mat.patch(sh, mspec); })(m.onBeforeCompile);\n  m.customProgramCacheKey = () => art + (wind > 0 ? 'w' + wind : '') + wachs + wkey + (mspec ? '|m4' + mspec.key : '');"),
 ("matwahl", "  if (!wind && !wachs) return MAT[mn];\n  const key = art + '|' + wind + '|' + wachsKey;",
  "  const mspec = LOOK && LOOK.mat ? LOOK.mat.wahl(obj, mn, art) : null;\n  if (!wind && !wachs && !mspec) return MAT[mn];\n  const key = art + '|' + wind + '|' + wachsKey + (mspec ? '|' + mspec.key : '');"),
 ("gemalt-ruf", "    MCACHE[key] = gemalt(art, wind, wachs, wachsKey);", "    MCACHE[key] = gemalt(art, wind, wachs, wachsKey, mspec);"),
 ("nachszene1", "r.setRenderTarget(ziel); r.render(scene, cam); r.setRenderTarget(null); r.render(quad, ortho); hudZeigen(); return; }",
  "r.setRenderTarget(ziel); r.render(scene, cam); if (LOOK && LOOK.nachSzene) LOOK.nachSzene(r, ziel, cam, post); r.setRenderTarget(null); r.render(quad, ortho); hudZeigen(); return; }"),
 ("nachszene2", "    r.setRenderTarget(ziel); r.render(scene, cam); r.setRenderTarget(akku);",
  "    r.setRenderTarget(ziel); r.render(scene, cam); if (LOOK && LOOK.nachSzene) LOOK.nachSzene(r, ziel, cam, post); r.setRenderTarget(akku);"),
]
p = V / "three" / "film.js"; s = open(p, encoding="utf-8").read()
if "const LOOK = PARAM.get('look')" in s: print(V, "hat die Haken schon"); sys.exit(0)
fehlt = [n for n, a, _ in F if s.count(a) != 1]

G = [  # (Name, Ankerzeile (genau einmal), Zeile(n) danach einfuegen)
 ("look-laden", "const lerp = (a, b, u) => a + (b - a) * u;",
  "const LOOK = PARAM.get('look') ? await (await import('/look/' + PARAM.get('look') + '_look.js')).erstelle({ THREE, scene, rg, B, hash, sonne }) : null;   // Look-Modul, ohne Parameter nicht geladen"),
 ("figurenmaske", "  scene.add(vorn, sch); FIG[name] = { tex, vorn, sch };\n}",
  "if (LOOK && LOOK.setzeFiguren) LOOK.setzeFiguren(FIG);"),
 ("figurfarbe", "      if (z.hell) c.multiplyScalar(z.hell);", "      if (LOOK) LOOK.figur(c, z);"),
 ("post", "    gl_FragColor=vec4(col*gew,1.); }`,\n});",
  "if (LOOK) { post.fragmentShader = LOOK.post(post.fragmentShader); Object.assign(post.uniforms, LOOK.uniforms); }"),
 ("licht", "  const L = mischLicht(b.licht_mix || b.licht || 'mittag'), w_ = b.welt || {};", "  if (LOOK) LOOK.licht(L, b);"),
 ("bild", "  post.uniforms.fokus.value = fokus;", "  if (LOOK) LOOK.bild(t, i, cam, b, LAMPEN, H, post);"),
]
fehlt += [n for n, a, _ in G if s.count(a) != 1]
zl = [z for z in s.split("\n") if z.startswith("  post.uniforms.staerke.value = k.blende === 0 ? 0 :")]
if len(zl) != 1: fehlt.append("dof")
for n in ("const B", "LAMPEN", "const H"):
    pass
print(V.parent.name, "alle Anker:", "ok" if not fehlt else fehlt)
if NUR or fehlt: sys.exit(1 if fehlt else 0)
shutil.copy(p, str(p) + "_vorlook5")
for n, a, b in F: s = s.replace(a, b)
for n, a, b in G: s = s.replace(a, a + "\n" + b)
s = s.replace(zl[0], zl[0] + "\n  if (LOOK) post.uniforms.staerke.value = Math.min(18, post.uniforms.staerke.value * LOOK.dof(b));")
if "ART[n] = 'glatt'" not in s:
    i = s.index("\n", s.index("const MAT = ")) if "const MAT = " in s else None
open(p, "w", encoding="utf-8").write(s)
# render_three.mjs
q = V / "render_three.mjs"; r = open(q, encoding="utf-8").read(); shutil.copy(q, str(q) + "_vorlook5")
R = [("const PRB = opt('--probe');", "const PRB = opt('--probe');\nconst LOOK = opt('--look'); const LOOKDIR = 'C:/Users/Alika/.claude/skills/stickman-story/threejs/look';"),
     ("const f = u.startsWith('/lib/')", "const f = u.startsWith('/look/') ? path.join(LOOKDIR, u.slice(6)) : u.startsWith('/lib/')"),
     ("${SS ? '&ss=' + SS : ''}`", "${SS ? '&ss=' + SS : ''}${LOOK ? '&look=' + LOOK : ''}`")]
for a, b in R:
    assert r.count(a) == 1, ("render_three", a); r = r.replace(a, b)
open(q, "w", encoding="utf-8").write(r)
print("eingebaut:", V)
