# lauf.sh : ganzer Stickman-Lauf in Paketen zu 8 Bildern
S=/tmp/claude-0/s/954412043283/scratchpad; P=$S/anime_dl/x/anime/v45/bin/python; cd $S/bs/bloodshot; mkdir -p $S/rechts; : > $S/log/zeit_strich
export SP=$S/spieler_strich; cp target/spieler $SP; mkdir -p $S/lz/target; cd $S/lz
for b in $(seq 0 8 78); do e=$((b+8)); [ $e -gt 79 ] && e=79; n=$((e-b)); at=$(seq -s, -f 'f%g' 0 $((n-1))); t0=$(date +%s.%N)
rm -rf $S/lz/k $S/lz/a $S/lz/f
$P $S/gs/pack.py $S/d3 target/szene.bin 1 $b $e; BLOODSHOT_TRACE=cpu BLOODSHOT_SPP=1 BLOODSHOT_AOV_DIR=$S/lz/a BLOODSHOT_AOV=normal,depth,albedo $SP --size 1440x2560 --scale 1 --stills $S/lz/k --negative --at $at | tail -1
$P $S/gs/pack.py $S/d3 target/szene.bin 0 $b $e; t1=$(date +%s.%N); BLOODSHOT_TRACE=cpu BLOODSHOT_SPP=12 $SP --size 720x1280 --scale 1 --stills $S/lz/f --negative --at $at | tail -1; t2=$(date +%s.%N)
for i in $(seq 0 $((n-1))); do $P $S/gs/nach.py $S/lz/f $S/lz/k $S/lz/a $i $S/rechts/$(printf %03d $((b+i))).png; done
echo "$n $t0 $t1 $t2 $(date +%s.%N)" >> $S/log/zeit_strich; done; echo fertig >> $S/log/zeit_strich
