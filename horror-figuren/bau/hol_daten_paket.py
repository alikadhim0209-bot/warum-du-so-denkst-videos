"""Koerperdaten ohne die MakeHuman-Seite holen (die ist in manchen Umgebungen gesperrt): Grundkoerper aus dem PyPI-Paket "anny" (MPFB2-Daten, CC0),
Grundkleidung, Schuhe und Gebiss aus dem npm-Paket "makehuman-data" (nur die Stuecke, die heute im CC0-Grundpaket von MakeHuman liegen; im alten Paket steht noch AGPL3. Darum die Netze nie ins Repo legen, nur gerechnete Bilder).
Aufruf: python3 hol_daten_paket.py [ordner, sonst /tmp/mhdata]; danach MH_DATA=<ordner>. Die toigo_-Kleider fehlen hier: Pullover, Hosen und Jacken aus casualsuit/huelle bauen."""
import glob, json, os, re, shutil, subprocess, sys, tarfile, zipfile
Z = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mhdata'; L = Z + '/laden'; os.makedirs(L, exist_ok=True)
NUR = re.compile(r'^(shoes0\d|(fe)?male_(casual|elegant|work|sport)suit\d+|fedora|fedora_cocked|teeth_base|tongue01)$', re.I)
if not glob.glob(L + '/anny*.whl'): subprocess.run([sys.executable, '-m', 'pip', 'download', '-q', '--no-deps', '--only-binary', ':all:', '-d', L, 'anny==0.6.2'], check=True)
if not glob.glob(L + '/makehuman-data*.tgz'): subprocess.run(['npm', 'pack', '--silent', '--ignore-scripts', 'makehuman-data@0.0.2'], cwd=L, check=True, stdout=subprocess.DEVNULL)
with zipfile.ZipFile(glob.glob(L + '/anny*.whl')[0]) as z:
    for n in z.namelist():
        if n.startswith('anny/data/mpfb2/') and not n.endswith('/') and '..' not in n:
            p = f'{Z}/mpfb/data/{n[16:]}'; os.makedirs(os.path.dirname(p), exist_ok=True); shutil.copyfileobj(z.open(n), open(p, 'wb'))
def obj(d, n, o):   # three.js-JSON (Format 3) -> obj + mhclo
    v = d['vertices']; u = d['uvs'][0] if d.get('uvs') else []; F = d['faces']; i = 0; out = [f'v {v[k]} {v[k+1]} {v[k+2]}' for k in range(0, len(v), 3)] + [f'vt {u[k]} {u[k+1]}' for k in range(0, len(u), 2)]
    while i < len(F):
        a = F[i]; i += 1; m = 4 if a & 1 else 3; e = F[i:i+m]; i += m; i += bool(a & 2); i += bool(a & 4); t = None
        if a & 8: t = F[i:i+m]; i += m
        i += bool(a & 16) + m*bool(a & 32) + bool(a & 64) + m*bool(a & 128); out.append('f ' + ' '.join(f'{x+1}/{t[k]+1}' if t else str(x + 1) for k, x in enumerate(e)))
    open(f'{o}/{n}.obj', 'w').write('\n'.join(out) + '\n'); M = d.get('metadata', {}); K = [f'obj_file {n}.obj']
    for a in 'xyz':
        s = M.get(f'{a}_scale'); K += [f'{a}_scale ' + ' '.join(map(str, s))] if s else []
    K.append('verts 0'); K += [' '.join(map(str, [*r, *w, *f])) for r, w, f in zip(d['ref_vIdxs'], d['weights'], d['offsets'])]
    dv = M.get('deleteVerts') or M.get('delete_verts') or []; dv = [k for k, x in enumerate(dv) if x] if len(dv) > 5000 and set(map(int, dv)) <= {0, 1} else dv
    if dv: K += ['delete_verts', ' '.join(str(int(x)) for x in dv)]
    open(f'{o}/{n}.mhclo', 'w').write('\n'.join(K) + '\n')
with tarfile.open(glob.glob(L + '/makehuman-data*.tgz')[0]) as t:
    for m in t:
        q = m.name.split('/')
        if m.isfile() and 'proxies' in q and q[-1].endswith('.json') and NUR.match(q[-1][:-5]):
            n = q[-1][:-5].lower(); o = f'{Z}/packs/makehuman_system_assets/{q[-3]}/{n}'; os.makedirs(o, exist_ok=True)
            try: obj(json.load(t.extractfile(m)), n, o); print(n, end=' ')
            except KeyError as e: print(n, 'fehlt', e)
print('\nfertig:', Z)
