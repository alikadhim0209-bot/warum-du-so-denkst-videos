from l_tanz import *
for n,G in(('K',GK),('F',GF),('W',GW),('H',GH)):
    print(n,' '.join(f'{t}:{G.wurzel(t)[2]:.0f}' for t in(0,5,12,13,15,19,22,24,26,28,29,30,31,34,37,39,41,43,45,49,53,56,58,59.5,61)))
