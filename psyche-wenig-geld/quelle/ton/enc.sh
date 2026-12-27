cd /tmp/claude-0/s/212920578447/scratchpad/geld; V="-c:v libx264 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -ar 48000 -shortest -movflags +faststart"
if [ "$1" = 16 ]; then ffmpeg -v error -y -framerate 30 -i b16/%05d.jpg -i mix.wav -vf "ass=ut16.ass:fontsdir=../real/ut,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" $V -preset medium -crf 18 -maxrate 14M -bufsize 28M -b:a 320k long.mp4; L=long
else rm -rf s1 s2; mkdir s1 s2; python3 - <<'P'
import os
n=0
for f in list(range(0,4832))+list(range(9000,9189)):os.link(f'bh/{f:05d}.jpg',f's1/{n:05d}.jpg');n+=1
n=0
for f in list(range(12000,12186))+list(range(4832,7553)):os.link(f'bh/{f:05d}.jpg',f's2/{n:05d}.jpg');n+=1
P
for n in 1 2; do ffmpeg -v error -y -framerate 30 -i s$n/%05d.jpg -i ton$n.wav -vf "ass=ut$n.ass:fontsdir=../real/ut,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" $V -preset medium -crf 19 -maxrate 7M -bufsize 14M -b:a 256k teil$n.mp4 & done; wait; L="teil1 teil2"; fi
for n in $L; do echo "== $n"; ls -la $n.mp4; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 $n.mp4
ffmpeg -hide_banner -nostats -i $n.mp4 -vf "freezedetect=n=-60dB:d=0.4,blackdetect=d=0.1" -an -f null - 2>&1 | grep -E "freeze_|black_start"
ffmpeg -hide_banner -nostats -i $n.mp4 -vn -af "ebur128=peak=true,silencedetect=n=-45dB:d=0.8" -f null - 2>&1 | grep -E "silence_|I: |Peak:" | tail -8; done; echo FERTIG
