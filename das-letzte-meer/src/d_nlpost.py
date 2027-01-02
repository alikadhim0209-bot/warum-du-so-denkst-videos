import sys,os,json; k=int(sys.argv[1]); sys.argv=['x']
import d_post as D
D.cv2.setNumThreads(1); L=json.load(open(D.WD+'/nachlicht.json'))
for n in L[k::4]:
    for q in 'ab':
        o=f'{D.WD}/nl_jpg/{q}/{n:04d}.jpg'
        if not os.path.exists(o): D.do(n,o,(1080,1920),f'{D.WD}/exr_p/{q}')
