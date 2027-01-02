S=/tmp/claude-0/s/954412043283/scratchpad; P=$S/anime_dl/x/anime/v45/bin/python; A=$S/az; mkdir -p $A/target; cp $S/bs/bloodshot/target/anime $A/anime; cd $A; export BLOODSHOT_TRACE=cpu BLOODSHOT_SPP=1; : > $S/log/zeit_anime
I=($($P -c "print(*[216+int(k*1.25+.5) for k in range(76)])")); n=0
for((j=0;j<76;j+=2)); do a=${I[$j]}; b=${I[$((j+1))]}; fa=$(printf %04d $a); fb=$(printf %04d $b)
while [ ! -f $S/an/$fa.pkl ] || [ ! -f $S/an/$fb.pkl ]; do sleep 1; done; t0=$(date +%s.%N)
$P $S/gs/apack.py $S/an $A/a beide $a,$b; rm -rf $A/L $A/LA $A/KA $A/K; t1=$(date +%s.%N)
ln -sf $A/a.licht target/anime.bin; BLOODSHOT_AOV_DIR=$A/LA BLOODSHOT_AOV=albedo,normal ./anime --size 1440x2560 --scale 1 --stills $A/L --negative --at f0,f1,f2,f3 | tail -1
ln -sf $A/a.kennung target/anime.bin; BLOODSHOT_AOV_DIR=$A/KA BLOODSHOT_AOV=albedo,normal,depth ./anime --size 1440x2560 --scale 1 --stills $A/K --at f0,f1 | tail -1; t2=$(date +%s.%N)
(cd $S/anime_dl/x/anime/src_w; $P anach.py $A/L $A/LA $A/KA $S/an $S/arechts $a,$b) && rm -f $S/an/$fa.pkl $S/an/$fb.pkl
echo "2 $t0 $t1 $t2 $(date +%s.%N)" >> $S/log/zeit_anime; done; echo fertig >> $S/log/zeit_anime
