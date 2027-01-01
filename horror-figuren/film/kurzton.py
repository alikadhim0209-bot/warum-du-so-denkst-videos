"""Tonmischung fuer Kurzfilme mit echten Aufnahmen (Stimmen + Sammlung). Der Film liefert nur eine Liste, siehe film/ton-gondel.py.
Einsatz:  from kurzton import Ton
  T = Ton(<build mit plan.json>, <ordner mit stimmen>, [<klangordner>, ...], <...-zeiten.json>)
  T.stimme('retter0', laut=-17, klang='glas')            Stimme auf ihren Platz aus dem Plan, auf gleiche Lautheit gebracht
  T.setz('klopfen', e=1, s=0.0, laut=-22, nr=2)          Klang: Anschlag genau auf Sekunde s der Einstellung e; laut = lautester Moment (LUFS); nr = nur dieser Einzelschlag
  T.teppich('raum-sturmwind', e=(1, 2), laut=-42)        durchlaufend ueber Einstellungen, weich geblendet, unter Saetzen von selbst leiser
  T.stille(t, 1.0)                                       alles ausser Stimmen vor t weg
  T.schreck(e=22, s=.067, klaenge=[...], kraft=1.)       mindestens drei Klaenge, lautester Schreck = kraft 1
  T.fertig(<mix.wav>)                                    mischt mit schreckton.misch, prueft Abstand Stimme zu Hintergrund
Alle Zeiten haengen am Plan: neue Aufnahmen verschieben alles von selbst. Keine Klangdatei kommt ins Repo."""
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from schritte import anschlag, filt, lade, SR
import schreckton as sk
zwei = lambda x: np.stack([x, x], 1)
lautest = lambda x: sk.moment(np.pad(zwei(x), ((9600, 9600), (0, 0)))).max()
def rand(x, auf=.004, ab=.03):
    x = x.copy(); n, m = min(len(x)//2, int(auf*SR)), min(len(x)//2, int(ab*SR)); x[:n] *= np.linspace(0, 1, n); x[len(x) - m:] *= np.linspace(1, 0, m)**1.3; return x
def raum(x, d, g, hell, seed=3):
    R = np.random.default_rng(seed); t = np.arange(int(d*SR))/SR; h = filt(R.standard_normal(len(t))*np.exp(-t*6.9/d), 250, hell); h[:int(.006*SR)] = 0; h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h) - 1)); return y + g*fftconvolve(x, h)
KLANG = {   # Stimme im Raum: glas = durch die Scheibe leicht dumpf, innen = kleine Kabine, offen = im Freien, nah = trocken am Ohr
    'glas': lambda x: raum(.42*filt(x, 110, 2600) + .58*filt(x, 110, 5200), .22, .07, 2500), 'innen': lambda x: raum(filt(x, 85), .20, .09, 4200), 'offen': lambda x: filt(x, 95, 9000), 'nah': lambda x: filt(x, 75)}
class Ton:
    def __init__(self, B, stimmen, klaenge, zeiten):
        self.P = json.load(open(B + '/plan.json')); self.B, self.S, self.K = B, stimmen, klaenge; self.N = int(round(self.P['dauer']*SR)); self.SZ = {q[0]: (q[1], q[2]) for q in self.P['szenen']}; z = lambda: np.zeros((self.N, 2)); self.st, self.fx, self.bg, self.sch = z(), z(), z(), z(); self.c = {}; self.sz = []
        self.D = {k: v['dauer'] for k, v in json.load(open(zeiten)).items()}
    def t(self, e, s=0.): return self.SZ[e][0] + s
    def a(self, k, wort=None, ende=False):   # Anfang eines Satzes oder Wortes (ende=True: sein Ende)
        z = self.P['zeilen'][k]; w = z['w'][0 if not ende else -1] if wort is None else next(q for q in z['w'] if q['t'] == wort); return w['b' if ende else 'a']
    def klang(self, n, nr=None, von=0, d=None, lo=None, hi=None, tempo=1.):
        k = (n, nr, von, d, lo, hi, tempo)
        if k not in self.c:
            f = next((f'{o}/{n}.{x}' for o in self.K for x in ('mp3', 'ogg', 'wav') if os.path.exists(f'{o}/{n}.{x}')), None)
            if not f: raise SystemExit(f'Klang fehlt: {n}')
            x = lade(f)
            if nr is not None:   # einzelner Schlag aus einer Aufnahme mit mehreren: nr = Sekunde kurz vor dem Schlag, d = Laenge
                von = nr
            x = x[int(von*SR):][:int(d*SR) if d else None]; x = filt(x, lo, hi) if lo or hi else x
            if tempo != 1: x = np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), x)
            self.c[k] = rand(x, .002 if nr is not None or not von else .02, min(.25, len(x)/SR*.25))
        return self.c[k]
    def leg(self, ziel, t, x, pan=0.):
        i = int(round(t*SR)); v = max(0, -i); i = max(0, i); x = x[v:v + max(0, self.N - i)]
        for c, g in ((0, np.sqrt((1 - pan)/2)*1.414), (1, np.sqrt((1 + pan)/2)*1.414)): ziel[i:i + len(x), c] += x*g
    def stimme(self, k, laut=-18, klang='innen', pan=0.):
        x = lade(f'{self.S}/{k}.mp3')[:int(self.D[k]*SR)]; x = rand(x, .006, .05); m = 10**(sk.moment(zwei(x))/10); I = 10*np.log10(m[m > m.max()*.04].mean())
        x = KLANG[klang](x*10**((laut - I)/20)); h = np.sqrt(np.convolve(x**2, np.ones(480)/480, 'same')); g = np.minimum(1, (.15/np.maximum(h, 1e-6))**.65); x = x*np.convolve(g, np.ones(960)/960, 'same')
        L = sk.moment(zwei(x)); r = np.convolve(np.pad(np.maximum(0, L - laut - 2)*.75, 10, 'edge'), np.ones(21)/21, 'same')[10:-10]; x = x*10**(-np.interp(np.arange(len(x)), np.arange(len(r))*480 + 240, r)/20)   # einzelne laute Silben zuruecknehmen, damit der Schreck Platz hat
        if (abs(x).max()) > .9: x = np.tanh(x/.9)*.9
        self.leg(self.st, self.P['zeilen'][k]['a'], x, pan); self.sz.append((self.a(k), self.a(k, ende=True), k))
    def setz(self, n, e, s, laut, pan=0., weg=0., mitte=True, **o):   # mitte=True: Anschlag auf s, sonst beginnt die Aufnahme bei s; weg = Sekunden bis zum Ausblenden
        x = self.klang(n, **o); x = x[:int(weg*SR)] if weg else x; x = rand(x, .002, min(.4, len(x)/SR*.3)) if weg else x; self.leg(self.fx, self.t(e, s) - (anschlag(x) if mitte else 0), x*10**((laut - lautest(x))/20), pan)
    def teppich(self, n, t0, t1, laut, auf=.5, ab=.5, von=0., bis=None, hoch=0., lo=None, hi=None, pan=0.):   # hoch = soviel dB lauter am Ende
        x = self.klang(n, von=von, d=bis, lo=lo, hi=hi); u = int(1.0*SR) if len(x) > 3*SR else len(x)//4; L = int((t1 - t0)*SR); y = np.zeros(L + len(x)); p = 0
        while p < L:   # Wiederholung mit weicher Ueberblendung
            z = x.copy(); z[len(z) - u:] *= np.cos(np.linspace(0, np.pi/2, u))
            if p: z[:u] *= np.sin(np.linspace(0, np.pi/2, u))
            y[p:p + len(z)] += z; p += len(x) - u
        y = y[:L]; I = np.percentile(sk.moment(zwei(y)), 75); q = np.arange(L)/SR; g = np.clip(q/max(auf, .01), 0, 1)*np.clip((L/SR - q)/max(ab, .01), 0, 1); self.leg(self.bg, t0, y*g*10**((laut - I + hoch*q/(L/SR))/20), pan)
    def stille(self, t, dauer, blende=.2, danach=0.): sk.stille(self.bg, t, dauer, blende, danach=danach); sk.stille(self.fx, t, dauer, blende, danach=danach)
    def schreck(self, e, s, klaenge, kraft=1., weg=None, laut=None, druck=3.):
        t = self.t(e, s); z = np.zeros_like(self.sch); sk.schlag(z, t, [self.klang(*k) if isinstance(k, tuple) else self.klang(k) for k in klaenge], laut)
        if weg: q = np.arange(self.N)/SR; z *= np.clip((t + weg - q)/(weg*.6), 0, 1)[:, None]**1.5
        z = np.tanh(z/abs(z).max()*druck)   # Spitzen anzerren: klingt haerter, und der Begrenzer drueckt den Schlag nicht weg
        z *= kraft/10**(sk.moment(z).max()/20); self.sch += z; return t
    def fertig(self, aus):
        q = np.zeros(self.N); T = np.arange(self.N)/SR
        for a, b, _ in self.sz: q = np.maximum(q, np.interp(T, [a - .18, a - .02, b + .05, b + .4], [0, 1, 1, 0]))
        self.bg *= 10**(-5*q/20)[:, None]; sk_ = (self.st, self.bg + self.fx); m = [sk.moment(x) for x in sk_]; F = []
        for a, b, k in self.sz:
            i = slice(int(a*100), int(b*100)); d = np.percentile(m[0][i], 75) - np.percentile(m[1][i], 75); F.append((d, k))
        print('Abstand Stimme zu Hintergrund je Satz (dB, Ziel ab 18):', '  '.join(f'{k} {d:.0f}' + ('!' if d < 18 else '') for d, k in F))
        p = self.B + '/roh.wav', self.B + '/schreck.wav'; sf.write(p[0], self.st + self.bg + self.fx, SR, subtype='FLOAT'); sf.write(p[1], self.sch, SR, subtype='FLOAT'); sk.misch(*p, aus)
