"""Verdeckungsbits fertiger Kleiderpakete nachziehen (Achsel), ohne neu zu schneidern."""
import sys,gzip,json,struct,glob
from schneider import *
for f in sys.argv[1:] or sorted(glob.glob(f'{DATEN}/kleidung/*_[mw].bin.gz')):
    b=bytearray(gzip.decompress(open(f,'rb').read())); n=struct.unpack('<I',b[:4])[0]; k=json.loads(b[4:4+n])
    if 'deckt' not in k.get('felder',{}): continue
    t,o,l=k['felder']['deckt']; d=np.frombuffer(b,np.uint8,l,4+n+o); z=np.unpackbits(d,bitorder='little').astype(bool)[:N]; z2=achsel(z,k.get('art'))
    if (z2!=z).any(): q=np.packbits(z2.astype(np.uint8),bitorder='little'); b[4+n+o:4+n+o+l]=q.tobytes(); open(f,'wb').write(gzip.compress(bytes(b),9,mtime=0)); print(k['name'],k['geschlecht'],z.sum(),'->',z2.sum())
