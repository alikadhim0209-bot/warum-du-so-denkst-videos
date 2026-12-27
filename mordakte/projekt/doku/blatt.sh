# sh blatt.sh <film> <aus-praefix> [anteil] : Uebersicht aller Bilder (Mitte), zwei Laeufe nebeneinander
cd /home/user/doku; python3 - "$1" "$2" "${3:-.6}" <<'P'
import json,sys,subprocess
d,o,f=sys.argv[1:];n=len(json.load(open(d+'/plan.json'))['T']);h=(n+1)//2
ps=[subprocess.Popen(['node','neu.mjs',d,f'{o}_{k}.jpg',json.dumps([[i,float(f)] for i in r]),'8','320']) for k,r in enumerate([range(h),range(h,n)])]
[p.wait() for p in ps]
P
