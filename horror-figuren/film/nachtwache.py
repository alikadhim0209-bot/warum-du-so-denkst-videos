"""Drehbuch "Kamera neun" (buecher/nachtwache.md). Zeilen in fester Reihenfolge, darunter Pausen und stumme Bildstellen.
radke und funk = derselbe Sprecher (funk = seine Zeilen am Funkgeraet, Szene 6 bis 11). hanne = gefluesterter Zettel, durchsage = ihre Lautsprecherdurchsagen.
ansage = Tonis Durchsage am Schluss (dieselbe Sprecherin wie toni). toni 10: zwischen den beiden "Sechs" liegt die Pause aus dem Buch.
Teil 1 = Szene 1 bis 5, Teil 2 = Szene 6 bis 11, Teil 3 = Szene 12 bis 18 (siehe TEILE).
Gemessen mit 0,45 s Pause und den stummen Stellen aus dem Buch: Teil 1 rund 2:46, Teil 2 rund 2:35, Teil 3 rund 2:45. Reine Sprache 5:48."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  # ===== TEIL 1 =====
  # --- Szene 1: Der Mantel winkt, Overlay 5:12 (0:00 bis 0:12)
  ('erz', 0, 0.45),   # Du bist allein im Kaufhaus. Und auf Kamera neun winkt dir ei
  ('erz', 1, 0.45),   # Das Schlimmste daran: Diesen Raum gibt es im ganzen Haus nic
  # --- Szene 2: Die Jacke, Overlay EINE NACHT VORHER, 21:58 (0:12 bis 1:07)
  ('radke', 0, 0.45),   # Sie sind die Neue. Und so pünktlich. Das mag ich.
  ('toni', 0, 0.45),   # Toni, hallo. Ist meine erste Nachtschicht.
  ('radke', 1, 0.45),   # Dann brauchen Sie die Jacke. Welche Größe haben Sie?
  ('toni', 1, 0.45),   # Achtunddreißig.
  ('radke', 2, 0.45),   # Achtunddreißig. Wie schön.
  ('toni', 2, 0.45),   # Die ist mir viel zu weit.
  ('radke', 3, 0.45),   # Die muss man eintragen. Bis sechs Uhr früh sitzt sie.
  ('toni', 3, 0.45),   # Mein Glücksbringer. Kann ich meine Tasche in den Schrank tun
  ('radke', 4, 0.45),   # Der klemmt. Nehmen Sie den Stuhl.
  ('toni', 4, 0.45),   # Wer saß eigentlich vor mir hier?
  ('radke', 5, 0.45),   # Hanne. Von heute auf morgen war sie weg. Sogar ihren Mantel 
  ('toni', 5, 0.45),   # Und der neunte Bildschirm?
  ('radke', 6, 0.45),   # Kaputt. Acht Kameras, acht Bilder. Wenn etwas ist, funken Si
  ('radke', 7, 0.45),   # Ich bin immer ganz in der Nähe.
  # --- Szene 3: Die erste Runde, 22:20 (1:07 bis 1:32)
  ('erz', 2, 0.45),   # Zwei Etagen, kein Mensch. Nur Puppen im Dunkeln. Und eine Ro
  ('erz', 3, 0.45),   # Als du zurückkommst, ist der neunte Bildschirm an. Alle ande
  ('erz', 4, 0.45),   # Eine enge Kammer ohne Fenster. Und eine Stange voller Mäntel
  ('toni', 6, 0.45),   # Wo soll das denn sein?
  # --- Szene 4: Der Zettel, 22:41 (1:32 bis 2:20)
  ('erz', 5, 0.45),   # In deiner Jackentasche steckt ein Zettel.
  ('hanne', 0, 0.45),   # Für die Nächste. Eins: Zähl jede Stunde die Mäntel auf der n
  ('hanne', 1, 0.45),   # Sieben heißt, er schläft. Sechs heißt, er ist unterwegs.
  ('hanne', 2, 0.45),   # Zwei: Sag niemandem deine Größe.
  ('hanne', 3, 0.45),   # Drei: Läuft die Rolltreppe von allein, fahr mit.
  ('hanne', 4, 0.45),   # Vier: Fehlt ein Mantel, ruf Radke
  ('erz', 6, 0.45),   # Weiter geht es nicht. Der Rest ist abgerissen.
  ('toni', 7, 0.45),   # Sehr witzig, Hanne.
  ('toni', 8, 0.45),   # Fünf, sechs, sieben.
  ('erz', 7, 0.45),   # Sieben. Der letzte hängt auf links, mit dem Futter nach auße
  ('toni', 9, 0.45),   # Herr Radke? Was ist das für eine Kammer auf der neun?
  ('erz', 8, 0.45),   # Keine Antwort. Nur ein Knacken, irgendwo hinter dir.
  # --- Szene 5: Zählen, 0:00 bis 5:00 (2:20 bis 2:48)
  ('erz', 9, 0.45),   # Mitternacht: sieben. Draußen fängt es an zu schneien.
  ('erz', 10, 0.45),   # Um eins: sieben. Um zwei: sieben. Um vier zählst du nur noch
  ('erz', 11, 0.45),   # Um fünf kommst du von der letzten Runde zurück. Und zählst.
  ('toni', 10, 0.45),   # Vier. Fünf. Sechs. Sechs.
  ('erz', 12, 0.45),   # Der auf links gedrehte fehlt. Sein Bügel schaukelt noch.
  # ===== TEIL 2 =====
  # --- Szene 6: Einer ist unterwegs, 5:01 (2:48 bis 3:15)
  ('erz', 13, 0.45),   # Einer der Mäntel hängt nicht mehr am Haken. Er läuft durchs 
  ('toni', 11, 0.45),   # Herr Radke? Hören Sie mich?
  ('funk', 0, 0.45),   # Klar und deutlich, Toni.
  ('erz', 14, 0.45),   # Diesmal antwortet er sofort.
  ('toni', 12, 0.45),   # Auf der neun hängen Mäntel. Einer fehlt.
  ('funk', 1, 0.45),   # Wie viele sind noch da?
  ('toni', 13, 0.45),   # Sechs.
  ('funk', 2, 0.45),   # Dann schließen Sie sich ein. Ich komme zu Ihnen.
  # --- Szene 7: Der rote Mantel, 5:12 (3:15 bis 3:29)
  ('erz', 15, 0.45),   # Da hebt der rote Mantel seinen Ärmel. Und winkt dir zu.
  ('toni', 14, 0.45),   # Der bewegt sich!
  ('funk', 3, 0.45),   # Nicht hinsehen, Toni. Genau das will er.
  # --- Szene 8: Die Durchsage, 5:20 (3:29 bis 4:04)
  ('durchsage', 0, 0.45),   # Liebe Kundinnen und Kunden. Größe achtunddreißig wird gebete
  ('erz', 16, 0.45),   # Das Haus ist leer. Und achtunddreißig ist deine Größe.
  ('toni', 15, 0.45),   # Woher wissen die das?
  ('erz', 17, 0.45),   # Du willst raus aus der Jacke. Aber der oberste Knopf klemmt.
  ('toni', 16, 0.45),   # Herr Radke, die Durchsage sagt, ich soll hier raus.
  ('funk', 4, 0.45),   # Natürlich sagt sie das. Drinnen sind Sie sicher.
  # --- Szene 9: Welcher Zettel?, 5:28 (4:04 bis 4:36)
  ('erz', 18, 0.45),   # Auf Kamera vier springt die Rolltreppe an. Das tut sie nur, 
  ('toni', 17, 0.45),   # Auf dem Zettel steht, ich soll mitfahren.
  ('funk', 5, 0.45),   # Welcher Zettel?
  ('toni', 18, 0.45),   # Der aus der Jacke. Von Hanne.
  ('funk', 6, 0.45),   # Und was schreibt Hanne noch?
  ('toni', 19, 0.45),   # Fehlt ein Mantel, ruf Radke.
  ('funk', 7, 0.45),   # Na, sehen Sie. Dann hören wir doch auf Hanne.
  ('durchsage', 1, 0.45),   # Größe achtunddreißig. Bitte. Beeilen Sie sich.
  # --- Szene 10: Sechs Paar Schuhe, 5:36 (4:36 bis 5:08)
  ('erz', 19, 0.45),   # Du schließt auf und rennst los.
  ('erz', 20, 0.45),   # Auf den Stufen stehen Schuhe. Sechs Paar, alle leer.
  ('erz', 21, 0.45),   # Unten steigen sie ab. Und gehen zum Ausgang.
  ('erz', 22, 0.45),   # Ein Schritt, und du wärst dabei. Da raschelt hinter dir Stof
  ('erz', 23, 0.45),   # Zwischen den Puppen steht ein Mantel, auf links gedreht. Und
  # --- Szene 11: Direkt hinter dir, 5:40 (5:08 bis 5:36)
  ('erz', 24, 0.45),   # Runter, zu den leeren Schuhen? Niemals. Du rennst zurück.
  ('toni', 20, 0.45),   # Er ist hier! Oben, an der Rolltreppe!
  ('funk', 8, 0.45),   # Ich weiß, Toni. Bleiben Sie im Wachraum.
  ('erz', 25, 0.45),   # Du machst die Lampe aus, damit er dich nicht findet. Und auf
  ('toni', 21, 0.45),   # Das ist meine Lampe.
  ('erz', 26, 0.45),   # Der Raum fehlt auf dem Plan, weil er kein Raum ist. Er ist d
  # ===== TEIL 3 =====
  # --- Szene 12: Der Ärmel, 5:41 (5:36 bis 5:53)
  ('erz', 27, 0.45),   # In dem Schrank hinter dir klopft jemand. Von innen.
  ('erz', 28, 0.45),   # Ein roter Ärmel schiebt sich durch die Lamellen. Es steckt k
  ('erz', 29, 0.45),   # Der Stoff hat Gänsehaut. Und er lässt etwas Weißes fallen.
  # --- Szene 13: Radke kommt, 5:42 (5:53 bis 6:17)
  ('radke', 8, 0.45),   # Toni? Ich bin es. Machen Sie auf.
  ('toni', 22, 0.45),   # Gott sei Dank.
  ('toni', 23, 0.45),   # Da ist jemand im Schrank!
  ('radke', 9, 0.45),   # Ich weiß. Die tun Ihnen nichts. Die hängen nur.
  ('erz', 30, 0.45),   # Seit Mitternacht schneit es. Auf seinen Schultern liegt kein
  # --- Szene 14: Die andere Hälfte, 5:48 (6:17 bis 6:48)
  ('radke', 10, 0.45),   # Setzen Sie sich. Es ist gleich sechs.
  ('erz', 31, 0.45),   # Vor deinen Füßen liegt ein Stück Papier. Es passt genau an d
  ('hanne', 5, 0.45),   # Fehlt ein Mantel, ruf Radke nicht an. Er ist der siebte.
  ('erz', 32, 0.45),   # Hingen dort sieben, blieb er still. Fehlte einer, war er sof
  ('radke', 11, 0.45),   # Was haben Sie denn da?
  ('toni', 24, 0.45),   # Den Dienstplan.
  ('radke', 12, 0.45),   # Hanne konnte auch nicht lügen.
  # --- Szene 15: Kein Mann im Mantel, 5:52 (6:48 bis 7:20)
  ('erz', 33, 0.45),   # Da blinzeln seine Knöpfe. Jeder hat vier Löcher. Das sind Pu
  ('erz', 34, 0.45),   # Er knöpft sich auf, ganz ohne Hände. Da ist kein Mann im Man
  ('erz', 35, 0.45),   # Innen hat er sieben Taschen. In sechs steckt ein Gesicht, zu
  ('toni', 25, 0.45),   # Was wollen Sie von mir?
  ('radke', 13, 0.45),   # Ich sammle Nachtwachen. Achtunddreißig hat mir noch gefehlt.
  # --- Szene 16: Die Rolltreppe, 5:56 (7:20 bis 7:48)
  ('durchsage', 2, 0.45),   # Größe achtunddreißig! Laufen Sie!
  ('erz', 36, 0.45),   # Die Rolltreppe läuft schon. Zwischen den Schuhen ist eine St
  ('erz', 37, 0.45),   # Das Winken, die Durchsage, die Rolltreppe. Das waren die Wac
  ('erz', 38, 0.45),   # Noch fünf Schritte. Den Schlüssel hast du schon in der Hand.
  # --- Szene 17: Jetzt sitzt sie, 5:59 (7:48 bis 8:07)
  ('erz', 39, 0.45),   # Dann sinkt dein Arm. Aber du hast ihn nicht gesenkt.
  ('erz', 40, 0.45),   # Die Jacke zieht sich zu. Naht für Naht.
  ('toni', 26, 0.45),   # Nein. Nein, nein.
  ('radke', 14, 0.45),   # Sehen Sie? Jetzt sitzt sie.
  ('erz', 41, 0.45),   # Um sechs ist von dir nur noch die Jacke übrig.
  # --- Szene 18: Der Nächste, Overlay AM SELBEN ABEND, 21:58 (8:07 bis 8:29)
  ('radke', 15, 0.45),   # Sie sind der Neue. Und so pünktlich. Welche Größe haben Sie?
  ('neuer', 0, 0.45),   # Vierundfünfzig.
  ('radke', 16, 0.45),   # Vierundfünfzig. Wie schön.
  ('ansage', 0, 0.45),   # Liebe Kundinnen und Kunden. Größe vierundfünfzig wird gebete
]
# Stumme Bildstellen: Name -> (vor welcher Zeile, Dauer). Pausen, die von 0,45 s abweichen, stehen in PAUSE.
_STUMM = [('EINGANG', 'R0', 1.9), ('AUGENZU', 'R2', .7), ('JACKEAN', 'T2', 1.5), ('FLACKER', 'T5', 1.3), ('GEHT', 'R7', 1.2), ('KUGEL', 'E2', 1.3), ('RUNDE', 'E3', 1.6), ('GRIFF', 'E5', .9), ('RISS', 'E6', .9), ('ZAEHL', 'T8', .8), ('FUNKAN', 'T9', .7), ('FUNKSTILL', 'E8', 2.8),
  ('LEER1', 'E12', 1.0), ('BUEGEL', 'E13', 1.7), ('LUECKE', 'E13', .5), ('SCHLUESSEL', 'E15', 1.8), ('WINKT', 'T14', .9), ('WINKT2', 'D0', 1.0), ('GONG', 'D0', 2.9), ('ETIKETT', 'E17', 2.0), ('KNOPF', 'T16', 1.2), ('TREPPE', 'E18', 1.4), ('ZEILE', 'T17', .8), ('LEER2', 'F5', 2.0), ('GONG2', 'D1', 1.5),
  ('LAUF', 'E20', 2.4), ('ABSTEIG', 'E22', 1.9), ('KEGEL', 'E23', 2.6), ('DREHT', 'E24', 1.8), ('LAUF2', 'T20', 1.2), ('TUERZU', 'T20', 2.4), ('KLICK', 'E25', .9), ('KLICK2', 'T21', 2.5), ('STREICH', 'E27', 1.6),
  ('POCH', 'E27', 1.3), ('SEGEL', 'R8', 1.3), ('KLOPF', 'R8', 1.5), ('AUFSCH', 'T23', 1.6), ('SCHULTER', 'E30', .7), ('STUHL', 'E31', .6), ('HOCKE', 'E31', 1.9), ('FLACH', 'R11', .5), ('KNOEPFE', 'E33', 1.0), ('KLAPP', 'E35', 1.6), ('TASCHEN', 'T25', .9), ('GONG3', 'D2', 1.5), ('FEST', 'E36', 1.4), ('RENN', 'E36', 2.8), ('STEIG', 'E37', 1.5),
  ('HALT', 'E39', 1.3), ('NAHT', 'E40', .9), ('KOMMT', 'R14', 3.0), ('LEER4', 'R14', .8), ('SCHLUEF', 'E41', 1.6), ('NEUER', 'R15', 1.0), ('BLINZ', 'R16', .9), ('UHR512', 'A0', 2.5), ('WINKEND', None, 3.0)]
PAUSE = {'E0': .30, 'E1': .30, 'T0': .30, 'T1': .30, 'R2': .10, 'T2': .10, 'T3': .35, 'R4': .30, 'T4': .55, 'E4': .30, 'H0': .35, 'H1': .40, 'E6': .10, 'E10': .30, 'E12': .10, 'F0': .35, 'E14': .30, 'E15': .20, 'F4': .35, 'F7': .40, 'E21': .35, 'E26': .35, 'E28': .35, 'E29': .30, 'T22': .30, 'R12': .60, 'E34': .30, 'E38': .30, 'T26': .30, 'R14': .10, 'N0': .55}
_K = lambda q: f'{q[0][0].upper()}{q[1]}'; _teil = [_K(FOLGE[i]) for i in (0, 37, 73)]
EXTRA = {n: d for n, _, d in _STUMM}
_N = []
for _q in FOLGE: _N += [(n, 0, 0.12) for n, vor, _ in _STUMM if vor == _K(_q)] + [(_q[0], _q[1], PAUSE.get(_K(_q), .45 if not any(v == _K(_q) for _, v, _ in _STUMM) else .12))]
_N += [(n, 0, .15) for n, vor, _ in _STUMM if vor is None]
FOLGE = _N
TEILE = [0, [q[0] for q in FOLGE].index('LUECKE'), [q[0] for q in FOLGE].index('POCH')]   # Stelle in FOLGE, an der Teil 1, 2, 3 beginnt
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "toni": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "radke": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "funk": "highpass=f=300,lowpass=f=3400", "hanne": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "durchsage": "highpass=f=250,lowpass=f=5000", "ansage": "highpass=f=250,lowpass=f=5000", "neuer": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 2.8
PRAE = 'nachtwache-'
TEMPO = 1.0
LAUT = {}
