"""draws all printed matter of the office / bank set once -> gen/*.jpg.  python3 make_tex.py [handwriting font file]   (texts are invented; fonts are only used for drawing)"""
import sys, os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, 'gen'); os.makedirs(OUT, exist_ok=True); FD = '/usr/share/fonts/'
F = lambda s, b=0, k='inter': ImageFont.truetype({'inter': FD+('opentype/inter/Inter-Bold.otf' if b else 'opentype/inter/Inter-Regular.otf'), 'carlito': FD+f'truetype/crosextra/Carlito-{"Bold" if b else "Regular"}.ttf', 'serif': FD+f'truetype/crosextra/Caladea-{"Bold" if b else "Regular"}.ttf', 'hand': sys.argv[1] if len(sys.argv) > 1 else FD+'truetype/crosextra/Carlito-Italic.ttf'}[k], s)
R = random.Random(7); N = np.random.default_rng(7)
def save(im, n, q=90): im.convert('RGB').save(os.path.join(OUT, n+'.jpg'), quality=q)
def grain(im, a=3): x = np.asarray(im.convert('RGB')).astype('f4'); return Image.fromarray(np.clip(x+N.normal(0, a, x.shape[:2])[..., None], 0, 255).astype('u1'))
def smooth(w, h, c, seed): g = np.random.default_rng(seed).random((h//c+3, w//c+3)); return np.asarray(Image.fromarray((g*255).astype('u1')).resize((w, h), Image.BICUBIC)).astype('f4')/255
# --- folder spines: 16 x (160 x 640) = 8 x 32 cm
W = Image.new('RGB', (2560, 640)); T = [('Rechnungen', 'Eingang', 'A – K'), ('Rechnungen', 'Eingang', 'L – Z'), ('Personal', '', ''), ('Verträge', 'Lieferanten', ''), ('Kunden', 'A – F', ''), ('Kunden', 'G – M', ''), ('Kunden', 'N – Z', ''), ('Bank', 'Auszüge', ''), ('Projekte', 'laufend', ''), ('Steuer', 'Belege', ''), ('Angebote', '1. Halbjahr', ''), ('Angebote', '2. Halbjahr', ''), ('Schriftverkehr', '', ''), ('Reisekosten', '', ''), ('Protokolle', 'Team', ''), ('Ablage', '', '')]
COL = ['marb', 'marb', '#a3272a', '#25436e', 'marb', 'marb', 'marb', '#2f6b4a', '#c9992b', 'marb', '#25436e', '#25436e', '#3b3b3d', 'marb', '#7d2c4c', 'marb']
for i, (t, c) in enumerate(zip(T, COL)):
    if c == 'marb': a = (smooth(160, 640, 22, i)+.6*smooth(160, 640, 9, i+50))/1.6; v = np.where(a > .60, 150, np.where(a > .52, 88, 30))[..., None]*np.array([1, 1, 1.01]); s = Image.fromarray(np.clip(v, 0, 255).astype('u1')).filter(ImageFilter.GaussianBlur(1.6))
    else: s = Image.new('RGB', (160, 640), c)
    d = ImageDraw.Draw(s); d.rectangle((26, 96, 134, 420), fill='#e6e1d3'); d.rectangle((26, 96, 134, 108), fill={'marb': '#8d8d8d'}.get(c, c)); y = 100; tx = Image.new('RGB', (300, 100), '#e6e1d3'); q = ImageDraw.Draw(tx); hand = i % 3 == 1
    q.text((6, 6), t[0], font=F(54 if hand else 42 if len(t[0]) < 11 else 36, 1, 'hand' if hand else 'carlito'), fill='#20304f' if hand else '#1a1a1a'); q.text((8, 54), ' '.join(t[1:]), font=F(40 if hand else 30, 0, 'hand' if hand else 'carlito'), fill='#20304f' if hand else '#333'); s.paste(tx.rotate(90, expand=True), (30, 112))
    d.ellipse((52, 500, 108, 556), fill='#0b0b0b', outline='#c9c9c9', width=7); d.line((0, 0, 0, 640), fill='#222', width=3); d.line((159, 0, 159, 640), fill='#1a1a1a', width=3); W.paste(s, (i*160, 0))
save(grain(W, 4), 'ordner')
# --- sheets of paper: 4 x 2 A4
def lines(d, x, y, w, n, lh=12, c='#444', h=3):
    for k in range(n):
        ww = w*(R.uniform(.88, 1) if k < n-1 else R.uniform(.3, .7)); u = x
        while u < x+ww: l = R.uniform(8, 38); d.rectangle((u, y+k*lh, min(u+l, x+ww), y+k*lh+h), fill=c); u += l+5
def chart(d, x, y, w, h, n=7, c=('#2d5b8c', '#c98a2b')):
    d.line((x, y, x, y+h, x+w, y+h), fill='#555', width=2)
    for k in range(n):
        for j, cc in enumerate(c): q = h*R.uniform(.3, .95); b = w/n*.36; u = x+8+k*w/n+j*b; d.rectangle((u, y+h-q, u+b*.9, y+h-1), fill=cc)
W = Image.new('RGB', (4*420, 2*594), '#fff')
for i in range(8):
    s = Image.new('RGB', (420, 594), '#f4f2ec'); d = ImageDraw.Draw(s)
    if i in (0, 3): d.text((40, 36), 'Rechnung' if i else 'Angebot', font=F(26, 1, 'carlito'), fill='#222'); lines(d, 40, 90, 140, 4); lines(d, 290, 90, 90, 3); [d.rectangle((40, 190+k*30, 380, 191+k*30), fill='#999') for k in range(9)]; [(lines(d, 46, 200+k*30, 180, 1), d.text((330, 196+k*30), f'{R.randint(12, 990)},{R.randint(10, 99)}', font=F(13, 0, 'carlito'), fill='#222')) for k in range(8)]; d.text((292, 446), 'Summe', font=F(15, 1, 'carlito'), fill='#111'); lines(d, 40, 500, 340, 3)
    elif i in (1, 5): d.text((40, 36), 'Auswertung', font=F(24, 1, 'carlito'), fill='#1f3d63'); chart(d, 50, 90, 320, 150); lines(d, 40, 270, 340, 8); chart(d, 50, 390, 150, 110, 4); lines(d, 230, 395, 150, 9)
    elif i == 2: d.text((40, 36), 'Vertrag', font=F(26, 1, 'serif'), fill='#111'); [ (d.text((40, 90+k*105), f'§ {k+1}', font=F(15, 1, 'serif'), fill='#111'), lines(d, 40, 115+k*105, 340, 5)) for k in range(4)]; d.line((40, 545, 180, 545), fill='#333'); d.line((240, 545, 380, 545), fill='#333'); d.line([(50+k*3, 535-12*math.sin(k*.9)*math.cos(k*.23)) for k in range(36)], fill='#1b2f7a', width=2)
    elif i == 4: [d.line((0, 40+k*22, 420, 40+k*22), fill='#b9c7da') for k in range(25)]; [d.text((40, 36+k*44), t, font=F(34, 0, 'hand'), fill='#1d2f66') for k, t in enumerate(('Termin Donnerstag 10 Uhr', 'Frau Berger zurückrufen', 'Angebot prüfen', 'Unterlagen kopieren', 'Kaffee besorgen!'))]
    elif i == 6: lines(d, 40, 60, 150, 4); d.text((40, 170), 'Sehr geehrte Damen und Herren,', font=F(16, 0, 'carlito'), fill='#222'); lines(d, 40, 205, 340, 16, 15); d.text((40, 470), 'Mit freundlichen Grüßen', font=F(16, 0, 'carlito'), fill='#222'); d.line([(50+k*3, 520-14*math.sin(k*.7)*math.cos(k*.31)) for k in range(40)], fill='#1b2f7a', width=2)
    else:
        d.text((40, 36), 'Übersicht', font=F(22, 1, 'carlito'), fill='#222'); [d.line((40, 80+k*20, 380, 80+k*20), fill='#bbb') for k in range(24)]; [d.line((40+k*68, 80, 40+k*68, 540), fill='#bbb') for k in range(6)]; [d.text((46+c*68, 82+k*20), str(R.randint(10, 9999)), font=F(12, 0, 'carlito'), fill='#333') for k in range(23) for c in range(5) if R.random() < .85]
    W.paste(s, ((i % 4)*420, (i//4)*594))
save(grain(W, 2), 'papiere')
# --- monitor contents 960 x 540
def win(title, bar='#2b5d8f'): s = Image.new('RGB', (960, 540), '#f5f6f7'); d = ImageDraw.Draw(s); d.rectangle((0, 0, 960, 26), fill=bar); d.text((12, 5), title, font=F(13, 1), fill='#fff'); d.rectangle((0, 510, 960, 540), fill='#20262c'); [d.rounded_rectangle((10+k*34, 515, 32+k*34, 535), 4, fill=c) for k, c in enumerate(('#4d8fd1', '#d9a441', '#5fa86b', '#c65b5b', '#8d9aa5'))]; d.text((906, 517), f'{R.randint(9, 16)}:{R.randint(10, 59)}', font=F(13), fill='#ddd'); return s, d
s, d = win('Umsatz_Übersicht – Tabelle', '#2f7a4c'); d.rectangle((0, 26, 960, 78), fill='#e6e9ea'); [d.rounded_rectangle((12+k*44, 36, 44+k*44, 66), 4, fill='#cfd5d8') for k in range(14)]
for k in range(21): y = 80+k*20; d.line((0, y, 960, y), fill='#d2d6d8'); d.text((10, y+3), str(k+1), font=F(11), fill='#777')
for c in range(10): x = 40+c*96; d.line((x, 80, x, 500), fill='#d2d6d8'); [d.text((x+8, 83+k*20), ('Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split()+['']*9)[k] if c == 0 else f'{R.randint(1, 99)}.{R.randint(100, 999)}', font=F(12, k == 12), fill='#223') for k in range(17) if c == 0 or c < 7]
d.rectangle((640, 250, 940, 480), fill='#fff', outline='#bbb'); chart(d, 660, 270, 260, 180, 6, ('#2f7a4c', '#9cc7a9')); save(s, 'schirm_0')
s, d = win('Posteingang'); d.rectangle((0, 26, 180, 510), fill='#e4e9ee'); [d.text((16, 46+k*30), t, font=F(14, k == 0), fill='#234') for k, t in enumerate(('Posteingang  12', 'Entwürfe', 'Gesendet', 'Archiv', 'Papierkorb', 'Projekte', 'Kunden'))]; d.rectangle((180, 26, 470, 510), fill='#fff')
for k, t in enumerate(('Rückfrage zum Angebot', 'Termin am Donnerstag', 'Unterlagen fehlen noch', 'Protokoll Teamrunde', 'Urlaubsantrag', 'Rechnung zur Freigabe', 'Kundentermin verschoben', 'Neue Preisliste')): d.rectangle((180, 26+k*60, 470, 85+k*60), fill='#dbe8f5' if k == 1 else '#fff', outline='#e2e2e2'); d.text((194, 34+k*60), t, font=F(14, k < 3), fill='#222'); lines(d, 194, 60+k*60, 230, 1, c='#999')
d.text((500, 50), 'Termin am Donnerstag', font=F(22, 1), fill='#222'); lines(d, 500, 100, 420, 12, 20, '#666', 5); save(s, 'schirm_1')
s, d = win('Kalender', '#7a3f5f'); [ (d.line((60+k*180, 26, 60+k*180, 510), fill='#ccc'), d.text((70+k*180, 34), t, font=F(15, 1), fill='#444')) for k, t in enumerate(('Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'))]; [ (d.line((0, 60+k*45, 960, 60+k*45), fill='#ddd'), d.text((10, 64+k*45), f'{8+k}:00', font=F(12), fill='#777')) for k in range(10)]
for x, y, h, c, t in ((0, 1, 2, '#9cc2e5', 'Teamrunde'), (1, 3, 1, '#f0c987', 'Telefonat'), (2, 0, 3, '#a9d3a5', 'Workshop'), (3, 2, 1, '#e5a3a3', 'Kunde Berger'), (3, 5, 2, '#9cc2e5', 'Planung'), (4, 1, 1, '#f0c987', 'Bericht'), (1, 6, 2, '#c5b3dd', 'Schulung'), (0, 5, 1, '#a9d3a5', 'Arzt')): d.rounded_rectangle((64+x*180, 62+y*45, 234+x*180, 58+(y+h)*45), 5, fill=c); d.text((74+x*180, 68+y*45), t, font=F(14, 1), fill='#333')
save(s, 'schirm_2')
s, d = win('Bericht_Entwurf – Text'); d.rectangle((0, 26, 960, 510), fill='#8f979d'); d.rectangle((250, 50, 710, 510), fill='#fff'); d.text((290, 80), 'Bericht zum ersten Quartal', font=F(20, 1), fill='#222'); lines(d, 290, 125, 380, 9, 16, '#555', 4); chart(d, 300, 290, 350, 110, 8); lines(d, 290, 430, 380, 5, 16, '#555', 4); save(s, 'schirm_3')
# --- wall screen default: a slide
s = Image.new('RGB', (1600, 900), '#f7f8f9'); d = ImageDraw.Draw(s); d.rectangle((0, 0, 26, 900), fill='#1f4e79'); d.text((90, 70), 'Umsatz im ersten Halbjahr', font=F(74, 1), fill='#16324d'); d.text((92, 170), 'Entwicklung je Monat in Tausend Euro', font=F(38), fill='#5a6a78')
for k, (m, v) in enumerate(zip(('Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun'), (210, 245, 232, 288, 316, 352))): x = 130+k*230; h = v*1.45; d.rounded_rectangle((x, 800-h, x+140, 800), 8, fill='#2f77b5' if k < 5 else '#e08a2c'); d.text((x+70, 800-h-30), str(v), font=F(38, 1), fill='#16324d', anchor='mm'); d.text((x+70, 835), m, font=F(36), fill='#5a6a78', anchor='mm')
d.line((100, 802, 1500, 802), fill='#9aa7b2', width=4); save(s, 'folie')
s = Image.new('RGB', (1600, 900), '#0f5c55'); d = ImageDraw.Draw(s); d.text((110, 150), 'Ihr Ziel.', font=F(120, 1), fill='#fff'); d.text((110, 290), 'Unser Plan.', font=F(120, 1), fill='#f2c14e'); d.text((114, 480), 'Jetzt Termin zur Beratung vereinbaren', font=F(52), fill='#e6f1ef'); d.line([(110+k*28, 800-60*math.sin(k*.35)-k*5.2) for k in range(50)], fill='#f2c14e', width=10); save(s, 'folie_bank')
# --- whiteboard
s = Image.new('RGB', (1500, 1000), '#f3f4f4'); sm = smooth(1500, 1000, 160, 3); s = Image.fromarray(np.clip(np.asarray(s)-10*sm[..., None], 0, 255).astype('u1')); d = ImageDraw.Draw(s); blue, red, gr = '#22408f', '#b0302c', '#2c6e47'
d.text((60, 30), 'Projektplan', font=F(110, 1, 'hand'), fill=blue); d.line((60, 150, 520, 158), fill=blue, width=6)
for k, t in enumerate(('Konzept fertig', 'Angebote einholen', 'Freigabe Chef', 'Start im Mai', 'Testphase')): y = 190+k*105; d.rectangle((70, y+22, 110, y+62), outline=blue, width=5); k < 2 and d.line((74, y+40, 90, y+60, 122, y+8), fill=gr, width=7); d.text((140, y), t, font=F(78, 0, 'hand'), fill=blue)
d.ellipse((860, 120, 1140, 270), outline=red, width=6); d.text((925, 150), 'Kunde', font=F(80, 0, 'hand'), fill=red); d.rectangle((780, 430, 1040, 550), outline=blue, width=6); d.text((820, 445), 'Vertrieb', font=F(72, 0, 'hand'), fill=blue); d.rectangle((1150, 430, 1410, 550), outline=blue, width=6); d.text((1200, 445), 'Service', font=F(72, 0, 'hand'), fill=blue); d.line((960, 275, 910, 425), fill=gr, width=6); d.line((1060, 268, 1260, 425), fill=gr, width=6); d.line((1045, 490, 1145, 492), fill=gr, width=6)
d.line((800, 900, 1420, 905), fill=blue, width=5); d.line((800, 900, 802, 640), fill=blue, width=5); d.line([(810+k*30, 880-k*9-26*math.sin(k*.8)) for k in range(20)], fill=red, width=7); d.text((60, 860), 'Bitte nicht wegwischen!', font=F(64, 0, 'hand'), fill=red); save(s, 'whiteboard')
# --- 3-month wall calendar
s = Image.new('RGB', (600, 1300), '#fbfbf9'); d = ImageDraw.Draw(s); d.rectangle((0, 0, 600, 190), fill='#2a5a78'); d.text((300, 95), 'Kalender', font=F(70, 1), fill='#fff', anchor='mm')
for m, (n, st, L) in enumerate((('Februar', 6, 28), ('März', 6, 31), ('April', 2, 30))):
    y = 210+m*360; d.rectangle((0, y, 600, y+60), fill='#dfe6ea'); d.text((300, y+30), n, font=F(40, 1), fill='#234', anchor='mm')
    for q in range(L): c = (q+st) % 7; d.text((70+c*77, y+95+((q+st)//7)*44), str(q+1), font=F(30, c > 4), fill='#b3332f' if c > 5 else '#333', anchor='mm')
d.rectangle((345, 800, 420, 842), outline='#d0312d', width=6); save(s, 'kalender')
# --- framed prints / bank posters / signs
def art(i):
    g = np.random.default_rng(20+i); s = Image.new('RGB', (600, 800), '#eee8dc'); d = ImageDraw.Draw(s, 'RGBA'); C = [['#c26a3d', '#24505c', '#e3b661', '#7b8f83'], ['#2f4a6b', '#8fa8bd', '#d8c9a8', '#a1433a'], ['#3f5f45', '#a8b58c', '#d98f55', '#ece0c5']][i]
    for k in range(7): x, y, r = g.uniform(80, 520), g.uniform(100, 700), g.uniform(60, 190); (d.ellipse if k % 2 else d.rectangle)((x-r, y-r*.8, x+r, y+r*.8), fill=C[k % 4]+'d8')
    return grain(s.filter(ImageFilter.GaussianBlur(.8)), 6)
for i in range(3): save(art(i), f'bild_{i}')
def poster(n, bg, a, b, c, motif):
    s = Image.new('RGB', (700, 1000), bg); d = ImageDraw.Draw(s); motif(d); d.text((60, 640), a, font=F(76, 1), fill='#fff'); d.text((60, 730), b, font=F(76, 1), fill='#f2c14e'); d.multiline_text((62, 850), c, font=F(33), fill='#e6f1ef', spacing=12); save(s, n)
def haus(d): d.rectangle((0, 0, 700, 580), fill='#cfe3e6'); d.rectangle((0, 470, 700, 580), fill='#7da06a'); d.polygon(((150, 270), (350, 120), (550, 270)), fill='#a8503a'); d.rectangle((180, 270, 520, 500), fill='#f4ead8'); d.rectangle((320, 370, 390, 500), fill='#39556b'); [d.rectangle((x, 320, x+70, 390), fill='#8fb6c9', outline='#fff', width=6) for x in (215, 425)]
def baum(d): d.rectangle((0, 0, 700, 580), fill='#f0dfb8'); d.rectangle((335, 330, 365, 500), fill='#6b4a32'); [d.ellipse((350+x-r, y-r, 350+x+r, y+r), fill=c) for x, y, r, c in ((-80, 280, 90, '#4f8a63'), (80, 270, 95, '#3f7a56'), (0, 200, 110, '#5c9a70'))]; [d.ellipse((190+k*62, 480-k*8-k*4, 240+k*62, 530), fill='#e0a93b', outline='#b9842a', width=5) for k in range(6)]
poster('plakat_0', '#0f5c55', 'Ihr Zuhause.', 'Gut finanziert.', 'Baufinanzierung mit persönlicher\nBeratung in Ihrer Filiale', haus); poster('plakat_1', '#0f5c55', 'Heute sparen.', 'Morgen ernten.', 'Fragen Sie uns nach dem\npassenden Sparplan', baum)
s = Image.new('RGB', (800, 400), '#0b8a4a'); d = ImageDraw.Draw(s); w = '#f3fbf5'; d.rectangle((470, 60, 640, 340), outline=w, width=16); d.ellipse((330, 60, 382, 112), fill=w); [d.line(p, fill=w, width=26, joint='curve') for p in ([(345, 130), (315, 215)], [(315, 215), (375, 255), (360, 330)], [(315, 215), (270, 275), (205, 285)], [(345, 135), (395, 175), (440, 160)], [(340, 135), (280, 150), (255, 200)])]; d.polygon(((60, 200), (130, 130), (130, 175), (190, 175), (190, 225), (130, 225), (130, 270)), fill=w); save(s, 'notausgang')
s = Image.new('RGB', (400, 400), '#c4161c'); d = ImageDraw.Draw(s); w = '#fff'; d.rounded_rectangle((150, 120, 250, 350), 30, fill=w); d.rectangle((180, 80, 220, 125), fill=w); d.line((200, 90, 280, 70), fill=w, width=16); d.line((180, 100, 110, 150, 105, 260), fill=w, width=14); save(s, 'loescher')
# keyboard lettering, phone, copier panel
s = Image.new('RGB', (640, 360), '#dfe7ee'); d = ImageDraw.Draw(s); d.rectangle((0, 0, 640, 46), fill='#3a5f86'); d.text((20, 10), 'Bereit', font=F(24, 1), fill='#fff'); [ (d.rounded_rectangle((24+(k % 3)*204, 70+(k//3)*135, 204+(k % 3)*204, 190+(k//3)*135), 10, fill='#fff', outline='#9ab', width=3), d.text((114+(k % 3)*204, 165+(k//3)*135), t, font=F(22), fill='#234', anchor='mm')) for k, t in enumerate(('Kopieren', 'Scannen', 'Drucken', 'Fax', 'Adressen', 'Status'))]; save(s, 'kopierer')
s = Image.new('RGB', (600, 460), '#0e3f3b'); d = ImageDraw.Draw(s); d.text((300, 90), 'Herzlich willkommen', font=F(42, 1), fill='#fff', anchor='mm'); d.text((300, 160), 'Bitte Karte einführen', font=F(34), fill='#f2c14e', anchor='mm'); [d.rounded_rectangle((60+(k % 2)*260, 230+(k//2)*90, 280+(k % 2)*260, 300+(k//2)*90), 8, fill='#e6f1ef') for k in range(4)]; [d.text((170+(k % 2)*260, 265+(k//2)*90), t, font=F(24, 1), fill='#123', anchor='mm') for k, t in enumerate(('Auszahlung', 'Kontostand', 'Einzahlung', 'Service'))]; save(s, 'automat')
s = Image.new('RGB', (900, 640), '#f6f6f4'); d = ImageDraw.Draw(s); d.rectangle((0, 0, 900, 110), fill='#0f5c55'); d.text((40, 28), 'Bitte hier warten', font=F(52, 1), fill='#fff'); d.multiline_text((40, 170), 'Aus Gründen der\nDiskretion bitten wir\num Abstand.', font=F(68, 1), fill='#1d3d3a', spacing=22); save(s, 'diskretion')
# flyers atlas 4x1 (DIN lang)
W = Image.new('RGB', (1200, 640))
for i, (c, t, u) in enumerate((('#0f5c55', 'Girokonto', 'Alles im Blick'), ('#b5532f', 'Reisezeit', 'Sicher bezahlen'), ('#2f4a6b', 'Vorsorge', 'Früh beginnen'), ('#8a6a1f', 'Junge Leute', 'Kostenlos starten'))): s = Image.new('RGB', (300, 640), '#f4f2ec'); d = ImageDraw.Draw(s); d.rectangle((0, 0, 300, 380), fill=c); d.ellipse((60, 160, 320, 420), fill='#f2c14e' if i % 2 else '#e6d9bd'); d.text((22, 30), t, font=F(42, 1), fill='#fff'); d.text((22, 90), u, font=F(25), fill='#eee'); lines(d, 24, 460, 240, 8, 18, '#777', 5); W.paste(s, (i*300, 0))
save(W, 'flyer'); print(sorted(os.listdir(OUT)))
