# Regelvergleich a11 gegen a12: drei_wesen_v2

Dieselbe Vermessung, zwei Regelstaende von `qa/videoanalyse.py`. a11 = Regeln bis Auftrag 11, a12 = zusaetzlich die Regel `kopfumriss` und die erweiterte Regel `kontakt_ton`.

| | a11 | a12 |
|---|---|---|
| Urteil | durchgefallen | durchgefallen |
| Fehler | 9 | 10 |
| Hinweise | 38 | 42 |
| Schritt-Toene geprueft | 3 | 7 |
| Kopfumriss vermessen | – | ja |

## Regeln, deren Zahl der Befunde sich aendert

| Regel | Urteil | a11 | a12 |
|---|---|---|---|
| kontakt_ton_fehlt_rand | HINWEIS | 0 | 1 |
| kopfumriss_auftritt | HINWEIS | 0 | 3 |
| kopfumriss_grossaufnahme | OK | 0 | 1 |
| kopfumriss_stehend | FEHLER | 0 | 1 |

## Neue oder geaenderte Befunde in a12 (6)

- kopfumriss_auftritt · HINWEIS · sz02_kornfeld · RG_Mittagsfrau · 5.30–5.53 s · rand=['rechts'] · teil=Haar_Vorn · ueberstand_px=57.0
- kopfumriss_auftritt · HINWEIS · sz03_winterhof · RG_Krampus · 10.83–11.17 s · rand=['rechts'] · teil=Ohr_L · ueberstand_px=106.1
- kontakt_ton_fehlt_rand · HINWEIS · sz03_winterhof · RG_Krampus · 12.00–12.00 s · ton=- · fuss=R · grund=Fussaufsatz ohne Ton am Anfang oder Ende einer vertonten Schrittfolge
- kopfumriss_stehend · FEHLER · sz03_winterhof · RG_Krampus · 13.03–14.07 s · rand=['rechts'] · teil=Ohr_L · ueberstand_px=90.6
- kopfumriss_auftritt · HINWEIS · sz05_zimmer · RG_Nachtkrapp · 24.20–24.27 s · rand=['rechts'] · teil=Augenhaut_L · ueberstand_px=5.3
- kopfumriss_grossaufnahme · OK · sz05_zimmer · RG_Nachtkrapp · 28.60–30.00 s · rand=['links'] · teil=Braue_R · ueberstand_px=25.1

## Befunde aus a11, die es in a12 so nicht mehr gibt (0)

- keine

## Schritt-Toene in a12

| Zeit | Ton | Figur | Fuss | Versatz | Status |
|---|---|---|---|---|---|
| 0.40 s | schritt_weich | RG_Erzaehler | L | +67 ms | synchron |
| 1.23 s | schritt_weich | RG_Erzaehler | R | +100 ms | synchron |
| 2.07 s | schritt_weich | RG_Erzaehler | L | +100 ms | synchron |
| 2.90 s | schritt_weich | RG_Erzaehler | R | +100 ms | synchron |
| 9.57 s | stampfen | RG_Krampus | L | +33 ms | synchron |
| 10.43 s | stampfen | RG_Krampus | R | +67 ms | synchron |
| 11.30 s | stampfen | RG_Krampus | L | +33 ms | synchron |

Aufsaetze ohne Ton: 1; Schrittfolgen ganz ohne Schritt-Ton (kein Befund): 2.
