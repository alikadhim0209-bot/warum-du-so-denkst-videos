"""once: land mask (global-land-mask, MIT) -> two small pictures next to this file: welt.png (whole globe) and europa.png (lon -15..35, lat 34..66, fine). python3 karte.py <folder with the wheel>"""
import sys, zipfile, io, os, glob, numpy as np, cv2
z = zipfile.ZipFile(glob.glob(sys.argv[1]+'/*.whl')[0]); n = [q for q in z.namelist() if q.endswith('.npz')][0]; d = np.load(io.BytesIO(z.read(n))); print(n, d.files, [d[k].shape for k in d.files]); land = ~d['mask'] if 'mask' in d.files else None
lat, lon = d['lat'], d['lon']; print(lat[:2], lat[-1], lon[:2], lon[-1]); land = land if lat[0] > lat[-1] else land[::-1]; H = os.path.dirname(os.path.abspath(__file__)); h, w = land.shape
g = cv2.resize(land.astype('u1')*255, (4096, 2048), interpolation=cv2.INTER_AREA); cv2.imwrite(H+'/welt.png', g)
a = land[int((90-66)/180*h):int((90-34)/180*h), int((180-15)/360*w):int((180+35)/360*w)].astype('u1')*255; cv2.imwrite(H+'/europa.png', cv2.resize(a, (3000, 1920), interpolation=cv2.INTER_AREA))
