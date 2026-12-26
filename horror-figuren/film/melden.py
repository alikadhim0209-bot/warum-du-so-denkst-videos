"""Drehbuch "Wer sich meldet" (Kanal Was waehlst du?, Folge 1). Text und Fortsetzungen: wer-sich-meldet-texte.md"""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('START', 0, 0),
  ('harms', 0, 0.0),      # Kurz vorm Abi, und keiner weiss es?
  ('harms', 1, 0.02),     # Ah.
  ('SCHOCK', 0, 0.0),     # der Arm schiesst hoch
  ('romy', 0, 0.0),       # Enno? Was ist mit deinem Arm?
  ('levin', 0, 0.30),     # Hoer auf. Das ist nicht witzig.
  ('NOCHEINER', 0, 0.0),  # neben Enno geht der naechste Arm hoch, Enno steht auf
  ('harms', 2, 0.0),      # Raus hier! Alle raus!
  ('FLUCHT', 0, 0.0),
  ('levin', 1, 0.0),      # Sein Arm! Der war viel zu lang!
  ('romy', 1, 0.35),      # Und er wollte das nicht ...
  ('harms', 3, 0.55),     # Ganz ruhig. Ich zaehle euch durch. Eins, zwei ...
  ('ARM2', 0, 0.0),
  ('romy', 2, 0.0),       # Herr Harms? Ihr Arm.
  ('harms', 4, 0.50),     # Nein. Das mache ich nicht!
  ('ZIEHT', 0, 0.0),
  ('levin', 2, 0.0),      # Lauf!
  ('FLUCHT2', 0, 0.0),
  ('levin', 3, 0.0),      # Da sind noch welche! Hallo?
  ('romy', 3, 0.35),      # Leise. Guck auf ihre Arme.
  ('KLASSE', 0, 0.0),     # die ganze 12 b steht im Dunkeln
  ('romy', 4, 0.0),       # Erst der Arm. Dann der Rest.
  ('levin', 4, 0.45),     # Ich bin neunzehn. Ich sterbe doch nicht in der Schule!
  ('KOEPFE', 0, 0.0),     # alle Koepfe drehen sich
  ('levin', 5, 0.0),      # Geh rein! Ich halte sie auf!
  ('HALTEN', 0, 0.0),
  ('romy', 5, 0.0),       # Levin! Komm jetzt!
  ('KOMMT', 0, 0.0),
  ('levin', 6, 0.0),      # Romy? Warum guckst du so?
  ('ARM3', 0, 0.0),       # sein Arm steigt
  ('levin', 7, 0.0),      # Nein. Nein, das bin ich nicht!
  ('levin', 8, 0.75),     # Bitte. Mach die Tuer nicht zu.
  ('NAEHER', 0, 0.0),
  ('romy', 6, 0.0),       # Was soll ich tun? A: Tuer zu? Oder B: Reinlassen?
  ('romy', 7, 0.35),      # Schreib A oder B! Schnell!
  ('WAHL', 0, 0.0),
]
EXTRA = {'START': .03, 'SCHOCK': 2.3, 'NOCHEINER': 2.8, 'FLUCHT': 4.6, 'ARM2': 2.4, 'ZIEHT': 2.8, 'FLUCHT2': 4.8, 'KLASSE': 4.2, 'KOEPFE': 3.2, 'HALTEN': 4.6, 'KOMMT': 2.8, 'ARM3': 3.2, 'NAEHER': 3.0, 'WAHL': 5.8}
FILTER = {n: "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2" for n in ('harms', 'romy', 'levin')}
NACH = .3
PRAE = 'melden-'
TEMPO = 1.0
LAUT = {}
# 'Enno!' ist aus der ersten Zeile herausgeschnitten (der Schock kommt vorher), ebenso drei Sprechpausen davor
TEXT = {
 'harms': ["Kurz vorm Abi, und keiner weiß es?", "Ah. Enno!", "[panicked] Raus hier! Alle raus!", "[out of breath] Ganz ruhig. Ich zähle euch durch. Eins, zwei …", "[frightened] Nein. Das mache ich nicht!"],
 'romy': ["[worried] Enno? Was ist mit deinem Arm?", "[out of breath] Und er wollte das nicht. Hast du sein Gesicht gesehen?", "[nervous] Herr Harms? Ihr Arm.", "[whispers] Leise. Guck auf ihre Arme.", "[whispers] Erst der Arm. Dann der Rest.", "[shouting] Levin! Komm jetzt!", "[desperate] Was soll ich tun? A: Tür zu? Oder B: Reinlassen?", "[panicked] Schreib A oder B! Schnell!"],
 'levin': ["[annoyed] Hör auf. Das ist nicht witzig.", "[out of breath] Sein Arm! Der war viel zu lang!", "[shouting] Lauf!", "[relieved] Da sind noch welche! Hallo?", "[scared] Ich bin neunzehn. Ich sterbe doch nicht in der Schule!", "[shouting] Geh rein! Ich halte sie auf!", "[confused] Romy? Warum guckst du so?", "[terrified] Nein. Nein, das bin ich nicht!", "[pleading] Bitte. Mach die Tür nicht zu."],
}
if __name__ == '__main__':
    n = 0
    for w, L in TEXT.items(): t = ' [long pause] '.join(L); n += len(t); print(w, len(t)); print(t)
    print('Zeichen', n)
