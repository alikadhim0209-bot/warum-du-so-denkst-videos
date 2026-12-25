# sh kurz_bau.sh <short> : rendert 12 Stuecke mit 4 Arbeitern, setzt Ton darauf -> kurz/<short>/<short>.mp4
k=$1; N=12; rm -f kurz/$k/t*.mp4 kurz/$k/l.txt
seq 0 $((N-1)) | xargs -P${P:-4} -I{} node kurz.mjs $k film {} $N
for w in $(seq 0 $((N-1))); do echo "file 't$w.mp4'" >> kurz/$k/l.txt; done
ffmpeg -v error -y -f concat -safe 0 -i kurz/$k/l.txt -i kurz/$k/ton.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest kurz/$k/$k.mp4 && rm kurz/$k/t*.mp4 && ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 kurz/$k/$k.mp4 && ls -la kurz/$k/$k.mp4 && echo FERTIG $k
