#!/usr/bin/env python3
"""Sparsame Prüfung eines fast fertigen Videos. Braucht ffmpeg und Pillow, keine Tokens.

  python3 pruefen.py VIDEO ORDNER                 messen und Prüfbögen bauen (kurz 3 Bögen, lang höchstens 6)
  python3 pruefen.py VIDEO ORDNER --stelle 42.5   8 Bilder rund um Sekunde 42,5, je 0,2 s auseinander
  python3 pruefen.py VIDEO ORDNER --nur-messen    nur Messwerte, keine Bilder
"""
import argparse, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor

def lauf(*a):
    return subprocess.run(a, capture_output=True, text=True, errors='replace')

def zeit(s):
    return f'{int(s//60)}:{s%60:04.1f}'

def bild(video, t, ziel, breite, hoehe):
    lauf('ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f'{max(0, t):.3f}', '-i', video, '-frames:v', '1',
         '-vf', f'scale={breite}:{hoehe}', '-q:v', '3', ziel)
    return ziel if os.path.exists(ziel) else None

def bogen(video, zeiten, ziel, breite, hoehe, spalten, tmp):
    from PIL import Image, ImageDraw, ImageFont
    with ThreadPoolExecutor(4) as p:
        teile = list(p.map(lambda x: bild(video, x[1], os.path.join(tmp, f'{x[0]:03d}.jpg'), breite, hoehe), enumerate(zeiten)))
    zeilen = -(-len(zeiten)//spalten)
    im = Image.new('RGB', (spalten*(breite+4), zeilen*(hoehe+22)), 'white')
    z = ImageDraw.Draw(im)
    try: schrift = ImageFont.load_default(size=16)
    except TypeError: schrift = ImageFont.load_default()
    for i, (t, d) in enumerate(zip(zeiten, teile)):
        x, y = (i % spalten)*(breite+4), (i//spalten)*(hoehe+22)
        z.text((x+4, y+1), zeit(t), fill='black', font=schrift)
        if d:
            with Image.open(d) as b: im.paste(b, (x, y+20))
            os.remove(d)
    im.save(ziel, quality=80)
    print('Bogen:', ziel)

def main():
    a = argparse.ArgumentParser(); a.add_argument('video'); a.add_argument('ordner')
    a.add_argument('--stelle', type=float); a.add_argument('--nur-messen', action='store_true')
    a = a.parse_args(); os.makedirs(a.ordner, exist_ok=True)
    info = lauf('ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration',
                '-of', 'default=nw=1', a.video).stdout
    w = {k: v for k, v in re.findall(r'(\w+)=([\d.]+)', info)}
    if 'duration' not in w or 'width' not in w: raise SystemExit('Kein lesbares Video.')
    dauer, br, ho = float(w['duration']), int(w['width']), int(w['height'])
    hoch = ho > br
    if a.stelle is not None:
        t0 = min(max(0.0, a.stelle-0.7), max(0.0, dauer-1.5))
        b = 300 if hoch else 480; h = round(b*ho/br/2)*2
        bogen(a.video, [t0+0.2*i for i in range(8)], os.path.join(a.ordner, f'stelle_{a.stelle:.1f}.jpg'), b, h, 4 if hoch else 2, a.ordner)
        return
    r = lauf('ffmpeg', '-nostdin', '-hide_banner', '-i', a.video, '-vf',
             "scale=320:-2,blackdetect=d=0.05:pix_th=0.10,freezedetect=n=-60dB:d=1.0",
             '-af', 'ebur128=peak=true,silencedetect=n=-50dB:d=1.0', '-f', 'null', '-').stderr
    ende = r[r.rfind('Summary:'):] if 'Summary:' in r else ''
    laut, spitze = re.search(r'I:\s+(-?[\d.]+) LUFS', ende), re.search(r'Peak:\s+(-?[\d.]+|-inf) dBFS', ende)
    print(f'Länge {zeit(dauer)}, {br}x{ho}')
    print('Lautheit', laut[1] if laut else '?', 'LUFS, Spitze', spitze[1] if spitze else '?', 'dBTP',
          '-> ZU LAUT, höchstens -1' if spitze and spitze[1] != '-inf' and float(spitze[1]) > -1 else '')
    def liste(name, funde): print(name+':', ', '.join(funde[:12]) + (f' und {len(funde)-12} mehr' if len(funde) > 12 else '') if funde else 'nichts')
    liste('Schwarz', [f'{zeit(float(s))} ({float(d):.2f} s)' for s, d in re.findall(r'black_start:([\d.]+).*?black_duration:([\d.]+)', r)])
    liste('Standbild ab 1 s', [zeit(float(s)) for s in re.findall(r'freeze_start: ([\d.]+)', r)])
    liste('Stille ab 1 s', [zeit(max(0, float(s))) for s in re.findall(r'silence_start: (-?[\d.]+)', r)])
    if a.nur_messen: return
    anzahl = 45 if dauer <= 200 else 90
    zeiten = [0.0] + [dauer*(i+0.5)/(anzahl-1) for i in range(anzahl-2)] + [max(0.0, dauer-0.1)]
    if hoch: je, spalten, b = 15, 5, 230
    else: je, spalten, b = 15, 3, 400
    h = round(b*ho/br/2)*2
    for n in range(0, anzahl, je):
        bogen(a.video, zeiten[n:n+je], os.path.join(a.ordner, f'bogen{n//je+1}.jpg'), b, h, spalten, a.ordner)

if __name__ == '__main__':
    main()
