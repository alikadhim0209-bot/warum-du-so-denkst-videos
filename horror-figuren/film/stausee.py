"""Drehbuch "Das Licht auf dem Grund" (buecher/stausee.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat.
erz und merle = dieselbe Sprecherin; henning und funk = derselbe Sprecher. arne 7 = "Da bist du ja" aus allen Fenstern (mehrfach versetzt uebereinander legen).
Teil 1 = Szene 1 bis 6, Teil 2 = Szene 7 bis 14, Teil 3 = Szene 15 bis 19 (siehe TEILE)."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  # ===== TEIL 1 =====
  # --- Szene 1
  ('erz', 0, 0.45),   # Dieses Dorf lag sechzig Jahre unter Wasser. Und heute Nacht 
  ('erz', 1, 0.45),   # Bleib kurz. Ich erzähl’s dir.
  # --- Szene 2
  ('erz', 2, 0.45),   # Ich heiße Merle. Ich prüfe Staumauern. Und vor zwei Jahren h
  ('erz', 3, 0.45),   # Arne war Taucher. Er wusste alles über Fische, die im Dunkel
  # --- Szene 3
  ('erz', 4, 0.45),   # Henning hat damals das Seil gehalten. Seitdem telefonieren w
  ('henning', 0, 0.45),   # Da bist du ja, Mädchen. Schuhe aus, ich hab gewischt.
  ('merle', 0, 0.45),   # Machst du nie Feierabend?
  ('henning', 1, 0.45),   # Ich war seit zwei Jahren nicht zu Hause.
  ('erz', 5, 0.45),   # Er hat mich angerufen. Die Mauer hat einen Riss, das Wasser 
  # --- Szene 4
  ('merle', 1, 0.45),   # Henning. Da unten brennt Licht.
  ('henning', 2, 0.45),   # Da unten wohnt seit sechzig Jahren keiner mehr.
  ('merle', 2, 0.45),   # Und wer macht dann das Licht an?
  ('henning', 3, 0.45),   # Einer muss nachsehen. Ich kann hier nicht weg.
  ('henning', 4, 0.45),   # Um vier kommt Wasser von oben. Bis dahin muss da unten jeder
  # --- Szene 5
  ('erz', 6, 0.45),   # Die Dorfstraße ist noch da. Häuser ohne Dächer. Ein Kirchtur
  ('merle', 3, 0.45),   # Was ist aus den Leuten hier geworden?
  ('funk', 0, 0.45),   # Umgesiedelt. Bis auf ein paar. Die wollten ihr Haus nicht ve
  ('merle', 4, 0.45),   # Und dann?
  ('funk', 1, 0.45),   # Dann kam das Wasser.
  ('funk', 2, 0.45),   # Siehst du jemanden?
  ('merle', 5, 0.45),   # Nein. Und das ist komisch.
  ('erz', 7, 0.45),   # Rund um das Haus gibt es keine einzige Fußspur. Da ist keine
  ('erz', 8, 0.45),   # Hinter dem Fenster bewegt sich der Vorhang. Ganz langsam. Wi
  # --- Szene 6
  ('erz', 9, 0.45),   # Und vor der Tür stehen Schuhe. Vierzehn Paar. Ordentlich auf
  ('merle', 6, 0.45),   # Henning, hier stehen lauter Schuhe.
  ('funk', 3, 0.45),   # Dann ist auch jemand zu Hause.
  ('erz', 10, 0.45),   # Das letzte Paar kenne ich. Auf der Ferse steht ein A. Das ha
  ('arne', 0, 0.45),   # Da bist du ja. Das Essen wird kalt.
  # ===== TEIL 2 =====
  # --- Szene 7
  ('erz', 11, 0.45),   # Mein Bruder ist seit zwei Jahren tot. Und er hat den Tisch f
  ('merle', 7, 0.45),   # Arne?
  ('arne', 1, 0.45),   # Wer denn sonst? Mach die Tür zu, es zieht.
  ('erz', 12, 0.45),   # Seine Stimme. Sein schiefer Zahn. Er ist es.
  ('merle', 8, 0.45),   # Wir haben einen leeren Sarg beerdigt.
  ('arne', 2, 0.45),   # Ich weiß. Setz dich, Merle.
  # --- Szene 8
  ('erz', 13, 0.45),   # Zwei Jahre im See, und sein Anzug ist trocken. Und seine Haa
  ('erz', 14, 0.45),   # In meinem Teller ist keine Suppe. Da ist Schlamm. Und der Sc
  ('merle', 9, 0.45),   # Steh mal auf, Arne.
  ('arne', 3, 0.45),   # Setz dich.
  ('merle', 10, 0.45),   # Bitte. Steh auf.
  ('arne', 4, 0.45),   # Das Essen wird kalt.
  ('erz', 15, 0.45),   # Derselbe Ton wie vorhin. Dasselbe Lächeln.
  # --- Szene 9
  ('funk', 4, 0.45),   # Und? Wer ist da unten?
  ('merle', 11, 0.45),   # Mein Bruder.
  ('funk', 5, 0.45),   # Bleib bei ihm. Rühr dich nicht weg. Ich hole Hilfe.
  # --- Szene 10
  ('erz', 16, 0.45),   # Ich schiebe meinen Löffel vom Tisch. Mit Absicht. Dann bücke
  ('erz', 17, 0.45),   # Da sind keine Füße.
  ('erz', 18, 0.45),   # Da ist ein Mund im Boden. Und Arne steckt darin, bis zu den 
  # --- Szene 11
  ('erz', 19, 0.45),   # Auch die Lampe ist keine. Das ist eine Blase aus Haut, und s
  ('erz', 20, 0.45),   # Und da fällt mir ein, was Arne über seine Fische gesagt hat.
  ('erz', 21, 0.45),   # Es frisst ihn. Seit zwei Jahren. Ganz langsam, von den Füßen
  ('arne', 5, 0.45),   # Merle. Geh nicht zum Licht.
  ('arne', 6, 0.45),   # Setz dich.
  # --- Szene 12
  ('erz', 22, 0.45),   # Unter dem freien Stuhl heben sich die Dielen. Etwas Weiches,
  ('merle', 12, 0.45),   # Henning! Da lebt was im Keller!
  ('funk', 6, 0.45),   # Ganz ruhig. Was siehst du jetzt?
  ('merle', 13, 0.45),   # Nichts! Es ist stockdunkel.
  ('erz', 23, 0.45),   # Da geht gegenüber ein Licht an. Und nebenan. Und dann im gan
  # --- Szene 13
  ('erz', 24, 0.45),   # Vierzehn Fenster. In jedem sitzt jemand. Von manchen ist nur
  ('erz', 25, 0.45),   # Vierzehn Paar Schuhe. Jetzt weiß ich, wem sie gehören.
  ('arne', 7, 0.45),   # Da bist du ja.
  # --- Szene 14
  ('funk', 7, 0.45),   # Merle, das Wasser kommt! Zu früh! Lauf zur Mauer, da unten i
  ('erz', 26, 0.45),   # Hinter mir rauscht es. Aber da ist kein Wasser. Da schwimmt 
  # ===== TEIL 3 =====
  # --- Szene 15
  ('erz', 27, 0.45),   # Im ganzen Dorf gehen die Lichter aus. Eins nach dem anderen.
  ('merle', 14, 0.45),   # Ich sehe dein Licht!
  ('funk', 8, 0.45),   # Gut, Mädchen. Geh einfach drauf zu.
  # --- Szene 16
  ('erz', 28, 0.45),   # Die Stahltür fällt zu. Draußen klatscht etwas dagegen, schwe
  ('funk', 9, 0.45),   # Bist du drin?
  ('merle', 15, 0.45),   # Ja. Henning, was ist das da draußen?
  ('funk', 10, 0.45),   # Das holt dich nicht mehr. Komm hoch. Ich hab Tee gemacht.
  ('erz', 29, 0.45),   # Der Gang führt durch die ganze Mauer. An der Wand läuft ein 
  ('erz', 30, 0.45),   # Zweihundert Stufen. Das Rohr ist nass. Und warm.
  # --- Szene 17
  ('henning', 5, 0.45),   # Da bist du ja.
  ('merle', 16, 0.45),   # Arne ist da unten. Und noch dreizehn andere. Da unten ist et
  ('henning', 6, 0.45),   # Ich weiß. Setz dich.
  ('merle', 17, 0.45),   # Henning. Wo ist das Wasser?
  ('henning', 7, 0.45),   # Es kommt keins.
  ('erz', 31, 0.45),   # Er nimmt die Mütze ab. Und seine Haare fallen nicht. Sie tre
  ('erz', 32, 0.45),   # Seine Stiefel stehen an der Tür. Da standen sie schon, als i
  # --- Szene 18
  ('merle', 18, 0.45),   # Seit wann?
  ('henning', 8, 0.45),   # Ich bin Arne damals nachgetaucht. Da war so ein schönes Lich
  ('henning', 9, 0.45),   # Aber unter Wasser kommt ja keiner vorbei. Da hab ich den See
  ('erz', 33, 0.45),   # Geh nicht zum Licht, hat Arne gesagt. Er meinte nicht seins.
  ('erz', 34, 0.45),   # Hinter mir kommt es die Treppe hoch. Es hat keine Augen. Es 
  ('henning', 10, 0.45),   # Schuhe aus, Mädchen. Ich hab gewischt.
  # --- Szene 19
  ('erz', 35, 0.45),   # Es tut gar nicht weh. Es hat mich erst bis zu den Knöcheln. 
  ('erz', 36, 0.45),   # Du hast ein Licht gesehen, mitten im Dunkeln. Und du bist di
  ('erz', 37, 0.45),   # Mach es aus. Schnell.
  ('erz', 38, 0.45),   # Da bist du ja. Setz dich. Der dritte Stuhl ist für dich.
]
TEILE = [0, 28, 62]   # Stelle in FOLGE, an der Teil 1, 2, 3 beginnt
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "merle": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "arne": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "henning": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "funk": "highpass=f=300,lowpass=f=3400"}
NACH = 3.0
PRAE = 'stausee-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
