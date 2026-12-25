"""Schnittplan in Bildern (24 B/s)"""
PLAN=[('S1',96),('S2',86),('S3',96),('S4',67),('S5',58),('S6',101),('S7',31),('S8',50),('S9',17),('SW',10),('S10',144)]
T0={}; _n=0
for _a,_b in PLAN: T0[_a]=_n/24; _n+=_b
GES=_n; DAUER=_n/24
