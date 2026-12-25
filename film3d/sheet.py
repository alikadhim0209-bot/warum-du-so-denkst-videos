import sys; from PIL import Image
o=sys.argv[1]; I=[Image.open(p).convert('RGB') for p in sys.argv[2:]]; h=max(i.height for i in I); W=Image.new('RGB',(sum(i.width for i in I),h)); x=0
for i in I: W.paste(i,(x,0)); x+=i.width
W.save(o)
