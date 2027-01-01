# koffer: Ein Fremder gibt dir seinen Koffer

Vorbild: Ich-Perspektive (ein Stück, Kamera = Zuschauer) | Muster: Rätsel im Gegenstand, am Ende A oder B | neu: 3D-Hände im Strichfiguren-Stil, ein ganzer Wagen ohne Schnitt

Ein einziges Stück ohne harten Schnitt, 72,7 s. Augenhöhe stehend 1,5 m, sitzend 1,2 m, Bildwinkel 53 bis 84 Grad. Alle Bewegungen hängen an Wörtern (`plan.an`).

| Satz | Blick | Wer, was | Ton |
|---|---|---|---|
| 1 | Bahnsteig, dann hinunter zum Griff | Fremder drückt den Koffer in die Hand, zeigt zwei Finger, beugt sich vor | Jacke, Klaps, Leder, Keuchen |
| 2 | geradeaus, Türen schließen vor der Nase, hinunter | Sprung auf den Bahnsteig, Ruck beim Anfahren | Bustür, tiefer Schlag, Luftbremse |
| 3 | durch die Türscheibe | er rennt mit, Scheibe beschlägt, Bahnsteig endet | Schritte, Faust an Scheibe |
| 4 | Drehung in den Gang, setzen, Blick auf den Koffer | Koffer ruckelt auf den Knien | Schritte, Rütteln |
| 5 | Koffer, dann Oma | Beulen von innen, Oma lässt Strickzeug sinken, fragt, 1,3 s Blick | Klopfen von innen, fast still |
| 6 | Kopf schwenkt, zurück zur Oma | alle starren, 1,5 s Stille, Oma rutscht zwei Plätze | Tropfen, leises Klopfen |
| 7 | Gang entlang zur Tür | Koffer zieht, zweite Hand fasst zu, Schuhe rutschen, Feder fällt | Anstieg, Stille, Bass und Schleifen |
| 8 | Koffer, dann hinauf | Schaffner schaut auf dich, auf den Koffer, fragt, 1,3 s Blick | dreifacher Schlag |
| 9 | Jacke, Handy, Schaffner | altes Klapphandy mit Aufkleber, am Ohr | altes Handy |
| 10 | tief zum Spalt | zwei Augen blinzeln | fast still, Herzschlag |
| 11 | Schaffner in der Hocke, Hand greift | Tafeln A AUFMACHEN, B ABGEBEN auf dem Wort, Koffer zuckt, Ende | Schienenbremse, Gong, Faustschlag |

Kanalzeichen: Plakat am Bahnsteig (0 bis 4 s), Schild über dem Fenster (26 bis 36 s), Aufkleber auf dem Boden (39 bis 42 s).

Stimme: Platzhalter. Nach echter Aufnahme: `python3 koffer_untertitel.py` (in src, Lage der Untertitel), `python3 koffer_ton.py` (in ton), dann ablegen und rendern.
Die Pausen nach den Fragen stehen als `pause` in `koffer.text.json`. Satz 6 ist dort auf zwei Einträge verteilt (Wortlaut gleich), damit nach „Du sagst nichts?“ Stille bleibt.

## Zusatzgeräusche (Claude-AI, zentrale/sounds, Quelle ElevenLabs; Dateien liegen nicht in diesem Repo)
raum-zugfahrt, alltag-waggontuer_schiebt, alltag-klopf_innen, alltag-faust_tuer, alltag-platte_schieben, alltag-schuh_bremst, alltag-papagei_fluegel, mensch-held_atem, alltag-stoff_jacke_2, alltag-stoff_jacke_3, alltag-bus_tuer, alltag-rad_quietscht_1, effekt-haspel_knarrt, effekt-klaps_stoff, mensch-herzschlag_handy, reel-metall_anstieg, reel-bass_einschlag, reel-bumm_witz, reel-klang_anstieg_am
Vor dem Mischen in einen Ordner laden und `KOFFER_SOUNDS=ORDNER` setzen.
