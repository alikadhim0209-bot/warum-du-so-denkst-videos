import sys;from PIL import Image,ImageDraw
I=[Image.open(f'kurz/{k}/b.jpg') for k in sys.argv[2:]];H=sum(i.height+16 for i in I);o=Image.new('RGB',(I[0].width,H));y=0;d=ImageDraw.Draw(o)
for k,i in zip(sys.argv[2:],I):d.text((4,y+2),k,fill='white');o.paste(i,(0,y+16));y+=i.height+16
o.save(sys.argv[1],quality=88)
