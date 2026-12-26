"""Drehbuch "Das Gästebuch" (buecher/gaestebuch.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat.
Die Stimmen erz1, erz2, erz3 sind die drei Einzelaufnahmen; erz ist dieselbe Aufnahme am Stueck. "Fass den Schnee an" (stimme) ist immer dieselbe Aufnahme."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  # ===== TEIL 1 (im Buch 0:00 bis 2:50)
  # --- 1. Das Gästebuch
  ('erz', 0, 0.45),   # Im Gästebuch steht der heutige Tag schon. In deiner eigenen …
  ('erz', 1, 0.45),   # Zweiter Januar. Fass den Schnee an. Schlaf nicht ein.
  ('carla', 0, 0.45),   # Ida? Hast du hier was reingeschrieben?
  ('ida', 0, 0.45),   # Nein, Schwesterherz. Das ist doch deine Schrift.
  ('carla', 1, 0.45),   # Ich hab das Buch noch nie aufgemacht.
  ('erz', 2, 0.45),   # Du schreibst das Datum darunter. Dieselbe Schlaufe an der Zw …
  ('ida', 1, 0.45),   # Da war der Wein gestern wohl gut.
  # --- 2. Eingeschneit
  ('erz', 3, 0.45),   # Gestern Abend seid ihr angekommen, sagt Ida. Über Nacht eing …
  ('erz', 4, 0.45),   # Du erinnerst dich noch an Scheinwerfer und Flocken. Danach a …
  ('erz', 5, 0.45),   # Dein Handy ist leer. Strom gibt es keinen.
  ('carla', 2, 0.45),   # Wie lange sitzen wir denn hier fest?
  ('ida', 2, 0.45),   # Ach, bestimmt noch ganz lange.
  ('erz', 6, 0.45),   # Fass den Schnee an, steht im Buch. Du probierst es. Aber das …
  ('ida', 3, 0.45),   # Festgefroren. Das ist hier oben normal.
  ('erz', 7, 0.45),   # Festgefroren. Mit vier neuen Schrauben.
  # --- 3. Der kalte Ofen
  ('erz', 8, 0.45),   # Der Ofen ist aus. Und trotzdem schwitzt du.
  ('carla', 3, 0.45),   # Warum heizen wir eigentlich nicht?
  ('ida', 4, 0.45),   # Der ist kaputt. Lass bitte die Klappe zu, hat die Wirtin ges …
  ('erz', 9, 0.45),   # Über der Bank hing mal ein Bild. Jetzt ist da nur noch ein h …
  ('carla', 4, 0.45),   # Und wo ist die?
  ('ida', 5, 0.45),   # Im Tal. Die kommt erst wieder hoch, wenn geräumt ist.
  ('erz', 10, 0.45),   # Eine Fliege krabbelt über den Tisch. Im Januar.
  ('carla', 5, 0.45),   # Mein linkes Ohr ist zu.
  ('ida', 6, 0.45),   # Das ist die Höhe. Trink deinen Tee.
  # --- 4. Die fehlenden Seiten
  ('erz', 11, 0.45),   # Als Ida in der Küche ist, siehst du es. Vor deiner Seite feh …
  ('erz', 12, 0.45),   # Du reibst mit dem Bleistift über das leere Papier. Und die a …
  ('erz', 13, 0.45),   # Zweiter Januar. Zweiter Januar. Zweiter Januar. Und darunter …
  ('ida', 7, 0.45),   # Alles gut bei dir?
  ('carla', 6, 0.45),   # Ja! Alles gut!
  ('carla', 7, 0.45),   # Wem?
  # --- 5. Die Stimme im Ofen
  ('erz', 14, 0.45),   # Da flüstert jemand. Hier im Zimmer. Im Ofen. Eine Frau. Sie …
  ('stimme', 0, 0.45),   # Fass den Schnee an. Fass den Schnee an.
  ('carla', 8, 0.45),   # Hallo? Wer ist da?
  ('stimme', 1, 0.45),   # Fass den Schnee an.
  ('erz', 15, 0.45),   # Du kennst diese Stimme. Es ist deine.
  ('erz', 16, 0.45),   # Du machst die Klappe auf. Kein Ruß. Keine Asche. Nur etwas N …
  ('stimme', 2, 0.45),   # Mach zu. Sie kommt.
  # ===== TEIL 2 (im Buch 2:50 bis 5:38)
  # --- 6. Ida räumt auf
  ('erz', 17, 0.45),   # Im Ofen sitzt etwas. Und es spricht mit deiner Stimme.
  ('ida', 8, 0.45),   # Du hast doch nicht aufgemacht?
  ('carla', 9, 0.45),   # Da drin redet jemand!
  ('ida', 9, 0.45),   # Das ist der Kamin. Der pfeift manchmal.
  ('carla', 10, 0.45),   # Der Kamin hat meine Stimme, Ida.
  ('erz', 18, 0.45),   # Sie schiebt den Schürhaken quer durch den Griff. Ganz ruhig. …
  ('ida', 10, 0.45),   # Weißt du noch, unsere Schneehöhle? Als wir klein waren?
  ('carla', 11, 0.45),   # Nein.
  ('ida', 11, 0.45),   # Macht nichts. Ich erzähle es dir gern noch mal. Das Dach ist …
  ('erz', 19, 0.45),   # Sie erzählt es, ohne einmal nachzudenken. Wie auswendig gele …
  # --- 7. Es klopft
  ('erz', 20, 0.45),   # Da klopft es. An der Haustür. Hinter der zwei Meter Schnee l …
  ('postbote', 0, 0.45),   # Frau Thaler? Post! Und gute Besserung für Ihre Schwester!
  ('carla', 12, 0.45),   # Da draußen ist jemand!
  ('ida', 12, 0.45),   # Unter dem Schnee kann keiner stehen. Überleg doch mal.
  ('erz', 21, 0.45),   # Der Briefschlitz klappert. Ein Brief fällt herein. Dann gehe …
  ('carla', 13, 0.45),   # Wer ist Frau Thaler?
  ('ida', 13, 0.45),   # Die Wirtin.
  ('carla', 14, 0.45),   # Und die hat eine Schwester?
  ('ida', 14, 0.45),   # Eine ganz liebe. Sie vergisst nur leider alles.
  ('erz', 22, 0.45),   # Jetzt hat sie einen Namen. Trau ihr nicht. Frau Thaler.
  # --- 8. Schlaf nicht ein
  ('erz', 23, 0.45),   # Am Abend bringt Ida dir Tee ans Bett. Du gießt ihn heimlich …
  ('erz', 24, 0.45),   # Um zwei kratzt unten der Schürhaken. Dann kommt etwas die Tr …
  ('erz', 25, 0.45),   # Du machst die Augen zu.
  ('erz', 26, 0.45),   # Etwas Weiches legt sich auf dein linkes Ohr. Wie nasse Lippe …
  ('ida', 15, 0.45),   # Noch nicht. Sie ist noch wach.
  ('erz', 27, 0.45),   # Eine Frau. Frau Thaler ist im Haus.
  ('erz', 28, 0.45),   # Du siehst nach Ida. Sie liegt im Bett. Zum Glück.
  # --- 9. Fass den Schnee an
  ('erz', 29, 0.45),   # Kurz vor fünf wird es hell. Im Januar. Und draußen singt ein …
  ('erz', 30, 0.45),   # Vor der Tür liegt noch die Flocke von dem Brief. Seit gester …
  ('erz', 31, 0.45),   # Du fasst den Schnee an. Er ist trocken. Und warm.
  ('carla', 15, 0.45),   # Das ist Watte.
  ('erz', 32, 0.45),   # Draußen ist Sommer.
  # ===== TEIL 3 (im Buch 5:38 bis 8:32)
  # --- 10. Privat
  ('erz', 33, 0.45),   # Du bist seit einem halben Jahr hier. Und du kennst davon ein …
  ('erz', 34, 0.45),   # Die Tür ist abgeschlossen. Du musst erst Ida wecken.
  ('carla', 16, 0.45),   # Ida! Wir müssen hier weg!
  ('erz', 35, 0.45),   # Ihr Bett ist leer. Aber eine Tür steht offen, die gestern no …
  ('erz', 36, 0.45),   # Hier sind die fehlenden Seiten. Fast zweihundert. Alle von d …
  ('erz', 37, 0.45),   # Nur ein Paar Stiefel im Flur. Roter Haken. Ida ist blond, ic …
  ('erz', 38, 0.45),   # Jeden Tag hast du einen Fehler gefunden. Und jede Nacht hat …
  ('erz', 39, 0.45),   # Und da lehnt das Bild der Wirtin. Es ist Ida.
  # --- 11. Die erste Seite
  ('erz', 40, 0.45),   # Ganz links hängt die erste Seite. Erster Januar.
  ('carla', 17, 0.45),   # Endlich Urlaub. Ganz allein. Keiner weiß, wo ich bin. Die Wi …
  ('ida', 16, 0.45),   # Das ist meine Lieblingsseite.
  ('carla', 18, 0.45),   # Ich habe gar keine Schwester.
  ('ida', 17, 0.45),   # Nein. Ich auch nicht.
  ('carla', 19, 0.45),   # Dein Leberfleck ist auf der falschen Seite.
  ('ida', 18, 0.45),   # Wirklich? Danke. Das ändere ich.
  # --- 12. Sie muss nur warten
  ('erz', 41, 0.45),   # Den ganzen Tag hämmerst du an die Tür. Den Schlüssel hat Ida …
  ('carla', 20, 0.45),   # Ich schreibe alles auf.
  ('ida', 19, 0.45),   # Das machst du jeden Abend. So weiß ich immer, was ich noch ü …
  ('carla', 21, 0.45),   # Morgen lese ich das wieder.
  ('ida', 20, 0.45),   # Das hoffe ich. Wenn du es liest und mir trotzdem glaubst, bi …
  ('ida', 21, 0.45),   # Komm raus. Sie schläft.
  ('erz', 42, 0.45),   # Dann kommt es aus dem Ofen. Erst die Lippen. Dann lange nich …
  ('erz', 43, 0.45),   # Ein Trichter. Er passt genau auf dein Ohr.
  ('stimme', 3, 0.45),   # Trau ihr nicht. Schlaf nicht ein. Bitte nicht noch mal. Ich …
  ('erz', 44, 0.45),   # Es frisst keine Menschen. Es trinkt dir den Kopf leer. Jede …
  # --- 13. Zweiter Januar
  ('ida', 22, 0.45),   # Guten Morgen, Schwesterherz! Eingeschneit! Trägst du uns ins …
  ('erz', 45, 0.45),   # Im Gästebuch steht der heutige Tag schon. In deiner eigenen …
  ('carla', 22, 0.45),   # Ida, guck mal! Da war der Wein gestern wohl gut.
  ('erz', 46, 0.45),   # Und zum ersten Mal glaubst du ihr mehr als dir. Jetzt hat si …
  ('stimme', 4, 0.45),   # Ich bin allein gekommen.
]
TEILE = {2: ('erz', 17), 3: ('erz', 33)}   # erste Zeile von Teil 2 und 3 (Schnittstellen)
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "carla": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "ida": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "stimme": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "postbote": "highpass=f=120,lowpass=f=1800"}   # postbote: durch die Haustuer
NACH = 3.0
PRAE = 'gaestebuch-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
