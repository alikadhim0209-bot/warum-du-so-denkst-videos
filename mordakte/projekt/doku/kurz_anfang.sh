# sh kurz_anfang.sh <short>: nur das erste Zwoelftel neu rendern (nach Aenderung am ersten Bild in plan.json), Rest und Ton aus <short>_v1.mp4 uebernehmen
k=$1; D=kurz/$k; V=$D/${k}_v1.mp4; [ -f $V ] || cp $D/$k.mp4 $V
nice node kurz.mjs $k film 0 12 || exit 1
n=$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $D/t0.mp4)
s=$(python3 -c "print('%.6f'%($n/30))")
ffprobe -v error -select_streams v -show_entries packet=pts_time,flags -of csv=p=0 $V | grep ,K | grep -q "^$s" || { echo "kein Schluesselbild bei $s"; exit 1; }
ffmpeg -v error -y -ss $s -i $V -an -c copy -avoid_negative_ts make_zero $D/r.mp4
printf "file 't0.mp4'\nfile 'r.mp4'\n" > $D/j.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/j.txt -i $V -map 0:v -map 1:a -c copy -movflags +faststart $D/neu.mp4 && ffmpeg -v error -i $D/neu.mp4 -f null - && mv $D/neu.mp4 $D/$k.mp4 && rm $D/t0.mp4 $D/r.mp4 $D/j.txt
for f in $V $D/$k.mp4; do ffprobe -v error -show_entries stream=nb_frames,duration -of csv=p=0 $f | tr '\n' ' '; done; echo FERTIG $k
