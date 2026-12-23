"""Drehbuch "Kasse 1"."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('jonas', 0, .45), ('nadine', 0, .25), ('krause', 0, .15), ('nadine', 1, .35), ('jonas', 1, .30), ('krause', 1, .10), ('nadine', 2, .45), ('krause', 2, .20), ('nadine', 3, .45),
  ('wache', 0, .75), ('nadine', 4, .25), ('wache', 1, .25), ('nadine', 5, .25), ('wache', 2, .30), ('nadine', 6, .15), ('wache', 3, .20), ('nadine', 7, .25), ('wache', 4, .20), ('krause', 3, .15), ('nadine', 8, .10), ('nadine', 9, .45),
  ('wache', 5, .50), ('wache', 6, .70), ('nadine', 10, 1.10), ('jonas', 2, .55), ('ZETTEL', 0, .15), ('krause', 4, .25), ('krause', 5, .35), ('wache', 7, .45), ('wache', 8, .35), ('nadine', 11, .90), ('DUNKEL', 0, .35),
  ('jonas', 3, .55), ('nadine', 12, .45), ('krause', 6, .10), ('nadine', 13, .55), ('wache', 9, .35), ('nadine', 14, .75), ('DRUCK', 0, .30), ('nadine', 15, .25), ('wache', 10, .35)]
EXTRA = {'ZETTEL': 3.1, 'DUNKEL': 2.3, 'DRUCK': 1.9}
FILTER = {'nadine': 'highpass=f=95,equalizer=f=3200:t=q:w=1:g=2', 'jonas': 'highpass=f=110,equalizer=f=3000:t=q:w=1:g=3', 'krause': 'highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1:g=3', 'wache': 'highpass=f=85,equalizer=f=3000:t=q:w=1:g=2'}
