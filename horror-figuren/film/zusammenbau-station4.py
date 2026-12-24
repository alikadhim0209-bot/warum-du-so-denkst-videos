import subprocess as sp, sys, os
os.chdir('/tmp/s4t'); F='scale=out_color_matrix=bt709:out_range=tv,format=yuv420p'
P=[(5194,5227,'d'),(5318,5380,'d'),(6807,6872,'b'),(6987,7110,'b'),(8496,8631,'d'),(8677,8806,'d'),(9311,9400,'d'),(10034,10972,'c'),(11209,11262,'c'),(12633,12722,'c')]
for a,b,d in P:
    for n in range(a,b): assert os.path.getsize(f'/tmp/s4{d}/bilder/{n:05d}.jpg')>8000,n
seg=[(0,4893,'bild','')]; pos=4893
def film(a,b):
    if a<9786: seg.append((a,min(b,9786),'t2',4893))
    if b>9786: seg.append((max(a,9786),b,'t3',9786))
for a,b,d in P:
    if a>pos: film(pos,a)
    seg.append((a,b,'bild',d)); pos=b
film(pos,14678)
assert sum(b-a for a,b,*_ in seg)==14678 and all(x[1]==y[0] for x,y in zip(seg,seg[1:]))
def durch(aus):
    e=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1080x1920','-framerate','24','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-i','-','-vf','hqdn3d=1.2:1.2:3:3,setsar=1','-c:v','libx264','-preset','medium','-b:v','1010k','-maxrate','5M','-bufsize','10M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-passlogfile','zwei']+aus,stdin=sp.PIPE)
    for a,b,q,x in seg:
        if q=='bild': i=['-framerate','24','-start_number',str(a),'-i',f'/tmp/s4{x}/bilder/%05d.jpg','-vf',F]
        else: i=(['-ss',f'{(a-x-.5)/24:.5f}'] if a>x else [])+['-i',q+'.mp4']
        sp.run(['ffmpeg','-v','error']+i+['-frames:v',str(b-a),'-fps_mode','passthrough','-pix_fmt','yuv420p','-f','rawvideo','-'],stdout=e.stdin,check=True)
    e.stdin.close(); assert e.wait()==0
durch(['-pass','1','-an','-f','null','/dev/null']); durch(['-pass','2','-an','stumm.mp4'])
sp.run(['ffmpeg','-v','error','-y','-i','stumm.mp4','-i','/home/user/warum-du-so-denkst-videos/horror-figuren/film/station4-mix.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart','station4.mp4'],check=True)
