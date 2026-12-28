"""Feste Ereigniszeiten (Sekunden) fuer Bild und Ton. Aufruf: python3 mama-ereignisse.py -> mama-ereignisse.json; mit <build-ordner>: legt plan.json (Zeitplan + Ereignisse) dort ab.
Name: Zeit | [Beginn, Ende] | Liste. Bild (film-mama.js) und Ton (ton-mama.py) lesen dieselbe Datei."""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
E = dict(
 klopft=[82.35, 82.65, 84.9, 86.7, 90.75, 91.1], blitze=[222.4, 254.9, 284.6, 308.8, 313.4, 317.4, 330.3, 359.6, 386.6, 412.2, 446.6, 455.2, 474.9, 499.6, 530.9, 546.4, 549.4], summen=[0.0, 38.3], pfanne=[[0.0, 80.4], [116.6, 124.0]], treppe_schritte=[10.8, 11.35, 11.9], vibrieren=[17.95, 18.75, 48.75, 49.35, 54.25], nachricht=[19.0, 49.95, 54.7], foto=55.3,
 gesicht_dreht=[62.0, 63.4], maul1=[69.5, 73.3], ruck=74.25, rennt_los=74.8, kind_rennt=[75.9, 78.5], tuer_auf_kind=78.98, tuer_knall=79.35, klinke=[88.7, 90.2], kratzen=[91.8, 115.0],
 schrank_knarrt=[94.1, 95.4], hand_winkt=100.4, schrank_rein=[105.0, 106.6], schrank_zu_leise=107.0, herz=[107.6, 125.0], schritte_treppe_runter=[115.2, 115.6, 116.0, 116.4], haustuer_auf=119.4,
 hals=[137.35, 139.7], maul2=[139.3, 142.2], heraus_ruck=159.2, raus=143.5, schrank_knall=145.75, finger=[151.5, 153.4], stoesse=[154.6, 155.5, 156.5, 157.2], schrank_auf=157.3, sturz=157.9, klettert=[159.8, 163.4],
 zurueck_schritte=[166.95, 167.55, 168.15, 168.75], zimmertuer_auf=172.4, zwaengt=[174.2, 175.8], springen=182.3, kampf=[182.6, 200.0], fenster_auf=184.70, sprung=186.08,
 aufprall=186.8, bein=188.85, schreien_oben=[190.5, 199.0], tippen=[197.22, 197.62, 197.92], waehlen=198.15, klingelt=[198.6, 200.4], abgehoben=200.5, stille=207.9, bruellen=[209.5, 212.0], poltern=[212.4, 212.9, 213.4, 213.9, 214.4], haustuer_knall=215.02,
 doppel_rennt=[223.0, 226.6], handy_faellt=224.9, handy_liegt=225.7, sirene=[227.2, 236.0], bremsen=229.2, blaulicht=228.8, schuesse=[234.0, 234.25, 234.9, 235.2, 235.6, 235.95, 236.4, 236.8, 237.1, 237.6, 238.0, 238.5, 239.0, 239.5, 240.0, 240.6],
 gehoben=241.3, wagentuer=243.6, wagen_faehrt=[244.0, 288.6], bleibt_stehen=254.4, hocke=255.7, springt=257.1, dach_knall=258.05, schlingern=[260.6, 265.8], deckenschuesse=[267.4, 267.9, 268.4], krallen=271.74, dach_reisst=[275.6, 276.8], cop2_weg=277.2,
 schuss_dach=[286.9, 287.6, 288.2], bremst=[288.4, 290.6], steht=290.8, tuer_auf_raus=292.2, kind_unter=[293.6, 295.8], schuesse_draussen=[296.1, 296.5, 296.95, 297.8, 298.4, 299.2, 301.2], jagt=[302.0, 305.6], schuesse_wald=[306.2, 306.9, 308.1], letzter_schuss=309.4, motor_laeuft=[290.8, 374.0],
 wesen_kommt=[315.0, 326.0], kralle1=333.2, kralle_faellt=334.9, kralle2=338.0, gesicht_rutscht=[338.6, 339.4], gesicht_hoch=[340.2, 341.2], bueckt=[346.6, 347.4], legt_sich=[353.2, 354.4], kriecht=[354.4, 360.6], schuss_ablenkung=[357.0, 360.6], kind_raus=[363.2, 365.4], einsteigen=[370.0, 373.4], tuer_zu_fahrer=373.6,
 gas=380.6, los=382.0, schreie_enden=385.0, wagen2=[381.0, 456.8], funk=[388.0, 394.0, 399.0, 407.2, 428.0, 430.6, 438.2], rutscht=[416.6, 417.9], rennt_neben=[422.0, 427.6], vollgas=[425.9, 446.4], funk_schuesse=[436.9, 437.2, 437.6, 437.9, 438.1], bruecke_auf=447.8,
 bremst2=[456.4, 458.0], steht2=458.1, tuer_auf2=468.4, ausgestiegen=470.8, bruecke_droehnt=[481.6, 494.0], schlaegt_metall=[482.4, 483.3, 484.2, 485.1, 486.0, 487.9, 488.6, 489.3, 490.0, 490.7, 491.4], laesst_los=489.6, umarmt=494.6, kommt=[498.6, 505.4], schuesse_bruecke=[501.8, 502.2, 502.9, 503.5, 504.0, 504.6, 505.2],
 packt_cop4=505.5, cop4_weg=507.6, zuendet=510.7, feuer=[510.7, 545.0], still=[514.6, 518.6], regt_sich=518.6, schuesse3=[519.6, 520.0, 520.8, 521.4, 521.9, 522.4, 523.0, 525.9, 526.6, 527.3, 528.1], cop_weggezogen=523.3, klettert2=[529.8, 537.0], packt2=536.4, schuesse4=[532.3, 532.8, 533.4, 534.4, 535.0, 539.6, 540.2, 540.9, 541.5, 542.3], faellt_fluss=544.4, platsch=545.6, letzter_blick=553.2, frage=553.95)
# Eingefuegte Zeit (Name = Einstellung in web/mama-teil*.js, bei = Sekunde der alten Zaehlung, d = Dauer): alles danach verschiebt sich, die alten Sekunden im Plan bleiben gueltig
EIN = [dict(name='SUMMEN', bei=-.0001, d=1.3), dict(name='TREPPE_HOCH', bei=75.85, d=2.0), dict(name='KURZ_FLUR', bei=77.0, d=-.55), dict(name='KURZ_TUER', bei=78.07, d=-.40), dict(name='TUER_ZU', bei=80.0, d=4.2), dict(name='SCHRANK_REIN', bei=105.8, d=3.3), dict(name='SCHRANK_RAUS', bei=143.4, d=5.0), dict(name='SEITLICH', bei=172.25, d=5.0), dict(name='SPRUNG', bei=186.72, d=1.5), dict(name='RUFEN', bei=198.15, d=.6), dict(name='BRUELLEN', bei=209.5667, d=1.5), dict(name='TUER_BRICHT', bei=214.99, d=2.9), dict(name='AUSSTIEG', bei=231.45, d=2.1), dict(name='ABFAHRT', bei=244.3999, d=6.6), dict(name='FENSTER_BRUCH', bei=273.7, d=4.4), dict(name='WALDLAUF', bei=306.0, d=1.8), dict(name='BEIN_REIN', bei=378.55, d=6.2), dict(name='GURT', bei=414.39, d=3.6), dict(name='ANFAHRT', bei=447.8, d=6.0), dict(name='AUTO_RAUS', bei=468.0, d=4.0), dict(name='KAMPF', bei=505.4, d=8.0), dict(name='RASEREI', bei=528.49, d=5.0), dict(name='SPRUNG_HOCH', bei=530.9, d=2.4), dict(name='STURZ', bei=544.4, d=7.0)]
# d < 0 = herausgenommene Zeit: die alten Sekunden bei .. bei + |d| fehlen im Film (nur in Sprechpausen)
def neu(t): return t + sum(max(e['d'], e['bei'] - t) for e in EIN if e['bei'] < t - 1e-6)
# Neuer Satz (Aufnahme stimme/mama-e2-seite.mp3, gleiche Stimme) statt "Jeden Schritt zurueck macht sie einen nach vorne": liegt in Filmzeit ueber der eingefuegten Szene. Stueck = [Filmzeit, von, bis in der Aufnahme, Woerter mit Zeit in der Aufnahme]
SEITE = [(184.15, 5.00, 6.12, 'Du 5.04 gehst 5.22 nach 5.50 links, 5.68'), (185.42, 6.54, 7.85, 'sie 6.59 geht 6.85 nach 7.12 links. 7.32'), (187.05, 9.00, 10.20, 'Du 9.05 gehst 9.22 nach 9.50 rechts, 9.68'), (188.40, 10.55, 11.90, 'sie 10.60 geht 10.86 nach 11.12 rechts. 11.32'), (190.15, 13.03, 14.71, 'Sie 13.08 lässt 13.26 dich 13.58 nicht 13.76 vorbei. 14.02')]
def seite(P):
    z = P['zeilen']['e36']; i = next(k for k, w in enumerate(z['w']) if w['t'] == 'Jeden'); z['w'] = z['w'][:i]; z['b'] = round(z['w'][-1]['b'] + .12, 3); z['text'] = 'Du stehst auf und weichst langsam zum Fenster zurück.'; P['unter'] = [u for u in P['unter'] if not 169.5 < u['a'] < 172.25]; P['unterF'] = []; P['zusatz'] = dict(datei='stimme/mama-e2-seite.mp3', stuecke=[[t, a, b] for t, a, b, _ in SEITE])
    for n, (t, a, b, W) in enumerate(SEITE):
        W = W.split(); W = [(x, t + float(y) - a) for x, y in zip(W[::2], W[1::2])]; ende = t + b - a + .1
        for j in range(0, len(W), 2):
            q = W[j:j+2] if len(W) - j != 3 else W[j:]
            if j and len(W) - j == 1: break
            P['unterF'].append(dict(a=round(q[0][1], 3), b=round(W[j+len(q)][1] if j + len(q) < len(W) else ende, 3), t=' '.join(x for x, _ in q), wz=[round(y, 3) for _, y in q], rot=len(q) - 1 if j + len(q) == len(W) else -1, wer='e'))
    # "Dann schlagen die Krallen durch das Dach": der Satz beginnt erst nach dem ersten Schlag, sonst liegt er genau auf dem Schreck
    z = P['zeilen']['e53']; z['film'] = 307.17; v = z['film'] - z['a']; P['unter'] = [u for u in P['unter'] if not 271.5 < u['a'] < 273.7]
    for i, j, r in ((0, 2, 1), (2, 4, 1), (4, 7, 2)): q = z['w'][i:j]; P['unterF'].append(dict(a=round(q[0]['a'] + v, 3), b=round((z['w'][j]['a'] if j < 7 else q[-1]['b'] + .15) + v, 3), t=' '.join(w['t'] for w in q), wz=[round(w['a'] + v, 3) for w in q], rot=r, wer='e'))
    return P
if __name__ == '__main__':
    json.dump(E, open(f'{H}/mama-ereignisse.json', 'w'), ensure_ascii=False, indent=0)
    if len(sys.argv) > 1: os.makedirs(sys.argv[1], exist_ok=True); json.dump({**seite(json.load(open(f'{H}/mama-plan.json'))), 'E': E, 'ein': EIN, 'dauer': json.load(open(f'{H}/mama-plan.json'))['dauer'] + sum(e['d'] for e in EIN)}, open(f'{sys.argv[1]}/plan.json', 'w'), ensure_ascii=False)
