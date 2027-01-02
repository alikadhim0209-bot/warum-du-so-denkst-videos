set -e
S=/tmp/claude-0/s/424093067176/scratchpad; cd /tmp/claude-0/s/312061031910/scratchpad/anime/src_d
for k in 0 1 2 3; do ../v45/bin/python d_schnitt.py teil $k 4 & done; wait
../v45/bin/python d_schnitt.py film ../out/d_roh.mp4 ohne
cd ..
AF="loudnorm=I=-14:TP=-1.3:LRA=11,aresample=192000,alimiter=limit=0.74:attack=3:release=60:level=disabled"
ffmpeg -y -loglevel error -i d_ton_ohne.wav -af "$AF,aresample=48000" -t 64.6 -c:a pcm_f32le $S/ton1.wav
I=$(ffmpeg -hide_banner -nostats -i $S/ton1.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); G=$(awk "BEGIN{print -14-($I)}"); echo "Lautheit $I, Korrektur $G dB"
ffmpeg -y -loglevel error -i out/d_roh.mp4 -i $S/ton1.wav -map 0:v -map 1:a -c:v copy -af "volume=${G}dB" -t 64.6 -c:a aac -b:a 256k -movflags +faststart out/d_stumm.mp4
ffmpeg -y -loglevel error -i out/d_stumm.mp4 -vf scale=540:960 -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 160k $S/fertig_klein.mp4
O="-c:v libx264 -preset slow -b:v 11500k -maxrate 20M -bufsize 32M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709:out_range=tv -an -passlogfile $S/x2"
ffmpeg -y -loglevel error -framerate 30 -i fr_d/%04d.jpg $O -pass 1 -f null /dev/null
ffmpeg -y -loglevel error -framerate 30 -i fr_d/%04d.jpg $O -pass 2 -movflags +faststart $S/ohne-text.mp4
for f in out/d_stumm.mp4 $S/fertig_klein.mp4 $S/ohne-text.mp4; do echo "== $f $(stat -c %s $f)"; ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration -of csv=p=0 $f; ffmpeg -hide_banner -nostats -i $f -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2; ffmpeg -hide_banner -nostats -i $f -vf "scale=180:-2,blackdetect=d=0.01:pix_th=0.10" -an -f null - 2>&1 | grep black_start || echo "kein schwarzes Bild"; done
