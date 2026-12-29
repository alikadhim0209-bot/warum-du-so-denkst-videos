#!/bin/bash
# bogen.sh <kapitel> <NN_name> <anzahl shots>
cd /home/user/warum-du-so-denkst-videos/was-waere-wenn; export V2=1 LEBEN=1 BILDRATE=30; T=$(mktemp -d); H=$(( ($3+1)/2 ))
node engine/cli.js sheet ep20-geschenke $1 --shots 1-$H --n 2 --w 400 --out $T/a.jpg >/dev/null 2>&1 & node engine/cli.js sheet ep20-geschenke $1 --shots $((H+1))-$3 --n 2 --w 400 --out $T/b.jpg >/dev/null 2>&1; wait
python3 - $T uebergabe/ep20/bogen/$2.jpg <<'P'
import sys,os
from PIL import Image
a,b=[Image.open(sys.argv[1]+'/'+n+'.jpg') for n in 'ab']; c=Image.new('RGB',(a.width+b.width+8,max(a.height,b.height)),'#111'); c.paste(a,(0,0)); c.paste(b,(a.width+8,0)); q=82; o=sys.argv[2]; c.save(o,quality=q)
while os.path.getsize(o)>385000: q-=4; c.save(o,quality=q)
print(o,q,os.path.getsize(o))
P
