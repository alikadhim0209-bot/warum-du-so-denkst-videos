"""Drehbuch "Hol mich ab" (buecher/holmichab.md). Pausen und Bildstellen (EXTRA) passen zu web/film-holmichab.js. Schnitte der Teile: nach P0 und nach P5 (Regel 56: Teil 3 beginnt mit „Ich hab dich nicht angerufen.“)."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  # ---------------- Teil 1
  ('erz', 0, 0.35),   # Papa holt dich ab. Silberner Kombi, rote Mütze. Aber hinter 
  ('BLICK0', 0, 0.1),
  ('erz', 1, 0.8),   # Zwei Stunden vorher. Es klopft an dein Fenster. Im dritten S
  ('KLING', 0, 0.15),
  ('kopie', 0, 0.35),   # Motte, ich bin's. Der Wagen ist liegen geblieben. Raststätte
  ('du', 0, 0.5),   # Papa? Bist du nicht im Bett?
  ('kopie', 1, 0.5),   # Ich musste noch mal los. Mein Akku ist gleich leer.
  ('erz', 2, 0.5),   # Papa hat eine Regel. Wer nachts anruft, muss eine Frage bean
  ('du', 1, 0.45),   # Wie nennst du mich immer?
  ('erz', 3, 0.5),   # Stille. Nur Regen.
  ('LANG', 0, 0.1),
  ('kopie', 2, 0.3),   # Motte.
  ('erz', 4, 0.55),   # Das stimmt. Du ziehst dir die Jacke an.
  ('erz', 5, 0.5),   # An der Garderobe hängt seine rote Mütze. Die hast du ihm ges
  ('GRIFF', 0, 0.1),
  ('erz', 6, 0.35),   # Papas Schlafzimmertür ist zu. Du siehst nicht nach.
  ('TUER', 0, 0.1),
  ('STIEG', 0, 0.1),
  ('erz', 7, 0.4),   # Unten drehst du dich noch einmal um. In deinem Zimmer brennt
  ('du', 2, 0.35),   # Wer steht da oben?
  ('NACHR', 0, 0.2),
  ('EINST', 0, 0.1),
  ('erz', 8, 0.5),   # Achtunddreißig Kilometer. An der Ampel steht einer mitten au
  ('kopie', 3, 0.7),   # Fahr schneller, Motte. Mir ist kalt.
  ('erz', 9, 0.5),   # Auf der Autobahn steht er am Seitenstreifen. Einen Kilometer
  ('erz', 10, 0.55),   # Dann der Tunnel. Hell. Dunkel. Hell. Und immer bei Dunkel si
  ('du', 3, 0.3),   # Oh Gott!
  ('UMDREH', 0, 0.1),
  ('kopie', 4, 0.4),   # Ich hab dich doch auch immer abgeholt.
  ('ANKUNFT', 0, 0.2),
  ('erz', 11, 0.3),   # Die Raststätte ist hell und leer. Bin an Säule vier, schreib
  ('du', 4, 0.6),   # Papa? Wo bist du?
  ('kopie', 5, 0.7),   # Ich seh dich.
  ('erz', 12, 0.9),   # Im Shop hängt ein Bildschirm. Er zeigt dein Auto. Und direkt
  ('erz', 13, 0.4),   # Du siehst raus. Da steht niemand.
  ('MONI', 0, 0.2),
  ('erz', 14, 0.5),   # Im Gang flackert das Licht. Dein Schatten geht mit. Einen Sc
  ('erz', 15, 0.5),   # Neue Nachricht: Bin hinten bei den Toiletten. Die letzte Kab
  ('du', 5, 0.5),   # Papa?
  ('kopie', 6, 0.8),   # Da bist du ja. Komm rein, Motte. Papa ist müde.
  ('erz', 16, 0.5),   # Du siehst in den Spiegel. Im Spiegel steht die Kabinentür of
  ('SPIEGEL', 0, 0.6),
  ('KLINGEL', 0, 0.1),
  ('papa', 0, 0.2),   # Jule? Wo bist du denn? Dein Bett ist leer.
  # ---------------- Teil 2
  ('du', 6, 0.5),   # Du hast mich doch angerufen.
  ('papa', 1, 0.35),   # Ich hab dich nicht angerufen. Ich lieg seit zehn im Bett.
  ('SCHUH', 0, 0.3),
  ('kopie', 7, 0.4),   # Leg auf.
  ('FLUCHT', 0, 0.15),
  ('papa', 2, 0.1),   # Ins Auto. Sofort. Ich bleib dran.
  ('EIN2', 0, 0.15),
  ('erz', 17, 0.3),   # Türen zu. Motor an. Du siehst nach hinten. Die rote Mütze is
  ('SPERRE', 0, 0.2),
  ('erz', 18, 0.5),   # Die Auffahrt ist gesperrt. Das Navi schickt dich durch den W
  ('WALD', 0, 0.1),
  ('erz', 19, 0.3),   # Hinter der Kurve steht eine Bushaltestelle. Darin sitzt ein 
  ('du', 7, 0.4),   # Papa, da sitzt jemand mit deiner Mütze.
  ('papa', 3, 0.35),   # Fahr weiter. Halt auf keinen Fall an.
  ('erz', 20, 0.4),   # Der Mann steht auf. Und er hört nicht auf, aufzustehen.
  ('AUFST', 0, 0.1),
  ('kopie', 8, 0.3),   # Du hast mir meine Mütze mitgebracht. Halt an.
  ('LAUF', 0, 0.1),
  ('erz', 21, 0.2),   # Im Seitenspiegel läuft es neben dir her. Auf allen vieren. D
  ('kopie', 9, 0.4),   # Warum fährst du weg? Papa ist nicht böse.
  ('erz', 22, 0.4),   # Dann ist der Spiegel leer. Etwas schlägt aufs Dach. Finger l
  ('DACH', 0, 0.1),
  ('BREMS', 0, 0.1),
  ('erz', 23, 0.15),   # Du bremst. Es fliegt ins Licht. Und steht auf. Das Gesicht z
  ('GAS', 0, 0.1),
  ('erz', 24, 0.2),   # Du fährst vorbei. In der Unterführung geht der Motor aus.
  ('du', 8, 0.8),   # Bitte. Bitte spring an.
  ('TROPF', 0, 0.2),
  ('erz', 25, 0.3),   # Etwas tropft auf die Scheibe. Es regnet nicht in einer Unter
  ('DECKE', 0, 0.65),
  ('START', 0, 0.1),
  ('motor', 0, 0.12),   # Der Motor springt an. (aus derselben Aufnahme, vor das Losfahren gesetzt)
  ('LOSF', 0, 0.15),
  ('erz', 26, 0.1),   # Der Motor springt an. Aber der Tank ist leer. Und Papas Anru
  ('MOT', 0, 0.2),
  ('papa', 4, 0.2),   # Ich seh deinen Standort. Ich komm dich holen.
  ('papa', 5, 0.35),   # Und Jule? Vorhin hast du mich angerufen und gefragt, welches
  # ---------------- Teil 3
  ('du', 9, 0.5),   # Ich hab dich nicht angerufen.
  ('FRIER', 0, 0.2),
  ('TREPPE', 0, 0.1),
  ('erz', 27, 0.2),   # Zimmer sieben ist offen. Du schließt ab. Du klemmst den Stuh
  ('STUHL', 0, 0.1),
  ('erz', 28, 0.3),   # Der Fernseher wirft deinen Schatten an die Wand. Dein Schatt
  ('DREH', 0, 0.1),
  ('STUFEN', 0, 0.1),
  ('erz', 29, 0.4),   # Draußen knackt die Metalltreppe. Stufe für Stufe. Dann klopf
  ('KLO', 0, 0.6),
  ('kopie', 10, 0.3),   # Ich bin's. Mach auf.
  ('erz', 30, 0.45),   # Papas Regel. Eine Frage.
  ('du', 10, 0.4),   # Was hab ich dir zum Geburtstag geschenkt?
  ('SPION', 0, 0.3),
  ('erz', 31, 0.2),   # Stille. Nur Regen.
  ('kopie', 11, 0.7),   # Mach auf. Mach auf. Mach auf. Mach auf.
  ('RUCK', 0, 0.1),
  ('erz', 32, 1.0),   # Es kennt nur, was es gehört hat. Diese Antwort kennt es nich
  ('erz', 33, 0.7),   # Scheinwerfer im Vorhang. Eine Nachricht. Bin da. Silberner K
  ('RENN', 0, 0.2),
  ('EIN3', 0, 0.1),
  ('du', 11, 0.3),   # Danke, Papa. Danke.
  ('erz', 34, 0.5),   # Er fährt los. Ohne ein Wort.
  ('AUGEN', 0, 0.1),
  ('du', 12, 0.4),   # Papa? Was hab ich dir zum Geburtstag geschenkt?
  ('SCHWEIG', 0, 0.1),
  ('erz', 35, 0.2),   # Im Rückspiegel biegt ein Auto auf den Parkplatz. Ein silbern
  ('papa', 6, 0.3),   # Jule!
  ('erz', 36, 0.5),   # Die Stimme hat es vom Telefon. Das Auto hat es von Papa. Und
  ('erz', 37, 0.5),   # Er fährt nicht nach Hause. Er fährt in den Wald. Seine Finge
  ('VERFOLG', 0, 0.1),
  ('kopie', 12, 0.8),   # Die Mütze, Motte. Die rote Mütze.
  ('TIPP', 0, 0.1),
  ('KLACK', 0, 0.1),
  ('kopie', 13, 0.5),   # Diesmal hol ich dich ab.
  ('STILL', 0, 0.1),
  ('SCHRECK', 0, 0.0),
  ('WEIT', 0, 0.0),
]
EXTRA = {'SPERRE': 4.4, 'DACH': 5.4, 'STUFEN': 4.2, 'VERFOLG': 4.6, 'BLICK0': 1.0, 'KLING': 3.0, 'LANG': 1.3, 'GRIFF': 2.4, 'TUER': 2.4, 'STIEG': 3.0, 'NACHR': 3.6, 'EINST': 3.6, 'UMDREH': 3.2, 'ANKUNFT': 2.8, 'MONI': 2.8, 'SPIEGEL': 3.6, 'KLINGEL': 2.0, 'SCHUH': 4.0, 'FLUCHT': 12.5, 'EIN2': 5.2, 'WALD': 4.9, 'AUFST': 6.6, 'LAUF': 7.0, 'BREMS': 4.2, 'GAS': 5.0, 'TROPF': 3.4, 'DECKE': 6.6, 'START': 1.85, 'LOSF': 3.5, 'MOT': 2.7, 'FRIER': 2.2, 'TREPPE': 4.4, 'STUHL': 3.0, 'DREH': 2.8, 'KLO': 2.2, 'SPION': 3.6, 'RUCK': 2.4, 'RENN': 7.0, 'EIN3': 3.0, 'AUGEN': 3.0, 'SCHWEIG': 1.6, 'TIPP': 1.8, 'KLACK': 1.8, 'STILL': 1.0, 'SCHRECK': 3.2, 'WEIT': 4.8}   # Bildstellen ohne Stimme, Sekunden
FILTER = {"motor": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kopie": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "papa": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 0.1
PRAE = 'holmichab-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
TELEFON = ['K0', 'K1', 'K2', 'K3', 'K4', 'K5', 'K7', 'K8', 'P0', 'P1', 'P2', 'P3', 'P4', 'P5']   # diese Zeilen klingen durch Telefon, Radio oder Lautsprecher
