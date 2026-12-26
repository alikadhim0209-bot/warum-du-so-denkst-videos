import sys; sys.argv=['x','-']
from tafel2 import *; import shutil
def quad(p,q):
    im=Image.open(p).convert('RGB'); w,h=im.size; o=int((h-w)*.45); im.crop((0,o,w,o+w)).save(q,quality=96); return q
tafel(f'{W}/abgabe7/6_koerper_a_oder_b.jpg','DEINE 4 MIT SCHWARZ',[(quad(f'{W}/out/nk21g.jpg','/dev/shm/wa.jpg'),'A','Schwarz aus den Wunden','Risse wachsen heraus'),(quad(f'{W}/out/nk22g.jpg','/dev/shm/wb.jpg'),'B','Wunden und Tusche','Striche wie im Gesicht')])
shutil.copy(f'{W}/out/ng21g.jpg',f'{W}/abgabe7/5_gesicht_neu.jpg')
