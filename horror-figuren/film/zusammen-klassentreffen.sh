#!/bin/bash
# Setzt "Klassentreffen" aus drei Teilen und dem fertigen Ton zusammen: bash zusammen-klassentreffen.sh <ordner mit klassentreffen-teil1..3.mp4> <ton.m4a>
# Liegt im Ordner ein Unterordner "neu" mit einzelnen Bildern (00000.jpg, Nummer = Filmbild), ersetzen sie die Bilder aus den Teilen.
# Der Ton wird unveraendert uebernommen. Zwei Durchgaenge, damit die Datei unter 95 MB bleibt.
set -e; H=$(cd "$(dirname "$0")" && pwd); D=$(cd "$1" && pwd); T=$(realpath "$2"); Z=$H/../klassentreffen.mp4; Y=$(mktemp -d)/fertig.mp4; SOLL=(4581 4582 4582); W=$(mktemp -d)
for i in 1 2 3; do n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $D/klassentreffen-teil$i.mp4); [ "$n" = "${SOLL[$((i-1))]}" ] || { echo "Teil $i hat $n Bilder statt ${SOLL[$((i-1))]}"; exit 1; }; echo "file '$D/klassentreffen-teil$i.mp4'" >> $W/l.txt; done
F="hqdn3d=1.2:1.2:3:3,format=yuv420p"; NEU=""
if [ -d $D/neu ]; then python3 - $D/neu $W <<'P'
import os,sys
f=sorted(int(x[:5]) for x in os.listdir(sys.argv[1])); R=[]
for i in f:
    if R and R[-1][1]==i: R[-1][1]=i+1
    else: R.append([i,i+1])
N=13745; q=[];k=0;t=0;ein='';teile=[]
for a,b in R:
    if a>t: teile.append(('a',t,a))
    k+=1; ein+=f' -framerate 24 -start_number {a} -i {sys.argv[1]}/%05d.jpg'; teile.append((k,0,b-a)); t=b
if t<N: teile.append(('a',t,N))
n=sum(x[0]=='a' for x in teile); g=f'[0:v]split={n}'+''.join(f'[s{i}]' for i in range(n))+';'; i=0; o=''
for j,(w,a,b) in enumerate(teile):
    if w=='a': g+=f'[s{i}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS,setsar=1[p{j}];'; i+=1
    else: g+=f'[{w}:v]trim=end_frame={b},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setpts=PTS-STARTPTS,setsar=1[p{j}];'
    o+=f'[p{j}]'
open(sys.argv[2]+'/graph','w').write(g+o+f'concat=n={len(teile)}:v=1,hqdn3d=1.2:1.2:3:3,format=yuv420p[v]'); open(sys.argv[2]+'/ein','w').write(ein); print('ersetzt',R)
P
NEU=$(cat $W/ein); K=$(echo $NEU | grep -o -- ' -i\|^-framerate' | grep -c -- '-i'); V1="-filter_complex_script $W/graph -map [v]"; else K=0; V1="-map 0:v -vf $F"; fi
V="$V1 -r 24 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:v libx264 -preset slow -b:v 1080k -maxrate 3500k -bufsize 7000k -aq-mode 3 -passlogfile $W/p"
ffmpeg -v error -y -f concat -safe 0 -i $W/l.txt $NEU $V -pass 1 -an -f null -
ffmpeg -v error -y -f concat -safe 0 -i $W/l.txt $NEU -i "$T" $V -map $((K+1)):a -pass 2 -c:a copy -movflags +faststart $Y; mv $Y $Z
rm -r $W; ls -la $Z; ffprobe -v error -count_packets -show_entries stream=codec_type,nb_read_packets,width,height,duration -show_entries format=duration,bit_rate -of default=nw=1 $Z
