cd /home/user/doku
OHNE=1 python3 ton.py earhart > earhart/ton.log 2>&1; sh vorfertig.sh earhart earhart/Earhart_Vorschau_ohne-Stimme.mp4 > earhart/fertig.log 2>&1
for w in 0 1 2; do node vorschau.mjs ripper $w 3 > ripper/vor$w.txt 2>&1 & sleep 3; done; wait
OHNE=1 python3 ton.py ripper > ripper/ton.log 2>&1; sh vorfertig.sh ripper ripper/Ripper_Vorschau_ohne-Stimme.mp4 > ripper/fertig.log 2>&1; echo ENDE >> ripper/fertig.log
