# set_wohnung / set_flur (shared kit: lib/innen.py)

    S = set_wohnung.build('tag'|'abend'|'nacht')                       # dict(col, marks, cams, exposure, obj, variant)
    S = set_flur.build('tag'|'abend', door='zu'|'offen', name='Brandt', name2='S. Keller')   # plus bell, bell2 = world points of the bell buttons
    lights = set_x.light_actor(eye_point, heading, camera_point, variant)   # [key, fill, rim]; invisible to camera, only the key reflects in eyes

Every call of light_actor adds a rig to the collection ACTOR_LIGHT (one per actor); remove it yourself when you change the shot.
Build takes 1.5-5 s, about 240 k faces (Wohnung) and 95 k (Flur).

## Wohnung   x -3.5..3.5, y -3.5..3.9, h 2.72; windows on the left (-X) and over the worktop
marks: sofa_l, sofa_r, tisch_a, tisch_b (sit); kueche, wand, raum (stand)
cams: totale (table and kitchen), totale_sofa, sofa, sofa_l, sofa_r, tisch, tisch_a, tisch_b, kueche, wand, raum
near: sofa, cushions, throw, table, things on the table, two chairs, kitchen counter top and things on it
night: one weak table lamp behind the sofa plus blue window light; a phone light has to come with the prop

## Flur   landing x -1.75..2.6, y -1.3..1.0; door wall at y=1.0; stairs and window on the -Y side
marks: davor (180), kind (205), offen (0, in the doorway), nachbar (-24, in front of the second door), treppe (152)
cams: totale (centred on davor), tueren, davor, kind, offen, nachbar, treppe
With door='zu' the mark offen is inside the closed door: use it only with door='offen'.  The neighbour's door is always closed.
Handing something over: davor and offen stand 1.14 m apart.

Walls and everything hanging on them are one object, so hiding what a ray hits never leaves furniture floating.

## Tests
    python3 test_set_wohnung.py tag all out/w 540 960 16              # grey dummies on the marks
    python3 test_set_flur.py abend davor:nah:links out/f 540 960 16 door=offen     # the camera film.py would choose (mark:size:angle, a+b for two)
    python3 test_set_wohnung.py abend tisch_a+tisch_b:halbnah:links out/w 540 960 16 dummy=0 cast=lena:drinnen,karim:drinnen
