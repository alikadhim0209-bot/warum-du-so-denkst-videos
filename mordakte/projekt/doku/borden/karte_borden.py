# python3 borden/karte_borden.py : Karte Fall River / New Bedford / Fairhaven -> borden/bilder/k_borden.jpg (gleicher Stil und gleiche offene Daten wie karte_s.py)
import os
src=open('/home/user/doku/karte_s.py').read().split("import sys\nA=")[0]
exec(src)
os.chdir('/home/user/doku')
make(11,(-71.55,41.35,-70.45,42.00),3400,.02,'borden/bilder/k_borden.jpg',1)
