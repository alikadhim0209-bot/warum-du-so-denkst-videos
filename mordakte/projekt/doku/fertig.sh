# sh fertig.sh <dir> <ausgabe.mp4> <video-kbit> : Teile verbinden, Ton dazu, pruefen
D=$1;O=$2;B=${3:-2400};N=$(python3 -c "import json,math;p=json.load(open('$D/plan.json'));print(math.ceil(p['total']*p['FPS']/300))")
C=$(ls $D/teile/???.mp4|wc -l);[ "$C" = "$N" ]||{ echo "Teile $C von $N";exit 1;}
ls $PWD/$D/teile/???.mp4|sed "s/.*/file '&'/" > $D/liste.txt
nice ffmpeg -nostdin -v error -y -f concat -safe 0 -i $D/liste.txt -i $D/${TON:-ton.wav} -map 0:v -map 1:a -af volume=2dB,alimiter=limit=0.89:level=0 -vf hqdn3d=2:1:3:3 -c:v libx264 -preset fast -b:v ${B}k -maxrate $((B*3))k -bufsize $((B*6))k -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart "$O"
ls -la "$O";ffprobe -v error -show_entries stream=codec_name,duration,width,height -of csv=p=0 "$O"
ffmpeg -nostdin -nostats -hide_banner -i "$O" -vf blackdetect=d=0.6:pix_th=0.06,freezedetect=n=-60dB:d=4 -af silencedetect=n=-45dB:d=2,ebur128=peak=true:framelog=quiet -f null - 2>&1|grep -E "black_start|freeze_start|silence_start|I: |Peak:|rror"
echo geprueft
