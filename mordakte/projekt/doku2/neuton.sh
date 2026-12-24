# sh neuton.sh <film> <datei.mp4>: nur den Ton neu mischen und einsetzen, Bild bleibt unveraendert
cd /home/user/doku; d=$1; f=$d/$2; n=$d/neu_$2
OHNE=${OHNE-1} python3 ton.py $d > $d/ton.log 2>&1 || { tail -2 $d/ton.log; exit 1; }
ffmpeg -nostdin -v error -y -i $f -i $d/$([ "${OHNE-1}" = 1 ] && echo ton_ohne.wav || echo ton.wav) -map 0:v -map 1:a -af volume=2dB,alimiter=limit=0.89:level=0 -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart $n || exit 1
a=$(ffmpeg -nostdin -v error -i $f -map 0:v -c copy -f md5 -); b=$(ffmpeg -nostdin -v error -i $n -map 0:v -c copy -f md5 -)
da=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $f); db=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $n)
l=$(ffmpeg -nostdin -hide_banner -i $n -vn -af silencedetect=n=-45dB:d=2,ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E "^ +I:|Peak:|silence_start" | tr -s ' ' | tr '\n' ' ')
[ "$a" = "$b" ] && mv $n $f && echo "$d Bild gleich, $da -> $db s, $l" || echo "$d BILD ANDERS $a $b"
