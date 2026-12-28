"""Drehbuch "Der Nachahmer sitzt auf deinem Platz" (buecher/kurz-f-nachahmer.md)."""
E_, D, N, M = 'erz', 'du', 'nach', 'mutter'
# (Sprecher, Zeile, Pause davor); kleine Woerter sind Bildstellen (EXTRA)
FOLGE = [
  ('strasse', 0, 0), (E_, 0, .0), ('hebt', 0, .1), (E_, 1, .15),            # SCHRECK 1 am Ende von "hebt"
  ('flur', 0, .1), (E_, 2, .0), (N, 0, .25), ('dreh', 0, .1), (M, 0, .0), ('teller', 0, .1),
  ('tisch', 0, .0), (E_, 3, .0), ('hand', 0, .1), (E_, 4, .0), ('spiegel', 0, .1),      # SCHRECK 2 am Ende von "spiegel"
  ('wand', 0, .0), (E_, 5, .0), (D, 0, .3), ('garten', 0, .1), (N, 1, .0), ('still', 0, .1),
  ('boden', 0, .0), (E_, 6, .0), ('klinke', 0, .1), ('lauf', 0, .0),                     # SCHRECK 3 am Ende (vorher Tuer verriegelt, Schluessel, leerer Stuhl) von "klinke"
  ('laterne', 0, .0), (E_, 7, .0), ('waehlt', 0, .1), (D, 1, .0), (M, 1, .25), ('winkt', 0, .1), ('hinten', 0, .0), (E_, 8, .0), ('schluss', 0, .1)]
EXTRA = dict(strasse=2.4, hebt=3.0, flur=2.2, dreh=1.2, teller=2.6, tisch=2.2, hand=7.0, spiegel=5.2, wand=2.2, garten=5.9, still=6.7, boden=2.2, klinke=11.6, lauf=5.4, laterne=2.2, waehlt=1.6, winkt=4.6, hinten=3.5, schluss=2.6)
_F = 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2'
FILTER = {E_: _F, D: _F, N: _F, M: _F}
TELEFON = {'M1'}
NACH = 0.0
PRAE = 'nachahmer-'
TEMPO = 1.0
FPS = 30
LAUT = {}
