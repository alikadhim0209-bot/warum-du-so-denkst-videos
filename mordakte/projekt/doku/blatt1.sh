# sh blatt1.sh <film> <aus-praefix> : wie blatt.sh, aber nacheinander in Stuecken zu 24 Bildern (wenig Speicher, neben laufendem Render)
cd /home/user/doku; python3 - "$1" "$2" <<'P'
import json,sys,subprocess,os
d,o=sys.argv[1:];n=len(json.load(open(d+'/plan.json'))['T'])
for k in range(0,n,24):
    f=f'{o}_{k//24}.jpg'
    if os.path.exists(f):continue
    r=subprocess.run(['node','neu.mjs',d,f,json.dumps([[i,.6] for i in range(k,min(n,k+24))]),'6','320'],capture_output=True,text=True)
    if r.returncode:print(k,(r.stderr or r.stdout)[-300:][:300])
P
