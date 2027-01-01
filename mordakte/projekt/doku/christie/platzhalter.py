# python3 christie/platzhalter.py : graue, beschriftete Ersatzbilder in richtiger Größe, nur wo das echte Foto in christie/bilder/ noch fehlt
import os
from PIL import Image,ImageDraw,ImageFont
G=dict(christie1964=(1080,1400,'PORTRÄT 1964'),newlands=(2400,1100,'NEWLANDS CORNER'),silentpool=(1600,1100,'SILENT POOL'),doyle=(1200,1500,'CONAN DOYLE'),hotel=(1600,1100,'HOTEL HARROGATE'),wagen=(1600,1060,'MORRIS COWLEY'))
for k,(w,h,x) in G.items():
    f=f'christie/bilder/{k}.jpg'
    if os.path.exists(f):continue
    im=Image.new('RGB',(w,h),'#6c7074');d=ImageDraw.Draw(im);F=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf',52);d.rectangle((16,16,w-16,h-16),outline='#9a9ea2',width=6);d.text((w/2,h/2),'PLATZHALTER\n'+x,fill='#d8dadc',font=F,anchor='mm',align='center');im.save(f,quality=88)
