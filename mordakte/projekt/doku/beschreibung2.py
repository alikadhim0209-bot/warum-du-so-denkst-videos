# python3 beschreibung2.py <film>... : BESCHREIBUNG.txt fuer die Filme ab Januar; Bilderliste automatisch aus plan.json + bilder/quellen.json
import json,sys,re,os
L={'CC BY 2.0':'by/2.0','CC BY-SA 2.0':'by-sa/2.0','CC BY-SA 3.0':'by-sa/3.0','CC BY 3.0':'by/3.0','CC BY 4.0':'by/4.0','CC BY-SA 4.0':'by-sa/4.0','CC BY-SA 2.5 AR':'by-sa/2.5/ar','CC BY 3.0 AU':'by/3.0/au'}
F={
'mh370':dict(n='MH370',d='2027-01-11',start='Der letzte Kontakt',t='MH370: Warum flog die Maschine noch 7 Stunden WEITER?',h='#MH370 #TrueCrimeDeutsch #Verschwunden #Mordakte #Doku',
 i='8. März 2014: Ein Flugzeug mit 239 Menschen verschwindet vom Radar, mitten in der Nacht. Doch ein Satellit bekommt noch rund sieben Stunden lang Antwort. Wohin flog MH370, und warum fährt mehr als zwölf Jahre später wieder ein Schiff hinaus?',
 w='Alle Szenen mit Figuren sind nachgestellt. Gesichter in den 3D-Szenen sind frei erfunden. Alle Uhrzeiten sind Malaysia-Zeit. Die Ursache ist bis heute ungeklärt. Niemandem an Bord wurde eine Schuld nachgewiesen, auch den Piloten nicht. Theorien sind als Theorien gekennzeichnet. Stand der neuen Suche: 24. Dezember 2026.',
 f='Was glaubst du, was passiert ist? Schreib es mir, bitte respektvoll.',
 q='Untersuchungsbericht der malaysischen Regierung (2018). Berichte der australischen Behörde ATSB (2014 bis 2017). Weitere Angaben nach: Inmarsat (Journal of Navigation, 2014), Reuters, CNN, NBC News, CBC, ABC News, ABC Australia, Malay Mail, FlightGlobal, Maritime Executive, Wikipedia (en).',
 k='Zwölf Jahre warten die Familien jetzt schon auf eine Antwort, und genau an sie habe ich beim Machen am meisten gedacht. Glaubst du, dass das Wrack bei dieser Suche gefunden wird? Wenn dir das Video etwas gegeben hat, lass gern ein Like oder ein Abo mit Glocke da oder schick es jemandem weiter. YouTube sieht dann, dass hier echte Mühe drinsteckt, und ich kann weitermachen. Danke dir, Ali',
 tags='MH370, Malaysia Airlines 370, verschwundenes Flugzeug, True Crime Deutsch, ungelöste Fälle, Ocean Infinity, Doku, Mordakte'),
'ripper':dict(n='Jack-the-Ripper',d='2027-01-12',start='Eine Nacht, zwei Frauen',t='Jack the Ripper: Ist der Fall durch DNA wirklich GELÖST?',h='#JackTheRipper #TrueCrimeDeutsch #ColdCase #Mordakte #Doku',
 i='London, Herbst 1888: In wenigen Wochen werden in Whitechapel fünf Frauen getötet. Den Namen des Täters kennt bis heute niemand, die Namen der Frauen kaum jemand. Wer waren sie? Woher kommt der Name Jack the Ripper? Und was ist dran an der DNA auf dem alten Schal?',
 w='Alle Szenen mit Figuren sind nachgestellt, Gewalt wird nur angedeutet. Gesichter in den 3D-Szenen sind frei erfunden. Der Fall ist offen, verurteilt wurde nie jemand. Alle genannten Verdächtigen sind Vermutungen. Ob alle fünf Frauen vom selben Täter getötet wurden, ist nicht sicher.',
 f='War es einer, oder waren es mehrere? Schreib es mir in die Kommentare.',
 q='Untersuchungsprotokolle und Presseberichte von 1888 (Casebook: Jack the Ripper). Zeitungen von 1888 (Library of Congress). Weitere Angaben nach: Journal of Forensic Sciences (2019 und 2024), Science, Britisches Parlament, Smithsonian Magazine, CBS News, Wikipedia (en).',
 k='Den Namen Jack kennt jeder. Darum wollte ich, dass du nach diesem Video auch Polly, Annie, Elizabeth, Catherine und Mary Jane kennst. Hättest du die Schrift an der Wand abwischen lassen? Ich freue mich über jedes Like, jedes Abo mit Glocke und jeden, der das Video weiterschickt. Das hilft mir wirklich, denn so sieht YouTube, wie viel Arbeit hier drinsteckt. Danke, Ali',
 tags='Jack the Ripper, Whitechapel, London 1888, True Crime Deutsch, ungelöste Fälle, Cold Case, Doku, Mordakte'),
'earhart':dict(n='Amelia-Earhart',d='2027-01-13',start='Der Funkraum',t='Amelia Earhart war fast am Ziel. Warum sah sie die Insel NICHT?',h='#AmeliaEarhart #TrueCrimeDeutsch #Verschwunden #Mordakte #Doku',
 i='2. Juli 1937, mitten im Pazifik: Die Funker der Itasca hören Amelia Earhart laut und deutlich. Sie sucht die Insel, sie muss ganz nah sein. Dann ist die Stimme weg, und mit ihr verschwinden zwei Menschen. Was ist passiert, und was fand das Team, das 2026 auf Nikumaroro nachgesehen hat?',
 w='Alle Szenen mit Figuren sind nachgestellt. Gesichter in den 3D-Szenen sind frei erfunden. Funksprüche sind sinngemäß aus dem Protokoll der Itasca übersetzt. Was am Ende geschah, weiß niemand sicher. Theorien sind als Theorien gekennzeichnet. Stand: Dezember 2026.',
 f='Meer oder Insel? Schreib es mir in die Kommentare.',
 q='US-Nationalarchiv (Funkprotokoll der Itasca). TIGHAR. US Naval Institute. Weitere Angaben nach: Richard Jantz (Forensic Anthropology, 2018), Purdue University, Nauticos, CBS News, NBC News, NPR, PBS, National Geographic, Smithsonian Magazine, Wikipedia (en).',
 k='Alle reden über Amelia Earhart, aber kaum einer über Fred Noonan, der mit ihr an Bord war und genauso verschwand. Darum hat er hier auch seinen Platz. Meer oder Insel, was glaubst du? Wenn dir die Geschichte gefallen hat, würde mich ein Like, ein Abo mit Glocke oder ein geteilter Link riesig freuen. Daran erkennt YouTube, dass sich die Mühe lohnt, und es geht hier weiter. Danke, Ali',
 tags='Amelia Earhart, Fred Noonan, verschwunden, Nikumaroro, Howland, True Crime Deutsch, ungelöste Fälle, Doku, Mordakte'),
}
def quelle(s):
    for a in sorted(L,key=len,reverse=True):
        if a in s and not re.search(re.escape(a)+r' [A-Z]{2}',s):return s+f' (https://creativecommons.org/licenses/{L[a]}/)'
    return s
if __name__=='__main__':
    for d in sys.argv[1:]:
        x=F[d];P=json.load(open(d+'/plan.json'));Q=json.load(open(d+'/bilder/quellen.json'));roh=json.dumps(P,ensure_ascii=False)
        ks=['0:00 '+x['start']]+[f"{int(c['t'])//60}:{int(c['t'])%60:02d} {c['p'].get('t') or c['p'].get('a')}" for c in P['T'] if c['s']=='card']
        nutzt=[k for k in Q if re.search(r'"'+re.escape(k)+r'(\.\w+)?"',roh)];print(d,'Bilder im Film:',nutzt,'| ungenutzt:',[k for k in Q if k not in nutzt])
        b=f"{x['h']}\n\n{x['i']}\n\nKAPITEL\n"+'\n'.join(ks)+f"\n\nWICHTIG\n{x['w']}\n\n{x['f']}\n\nQUELLEN\n{x['q']}\n\nBILDER\n"+'\n'.join(dict.fromkeys(quelle(Q[k]) for k in nutzt))+"\nTeils zugeschnitten und farblich angepasst\n\nStimme: KI-Stimme (ElevenLabs). Geräusche: teils KI-generiert mit ElevenLabs. Musik: KI-generiert mit Soundza. Sound effects: soundza.com\n3D-Szenen: eigene Animation. Figuren: MakeHuman (CC0) / ara3d. Bewegungen: mocap.cs.cmu.edu (NSF EIA-0196217).\nKarten: Natural Earth, Terrain Tiles (Mapzen/AWS)."
        assert len(b)<4900 and len(x['t'])<=70 and '<' not in b,(d,len(b),len(x['t']))
        open(d+'/BESCHREIBUNG.txt','w').write(f"TITEL:\n{x['t']}\n\nBESCHREIBUNG:\n{b}\n\nERSTER KOMMENTAR (bitte anpinnen):\n{x['k']}\n");print(d,len(b),'Titel',len(x['t']),ks)
