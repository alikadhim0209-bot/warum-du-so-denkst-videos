"""Drehbuch "Die Durchsage verzählt sich nie" (buecher/tunnel.md). Geruest: Reihenfolge stimmt, stumme Bildzeiten (bildNN) stehen wie im Buch in EXTRA, Feinschliff setzt der Film-Chat.
Teil 2 beginnt bei E9 ("Einer von euch ist kein Mensch"), Teil 3 bei E20 ("Ihr habt den Falschen ausgesperrt").
Fahrer: F0 bis F6 kommen aus dem Lautsprecher (Filter in ton-tunnel.py auf diese Zeilen legen), F7 bis F9 im Fahrerstand nah und klar.
stimme/tunnel-erz.mp3 ist aus zwei Aufnahmen zusammengesetzt (Schnitt zwischen E15 und E16)."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  # --- Teil 1
  ('erz', 0, 0.45),   # Ihr seid zu fünft in der letzten U-Bahn. Die Durchsage zählt
  ('ansage', 0, 0.45),   # Fahrgastzählung. Wagen zwei: vier Fahrgäste.
  ('vertreter', 0, 0.45),   # Vier? Komisch. Ich verkaufe diese Anlagen. Die verzählt sich
  ('bild01', 0, 0),   # … flach auf dem Knie, leeres Akkuzeichen, das Display geht aus
  ('erz', 1, 0.45),   # Kurz nach halb eins. Der Zug steht mitten im Tunnel. Die Hei
  ('erz', 2, 0.45),   # Du zählst nach. Ein Student, er schläft. Ein Mann im Anzug. 
  ('oma', 0, 0.45),   # Dann hat sie mich vergessen. Das passiert mir oft. Ich bin d
  ('du', 0, 0.45),   # Schöner Schal.
  ('oma', 1, 0.45),   # Selbst gestrickt. Mein Junge hat den gleichen. Der arbeitet 
  ('erz', 3, 0.45),   # Sie setzt sich zu dem Studenten. Damit er nicht so friert, s
  ('du', 1, 0.45),   # Sollen wir ihn nicht wecken?
  ('oma', 2, 0.45),   # Lass ihn schlafen, Kindchen. Dann merkt er nichts von der Kä
  ('bild02', 0, 0),   # … nge, und fährt sich mit der Zungenspitze über die Unterlippe
  ('erz', 4, 0.45),   # Im Lautsprecher macht es Klack. Dann geht das Licht aus.
  ('bild03', 0, 0),   # …  nasses Schmatzen, das tiefer wird und mit einem Plopp endet
  ('erz', 5, 0.45),   # Du hörst seine Musik. Und ein Schmatzen, wie ein Stiefel, de
  ('bild04', 0, 0),   # … r leere Platz, darauf die roten Kopfhörer, die weiterspielen
  ('erz', 6, 0.45),   # Das Licht geht an. Sein Platz ist leer. Nur die Kopfhörer li
  ('ansage', 1, 0.45),   # Fahrgastzählung. Wagen zwei: drei Fahrgäste.
  ('vertreter', 1, 0.45),   # Wo ist der hin? Die Türen waren doch zu!
  ('vertreter', 2, 0.45),   # Vorn ist auch keiner. Niemand löst sich einfach in Luft auf!
  ('du', 2, 0.45),   # Vorhin hat sie vier gesagt. Und jetzt sind wir vier.
  ('vertreter', 3, 0.45),   # Und jetzt sagt sie drei.
  ('du', 3, 0.45),   # Vielleicht zählt sie gar nicht, wer da ist. Vielleicht sagt 
  ('bild05', 0, 0),   # … , zehn Brillen, Handschuhe, Schirme, Schuhe, ein ganzer Wall
  ('erz', 7, 0.45),   # Er leuchtet durchs Fenster. Neben den Schienen liegen Brille
  ('oma', 3, 0.45),   # Schlimm, was die Leute alles liegen lassen.
  ('vertreter', 4, 0.45),   # Mir reicht's. Ich geh zu Fuß!
  ('erz', 8, 0.45),   # Er zieht am Nothebel. Nichts. Die Türen sind von vorn verrie
  ('vertreter', 5, 0.45),   # Quatsch, das Ding kann nicht hellsehen. Da oben sitzt eine W
  ('du', 4, 0.45),   # Dann hat sie sich eben verzählt.
  ('vertreter', 6, 0.45),   # Hab ich doch gesagt. Die verzählt sich nie.
  ('bild06', 0, 0),   # … Mund löst sich auf. Er sieht über deine Schulter nach hinten
  ('vertreter', 7, 0.45),   # Vier sitzen hier. Aber nur drei sind warm.
  # --- Teil 2
  ('erz', 9, 0.45),   # Einer von euch ist kein Mensch. Und ihr habt alle eiskalte H
  ('vertreter', 8, 0.45),   # Was? Der Koffer ist aus Metall!
  ('oma', 4, 0.45),   # Kalte Hände, warmes Herz. Das sag ich meinem Jungen auch imm
  ('erz', 10, 0.45),   # Nur der mit der Kapuze nimmt die Hände nicht aus den Taschen
  ('vertreter', 9, 0.45),   # Hallo? Ich rede mit Ihnen!
  ('bild07', 0, 0),   # … ht hinter ihm laut in die Hände. Der Mann zuckt nicht einmal
  ('vertreter', 10, 0.45),   # Dann eben anders. Wo steigen Sie alle aus? Ich an der Endsta
  ('du', 5, 0.45),   # Übernächste.
  ('oma', 5, 0.45),   # Ach, ich bleib immer bis zum Schluss.
  ('bild08', 0, 0),   # …  links hinten. Keine Antwort. Er blickt nur von Mund zu Mund
  ('fahrer', 0, 0.45),   # Fahrer hier. Was gibt es denn?
  ('du', 6, 0.45),   # Hier ist einer verschwunden! Und einer von uns ist kein Mens
  ('bild09', 0, 0),   # … Nichts. Dein Finger liegt noch auf dem Knopf
  ('erz', 11, 0.45),   # Er lacht nicht. Das ist das Schlimmste.
  ('fahrer', 1, 0.45),   # Dann ist er wieder da.
  ('du', 7, 0.45),   # Wer?
  ('fahrer', 2, 0.45),   # Er sieht aus wie wir. Aber er spricht nicht. Daran erkennen 
  ('erz', 12, 0.45),   # Der mit der Kapuze saß dem Studenten genau gegenüber.
  ('du', 8, 0.45),   # Dann fahren Sie doch weiter! Bitte!
  ('fahrer', 3, 0.45),   # Nicht, solange er bei Ihnen im Wagen ist.
  ('erz', 13, 0.45),   # Klack. Diesmal schmatzt es direkt neben deinem Ohr.
  ('bild10', 0, 0),   # …  von hinten, ein dumpfer Rempler, das Schmatzen zuckt zurück
  ('erz', 14, 0.45),   # Das Licht geht an. Keiner fehlt. Aber der mit der Kapuze ste
  ('du', 9, 0.45),   # Weg von mir!
  ('erz', 15, 0.45),   # Er schüttelt den Kopf. Und zeigt auf Oma Hilde.
  ('oma', 6, 0.45),   # Was will der von mir?
  ('fahrer', 4, 0.45),   # Der mit der Kapuze, ja? Schaffen Sie ihn in den hinteren Wag
  ('vertreter', 11, 0.45),   # Raus mit dir! Los!
  ('erz', 16, 0.45),   # Die Tür fällt zu. Du schiebst den Regenschirm quer durch den
  ('bild11', 0, 0),   # … Ton aus seinem Mund. Bei jedem Atemzug beschlägt die Scheibe
  ('erz', 17, 0.45),   # Er schlägt gegen die Scheibe. Aber er ruft nicht. Nicht ein 
  ('vertreter', 12, 0.45),   # Geschafft. Jetzt ist er draußen.
  ('du', 10, 0.45),   # Er ist weg. Jetzt fahren Sie bitte los!
  ('fahrer', 5, 0.45),   # Gleich. Setzen Sie sich ruhig wieder hin. Es dauert nicht me
  ('erz', 18, 0.45),   # Vor der Tür liegt eine Karte. Sie ist ihm aus der Tasche gef
  ('du', 11, 0.45),   # Ich bin gehörlos. Bitte sehen Sie mich an, wenn Sie sprechen
  ('bild12', 0, 0),   # …  der Scheibe. Seine Atemwolken auf dem Glas: eine, noch eine
  ('ansage', 2, 0.45),   # Fahrgastzählung. Wagen drei: ein Fahrgast.
  ('du', 12, 0.45),   # Er ist warm.
  ('vertreter', 13, 0.45),   # Aber der Fahrer hat doch gesagt, er spricht nicht!
  ('ansage', 3, 0.45),   # Wagen zwei: zwei Fahrgäste.
  ('bild13', 0, 0),   # …  Vertreter, Oma Hilde. Drei Leute unter der leuchtenden Zwei
  ('erz', 19, 0.45),   # Aber ihr seid noch drei.
  # --- Teil 3
  ('erz', 20, 0.45),   # Ihr habt den Falschen ausgesperrt. Das Kalte sitzt noch bei 
  ('erz', 21, 0.45),   # Du bist warm, das weißt du. Also ist es der Mann im Anzug. O
  ('vertreter', 14, 0.45),   # Oder Sie! Ich bin warm! Bleiben Sie weg von mir!
  ('oma', 7, 0.45),   # Nicht streiten, Kinder. Komm, setz dich zu mir, Junge. Du zi
  ('erz', 22, 0.45),   # Und er setzt sich zu ihr. Weil er Angst vor dir hat.
  ('erz', 23, 0.45),   # Da klopft es. Der Mann hinter der Scheibe haucht gegen das G
  ('erz', 24, 0.45),   # Ein O. Ein M.
  ('erz', 25, 0.45),   # Ein A.
  ('du', 13, 0.45),   # Stehen Sie auf! Weg von ihr!
  ('vertreter', 15, 0.45),   # Ihre Hand ist ja ganz nass.
  ('bild14', 0, 0),   # …  tiefer und dumpfer wird, ein Plopp, ein zufriedenes Seufzen
  ('bild15', 0, 0),   # … chal sitzt schief, darunter ist es dick und bewegt sich noch
  ('ansage', 4, 0.45),   # Fahrgastzählung. Wagen zwei: ein Fahrgast.
  ('du', 14, 0.45),   # Atmen Sie mal aus.
  ('erz', 26, 0.45),   # Vor deinem Mund steht eine weiße Wolke. Vor ihrem ist nichts
  ('oma', 8, 0.45),   # Ach, Kindchen. Das Atmen hab ich mir abgewöhnt.
  ('du', 15, 0.45),   # Wo sind die beiden?
  ('bild16', 0, 0),   # … l. Unter dem Stoff rutscht eine runde Beule ein Stück tiefer
  ('oma', 9, 0.45),   # Hier drin. Schön dicht beieinander. Da friert keiner.
  ('bild17', 0, 0),   # … ächelt weiter. Der Körper bleibt brav sitzen, Hände im Schoß
  ('erz', 27, 0.45),   # Unter dem Schal ist kein Hals. Da sind graue, nasse Falten. 
  ('erz', 28, 0.45),   # Zu dem Mann in Wagen drei kannst du nicht. Den Schirm hast d
  ('fahrer', 6, 0.45),   # Kommen Sie nach vorn! Schnell! Ich mache Ihnen auf!
  ('erz', 29, 0.45),   # Der Mann hinter der Scheibe schüttelt den Kopf. Er zeigt auf
  ('erz', 30, 0.45),   # Du rennst. Hinter dir schleift ihr Hals über den Boden, durc
  ('bild18', 0, 0),   # … on außen, etwas rutscht langsam am Blech hinunter. Dann Ruhe
  ('fahrer', 7, 0.45),   # So. Hier sind Sie sicher.
  ('du', 16, 0.45),   # Danke. Danke. Hinten ist noch ein Mann. Er kann nichts hören
  ('fahrer', 8, 0.45),   # Ich weiß. Der liest immer die Anzeige.
  ('bild19', 0, 0),   # … Deine Augen werden schmal. Etwas stimmt nicht
  ('erz', 31, 0.45),   # Vor ihm ein Bildschirm. Darauf Wagen zwei. Daneben der Schal
  ('bild20', 0, 0),   # …  keine. Die Frontscheibe ist nur auf deiner Seite beschlagen
  ('ansage', 5, 0.45),   # Fahrgastzählung. Fahrerstand: ein Fahrgast.
  ('erz', 32, 0.45),   # Ihr seid zu zweit.
  ('bild21', 0, 0),   # … en wie Oma Hilde. Unter dem Schal schiebt sich etwas, einmal
  ('fahrer', 9, 0.45),   # Kalte Hände, warmes Herz. Sagt Mama immer.
  ('oma', 10, 0.45),   # Junge? Mach auf. Ich hab noch Hunger.
  ('bild22', 0, 0),   # … Dein Gesicht, die Atemwolke. Klack. Schwarz
  ('erz', 33, 0.45),   # Am nächsten Bahnhof sitzt der Fahrer wieder allein da.
  ('bild23', 0, 0),   # Haarband auf dem Pult (mit E33 zusammen 5 s)
  ('ansage', 6, 0.45),   # Zurückbleiben, bitte.
  ('bild24', 0, 0),   # … ten Fenster sitzt Oma Hilde, der Becher dampft, sie zwinkert
  ('ansage', 7, 0.45),   # Fahrgastzählung. Wagen zwei: vier Fahrgäste.
]
EXTRA = {'bild01': 3, 'bild02': 2, 'bild03': 5, 'bild04': 3, 'bild05': 3, 'bild06': 3, 'bild07': 2, 'bild08': 2, 'bild09': 2, 'bild10': 5, 'bild11': 3, 'bild12': 4, 'bild13': 2, 'bild14': 5, 'bild15': 3, 'bild16': 2, 'bild17': 4, 'bild18': 5, 'bild19': 2, 'bild20': 3, 'bild21': 2, 'bild22': 2, 'bild23': 1.7, 'bild24': 4}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "oma": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "vertreter": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "fahrer": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "ansage": "highpass=f=250,lowpass=f=4500"}
NACH = 3.0
PRAE = 'tunnel-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
