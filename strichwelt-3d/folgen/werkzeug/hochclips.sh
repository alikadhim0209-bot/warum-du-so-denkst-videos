#!/bin/bash
# hochclips.sh FOLGE [de]   Hochformat-Clips (hoechstens 3 Minuten) aus einem Querfilm. Braucht stand/FOLGE/src/FOLGE_hoch.js (Bildausschnitte) und FOLGE.clips.json:
# [{"name":"teil1","schild":"TEIL 1","stuecke":[[von,bis],...]}, ...] in Sekunden. Mehrfach aufrufbar, setzt fort. Ergebnis: filme/FOLGE_NAME.de.mp4
set -u; K=$1; L=${2:-de}; Z=$(cd "$(dirname "$0")/.." && pwd); A=$Z/arbeit/${K}_hoch; mkdir -p $A/quelle $A/bilder
[ -d $A/quelle/src ] || { cp -r $Z/src $Z/ton $A/quelle/; }; for o in src ton; do find $Z/stand/$K/$o -maxdepth 1 -type f -name "$K*" -exec cp {} $A/quelle/$o/ \;; done
cd $A/quelle/src; cp $Z/src/*.js $Z/src/page.html .; cp $Z/stand/$K/src/$K* .; [ -d node_modules/three ] || npm install --no-audit --no-fund --silent
export W=1080 P=60 K A Q="lang=$L" N; N=$(python3 -c "import json;print(round(json.load(open('$K.$L.json'))['dauer']*30))")
paket() { v=$1; b=$((v+P)); [ $b -gt $N ] && b=$N; for versuch in 1 2 3; do f=$v; while [ $f -lt $b ] && [ -s $A/bilder/f_$(printf %05d $f).jpg ]; do f=$((f+1)); done; [ $f -ge $b ] && break; timeout 1200 node render.js $K $A/bilder $f $b </dev/null >> $A/protokoll.txt 2>&1; done; }
export -f paket; seq 0 $P $((N-1)) | xargs -P 4 -I{} bash -c 'paket {}'; da=$(ls $A/bilder | wc -l); echo "$K hoch: $da von $N"; [ $da -ge $N ] || exit 1
python3 $Z/werkzeug/film_pruefen.py $A/bilder > $Z/filme/${K}_hoch.pruefung.txt
python3 - $K $L $Z $A <<'P'
import json,sys,subprocess
K,L,Z,A=sys.argv[1:]
SCHILD='''const{chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});const f=fs.readFileSync('node_modules/@fontsource/libre-franklin/files/libre-franklin-latin-900-normal.woff2').toString('base64');
await p.setContent(`<style>@font-face{font-family:LF;font-weight:900;src:url(data:font/woff2;base64,${f})}body{margin:0;background:transparent}div{position:absolute;top:190px;left:0;width:1080px;text-align:center}span{font:900 62px LF;color:#fff;background:#e0162b;border:6px solid #000;border-radius:22px;padding:12px 34px;letter-spacing:2px}</style><div><span>${process.argv[1]}</span></div>`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:process.argv[2],omitBackground:true});await b.close()})()'''
for c in json.load(open(f'{Z}/stand/{K}/src/{K}.clips.json')):
    f=[];n=len(c['stuecke'])
    for i,(a,b) in enumerate(c['stuecke']):
        a,b=round(a*30),round(b*30); d=(b-a)/30
        f.append(f"[0:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}];[1:a]atrim={a/30}:{b/30},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st={d-.12}:d=0.12[a{i}]")
    f.append(''.join(f'[v{i}][a{i}]' for i in range(n))+f'concat=n={n}:v=1:a=1[v][a]')
    s=f"{A}/schild_{c['name']}.png"; subprocess.run(['node','-e',SCHILD,c['schild'],s],check=True,cwd=f'{A}/quelle/src')
    f[-1]=f[-1].replace('[v][a]','[w][a]'); f.append('[w][2:v]overlay=0:0[v]')
    aus=f"{Z}/filme/{K}_{c['name']}.{L}.mp4"
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',f'{A}/bilder/f_%05d.jpg','-i',f'{Z}/stand/{K}/{K}.{L}.mix.m4a','-i',s,'-filter_complex',';'.join(f),'-map','[v]','-map','[a]','-c:v','libx264','-preset','medium','-crf','19','-maxrate','5500k','-bufsize','11M','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart',aus],check=True); print(aus)
P
