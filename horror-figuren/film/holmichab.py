"""Drehbuch "Hol mich ab" (buecher/holmichab.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Papa holt dich ab. Silberner Kombi, rote Mütze. Aber hinter 
  ('erz', 1, 0.45),   # Zwei Stunden vorher. Es klopft an dein Fenster. Im dritten S
  ('kopie', 0, 0.45),   # Motte, ich bin's. Der Wagen ist liegen geblieben. Raststätte
  ('du', 0, 0.45),   # Papa? Bist du nicht im Bett?
  ('kopie', 1, 0.45),   # Ich musste noch mal los. Mein Akku ist gleich leer.
  ('erz', 2, 0.45),   # Papa hat eine Regel. Wer nachts anruft, muss eine Frage bean
  ('du', 1, 0.45),   # Wie nennst du mich immer?
  ('erz', 3, 0.45),   # Stille. Nur Regen.
  ('kopie', 2, 0.45),   # Motte.
  ('erz', 4, 0.45),   # Das stimmt. Du ziehst dir die Jacke an.
  ('erz', 5, 0.45),   # An der Garderobe hängt seine rote Mütze. Die hast du ihm ges
  ('erz', 6, 0.45),   # Papas Schlafzimmertür ist zu. Du siehst nicht nach.
  ('erz', 7, 0.45),   # Unten drehst du dich noch einmal um. In deinem Zimmer brennt
  ('du', 2, 0.45),   # Wer steht da oben?
  ('erz', 8, 0.45),   # Achtunddreißig Kilometer. An der Ampel steht einer mitten au
  ('kopie', 3, 0.45),   # Fahr schneller, Motte. Mir ist kalt.
  ('erz', 9, 0.45),   # Auf der Autobahn steht er am Seitenstreifen. Einen Kilometer
  ('erz', 10, 0.45),   # Dann der Tunnel. Hell. Dunkel. Hell. Und immer bei Dunkel si
  ('du', 3, 0.45),   # Oh Gott!
  ('kopie', 4, 0.45),   # Ich hab dich doch auch immer abgeholt.
  ('erz', 11, 0.45),   # Die Raststätte ist hell und leer. Bin an Säule vier, schreib
  ('du', 4, 0.45),   # Papa? Wo bist du?
  ('kopie', 5, 0.45),   # Ich seh dich.
  ('erz', 12, 0.45),   # Im Shop hängt ein Bildschirm. Er zeigt dein Auto. Und direkt
  ('erz', 13, 0.45),   # Du siehst raus. Da steht niemand.
  ('erz', 14, 0.45),   # Im Gang flackert das Licht. Dein Schatten geht mit. Einen Sc
  ('erz', 15, 0.45),   # Neue Nachricht: Bin hinten bei den Toiletten. Die letzte Kab
  ('du', 5, 0.45),   # Papa?
  ('kopie', 6, 0.45),   # Da bist du ja. Komm rein, Motte. Papa ist müde.
  ('erz', 16, 0.45),   # Du siehst in den Spiegel. Im Spiegel steht die Kabinentür of
  ('papa', 0, 0.45),   # Jule? Wo bist du denn? Dein Bett ist leer.
  ('du', 6, 0.45),   # Du hast mich doch angerufen.
  ('papa', 1, 0.45),   # Ich hab dich nicht angerufen. Ich lieg seit zehn im Bett.
  ('kopie', 7, 0.45),   # Leg auf.
  ('papa', 2, 0.45),   # Ins Auto. Sofort. Ich bleib dran.
  ('erz', 17, 0.45),   # Türen zu. Motor an. Du siehst nach hinten. Die rote Mütze is
  ('erz', 18, 0.45),   # Die Auffahrt ist gesperrt. Das Navi schickt dich durch den W
  ('erz', 19, 0.45),   # Hinter der Kurve steht eine Bushaltestelle. Darin sitzt ein 
  ('du', 7, 0.45),   # Papa, da sitzt jemand mit deiner Mütze.
  ('papa', 3, 0.45),   # Fahr weiter. Halt auf keinen Fall an.
  ('erz', 20, 0.45),   # Der Mann steht auf. Und er hört nicht auf, aufzustehen.
  ('kopie', 8, 0.45),   # Du hast mir meine Mütze mitgebracht. Halt an.
  ('erz', 21, 0.45),   # Im Seitenspiegel läuft es neben dir her. Auf allen vieren. D
  ('kopie', 9, 0.45),   # Warum fährst du weg? Papa ist nicht böse.
  ('erz', 22, 0.45),   # Dann ist der Spiegel leer. Etwas schlägt aufs Dach. Finger l
  ('erz', 23, 0.45),   # Du bremst. Es fliegt ins Licht. Und steht auf. Das Gesicht z
  ('erz', 24, 0.45),   # Du fährst vorbei. In der Unterführung geht der Motor aus.
  ('du', 8, 0.45),   # Bitte. Bitte spring an.
  ('erz', 25, 0.45),   # Etwas tropft auf die Scheibe. Es regnet nicht in einer Unter
  ('erz', 26, 0.45),   # Der Motor springt an. Aber der Tank ist leer. Und Papas Anru
  ('papa', 4, 0.45),   # Ich seh deinen Standort. Ich komm dich holen.
  ('papa', 5, 0.45),   # Und Jule? Vorhin hast du mich angerufen und gefragt, welches
  ('du', 9, 0.45),   # Ich hab dich nicht angerufen.
  ('erz', 27, 0.45),   # Zimmer sieben ist offen. Du schließt ab. Du klemmst den Stuh
  ('erz', 28, 0.45),   # Der Fernseher wirft deinen Schatten an die Wand. Dein Schatt
  ('erz', 29, 0.45),   # Draußen knackt die Metalltreppe. Stufe für Stufe. Dann klopf
  ('kopie', 10, 0.45),   # Ich bin's. Mach auf.
  ('erz', 30, 0.45),   # Papas Regel. Eine Frage.
  ('du', 10, 0.45),   # Was hab ich dir zum Geburtstag geschenkt?
  ('erz', 31, 0.45),   # Stille. Nur Regen.
  ('kopie', 11, 0.45),   # Mach auf. Mach auf. Mach auf. Mach auf.
  ('erz', 32, 0.45),   # Es kennt nur, was es gehört hat. Diese Antwort kennt es nich
  ('erz', 33, 0.45),   # Scheinwerfer im Vorhang. Eine Nachricht. Bin da. Silberner K
  ('du', 11, 0.45),   # Danke, Papa. Danke.
  ('erz', 34, 0.45),   # Er fährt los. Ohne ein Wort.
  ('du', 12, 0.45),   # Papa? Was hab ich dir zum Geburtstag geschenkt?
  ('erz', 35, 0.45),   # Im Rückspiegel biegt ein Auto auf den Parkplatz. Ein silbern
  ('papa', 6, 0.45),   # Jule!
  ('erz', 36, 0.45),   # Die Stimme hat es vom Telefon. Das Auto hat es von Papa. Und
  ('erz', 37, 0.45),   # Er fährt nicht nach Hause. Er fährt in den Wald. Seine Finge
  ('kopie', 12, 0.45),   # Die Mütze, Motte. Die rote Mütze.
  ('kopie', 13, 0.45),   # Diesmal hol ich dich ab.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kopie": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "papa": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'holmichab-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
TELEFON = ['K0', 'K1', 'K2', 'K3', 'K4', 'K5', 'K7', 'K8', 'P0', 'P1', 'P2', 'P3', 'P4', 'P5']   # diese Zeilen klingen durch Telefon, Radio oder Lautsprecher
