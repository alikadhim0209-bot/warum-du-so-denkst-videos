# sh vorfertig.sh <film> <ausgabe.mp4> : Vorschau-Teile + Musik/Geraeusche
D=$1;N=$(python3 -c "import json,math;p=json.load(open('$D/plan.json'));print(math.ceil(round(p['total']*12.5)/150))");C=$(ls $D/vorschau/???.mp4|wc -l);[ "$C" = "$N" ]||{ echo "Teile $C von $N";exit 1;}
ls $PWD/$D/vorschau/???.mp4|sed "s/.*/file '&'/" > $D/vliste.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $D/vliste.txt -i $D/ton_ohne.wav -map 0:v -map 1:a -vf "drawtext=text='VORSCHAU OHNE STIMME':x=(w-tw)/2:y=8:fontsize=13:fontcolor=white@0.55" -c:v libx264 -preset veryfast -crf 25 -pix_fmt yuv420p -c:a aac -b:a 128k -shortest -movflags +faststart "$2"; ls -la "$2"; ffprobe -v error -show_entries format=duration -of csv=p=0 "$2"
