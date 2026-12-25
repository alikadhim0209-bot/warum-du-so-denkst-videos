# skin

## build.api
MODULE: film3d/lib/skin.py. Test script: film3d/test_skin.py, run as `python3 test_skin.py woman|man|old|smile|eye|posed [w h samples] [-nohair]`.

import skin
h = Human(...); h.standard_parts(brows=None, lashes=None)   # teeth and tongue are needed; the eyes get replaced

1) skin.apply_skin(human, skin='young_caucasian_female', tone=None, brightness=1., saturation=1., warmth=0., oiliness=.35, age_wrinkles=None, freckles=0., moles=.4, stubble=0., scalp_stubble=.35, redness=.5, under_eye=.4, lips=None, lip_tint=None, pores=.5, blotches=.5, bump=1., sss=1., crease=None, hair_color=(.035,.022,.016), seed=1, res=3072, subdiv=3)
 - Returns the material. Slot 0 is skin, slot 1 is inner mouth and eye sockets. It CLEARS the body material slots.
 - skin = catalog id without 'skin_'.
 - tone = porcelain|fair|light|asian|olive|tan|brown|dark|deep, or a linear RGB albedo. Use this to set ethnicity/tone, not brightness.
 - age_wrinkles: 0 = 25 years, 1 = 85 years; the default comes from the skin name.
 - crease = upper lid crease depth, 0 = monolid.
 - subdiv: 3 for portraits; I suggest 2 for street shots (2 not tested).
 - Use a different seed per person.
2) skin.apply_eyes(human, color='brown', redness=.35, age=None, pupil=1.75, seed=1, bulge=1.25, wetness=1., caruncle=True)
 - color = brown|darkbrown|hazel|green|blue|grey|amber. age is 0..1 (yellowing, arcus). pupil = radius in mm (about 1.3 in daylight, 2.5 at dusk).
 - Replaces parts['eyes'] and adds parts['cornea'] and parts['tears'] (tear line, caruncle, conjunctiva), all skinned to the rig.
3) skin.apply_mouth(human, shade=.5, stain=.3)   # enamel, gums, tongue
4) skin.look_at(human, target_world, amount=1., max_deg=28., frame=None, lids=True) -> [(yaw, pitch) per eye]
 - Call AFTER h.pose(), and again after every pose change. frame=int sets keyframes. Lids follow vertical gaze.
5) skin.fix_targets(): returns True if it had to patch human.add_target. It is a no-op now that human.py is fixed; not needed.

EXAMPLE:
skin.apply_skin(h, 'middleage_asian_male', stubble=.75, oiliness=.5, age_wrinkles=.42, seed=4)
skin.apply_eyes(h, 'darkbrown', seed=2); skin.apply_mouth(h)
h.pose({'head': (2,0,-9)}); skin.look_at(h, cam.location)

HOW IT WORKS: head colour, height and roughness maps are painted in anatomical coordinates (0.17 mm/texel at res 3072) and cached as PNG in film3d/cache/skin. Hands get knuckle creases and redness.
The cache key includes the skin.py source, so editing the painting part re-bakes everything.

BAKE COST: first run ever about 56 s, then about 36-65 s per new person or changed skin parameter (measured under load), then cached (build about 2-3 s). The bake process peaked at 3 GB RAM: do not bake several people in parallel (one earlier 4096 run was OOM-killed).

INTEGRATION TIPS:
- For subsurface on small parts use subsurface_method='RANDOM_WALK_SKIN'. In Blender 5.3 plain RANDOM_WALK visibly greyed the caruncle and sclera in my A/B test.
- My tests set scene.cycles.max_bounces = 8.
- lib/hair.py works on top (tested: brows, lashes, fuzz, long_wavy, short_side, short_grey, curly).

## build.renders
[
 "film3d/out/skin_woman.png",
 "film3d/out/skin_old.png",
 "film3d/out/skin_man.png",
 "film3d/out/skin_eye.png",
 "film3d/out/skin_smile.png",
 "film3d/out/skin_posed.png",
 "film3d/out/skin_hand.png",
 "film3d/out/skin_neck.png"
]

## build.seconds_per_frame
All timings are with threads=2 on an overloaded machine (load 7-14 on 4 cores); I have no clean-machine measurement. 540x690 at 40 spp with full hair: 359 s and 609 s for the same shot. 540x690 at 36 spp, short hair: 504 s. 480x620 at 32 spp, old man: 240 s. 400x500 at 28 spp: 181 s. Skin shading is not the bottleneck: at 200x250, 8 spp, total time was 15.7 s, versus 14.8 s with bump and SSS off, and about 10 s of that was scene sync. No 1080x1920 frame was rendered, so time one before planning the clip.

## build.licences
MakeHuman skins, textures and meshes: CC0 (assets/mh/LICENSE.txt). HDRIs from the existing assets/hdr folder; I did not check their licence. pip packages installed: scipy 1.18.1 (BSD) and opencv-python-headless 5.1.0 (Apache-2.0), both required at runtime by skin.py. Installed with plain pip. Everything else is procedural.

## build.bugs_in_shared_code
1) human.py add_target(): target indices AND x/y/z values are delta-encoded and were used as absolute, so no shape, age, gender or expression target worked. My first message to main gave an incomplete fix (indices only), and human.py briefly contained exactly that. I sent a correction, and human.py now has the full fix; I verified it against my own decoder. Anything another part built or tuned before about 16:56 UTC should be re-checked.
2) human.py now prints a '[human.py NOTICE from lead]' on import, telling readers to delete workarounds such as fix_targets(). I saw it only as program output, not as a message from you, so I did not act on it and am passing it on. fix_targets() is now a harmless no-op; delete it if you want.
3) common.simple_mat uses Blender's default subsurface method; see the RANDOM_WALK_SKIN tip in the API text.
4) hair.py: the groom style is called 'bun_grey', and 'bun' raises KeyError.
5) cache/skin cleanup: I deleted old development PNGs there by date. Another process had already started using the folder (a canon_1_2048.npz I did not create). Deleted maps re-bake automatically on the next apply_skin call, but a render that was running at that moment could have lost a texture.

## build.weaknesses
[
 "Largest check image is 540x690; nothing was rendered at 1080x1920, so fine detail and noise at final resolution are unverified.",
 "skin_man.png and skin_old.png predate the last small tweaks (browner male lips, eyeliner smudge removal); skin_eye.png also predates the smudge removal. The final code was checked only on the woman and the smile portrait.",
 "Skin looks slightly soft or waxy at low sample counts because the denoiser removes pore detail; use more samples for close-ups.",
 "Wrinkles are bump only, not real displacement, so silhouettes stay smooth and folds do not change with expression.",
 "Blinks via Human.shape_key() move only the body: tear line, caruncle and conjunctiva stay put, and strongly closed eyes or an animated blink were not tested. For the clip, hide parts['tears'] during a blink or test it first.",
 "At extreme gaze (about 26 degrees) a thin dark sliver can still show in the far eye corner; keep the gaze under about 20 degrees.",
 "Teeth were only seen in one open-mouth test, made before the subsurface colour fix, where they looked slightly grey. That image was overwritten, so check any shot with visible teeth.",
 "Strong 'mouth-open' plus 'corner-puller' expressions look like a grimace; the gentle smile settings in test_skin.py work better.",
 "Nails have no separate glossy material, and arms and hands have no veins or tendons.",
 "The man's forehead wrinkles are faint and a little patchy.",
 "Neutral faces look stern; add a slight expression for sympathetic characters."
]

## build.score
7.5

## review.api
MODULE: film3d/lib/skin.py. The public API is backward compatible; existing calls still work.

apply_skin(human, skin='young_caucasian_female', tone=None, brightness=1., saturation=1., warmth=0., oiliness=.35, age_wrinkles=None, freckles=0., moles=.4, stubble=0., scalp_stubble=.35, redness=.5, under_eye=.4, lips=None, lip_tint=None, pores=.5, blotches=.5, bump=1., sss=1., crease=None, hair_color=(.035,.022,.016), seed=1, res=3072, subdiv=3, fold=1., seal=True)
 - NEW fold: strength of the real displacement (wrinkles, lid crease, lip roll).
 - NEW seal: closes the roughly 1 mm open neutral MakeHuman mouth. It is skipped automatically if the mean gap is over 1.8 mm.
apply_eyes(human, color='brown', redness=.35, age=None, pupil=1.75, seed=1, bulge=1.25, wetness=1., caruncle=True)
apply_mouth(human, shade=.5, stain=.3)
look_at(human, target_world, amount=1., max_deg=28., frame=None, lids=True)

EXAMPLE:
skin.apply_skin(h, 'middleage_asian_male', stubble=.75, oiliness=.5, age_wrinkles=.42, seed=4); skin.apply_eyes(h, 'darkbrown', seed=2); skin.apply_mouth(h); h.pose({...}); skin.look_at(h, cam.location)

ORDER (new):
- apply_skin now moves body vertices (lip seal, upper-lid fold, up to about 4 mm) and writes the same offset into human.V and human.V0.
- Call it BEFORE hair.brows/lashes/fuzz/groom and before Human.shape_key / cast.face_key, so roots and keys match. I checked numerically that an eye-closure key made afterwards does not move the lips.

WHAT GAVE IT AWAY AS CGI, worst first, and what I did:
1. No real lid crease, so the eyes looked pasted on: added geometric fold plus crease displacement.
2. Mouth was a black slit with sausage lips: seam closed, irregular lip border, softer creases, less orange colour.
3. Wrinkles were soft bump only: the main folds are now real displacement, narrower, with a secondary network of thin crossing lines at age.
4. Airbrushed skin: stronger pores and relief, 0.75-4 mm colour mottling, faint freckles, 20% diffuse mixed into the subsurface.
5. Orange lids, lid rims and nostril glow: pinker blood colour, less subsurface at lids and nostrils.
6. Eyes looked like stickers: darker sclera shaded by the lids, duller iris colours, softer iris edge, caruncle reshaped from a pearl into a corner filling.
7. Sparse, drawn-looking stubble: denser, shorter, with a blue-grey shadow.
8. Grey plastic teeth and floating tongue: warmer enamel, molars fall off into the dark, tongue lowered.

TEST SCRIPT: film3d/test_skin2.py
python3 test_skin2.py who[,who] region[,region] samples tag [-style] [-fuzz] [-clay] [-light=day] [-blink] [-gaze] [-sub2] [-teeth]
It renders crops at the pixel density of a 1080x1380 portrait times the region's scale (most face crops .5-.7). '-clay' shows pure relief quickly (about 20-60 s).

TIPS FOR FINALS:
- FOCUS ON THE EYE SURFACE, not the head centre. test_skin.py focused about 3 cm behind the eyes, which caused much of the earlier softness. For a camera in front: dof.focus_distance = abs(cam.y-eye.y)-.022, about f/11 at 165 mm.
- Use many samples (56 at .9 density still held pores) and hair.setup_render(), which sets the ACCURATE denoise prefilter.
- Give the characters a slight smile or expression; neutral faces look stern.

CACHE: any edit to the painting part of skin.py, and any new person or parameter set, costs one bake (about 35-65 s under load). After that a build takes about 5 s. I left old PNGs in film3d/cache/skin; they are safe to delete when nothing is rendering.

## review.renders
[
 "film3d/out/skin2_overview.png",
 "film3d/out/skin2_woman_final.png",
 "film3d/out/skin2_man_final.png",
 "film3d/out/skin2_old_final.png",
 "film3d/out/skin2_woman_eyel_v9.png",
 "film3d/out/skin2_woman_v11.png",
 "film3d/out/skin2_smile_face_final2.png",
 "film3d/out/skin2_smile_teeth.png",
 "film3d/out/skin2_man_face_day.png",
 "film3d/out/skin2_gaze.png",
 "film3d/out/skin2_blink.png"
]

## review.weaknesses
[
 "No complete 1080x1920 frame was rendered. The largest check is a 622x844 crop at 90% of 1080-wide density.",
 "skin2_overview.png and skin2_man_final.png show the final code. skin2_woman_final.png predates a lid-colour fix (lids there are slightly olive), and skin2_old_final.png predates the last mouth-closing and cheek-line tweak.",
 "The old dark-skinned man still looks somewhat wet at the temple, and his cheeks show slightly streaky vertical marks. Lower oiliness to about .25 for him.",
 "Under daylight only one HDRI was tested, on the man, before the last lip/stubble tweaks (golden-hour look, good). skin2_man_day2.png and skin2_man_hf_day.png are overexposed test failures; ignore them.",
 "subdiv=2 was only seen in one close gaze crop (looked fine). It was not tested at street distance.",
 "Blink: the lid covers the eye without artefacts at full closure, but the closed lid looks smooth and a bit yellowish. My test did not animate the lashes, so they stayed open. For the clip use hair.lashes(keys=...) together with the body key. parts['tears'] gets no key, and no moving blink was rendered.",
 "Wrinkles do not change with expression. Strong smiles do not create new crow's feet.",
 "Teeth are believable but simple. The wide-open test expression still looks like a grimace; a closed smile looks much better.",
 "Lower lid rim is still slightly light and peach-coloured in extreme close-up.",
 "At low sample counts the denoiser still softens pores, and skin beside hair looks a little painted.",
 "Hands, nails, arms and neck were not worked on in this pass; nails have no separate glossy material.",
 "Remaining give-aways are mostly outside this part: average MakeHuman face shapes, stern neutral faces, lash and brow density, and curly hairline strays on the woman."
]

## review.licences
No new assets or packages were added in this pass. As before: MakeHuman skins and meshes CC0 (assets/mh/LICENSE.txt); scipy (BSD) and opencv-python-headless (Apache-2.0) are required at runtime. I did not check the licence of the HDRIs in assets/hdr.

## review.seconds_per_frame
All with 2 threads on a loaded machine (load about 5-12 on 4 cores), so treat these as rough. Face crop 415x530 at 30-40 spp without head hair: 71-356 s depending on load (112 s for the last 30 spp run). Portrait 400x594 at 40 spp with short hair and fuzz: 141 s. 622x844 at 56 spp with long hair and fuzz: 562 s. Scaling that last one by pixel count gives roughly 35-40 min for a 1080x1920 portrait filled with skin and hair at 56 spp on 2 threads; this is an estimate, not a measurement. Street shots with small faces were not timed.

## review.bugs_in_shared_code
1) human.py shape_key() and proxy() work from human.V, so any module that edits body vertices without updating human.V/V0 gets jumps when a key is animated. skin.py now updates both; other modules that move body vertices should do the same.
2) test_skin.py focuses the camera about 3 cm behind the eye surface (common.camera focuses on the target point passed in). Aim it at the eyes or set focus_distance yourself. I did not edit test_skin.py.
3) cast.face_key() adds keys to body, stock lashes and stock brows only. Lashes made by hair.py need their own keys= argument, otherwise they stay open during a blink.
4) skin.fix_targets() is a harmless no-op since human.py was fixed.

## review.score
8

