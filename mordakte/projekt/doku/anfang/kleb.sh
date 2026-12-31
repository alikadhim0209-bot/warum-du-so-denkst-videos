# sh kleb.sh film ende bild-kbit : neuer Anfang + alter Rest (unveraendert kopiert), Ton neu aus ton.wav + Effekte
set -e; f=$1; e=$2; n=$3; S=/tmp/claude-0/s/319560874565/scratchpad/anfang; cd /home/user/doku; A=/home/user/newnan-doku/app/audio
ls $PWD/${f}_a/teile/???.mp4 | sed "s/.*/file '&'/" > $S/$f.lst
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $S/$f.lst -frames:v $n -vf hqdn3d=2:1:3:3 -c:v libx264 -preset fast -b:v ${B:-2400}k -maxrate 7200k -bufsize 14400k -pix_fmt yuv420p -an -video_track_timescale 15360 $S/${f}_1.mp4
ffmpeg -nostdin -v error -y -ss $e -i $f/${f}_neu.mp4 -map 0:v -c copy -an -video_track_timescale 15360 $S/${f}_2.mp4
for i in 1 2; do ffprobe -v error -show_data_hash md5 -show_entries stream=extradata_hash,nb_frames,start_time -of csv=p=0 $S/${f}_$i.mp4; done
printf "file '%s'\nfile '%s'\n" $S/${f}_1.mp4 $S/${f}_2.mp4 > $S/${f}_k.lst
# Effekte: Schlag beim ersten Bild, leises Wischen an den neuen Schnitten
python3 - $f <<'P'
import json,subprocess,sys,numpy as np,wave
f=sys.argv[1];SR=48000;A='/home/user/newnan-doku/app/audio/'
ld=lambda p:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-ar',str(SR),'-ac','2','-f','f32le','-']),np.float32).reshape(-1,2)
O=np.zeros((SR*14,2),np.float32)
def put(k,t,v,d=None):
    x=ld(A+k+'.wav').copy();x*=v/np.abs(x).max()
    if d:x=x[:int(d*SR)];x[-SR//4:]*=np.linspace(1,0,SR//4)[:,None]
    i=int(t*SR);x=x[:len(O)-i];O[i:i+len(x)]+=x
put('boomtail',0,.34 if f!='ripper' else .22,2.6)
T=json.load(open(f'/home/user/doku/{f}_a/plan.json'));
for b in T['T'][1:]:
    if b['t']<T['total']-.1:put('whoosh',max(0,b['t']-.12),.07)
w=wave.open(f'/tmp/claude-0/s/319560874565/scratchpad/anfang/{f}_fx.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(O,-1,1)*32767).astype('<i2').tobytes());w.close()
P
ffmpeg -nostdin -v error -y -f concat -safe 0 -i $S/${f}_k.lst -i $f/ton.wav -i $S/${f}_fx.wav -filter_complex "[1:a][2:a]amix=inputs=2:duration=first:normalize=0,volume=2dB,aresample=192000,alimiter=limit=0.7:level=0:attack=2:release=60,aresample=48000[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart $f/${f}_anfang.mp4
rm $S/${f}_2.mp4
ffprobe -v error -show_entries stream=codec_name,nb_frames,duration:format=size -of csv=p=0 $f/${f}_anfang.mp4
ffmpeg -nostdin -nostats -hide_banner -v info -i $f/${f}_anfang.mp4 -vf blackdetect=d=0.6:pix_th=0.06,freezedetect=n=-60dB:d=4 -af silencedetect=n=-45dB:d=2,ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E "black_start|freeze_start|silence_start|I: |Peak:|rror" || true
echo GEPRUEFT $f
