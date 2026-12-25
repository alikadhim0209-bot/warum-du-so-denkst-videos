"""Only for handy-klingelt-am-ohr s12: the red flyer in the mailbox becomes grey in the plate, because it peeks out right beside Karim's nose and looks like a red spot on his face.
python3 episodes/handy-klingelt-am-ohr.s12.py     after   film.py plates handy-klingelt-am-ohr s12   (running it twice changes nothing more)"""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']
import film, cv2, numpy as np
e = film.load('handy-klingelt-am-ohr'); s = next(x for x in e['shots'] if x['id'] == 's12'); p = f'{film.W}/plates/{film.key_of(s)}.png'
q = cv2.imread(p, cv2.IMREAD_UNCHANGED); h, w = q.shape[:2]; top = 65535. if q.dtype == np.uint16 else 255.; a = q[..., :3].astype('f4')/top
box = np.zeros((h, w), 'f4'); box[int(h*.315):int(h*.350), int(w*.125):int(w*.265)] = 1
red = np.clip((a[..., 2]-np.maximum(a[..., 0], a[..., 1])-.04)/.10, 0, 1)*box; red = np.maximum(red, cv2.GaussianBlur(cv2.dilate(red, np.ones((3, 3), 'u1')), (0, 0), .7))[..., None]
g = a[..., 2:3]; paper = g*np.array([.70, .74, .73], 'f4')      # light and folds stay, only the colour goes
a = a*(1-red)+paper*red; q[..., :3] = np.rint(np.clip(a, 0, 1)*top).astype(q.dtype); cv2.imwrite(p, q); print('red pixels', int((red > .5).sum()))
