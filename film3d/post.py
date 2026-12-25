"""python3 post.py <slug> <commit>  -> json for the scheduler (prints blogId, date, info)"""
import json, sys, os
R = os.path.dirname(os.path.abspath(__file__)); BLOG = dict(ali='8356238', psyche='8356357', goat='8356271'); TIME = dict(ali='20:07', psyche='21:13', goat='18:07')
def post(slug, commit):
    P = json.load(open(R+'/episodes/_plan.json')); e = json.load(open(f'{R}/episodes/{slug}.json')); c = e['channel']; d = next(k for k, v in P.items() if v[c] == slug); dt = f'{d}T{TIME[c]}:00'
    tags = [t for t in e['hashtags']]; text = ' '.join(tags)+'\n\n'+e['question']+'\n\n'+e['description']
    assert len(e['title']) <= 100 and len(text) < 2200 and (c != 'goat' or 'Keine Anlageberatung' in text)
    url = f'https://raw.githubusercontent.com/alikadhim0209-bot/warum-du-so-denkst-videos/{commit}/film3d/fertig/{slug}.mp4'
    i = dict(autoPublish=True, draft=False, text=text, firstCommentText=e['first_comment'], media=[url], providers=[dict(network=n) for n in ('instagram', 'tiktok', 'youtube')], publicationDate=dict(dateTime=dt, timezone='Europe/Berlin'), instagramData=dict(type='REEL', showReelOnFeed=True, isAiGenerated=True), youtubeData=dict(title=e['title'], type='short', privacy='public', tags=e['tags'], category='EDUCATION' if c != 'ali' else 'ENTERTAINMENT', madeForKids=False, isAiGeneratedContent=True), tiktokData=dict(privacyOption='PUBLIC_TO_EVERYONE', title=e['title'][:90], isAigc=True))
    return dict(blogId=BLOG[c], date=dt+'+01:00', info=json.dumps(i, ensure_ascii=False))
if __name__ == '__main__': r = post(*sys.argv[1:3]); print(r['blogId'], r['date']); print(r['info'])
