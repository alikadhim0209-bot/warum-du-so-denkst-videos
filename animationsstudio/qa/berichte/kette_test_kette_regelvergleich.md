# Regelvergleich a11 gegen a12: kette_test_kette

Dieselbe Vermessung, zwei Regelstaende von `qa/videoanalyse.py`. a11 = Regeln bis Auftrag 11, a12 = zusaetzlich die Regel `kopfumriss` und die erweiterte Regel `kontakt_ton`.

| | a11 | a12 |
|---|---|---|
| Urteil | bestanden mit Hinweisen | durchgefallen |
| Fehler | 0 | 1 |
| Hinweise | 1 | 3 |
| Schritt-Toene geprueft | 5 | 10 |
| Kopfumriss vermessen | – | ja |

## Regeln, deren Zahl der Befunde sich aendert

| Regel | Urteil | a11 | a12 |
|---|---|---|---|
| kopfumriss_auftritt | HINWEIS | 0 | 2 |
| kopfumriss_stehend | FEHLER | 0 | 1 |

## Neue oder geaenderte Befunde in a12 (3)

- kopfumriss_auftritt · HINWEIS · sz01 · RG_Krampus · 4.43–4.53 s · rand=['rechts'] · teil=Horn_L · ueberstand_px=20.3
- kopfumriss_auftritt · HINWEIS · sz01 · RG_Krampus · 6.77–7.27 s · rand=['links'] · teil=Horn_R · ueberstand_px=13.0
- kopfumriss_stehend · FEHLER · sz02 · RG_Erzaehler · 11.00–13.70 s · rand=['oben'] · teil=Bommel · ueberstand_px=142.7

## Befunde aus a11, die es in a12 so nicht mehr gibt (0)

- keine

## Schritt-Toene in a12

| Zeit | Ton | Figur | Fuss | Versatz | Status |
|---|---|---|---|---|---|
| 0.73 s | schritt_weich | RG_Erzaehler | R | +0 ms | synchron |
| 1.40 s | schritt_weich | RG_Erzaehler | L | +0 ms | synchron |
| 2.10 s | schritt_weich | RG_Erzaehler | R | +0 ms | synchron |
| 2.77 s | schritt_weich | RG_Erzaehler | L | +0 ms | synchron |
| 3.33 s | schritt_weich | RG_Erzaehler | R | +0 ms | synchron |
| 4.73 s | stampfen | RG_Krampus | R | +0 ms | synchron |
| 5.37 s | stampfen | RG_Krampus | L | +0 ms | synchron |
| 6.03 s | stampfen | RG_Krampus | R | +0 ms | synchron |
| 6.67 s | stampfen | RG_Krampus | L | +0 ms | synchron |
| 7.33 s | stampfen | RG_Krampus | R | +0 ms | synchron |

Aufsaetze ohne Ton: 0; Schrittfolgen ganz ohne Schritt-Ton (kein Befund): 0.
