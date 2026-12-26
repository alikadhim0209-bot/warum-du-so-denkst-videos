for n in 1 2; do ffmpeg -v error -y -framerate 30 -i seq$n/%05d.jpg -i ton$n.wav -vf "ass=ut$n.ass:fontsdir=../real/ut,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -af "alimiter=limit=0.84:attack=2:release=60:level=false" -c:v libx264 -preset medium -crf 19 -maxrate 7M -bufsize 14M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -movflags +faststart teil$n.mp4 > enc$n.log 2>&1 & done; wait
for n in 1 2; do echo "== Teil $n"; cat enc$n.log; ls -la teil$n.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 teil$n.mp4
echo "-- Standbild/Schwarz:"; ffmpeg -hide_banner -nostats -i teil$n.mp4 -vf "freezedetect=n=-60dB:d=0.4,blackdetect=d=0.1" -an -f null - 2>&1 | grep -E "freeze_|black_start"
echo "-- Ton:"; ffmpeg -hide_banner -nostats -i teil$n.mp4 -vn -af "ebur128=peak=true,silencedetect=n=-45dB:d=0.8" -f null - 2>&1 | grep -E "silence_|I: |Peak:" | tail -8; done; echo FERTIG
