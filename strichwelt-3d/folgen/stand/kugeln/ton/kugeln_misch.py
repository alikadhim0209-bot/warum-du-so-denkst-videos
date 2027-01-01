"""Mischung der Folge kugeln: traegt Aufnahmen aus film3d/ zusaetzlich in die Sammlung ein (nur im Speicher) und ruft mischen.py auf."""
import os, sys, runpy
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import sammlung as S
F = next(p for p in (os.path.normpath(os.path.join(H, *['..'] * n, 'film3d')) for n in range(2, 7)) if os.path.isdir(p))
X = os.path.relpath(F, S.O); f, a = X + '/fakten/sfx/', X + '/audio/sfx/'
S.T.update({
 'see': [(f + 'sturm_see', 1, 29)], 'flut': [(f + 'wasser_flutet', .3, 14.5)], 'horn': [(f + 'schiffshorn', .1, 6)], 'seilriss': [(f + 'seil_reisst', 0, .28)], 'spannung': [(f + 'spannung_knarren', 0, 1.38)],
 'blubb': [(f + 'blubb', 0, .39)], 'stahl': [(f + 'stahl_schlag', 0, .33)], 'sprudeln': [(f + 'sprudeln', 0, 1.46)], 'druck': [(f + 'druck_welle', 0, .94)], 'grollen': [(f + 'donner_nah', 0, 7)], 'strahl': [(f + 'wasserstrahl', 0, 1.6)],
 'matsch': [(f + 'matsch_weich', 0, .65)], 'lachkurz': [(f + 'lachen_kurz', 0, .96)], 'schluck': [(f + 'schluck', 0, .47)], 'einatmen': [(f + 'einatmen', 0, .65)], 'holzball': [(f + 'holzball_rollt', 0, 2.2)], 'kau': [(f + 'kauen', 0, 1.5)],
 'pumpen': [(f + 'ballon_pumpen', .1, 7.3)], 'rassel': [('alltag-muenzen_rasseln', .28, 1.1)], 'blaettern': [(a + 'papier_schwer', 0, 1.2), (a + 'papier_leicht', 0, .8)], 'besteck': [(a + 'loeffel_ab', .1, .7)], 'feder': [('alltag-holzklotz', .52, .85)]})
# drei Aufnahmen liegen absichtlich nicht im Repo, nur neben dem Arbeitsordner (Namen im KAMERAPLAN)
E = next((p for p in (os.path.normpath(os.path.join(H, *['..'] * n, 'kugeln_sounds')) for n in range(1, 6)) if os.path.isdir(p)), None)
if not E: raise SystemExit('Ordner kugeln_sounds fehlt: Aufnahmen siehe KAMERAPLAN, Abschnitt Ton')
e = os.path.relpath(E, S.O) + '/'
S.T.update({'moewen': [(e + 'raum-meer_moewen', 0, 29.8)], 'schnarchen': [(e + 'mensch-schnarchen_zelt', .62, 2.1)], 'gaehnen': [(e + 'mensch-gaehnen_mann', .4, 2.2)]})
S.BETT |= {'see', 'flut', 'sprudeln', 'moewen'}
sys.argv[0] = os.path.join(H, 'mischen.py')
import numpy as np
q = open(sys.argv[0], encoding='utf8').read().replace("BETTEN = {", "BETTEN = {'see', 'flut', 'moewen', ").replace("decke=-1.4", "decke=-2.2"); exec(compile(q, sys.argv[0], 'exec'), {'__name__': '__main__', '__file__': sys.argv[0]})
