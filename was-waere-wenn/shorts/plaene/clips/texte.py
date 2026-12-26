from clips import C,N
import datetime
FT={1:"Was wäre, wenn du auf EINEM BEIN die ZEIT ANHALTEN kannst?",2:"Was wäre, wenn du jeden Morgen deine LAUTSTÄRKE wählen könntest?",3:"In dieser Stadt darf niemand NEIN sagen",4:"Was wäre, wenn deine GANZE STRASSE seit deiner Kindheit ein GEHEIMNIS vor dir hat?"}
# Ist die Folge beim Erscheinen des Teils noch nicht online: " (ab TT.MM.)" anhaengen
GANZ="▶️ Das ganze Video findest du auf YouTube: @alis.clips_22"
HT={1:"#waswärewenn #animation #zeitanhalten",2:"#waswärewenn #animation #lautstärke",3:"#waswärewenn #animation #neinsagen",4:"#waswärewenn #animation #nachbarn"}
T=[
("Bein hoch, und die Zeit steht","Der Ball hängt vor deinem Gesicht. Der Hund hängt in der Luft. Du auch bald."),
("Wer hat das Auto angehalten? Du warst es nicht","Manchmal bleibt die Welt von ganz alleine stehen. Und keiner will es gewesen sein."),
("Ein Gipsbein und sechs Wochen Zeit-Stopp","Der Arzt sagt: nicht auftreten. Das hätte er besser nicht gesagt."),
("Warum bist du älter als deine Freunde?","Auf dem Foto stimmt etwas nicht. Und dann rollt ein Laster los."),
("Opa steht zum ersten Mal auf","Der Laster steht. Und Opa erzählt, warum er immer sitzt."),
("43 Menschen, elf Tonnen, ein Bein","Alleine schaffst du es nicht. Zum Glück gibt es Opa."),
("140 Dezibel wegen eines Kekses","Jeden Morgen wählst du, wie laut du heute bist. Heute: zu laut."),
("Niemand hört dich in Oslo","Auf 10 Dezibel kommst du überall rein. Nur nicht wieder raus."),
("40 Nachbarn, und keiner hat mehr Fenster","Ein lautes Wort, und die Straße hat ein Problem."),
("Ein einziges Wort und der Schornstein ist weg","Und warum Oma jeden Abend die Lampe ausmacht."),
("Du rufst Hilfe, und 64 Leute winken","Du steckst in einem Plastikschwan. Er hat noch fünf Minuten."),
("Du gehst unter, ohne einen Ton","Null Dezibel sind praktisch. Bis du Hilfe brauchst."),
("Sie hört seit neun Jahren nichts","Und trotzdem ist sie die Einzige, die dich verstanden hat."),
("In dieser Stadt darf niemand Nein sagen","Ein Wort ist verboten. Und du bist heute sehr müde."),
("Ein Stück Kuchen und ein falsches Wort","Du wolltest nur nicht mehr. Dann läutet die Glocke."),
("800 Leute rennen, weil du keinen Kuchen willst","Alles deinetwegen. Und dabei gibt es den Kuchen noch gar nicht."),
("Sagst du nur Ja, weil du musst?","Eine Frage, auf die in dieser Stadt keiner antworten kann."),
("Ein Kind hält zwölf Seile","„Hältst du mal kurz?“ Kurz ist hier ein dehnbarer Begriff."),
("Sie hängt oben, und keiner kommt","Alle haben Ja gesagt. Genau das ist das Problem."),
("Elf Seile sind stramm. Eins fehlt","Und dann sagt jemand das verbotene Wort."),
("14 Nachbarn und ein Geheimnis","Die ganze Straße weiß es. Nur du nicht."),
("Warum fragen dich alle jeden Morgen „Zwei mal drei“?","Alle sind ganz schlecht in Mathe. Komisch eigentlich."),
("13 Aufpasser und ein sehr großer Dachs","Im Schnee ist eine Spur mit fünf Zehen. Papa hat eine Erklärung."),
("Du wachst mitten auf der Straße auf","Und alle sind schon da. Seit zehn Jahren."),
("Ein Glöckchen weckt die ganze Straße","Heute Nacht ist seine Lampe aus. Und diesmal musst du losgehen."),
("Zehn Jahre lang, jede Nacht","Wer auf dich aufgepasst hat, und warum es nie jemand gesagt hat."),
]
assert len(T)==len(C)
def liste():
    k={};L=[];d=datetime.datetime(2027,1,27,10)
    for i,(c,t) in enumerate(zip(C,T)):
        k[c[0]]=k.get(c[0],0)+1; n=k[c[0]]
        L.append(dict(f=c[0],n=n,von=N[c[0]],titel=f"Teil {n}: {t[0]}",text=f"{t[1]}\n\nTeil {n} von {N[c[0]]} aus „{FT[c[0]]}“\n\n{GANZ}\n\n{HT[c[0]]}",band=c[2]+' '+c[3],laenge=sum(b-a for a,b in c[1]),termin=d+datetime.timedelta(hours=[0,6,12][i%3],days=i//3)))
    return L
if __name__=='__main__':
    for q in liste(): print(q['termin'].strftime('%a %d.%m. %H:%M'),q['f'],q['n'],len(q['titel']),q['titel'])
