# Folge 4: Regie (Leitung, Teil A)

**Es gilt eine Fassung: die auf `claude/folge4-strasse`.** Alle 24 Kapitel liegen dort fertig inszeniert in `ep04-strasse/shots3d/` (check ohne Fehler), dazu Figuren, Kulissen, Fahrten, Geräusche, Musik, Ton. Kulissen und Aussehen von Petersens Haus: `sets/petersen.py`, überall. Die Kulissen `e4b_*` und `e4d_*` werden in dieser Folge nicht verwendet, sonst sieht dasselbe Haus je Kapitel anders aus.

## Verteilung (nur noch endgültig rechnen, ansehen, grobe Fehler beheben)

| Teil | Kapitel |
|---|---|
| A | hook, teppich, laterne, putzplan, jule, wach, frage |
| B | petersen, sechs, wecken |
| C | klassenfahrt, schnee, gewitter, gurke, baeckerei |
| D | schere, birne, streit, fenster, kakao |
| E | bling, papier, koffer, epilog |

## Ablauf je Kapitel

1. `git fetch` und `claude/folge4-strasse` mergen. Bei Konflikten in `shots3d/` gilt die Fassung der Leitung. `mkdir -p build/ep04-strasse && cp ep04-strasse/timeline.json build/ep04-strasse/`.
2. Fahrten endgültig rechnen: Befehle unten (`--final`). Die Aufrufe so lassen, nicht zusammenlegen: Licht und Türen hängen von der Gruppe ab.
3. `V2=1 node engine/cli.js check ep04-strasse <kapitel>` und `… sheet …` ansehen, dann `V2=1 node engine/render.js ep04-strasse --ch <kapitel> --crf 20 --audio /ohne-ton.wav --out …`.
4. Video in 4 Bilder je Sekunde zerlegen, ganz ansehen, grobe Fehler in `shots3d/` beheben. Zeiten und Sätze nicht ändern.
5. Auf den eigenen Branch pushen: `uebergabe/ep04/<kapitel>.mp4` und geänderte `shots3d/`-Dateien. Geänderte Geräusche (`k.sfx`) in der Meldung nennen, der Ton wird am Ende neu gemischt.

## Hinweise

- `_h.js` enthält die gemeinsamen Helfer (Kürzel der Fahrten: s strasse, p petersen, z kinderzimmer, k kueche, g kindergarten, l klasse, b baeckerei, h bushalt, w hauswinter, t garten, x krankenhaus).
- Kakao: Die Kameras petersen nv6 und nv9 sind neu und noch nicht angesehen (vorher waren Köpfe angeschnitten). Bitte zuerst einen Entwurf prüfen.
- Koffer: Kameras krankenhaus sk2, sk3 ebenfalls neu, erst ansehen.
- In `cast.js` stehen 13 Nachbarn plus Petersen. In papier und koffer (28 Hände, vierzehn im Flur) darf Teil E die 14. Person über `sp` ergänzen.

## Fahrten je Teil

**B**

```
python3 sets/garten.py --fahrt gn1,gn2 --view c --final
python3 sets/kindergarten.py --fahrt sto4,sto7 --view a --final
python3 sets/kinderzimmer.py --fahrt sz2,sz4 --view a --final
python3 sets/petersen.py --fahrt tk1,tk2,tk3,tk4,tk5,tk6 --view a --final
python3 sets/petersen.py --fahrt av1,av2,av3,av4 --view b --final
python3 sets/strasse.py --fahrt sdm2,sdn9,sdw1,sdz0 --view a --final
```

**C**

```
python3 sets/baeckerei.py --fahrt sc1,sc2,sc3,sc4 --view a --final
python3 sets/bushalt.py --fahrt sh1,sh2,sh3 --view b --final
python3 sets/garten.py --fahrt gn1 --view c --final
python3 sets/garten.py --fahrt gt2 --view c --final
python3 sets/hauswinter.py --fahrt cg1 --view b --final
python3 sets/hauswinter.py --fahrt sw1,sw2 --view b --final
python3 sets/kinderzimmer.py --fahrt sz1 --view a --final
python3 sets/klasse.py --fahrt cs1,cs2 --view a --final
python3 sets/kueche.py --fahrt st2,st3 --view a --final
python3 sets/strasse.py --fahrt sdm2,sdn9,sdr4 --view a --final
python3 sets/strasse.py --fahrt slm2,slw1 --view a --final
python3 sets/strasse.py --fahrt snh8,snm2,snn9,snr4,snw1,snz0 --view a --final
python3 sets/strasse.py --fahrt spm2,spn9,spw1 --view a --final
```

**D**

```
python3 sets/bushalt.py --fahrt sh2 --view b --final
python3 sets/hauswinter.py --fahrt sw2 --view b --final
python3 sets/kinderzimmer.py --fahrt sz2 --view a --final
python3 sets/kinderzimmer.py --fahrt sb1,sb2 --view c --final
python3 sets/kueche.py --fahrt st1 --view a --final
python3 sets/petersen.py --fahrt ek1,ek6 --view a --final
python3 sets/petersen.py --fahrt av1,av2,av3,av4,av5 --view b --final
python3 sets/petersen.py --fahrt av7zu --view b --final
python3 sets/petersen.py --fahrt nv1,nv2,nv4,nv5,nv6,nv7,nv9 --view b --final
python3 sets/petersen.py --fahrt tv1 --view b --final
python3 sets/strasse.py --fahrt sdk5,sdz0 --view a --final
python3 sets/strasse.py --fahrt sfl3,sfm2,sfn9,sfr4,sfw1 --view a --final
python3 sets/strasse.py --fahrt snf7,snh8,snm2,snn9,snp6,snr4,snw1 --view a --final
```

**E**

```
python3 sets/garten.py --fahrt gn1 --view c --final
python3 sets/garten.py --fahrt gt1 --view c --final
python3 sets/kinderzimmer.py --fahrt sz1,sz2 --view a --final
python3 sets/krankenhaus.py --fahrt sk1,sk2,sk3 --view a --final
python3 sets/kueche.py --fahrt st1 --view a --final
python3 sets/petersen.py --fahrt ek1,ek2,ek3,ek4,ek5,ek6 --view a --final
python3 sets/petersen.py --fahrt xk1,xk4,xk7 --view a --final
python3 sets/petersen.py --fahrt ev1,ev2,ev3,ev4 --view b --final
python3 sets/petersen.py --fahrt nv1,nv2,nv6,nv7 --view b --final
python3 sets/petersen.py --fahrt hf1,hf2 --view c --final
python3 sets/strasse.py --fahrt sdm2,sdn9,sdz0 --view a --final
python3 sets/strasse.py --fahrt slm2,sln9,slr4,slw1 --view a --final
python3 sets/strasse.py --fahrt snh8,snl3,snm2,snn9,snr4,snw1 --view a --final
```
