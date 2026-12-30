"""Fertigen Film (01 bis 46) straffen, ohne Bilder neu zu rechnen. Die Musik läuft durch, Stimme und Geräusche rücken mit.
python3 engine/kuerzen.py <id> ton.json plan.json aus.mp4   (aus.mp4 = "-": nur prüfen und neuen Text zeigen, kein Film; KLAENGE muss gesetzt sein; ton.json aus: render.mjs <id> --nurton ton.json)
plan.json: {"weg":[[von,bis],…],            Sekunden im alten Film. An einer Seite jedes Schnitts muss ein Szenenwechsel liegen, sonst springt das Bild
            oder "teile":[[von,bis],…],     stattdessen: genau diese Stücke in dieser neuen Reihenfolge (so kommt eine Erklärung erst nach der Frage)
            "klang":{"whoosh":"effekt-whoosh_sanft","huf#3":{"klang":"…","vol":.4,"dauer":.5},"boing":null},   Ersatz je Geräuschname oder für das n-te Vorkommen (#0 = erstes); null = weglassen
            "musik":"musik-verspielt_1"}
Nur bei Filmen bis 40 werden die alten errechneten Geräusche durch gespeicherte ElevenLabs-Klänge ersetzt."""
import sys,json,os,re,subprocess
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import ton
SR=ton.SR;FPS=30;W=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def K(n,v=1,d=None,**x):return dict(klang=n,vol=v,**({'dauer':d} if d else {}),**x)
ERSATZ={'whoosh':K('effekt-whoosh_sanft',.8),'plopp':K('effekt-plopp'),'ding':K('effekt-ding',.8),'wumms':K('horror-schlag_tief',1),'blubb':K('neu-blubbern_darm',.8,.6),'metall':K('effekt-metal',.7),'klack':K('alltag-schloss_klick'),'spannung':K('horror-spannung_steigt',.6,1.4,raus=.2),'wind':K('effekt-wind',.6,2.5,raus=.6),'klick':K('alltag-klick_trocken'),'zisch':K('effekt-hiss',.7,.9,raus=.3),'kratzen':K('horror-kratzen_1',.7,.7,raus=.1),'platsch':K('effekt-splash',.8),'boing':K('effekt-boing',.7),'matsch':K('effekt-splat',.7),'knack':K('effekt-crack',.8),'grollen':K('effekt-dunkles_grollen',.7,2.2,raus=.6),'richtig':K('effekt-ding',.8),'falsch':K('alltag-knopf_gross',.9),'herz':K('effekt-heart',.9,.7,raus=.1),'tick':K('alltag-klick_trocken',.7),'schnitt':K('effekt-swish',.8),'motor':K('effekt-engine',.6,1.6,raus=.4),'puff':K('effekt-thud',.7),'spritz':K('effekt-splash',.6,.5,raus=.15),'trommeln':K('effekt-trommel',.7,.9,raus=.2),'holz':K('effekt-holz_treffer',.8),'klirr':K('horror-glas_zerbricht_1',.6),'knall':K('eigene-kanonenschuss',.8),'schritt':K('horror-schritt_holz_1',.7),'huf':K('effekt-knock',.8,.22,raus=.05),'schlag':K('effekt-treffer',.8),'naehen':K('alltag-ruetteln',.5,1,raus=.1),'flamme':K('effekt-feuerstoss',.6,1.8,raus=.4),'lachen':K('mensch-lachen_leise_mann',.8),'bohren':K('effekt-engine',.6,1.1,raus=.1),'alarm':K('effekt-sirene_kurz',.6,.9,raus=.1),'knirsch':K('effekt-crack',.7)}
def main():
    i,tj,pj,aus=sys.argv[1:5];p=json.load(open(tj));plan=json.load(open(pj));d=p['dauer'];n=int(d*SR);alt=int(i.split('-')[0])<=40
    kanten=[s[0] for s in p['szenen']]+[d]
    def r30(x):  # auf ganze Bilder, an Szenenwechseln genau auf das erste Bild der neuen Szene
        x=min(x,d);k=min(kanten,key=lambda k:abs(k-x));return (int(np.ceil(k*FPS-1e-6)) if abs(k-x)<=.034 else round(x*FPS))/FPS
    if plan.get('teile'):teile=[[r30(a),r30(b)] for a,b in plan['teile']]
    else:
        teile=[];z=0
        for a,b in sorted([r30(a),r30(b)] for a,b in plan.get('weg',[])):
            assert a<b and a>=z,'Schnitte überlappen';teile.append([z,a]);z=b
        teile.append([z,r30(d)])
    teile=[t for t in teile if t[1]-t[0]>1e-3];o=sorted(teile)
    for (a,b),(c,_) in zip(o,o[1:]):assert b<=c+1e-6,('ein Stück kommt doppelt vor',a,b,c)
    nah=lambda x:min(abs(x-k) for k in kanten)<=.034
    for (a,b),(c,e) in zip(teile,teile[1:]):
        if not nah(b) and not nah(c):print(f'WARNUNG: Übergang {b:.2f} -> {c:.2f} liegt an keinem Szenenwechsel, das Bild springt. Szenen: '+' '.join(f'{k:.2f}' for k in kanten))
    S=json.load(open(f'{W}/videos/{i}/timing.json'))['saetze'];alle=[w for q in S for w in q['woerter']]
    for x in {x for t in teile for x in t}:
        for w in alle:
            if w['start']+.02<x<w['ende']-.02:print(f"WARNUNG: {x:.2f} schneidet mitten in „{w['w']}“ ({w['start']:.2f}-{w['ende']:.2f})")
    ab=[];z=0
    for a,b in teile:ab.append(z);z+=b-a
    d2=z
    def neu(t):
        for (a,b),z in zip(teile,ab):
            if a-1e-6<=t<b-1e-6:return z+t-a
    txt=[w['w'] for a,b in teile for w in alle if a<=(w['start']+w['ende'])/2<b]
    print(f"{i}: {d:.2f} -> {d2:.2f} s, Übergänge im neuen Film bei {' '.join(f'{z:.2f}' for z in ab[1:])}\nText jetzt: {' '.join(txt)}")
    if aus=='-':return
    raw=subprocess.run(['ffmpeg','-v','error','-i',f'{W}/videos/{i}/stimme.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout;v=np.frombuffer(raw,'<f4').astype(float);v=np.pad(v,(0,max(0,n-len(v))))[:n]
    v=ton.saetze_angleichen(i,v);st=[]
    for a,b in teile:
        x=v[int(a*SR):int(b*SR)].copy();f=min(int(.012*SR),len(x)//2);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);st.append(x)
    v2=np.concatenate(st);n2=int(d2*SR);v2=np.pad(v2,(0,max(0,n2-len(v2))))[:n2]
    E=[];zaehl={}
    for e in p['ton']:
        if 'ende' in e:continue
        k=e.get('sfx');e=dict(e)
        if k:
            m=zaehl.get(k,0);zaehl[k]=m+1;r=plan.get('klang',{});r=r[f'{k}#{m}'] if f'{k}#{m}' in r else r.get(k,ERSATZ.get(k))
            if r is None:continue
            r=dict(ERSATZ.get(k,{}),klang=r) if isinstance(r,str) else dict(r)
            e={'klang':r['klang'],'zeit':e['zeit'],'vol':r.get('vol',1)*e.get('vol',.5),**{a:b for a,b in r.items() if a not in('klang','vol')}}
        s=e['zeit'];b=e.get('bisZeit')
        if b is None:
            if (z:=neu(s)) is not None:e['zeit']=z;E.append(e)
            continue
        for (c,f),z in zip(teile,ab):  # langer Klang: in jedem Stück, in dem er zu hören war
            u,w=max(s,c),min(b,f)
            if w-u>.05:E.append(dict(e,zeit=z+u-c,bisZeit=z+w-c))
    st=plan.get('musik') or p['stimmung'];alt_v=ton.saetze_angleichen;ton.saetze_angleichen=lambda _i,x:x
    x=ton.neu({'ton':E,'stimmung':st},i,v2,n2);ton.saetze_angleichen=alt_v;wav=aus+'.wav';ton.schreibe(x,wav,ton.endblende(p))
    m=subprocess.run(['ffmpeg','-hide_banner','-i',wav,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;g=-13.8-float(re.findall(r'I: +(-?[0-9.]+) LUFS',m)[-1])
    m=len(teile);fc=''.join(f"[{k}:v]trim=end_frame={round((b-a)*FPS)},setpts=PTS-STARTPTS[v{k}];" for k,(a,b) in enumerate(teile))+''.join(f'[v{k}]' for k in range(m))+f"concat=n={m}:v=1:a=0,setpts=N/{FPS}/TB[v]"
    ein=[x for a,b in teile for x in ('-ss',f'{max(0,a-.5/FPS):.5f}','-t',f'{b-a+.2:.3f}','-i',f'{W}/fertig/{i}.mp4')]
    subprocess.run(['ffmpeg','-v','error','-y',*ein,'-i',wav,'-filter_complex',fc+f";[{m}:a]volume={g:.2f}dB,alimiter=limit=.76:level=false[a]",'-map','[v]','-map','[a]','-r',str(FPS),'-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-ar','48000','-shortest','-movflags','+faststart',aus],check=True);os.remove(wav)
if __name__=='__main__':main()
