#!/usr/bin/env python3
"""Baut aus skript_v1.md die Sendetexte (aufnahmen.json) und geschaetzte Zeiten fuer saboleben01."""
import json,re,pathlib
W=pathlib.Path(__file__).resolve().parents[1]; T={}; R={}; AB={}; ab=None
for z in (W/'skript_v1.md').read_text(encoding='utf8').split('\n'):
    if z.startswith('## Offene'): break
    m=re.match(r'^### ([A-I]) – ',z)
    if m: ab=m[1]
    m=re.match(r'^(\d+)\. (?:\[([^\]]+)\] )?(.+)$',z)
    if m and ab: n=int(m[1]); T[n]=m[3].strip(); R[n]=m[2]; AB[n]=ab
assert sorted(T)==list(range(1,115))
M={1:'dramatically',2:'serious',4:'softly',5:'sad',6:'curious',7:'whispers',8:'warmly',9:'serious',10:'sarcastic',11:'excited',12:'serious',13:'curious',14:'warmly',15:'mischievously',16:'nervous',
17:'happy',18:'nervous',19:'serious',20:'shocked',21:'sad',23:'warmly',24:'happy',26:'softly',27:'angry',29:'sad',30:'sarcastic',31:'nervous',32:'shocked',33:'angry',34:'excited',35:'sad',36:'curious',38:'whispers',
39:'softly',40:'nervous',41:'shocked',42:'sad',43:'dramatically',44:'curious',45:'serious',46:'serious',47:'sad',48:'softly',49:'serious',51:'warmly',52:'sad',53:'softly',54:'serious',55:'excited',56:'dramatically',57:'excited',
58:'warmly',59:'sad',60:'mischievously',61:'serious',62:'excited',63:'dramatically',64:'softly',65:'serious',66:'shocked',67:'nervous',68:'softly',69:'softly',70:'dramatically',72:'nervous',73:'softly',74:'sad',75:'serious',76:'sad',77:'sad',78:'serious',80:'softly',
81:'curious',82:'excited',83:'angry',84:'curious',85:'mischievously',86:'warmly',87:'serious',89:'softly',90:'sad',92:'happy',94:'serious',95:'excited',96:'mischievously',97:'serious',98:'angry',99:'dramatically',100:'softly',101:'serious',102:'excited',
104:'warmly',105:'nervous',106:'sad',107:'serious',108:'dramatically',109:'softly',110:'sad',111:'serious',112:'warmly',113:'warmly',114:'softly'}
RM={3:'[nervous]',22:'[happy]',25:'[excited]',28:'[cold]',37:'[crying]',50:'[shouting]',71:'[screaming]',79:'[serious]',88:'[angry]',91:'[crying]',93:'[softly]',103:'[shouting]'}
SP={3:'Koala',22:'Ruffy Kind',25:'Sabo Kind',28:'Vater',37:'Sabo Kind',50:'Sabo Kind',71:'Sabo',79:'Sabo',88:'Ruffy 19',91:'Ruffy 19',93:'Sabo',103:'Sabo'}
B=[(1,7),(8,12),(13,17),(18,26),(27,33),(34,38),(39,42),(43,51),(52,57),(58,64),(65,72),(73,80),(81,88),(89,93),(94,103),(104,108),(109,114)]
IPA={'Aces':'/ˈeɪsɪs/','Ace':'/eɪs/','Dragon':'/ˈdræɡən/','Burgess':'/ˈbɜːdʒɪs/','Lucy':'/ˈluːsi/'}
def senden(t): return re.sub(r'\b(Aces|Ace|Dragon|Burgess|Lucy)\b',lambda m:IPA[m[1]],t)
auf=[]
for i,(a,b) in enumerate(B,1):
    e=[];offen=False;letzte=None
    for n in range(a,b+1):
        if R[n]:
            offen=bool(e); auf.append({'id':f'{i:02d}-R{n}','sprecher':SP[n],'text':RM[n]+' '+T[n]})
        else:
            if offen: e.append('[pause]'); letzte=None; offen=False
            if M[n]!=letzte: e.append(f'[{M[n]}]'); letzte=M[n]
            e.append(T[n])
    auf.append({'id':f'{i:02d}-E','sprecher':'Erzähler','text':' '.join(e)})
auf.sort(key=lambda x:x['id'])
for a in auf: a['sende']=senden(a['text']); a['teil']=1 if int(a['id'][:2])<=7 else 2 if int(a['id'][:2])<=12 else 3
json.dump(auf,open(W/'werkzeug/aufnahmen.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
if __name__=='__main__':
    for a in auf: print(a['id'],a['sprecher'],'|',a['sende'])
    print(len(auf),sum(len(a['sende']) for a in auf))
