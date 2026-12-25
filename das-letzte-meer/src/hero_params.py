MACRO={"muscle":1.0,"weight":0.50,"proportions":1.0,"height":0.66}
TARGETS={
 'eyes/*-eye-scale-incr':1.0,'eyes/*-eye-height2-incr':0.55,'eyes/*-eye-height1-incr':0.35,'eyes/*-eye-corner2-up':0.55,'eyes/*-eye-corner1-down':0.35,'eyes/*-eye-bag-decr':0.6,'eyes/*-eye-trans-down':0.25,
 'nose/nose-scale-horiz-decr':0.75,'nose/nose-nostrils-width-decr':0.8,'nose/nose-volume-decr':0.55,'nose/nose-point-width-decr':0.7,'nose/nose-scale-vert-decr':0.15,'nose/nose-width2-decr':0.4,'nose/nose-hump-decr':0.3,
 'mouth/mouth-scale-horiz-decr':0.15,'mouth/mouth-upperlip-volume-decr':0.7,'mouth/mouth-lowerlip-volume-decr':0.45,'mouth/mouth-angles-down':0.35,'mouth/mouth-trans-up':0.2,'mouth/mouth-philtrum-volume-decr':0.4,
 'chin/chin-triangle':0.55,'chin/chin-height-incr':0.15,'chin/chin-prominent-incr':0.45,'chin/chin-bones-incr':0.55,'chin/chin-width-decr':0.25,
 'cheek/*-cheek-bones-incr':0.6,'cheek/*-cheek-volume-decr':0.9,'cheek/*-cheek-inner-decr':0.4,
 'head/head-invertedtriangular':0.45,'head/head-scale-horiz-decr':0.35,'head/head-age-decr':0.2,'head/head-scale-vert-incr':0.1,
 'eyebrows/eyebrows-trans-down':0.45,'eyebrows/eyebrows-angle-down':0.55,'eyebrows/eyebrows-trans-forward':0.35,
 'ears/*-ear-scale-decr':0.35,'ears/*-ear-wing-decr':0.6,
 'neck/neck-scale-horiz-incr':0.45,'neck/neck-scale-depth-incr':0.3,
 'arms/*-upperarm-muscle-incr':0.75,'arms/*-upperarm-shoulder-muscle-incr':0.8,'arms/*-lowerarm-muscle-incr':0.8,'hands/*-hand-scale-incr':0.35,
 'torso/measure-shoulder-dist-incr':0.35,'torso/measure-waist-circ-decr':0.25,
}
TARGETS.update({'mouth/mouth-upperlip-volume-decr':0.25,'mouth/mouth-lowerlip-volume-decr':0.2,'mouth/mouth-philtrum-volume-decr':0.0,'mouth/mouth-angles-down':0.2,'torso/torso-vshape-incr':0.6,'torso/torso-muscle-dorsi-incr':0.7,'torso/torso-muscle-pectoral-incr':0.8})
EXPR=[(n,0) for n in ('eye-left-closure','eye-right-closure','eye-left-opened-up','eye-right-opened-up','eye-left-slit','eye-right-slit','eyebrows-left-down','eyebrows-right-down','mouth-open','mouth-corner-puller','mouth-retraction','mouth-depression','mouth-upward-retraction','nose-compression','mouth-parling')]
TARGETS.update({'chin/chin-triangle':0.8,'head/head-scale-horiz-decr':0.55,'neck/neck-scale-horiz-incr':0.15,'cheek/*-cheek-bones-incr':0.75})
