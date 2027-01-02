import sys
GELESEN_=set(); sys.addaudithook(lambda e,a: GELESEN_.add(str(a[0])) if e=='open' and isinstance(a[0],(str,bytes)) else None)
from j_film import *
import j_film,j_post,j_schnitt
s=j_film.Film()
for t_ in (0.,19.,42.,52.): s.setze(t_)
for i in bpy.data.images: GELESEN_.add(bpy.path.abspath(i.filepath))
W_='/tmp/claude-0/s/312061031910/scratchpad/'
for f in sorted(GELESEN_):
    f=os.path.abspath(f)
    if f.startswith(W_) and '/v45/' not in f and '__pycache__' not in f: print('DATEI',f[len(W_):])
os._exit(0)
