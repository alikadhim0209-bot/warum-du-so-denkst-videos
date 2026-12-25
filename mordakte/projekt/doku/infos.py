# python3 infos.py <commit> : fertige Metricool-info je langer Doku
import re,json,sys,ast
H=sys.argv[1];K=dict(flannan=('Flannan-Isles','2026-12-26'),somerton=('Somerton','2026-12-27'),zodiac=('Zodiac','2026-12-28'),hauser=('Kaspar-Hauser','2026-12-29'),rafah=('Rafah','2026-12-30'),geiseln=('Sechs-Kerzen','2027-01-02'),mh370=('MH370','2027-01-11'),ripper=('Jack-the-Ripper','2027-01-12'),earhart=('Amelia-Earhart','2027-01-13'))
src=open('/home/user/doku/beschreibung.py').read()+open('/home/user/doku/beschreibung2.py').read()
for k in sys.argv[2:]:
    n,d=K[k];t=open(f'/home/user/doku/{k}/BESCHREIBUNG.txt').read()
    ti=t.split('TITEL:\n')[1].split('\n')[0];b=t.split('BESCHREIBUNG:\n')[1].split('\nERSTER KOMMENTAR')[0].strip();c=t.split('(bitte anpinnen):\n')[1].strip()
    i=src.index(f"'{k}':dict(");tg=re.search(r"tags='([^']*)'",src[i:]).group(1).split(', ')
    print(k,d,len(b),len(ti));print(json.dumps(dict(autoPublish=True,descendants=[],draft=False,firstCommentText=c,hasNotReadNotes=False,media=[f'https://media.githubusercontent.com/media/alikadhim0209-bot/warum-du-so-denkst-videos/{H}/mordakte/lang/{n}_Doku.mp4'],videoThumbnailUrl=f'https://raw.githubusercontent.com/alikadhim0209-bot/warum-du-so-denkst-videos/{H}/mordakte/thumbnails/{k}.jpg',mediaAltText=[],providers=[dict(network='youtube')],publicationDate=dict(dateTime=d+'T16:00:00',timezone='Europe/Berlin'),shortener=False,text=b,youtubeData=dict(title=ti,type='video',privacy='public',tags=tg,category='ENTERTAINMENT',madeForKids=False,isAiGeneratedContent=True)),ensure_ascii=False));print()
