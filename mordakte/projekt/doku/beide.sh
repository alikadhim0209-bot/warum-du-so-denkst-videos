sh fertig.sh hk hk/Hinterkaifeck_Doku_schicken.mp4 1950 > hk/fertig.log 2>&1 &
sh fertig.sh alca alca/Alcatraz_Doku.mp4 2350 > alca/fertig.log 2>&1 &
wait; cat hk/fertig.log alca/fertig.log
