# Titelbild: nach werkzeug/titelbild.sh abwasch 4.9 die Kanalschrift darauflegen (aus dem Ordner folgen starten)
from PIL import Image, ImageDraw, ImageFont
p='filme/abwasch.titelbild.jpg'; im=Image.open(p).convert('RGB'); F='arbeit/abwasch/src/node_modules/@fontsource/abril-fatface/files/abril-fatface-latin-400-normal.woff'
lay=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(lay)
for s,y,g,c in (('MAMA',130,170,'#ffd21e'),('STREIKT!',300,190,'#ffffff')): d.text((540,y),s,font=ImageFont.truetype(F,g),fill=c,anchor='mm',stroke_width=18,stroke_fill='#14101c')
lay=lay.rotate(2.5,resample=Image.BICUBIC,center=(540,220)); im.paste(lay,(0,0),lay); im.save(p,quality=93)
