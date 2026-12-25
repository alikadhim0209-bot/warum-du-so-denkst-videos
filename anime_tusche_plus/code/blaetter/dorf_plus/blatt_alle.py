# python blatt_alle.py <suffix> [blattname ...]  -> alle (oder gewählte) Blätter in EINEM Render-Lauf; Ausgabe dorf/<blatt>_<suffix>.png
# Paket-Fassung: Pfade relativ. Bilder nach $ANIME_AUSGABE (Standard: <paket>/ausgabe). Braucht Pillow (pip install pillow).
import os as _os
HIER = _os.path.dirname(_os.path.abspath(__file__)).replace('\\', '/')
CODE = _os.path.abspath(_os.path.join(HIER, '..', '..')).replace('\\', '/')
AUS = _os.environ.get('ANIME_AUSGABE', CODE + '/ausgabe').replace('\\', '/')
import subprocess, sys, os, glob, math, shutil
from PIL import Image
suf = sys.argv[1]; wahl = sys.argv[2:]
G = lambda n, p1, g1, p2, g2, f1, f2, a='': [f'{n},{p1},{g1},ganz', f'{n},{p2},{g2},ganz', f'{n},{p1},{f1},kopf', f'{n},{p2},{f2},kopf']
BL = {
 'garp': G('garp', 'stehen', 'laecheln', 'packen', 'wut', 'lachen', 'ernst') + [ 'garp,werfen,ernst,ganz', 'garp,lachen,lachen,ganz', 'garp,stehen,hohn,kopf', 'garp,stehen,schreck,kopf'],
 'dadan': G('dadan', 'arme_verschraenkt', 'ernst', 'schimpfen', 'wut', 'wut', 'hohn') + ['dadan,stehen,neutral,ganz', 'dadan,stehen,lachen,kopf', 'dadan,stehen,traurig,kopf', 'dadan,stehen,schreck,kopf'],
 'higuma': G('higuma', 'stehen', 'hohn', 'drohen', 'wut', 'hohn', 'wut') + ['higuma,kind_halten,hohn,ganz', 'higuma,bier_schuetten,lachen,ganz', 'higuma,rudern,ernst,ganz', 'higuma,stossen,wut,ganz'],
 'bandit1': G('bandit1', 'bier_schuetten', 'lachen', 'stehen', 'hohn', 'wut', 'lachen'), 'bandit2': G('bandit2', 'drohen', 'wut', 'stehen', 'hohn', 'hohn', 'schreck'),
 'bandit3': G('bandit3', 'rudern', 'ernst', 'stehen', 'neutral', 'lachen', 'traurig'), 'bandit4': G('bandit4', 'stossen', 'wut', 'stehen', 'lachen', 'lachen', 'hohn'), 'bandit5': G('bandit5', 'kind_halten', 'hohn', 'stehen', 'ernst', 'wut', 'neutral'),
 'ben': G('ben', 'stehen', 'ernst', 'zeigen', 'neutral', 'ernst', 'hohn') + ['ben,aufschreien,schreck,ganz', 'ben,lachen_krug,lachen,ganz'],
 'lou': G('lou', 'stehen', 'lachen', 'lachen_krug', 'laecheln', 'lachen', 'schreck') + ['lou,aufschreien,schreck,ganz', 'lou,zeigen,ernst,ganz'],
 'yasopp': G('yasopp', 'stehen', 'laecheln', 'zeigen', 'ernst', 'lachen', 'wut') + ['yasopp,aufschreien,schreck,ganz', 'yasopp,lachen_krug,lachen,ganz'],
 'crew3': G('crew3', 'stehen', 'lachen', 'aufschreien', 'schreck', 'lachen', 'wut'), 'crew4': G('crew4', 'stehen', 'ernst', 'zeigen', 'hohn', 'hohn', 'schreck'), 'crew5': G('crew5', 'lachen_krug', 'lachen', 'stehen', 'neutral', 'lachen', 'wut'),
 'rayleigh': ['rayleigh,stehen,laecheln,ganz', 'rayleigh,lehren,ernst,ganz', 'rayleighnass,schwimmen_ankommen,traurig,ganz', 'rayleigh,stehen,wut,kopf', 'rayleigh,stehen,lachen,kopf', 'rayleighnass,stehen,ernst,kopf', 'rayleigh,stehen,schreck,kopf', 'rayleigh,stehen,traurig,kopf'],
 'corby': G('corby', 'zittern', 'schreck', 'salutieren', 'ernst', 'traurig', 'lachen') + ['corby,stehen,neutral,ganz', 'corby,stehen,wut,kopf'],
 'alvida': G('alvida', 'stehen', 'hohn', 'keule_schwingen', 'wut', 'lachen', 'wut') + ['alvida,stehen,neutral,ganz', 'alvida,stehen,schreck,kopf'],
}
if wahl: BL = {k: v for k, v in BL.items() if k in wahl}
V = CODE; W = HIER; Z = AUS + '/_plus_besetzung/dorf'
alle = [e for v in BL.values() for e in v]
b = W + '/ausgabe/bilder'; shutil.rmtree(b, ignore_errors=True)
r = subprocess.run(['node', 'render/render.mjs', W, '--sekunden', str(len(alle) / 30), '--pngs', '--param', 'o=' + '%7C'.join(alle)], cwd=CODE, capture_output=True, text=True, encoding='utf-8', errors='replace')
f = sorted(glob.glob(b + '/*.png')); print(len(f), len(alle), (r.stdout + r.stderr)[-200:])
i0 = 0
for name, lst in BL.items():
    d = f'{Z}/{name}_{suf}'; os.makedirs(d, exist_ok=True); ims = []
    for j, _ in enumerate(lst):
        x = f[i0 + j]; shutil.copy(x, f'{d}/{j:02d}.png'); ims.append(Image.open(x).convert('RGB').resize((432, 768), Image.LANCZOS))
    i0 += len(lst); sp = 4
    bl = Image.new('RGB', (432 * sp, 768 * math.ceil(len(ims) / sp)))
    for j, m in enumerate(ims): bl.paste(m, (j % sp * 432, j // sp * 768))
    bl.save(f'{Z}/{name}_{suf}.png')
