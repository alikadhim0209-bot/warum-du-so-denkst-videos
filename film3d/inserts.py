"""Renders the close-ups listed in episodes/_inserts.json -> inserts/<slug>/<shot>.jpg (720x1280, quality 92).
python3 inserts.py <slug|all> [shot ..] [spp=28] [w=720] [out=dir] [force=1] [teil=0/2]      (teil: every n-th shot, for parallel runs)
python3 inserts.py <slug> <shot> film=1 [nur=0,12]   moving close-up -> inserts/<slug>/<shot>/NNNN.jpg, see lib/props_bewegt.py"""
import sys, os, json, time, traceback
R = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(R, 'lib'))
def frisch(e):
    """the episode file is the truth: _inserts.json may be older"""
    f = os.path.join(R, 'episodes', e['slug']+'.json')
    if os.path.exists(f): e['insert'] = next((s['insert'] for s in json.load(open(f))['shots'] if s['id'] == e['shot'] and s.get('insert')), e['insert'])
    return e
def eintraege(slug, only=()):
    L = json.load(open(os.path.join(R, 'episodes', '_inserts.json'))); return [frisch(e) for e in L if (slug == 'all' or e['slug'].startswith(slug)) and (not only or e['shot'] in only)]
def eins(e, out, w=720, spp=28):
    import props, cv2; i = e['insert']; d = dict(i.get('data') or {}); d['surface'] = i.get('surface') or 'holztisch'; d['_id'] = e['slug']+'/'+e['shot']; g = i.get('graphic')
    if g: d['img'] = props.graphic(g['kind'], **{**g.get('data', {}), **(dict(form='laptop') if i['kind'] in ('laptop', 'monitor') else dict(quer=True) if d.get('quer') else {})})
    t = f'{out}.{os.getpid()}.png'; os.makedirs(os.path.dirname(out), exist_ok=True); props.insert(i['kind'], i.get('variant') or 'tag', t, w, w*16//9, spp, **d); cv2.imwrite(out, cv2.imread(t), [1, 92]); os.remove(t)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); k, n = map(int, O.get('teil', '0/1').split('/')); w = int(O.get('w', 720)); od = O.get('out') or os.path.join(R, 'inserts')
    for j, e in enumerate(eintraege(A[0], A[1:])):
        o = f"{od}/{e['slug']}/{e['shot']}.jpg"
        if O.get('film'):
            import props_bewegt as V
            if e['slug']+'/'+e['shot'] in V.B: t = time.time(); V.film(e, o[:-4], w, int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None); print('OK', e['slug'], e['shot'], f'{time.time()-t:.0f}s', flush=True)
            continue
        if j % n != k or (os.path.exists(o) and O.get('force') != '1'): continue
        t = time.time()
        try: eins(e, o, w, int(O.get('spp', 28))); print('OK', e['slug'], e['shot'], f'{time.time()-t:.0f}s', flush=True)
        except Exception: traceback.print_exc(); print('FEHLER', e['slug'], e['shot'], flush=True)
