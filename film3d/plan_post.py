"""python3 plan_post.py [n]  -> Metricool-Aufträge nach dem Plan 3 am Tag, 6 h Abstand (Ali 10/16/22, Psyche 8/14/20, Goat 9/15/21)"""
import json, os, sys, subprocess
R = os.path.dirname(os.path.abspath(__file__)); BLOG = dict(ali='8356238', psyche='8356357', goat='8356271'); RAW = 'https://raw.githubusercontent.com/alikadhim0209-bot/warum-du-so-denkst-videos'
PLAN = [l.split() for l in open(R+'/plan_post.txt') if l.strip() and l[0] != '#']   # datum uhrzeit kanal slug commit [fakt]
def post(tag, zeit, c, slug, commit, art='film'):
    fakt = art == 'fakt'; p = f'fakten/{slug}/skript.json' if fakt else f'episodes/{slug}.json'; e = json.load(open(f'{R}/{p}')); dt = f'{tag}T{zeit}:00'
    if not fakt: assert e['channel'] == c, slug
    text = ' '.join(e['hashtags'])+'\n\n'+e['question']+'\n\n'+e['description']; assert len(e['title']) <= 100 and len(text) < 2200 and (c != 'goat' or 'Keine Anlageberatung' in text), slug
    url = f"{RAW}/{commit}/film3d/{'fakten/' if fakt else ''}fertig/{slug}.mp4"
    i = dict(autoPublish=True, draft=False, text=text, firstCommentText=e['first_comment'], media=[url], providers=[dict(network=n) for n in ('instagram', 'tiktok', 'youtube')], publicationDate=dict(dateTime=dt, timezone='Europe/Berlin'), instagramData=dict(type='REEL', showReelOnFeed=True, isAiGenerated=True), youtubeData=dict(title=e['title'], type='short', privacy='public', tags=e['tags'], category='EDUCATION' if c != 'ali' or fakt else 'ENTERTAINMENT', madeForKids=False, isAiGeneratedContent=True), tiktokData=dict(privacyOption='PUBLIC_TO_EVERYONE', title=e['title'][:90], isAigc=True))
    return dict(blogId=BLOG[c], date=dt+'+01:00', info=json.dumps(i, ensure_ascii=False)), url
if __name__ == '__main__':
    for n, z in enumerate(PLAN):
        r, u = post(*z); h = subprocess.run(['curl', '-sIL', '-o', '/dev/null', '-w', '%{http_code}', u], capture_output=True, text=True).stdout
        print(n, z[3], h, r['blogId'], r['date']); print(r['info'])
