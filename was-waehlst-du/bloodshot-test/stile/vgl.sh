S=/tmp/claude-0/s/954412043283/scratchpad; F=$(fc-match -f %{file} "DejaVu Sans:bold"); O=$S/proben; mkdir -p $O $S/vl $S/al; P=$S/anime_dl/x/anime/v45/bin/python
t(){ echo "drawtext=fontfile=$F:text='$1':fontsize=34:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=12:x=24:y=24"; }
mach(){ # links rechts name
ffmpeg -v error -y -framerate 24 -i $1 -framerate 24 -i $2 -filter_complex "[0:v]scale=720:1280:flags=area,$(t BISHER)[a];[1:v]$(t BLOODSHOT)[b];[a][b]hstack,format=yuv420p" -c:v libx264 -crf 17 -preset slow -movflags +faststart -an $O/$3-vergleich.mp4
ffmpeg -v error -y -framerate 24 -i $2 -vf format=yuv420p -c:v libx264 -crf 16 -preset slow -movflags +faststart -an $O/$3-bloodshot.mp4; }
rm -f $S/al/*; i=0; for f in $(ls $S/links/*.jpg); do ln -sf $f $S/vl/$(printf %03d $i).jpg; i=$((i+1)); done
[ "$1" != anime ] && mach $S/vl/%03d.jpg $S/rechts/%03d.png stickman-gartenstuhl
[ "$1" = strich ] && exit
$P -c "
import cv2,os
c=cv2.VideoCapture('$S/anime_dl/wd.mp4')
for k in range(56):
    i=216+int(k*1.25+.5); c.set(1,i); cv2.imwrite('$S/al/l%03d.png'%k,cv2.resize(c.read()[1],(720,1280),interpolation=3)); q='$S/al/r%03d.png'%k
    if os.path.lexists(q): os.remove(q)
    os.symlink('$S/arechts/%04d.png'%i,q)"
mach $S/al/l%03d.png $S/al/r%03d.png anime-wasserdieb
