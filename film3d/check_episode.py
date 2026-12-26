import json,sys,re
SETS=dict(supermarkt=('tag abend','kunde kunde2 kassierer leiter regal'),cafe=('tag abend','tisch1_a tisch1_b tisch2 steht theke tuer'),buero=('buero abend bank','chef gast steht platz2 kollege neben schlange beamer'),wohnung=('tag abend nacht','sofa_l sofa_r tisch_a tisch_b kueche wand raum'),flur=('tag abend','davor kind offen nachbar treppe'),altstadt=('tag daemmerung','kunde mitte links rechts stand bank paar_l paar_r vor_bank'))
SIT='kassierer tisch1_a tisch1_b tisch2 chef gast platz2 sofa_l sofa_r tisch_a tisch_b bank'.split()
OUT=dict(lena='strasse drinnen buero kellnerin',karim='strasse drinnen buero pulli',ruth='strasse drinnen drinnen_glatt',jonas='drinnen buero strasse schal strasse_aermel drinnen_telefon',viktor='anzug drinnen schal schal_jung',emil='drinnen strasse strasse_glatt schal')
POSE='haelt_hoch zeigt_blatt zeigt_blatt_tief zeigt_schein steht steht_arme_verschraenkt steht_hand_huefte sitzt telefon_ohr handy_schauen papier_lesen reicht zeigt hand_offen haende_tisch tippt trinkt hand_mund achselzucken abwehr klingelt'.split()
EMO='neutral freundlich strahlt lacht besorgt aengstlich geschockt wuetend genervt ueberheblich traurig geruehrt misstrauisch verlegen erleichtert schmunzelt'.split()
KIND='handy papier umschlag tasse tablett geld schluessel paket papiertuete laptop monitor ordner stift kalender schild teller_steak teller_salat glas keksdose bilderrahmen mantel uhr kuckucksuhr tassenreihe klingel schulheft preisschild ausweis kasse mikro_garderobe schrank_schublade kaefig feder'.split()
GR='anruf chat foto app_depot bon rechnung brief kontoauszug zettel folie kalenderblatt vertrag email notiz karte preisschild webseite schulheft taschenrechner'.split()
def words(t): return re.sub(r'\[[^\]]*\]','',t).split()
def check(p):
    e=json.load(open(p)); E=[]; W=[]
    for k in 'slug channel title question description hashtags tags first_comment cover_text source_note music lines shots'.split():
        if not e.get(k): E.append('fehlt: '+k)
    if len(e.get('title',''))>70: E.append('title > 70 Zeichen')
    if e.get('music') not in 'spannung warm traurig verspielt dunkel entschlossen'.split(): E.append('music')
    L={l['id']:l for l in e['lines']}
    if len(L)!=len(e['lines']): E.append('doppelte line id')
    order=[]; act=0; tot=0; n={'actor':0,'totale':0,'insert':0}
    for l in e['lines']:
        if l['who'] not in ['erzaehler',*OUT]: E.append(f"{l['id']} who {l['who']}")
        if len(words(l['text']))>18: E.append(f"{l['id']} zu lang ({len(words(l['text']))} Wörter)")
        if re.search(r'\d',l['text']): W.append(f"{l['id']}: Ziffern ausschreiben")
    for s in e['shots']:
        i=s['id']; t=s.get('type'); d=sum(len(words(L[x]['text']))/3.1+.12 for x in s.get('lines',[]) if x in L)+s.get('pause',0); s_='%s (%.1fs)'%(i,d); tot+=d
        for x in s.get('lines',[]):
            if x not in L: E.append(f'{i}: line {x} unbekannt')
            order.append(x)
        if t not in n: E.append(i+' type'); continue
        n[t]+=1
        if d<.6: E.append(s_+' zu kurz')
        if d>6.5: E.append(s_+' zu lang, aufteilen')
        if t=='insert':
            ins=s.get('insert') or {}
            if ins.get('kind') not in KIND: E.append(f"{i} insert.kind {ins.get('kind')}")
            g=ins.get('graphic')
            if g and g.get('kind') not in GR: E.append(f"{i} graphic {g.get('kind')}")
            continue
        if s.get('set') not in SETS: E.append(i+' set'); continue
        v,m=SETS[s['set']]
        if s.get('variant') not in v.split(): E.append(f"{i} variant {s.get('variant')}")
        if t=='actor':
            act+=d
            if not s.get('actors'): E.append(i+' ohne actors')
            if s.get('focus') not in [a['key'] for a in s.get('actors',[])]: E.append(i+' focus nicht im Bild')
            if s.get('size') not in 'gross nah halbnah halbtotal'.split(): E.append(i+' size')
        if len(s.get('actors',[]))>2: E.append(i+' mehr als 2 Figuren')
        mk=[a.get('mark') for a in s.get('actors',[])]
        if len(set(mk))!=len(mk): E.append(i+' Marke doppelt belegt')
        for a in s.get('actors',[]):
            if a.get('key') not in OUT: E.append(f"{i} Figur {a.get('key')}"); continue
            if a.get('outfit') not in OUT[a['key']].split(): E.append(f"{i} {a['key']} outfit {a.get('outfit')}")
            if a.get('mark') not in m.split(): E.append(f"{i} mark {a.get('mark')} gibt es nicht in {s['set']}")
            for b in [a]+a.get('beats',[]):
                if b.get('pose') and b['pose'] not in POSE: E.append(f"{i} pose {b['pose']}")
                if b.get('emotion') and b['emotion'] not in EMO: E.append(f"{i} emotion {b['emotion']}")
            if a.get('pose','').startswith('steht') and a.get('mark') in SIT and not (s['set']=='buero' and a['mark']=='bank'): E.append(f"{i} {a['key']} Stehpose auf Sitzmarke")
            if a.get('pose')=='sitzt' and a.get('mark') not in SIT: E.append(f"{i} {a['key']} sitzt auf Stehmarke")
            p_=a.get('prop')
            if p_ and p_.get('kind') not in KIND: E.append(f"{i} prop {p_.get('kind')}")
        for x in s.get('lines',[]):
            l=L.get(x)
            if t=='actor' and l and l['who']!='erzaehler' and not l.get('off') and l['who'] not in [a['key'] for a in s.get('actors',[])]: E.append(f"{i} {l['who']} spricht, ist aber nicht im Bild (off setzen?)")
    if order!=[l['id'] for l in e['lines']]: E.append('Reihenfolge/Zuordnung der Zeilen stimmt nicht: jede Zeile genau einmal, in Reihenfolge')
    nw=sum(len(words(l['text'])) for l in e['lines'])
    if not 125<=nw<=190: E.append(f'{nw} Wörter (135-185)')
    if n['insert']<5: E.append('weniger als 5 inserts')
    if n['totale']<1: E.append('keine totale')
    if not 13<=len(e['shots'])<=24: E.append(f"{len(e['shots'])} Einstellungen (14-22)")
    if act>36: E.append('actor zusammen %.0f s (höchstens ~32)'%act)
    print(p, 'OK' if not E else 'FEHLER', '%.0f s, davon animiert %.0f s, %d Wörter, %s'%(tot,act,nw,n)); [print('  -',x) for x in E]; [print('  Hinweis',x) for x in W]
    return not E
if __name__=='__main__': sys.exit(0 if all([check(p) for p in sys.argv[1:]]) else 1)
