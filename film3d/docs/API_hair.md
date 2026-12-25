# hair

## build.api
Module: film3d/lib/hair.py. Test script: film3d/test_hair.py.

CALL ORDER: Human(...) -> h.proxy('outfit_..','outfit') -> h.pose(...) -> groom and the rest. The body mesh is evaluated in its CURRENT pose and expression. Collision with the posed shoulders/outfit and world gravity are baked in rest space of bone 'head', then the object is bone-parented to 'head'. Later head motion moves the hair rigidly. For a big pose change, groom again after posing.

import hair
hair.setup_render(scene=None, shape='RIBBONS', subdiv=2, bounces=8)
  - Once per scene. Sets curve shape, bounces (this overwrites max_bounces), clamp_indirect 4, denoiser prefilter ACCURATE. common.render does not undo these.
  - Use bounces=12 for blond/white stills.

hair.groom(human, style='long_wavy', color='brown', grey=0., seed=1, density=1., hairline=None, colliders=None, length=1., radius=None, key='hair', **kw) -> curves object, also in human.parts[key]
  - Styles: 'long_wavy' | 'short_side' | 'short_grey' | 'bun_grey' | 'curly'.
  - color: black, darkbrown, brown, lightbrown, darkblond, blond, auburn, red, grey, white, or melanin 0..1, or (melanin, redness).
  - hairline: 'female' | 'male' | 'old'. radius is a multiplier.
  - The '*_grey' styles only change the cut. You must pass grey=0.7-0.8 yourself.
  - colliders: default is parts['outfit'], and only for long_wavy. Pass [obj, ...] to override.
  - kw long_wavy: part=.018 (x offset in m), end=.075 (m below chin), wave=1, tuck=-1 (hair behind the character's right ear; +1 left, 0 none), volume=1.25.
  - kw short_side / short_grey: sweep=+1/-1, top=.058 (m), side=.017 (m), fade=1, back=0..0.6, thin=0..0.6, tex=1, vol=1.
  - kw bun_grey: loose=1. kw curly: ext=.062, coil=.003, pitch=.0085, droop=.35.

hair.brows(human, color='brown', grey=0., seed=1, density=1., thickness=1., length=1., keys=None, u=0., key='brows')
hair.lashes(human, color='black', seed=1, density=1., length=1., keys=None, lower=True, key='lashes') - length about .75 for men
hair.beard(human, style='stubble'|'full_short', color='brown', grey=0., seed=1, density=1., length=1., key='beard')
hair.fuzz(human, seed=1, density=1., length=1., color=.12, key='fuzz')
hair.hair_material(name, roughness=.34, radial=.45, coat=0, ...) - Principled Hair, melanin mode, driven by point attributes hair_mel / hair_red.

BLINK: BK={'eye-left-closure':1,'eye-right-closure':1}; h.shape_key('blink',BK); o=hair.lashes(h, keys={'blink':BK}). Animate BOTH h.body.data.shape_keys.key_blocks['blink'].value and o.data.shape_keys.key_blocks['blink'].value. brows(keys=...) uses the same mechanism (then mesh tubes instead of curves), but I did not render brow keys.

EXAMPLES:
hair.groom(f,'long_wavy',color='brown',seed=3); hair.brows(f,color='brown'); hair.lashes(f); hair.fuzz(f)
hair.groom(m,'short_side',color='darkbrown',seed=4); hair.brows(m,color='darkbrown'); hair.lashes(m,length=.75); hair.beard(m,'full_short',color='darkbrown')
hair.groom(old_w,'bun_grey',color='brown',grey=.7,seed=6)
hair.groom(old_m,'short_grey',color='darkbrown',grey=.8,seed=5)
hair.groom(a,'curly',color='black',seed=7)

Do NOT also load the hair/brows/lashes texture-card proxies: call h.proxy('eyes_high-poly','eyes',V=h.V0) etc. directly, or h.standard_parts(brows=None, lashes=None).

FINAL RENDER SETTINGS: I recommend at least 96-128 samples and adaptive_threshold <= .01 (common.render sets .02 and offers no parameter for it). At low samples the denoiser paints sub-pixel hair into smears.

COST: groom took 6-16 s per head on the loaded machine; brows+lashes+fuzz about 4-9 s together. About 36k-67k head strands depending on style. Peak memory about 1 GB for a whole short-hair character with beard.

## build.renders
[
 "film3d/out/hair_short_side_q.png (short_side + full_short beard, final code)",
 "film3d/out/hair_long_wavy_front.png (final code, lowered hairline)",
 "film3d/out/hair_long_wavy_q.png (before the last small hairline/curtain change)",
 "film3d/out/hair_long_wavy_posed.png (turned head, tucked ear, hair resting on the shoulder; earlier parameters)",
 "film3d/out/hair_long_wavy_hairline.png (parting and hairline close-up; before the hairline was lowered)",
 "film3d/out/hair_curly_q.png",
 "film3d/out/hair_curly_sider.png",
 "film3d/out/hair_bun_grey_q.png",
 "film3d/out/hair_bun_grey_front.png",
 "film3d/out/hair_bun_grey_back.png (knot; earlier parameters)",
 "film3d/out/hair_short_grey_q.png",
 "film3d/out/hair_short_grey_front.png",
 "film3d/out/hair_long_wavy_lash.png (brow and lash macro; lash colour has since been made darker and less red, not re-rendered as macro)",
 "film3d/out/hair_blink_lash.png (closed eye with lash shape key; same colour note)",
 "film3d/out/hair_short_side_front.png (beard front, before the moustache was thickened)"
]

## build.weaknesses
[
 "Hair is sub-pixel and noisy. At 40-80 samples the denoiser still smears the top of short_side and the lock ends of long_wavy. I never rendered a clean image at 128+ samples or at full 1080x1920, so that is untested.",
 "No simulation: hair follows the head rigidly after grooming. Good for stills and small head motion. With large turns long hair will cut into the shoulders, so re-groom per pose.",
 "After posing post-groom (head 30 deg, neck 10 deg) the nape hair, neck beard and neck fuzz drifted from the skin by up to 8.3 / 6.8 / 5.5 mm (mean 0.6-1 mm). Brows and lashes stayed under 0.5 mm. Groom after posing to avoid it.",
 "Beard, fuzz and head hair do not follow facial shape keys. A talking or jaw animation would detach the beard. Only lashes (and brows via keys=) have shape keys, and brow keys were not rendered.",
 "Brown hair turns reddish in warm low sun. Use a darker colour or lower redness, e.g. (.8,.25). Brows look rather light and wide in backlight; pass a darker colour or thickness=.85.",
 "short_side has some stray tufts standing up at the front hairline and a slightly messy top. The look depends on the seed.",
 "The ears still show a little through long_wavy on the untucked side.",
 "bun_grey and short_grey show scalp at the temples. It suits older people but is on the thin side.",
 "Hairline positions are tuned to the default head UV. Extreme head shapes were not tested.",
 "Skin, eyes and clothes in my test images are placeholders (pale waxy skin, reddish eyes, plain grey shirt) and are not part of this module."
]

## build.score
7

## build.seconds_per_frame
About 70-290 s at 420x500 to 480x600, 64-80 samples, threads=2, on a machine overloaded by the other agents (load 9-14 on 4 cores). short_side 70-185 s, curly about 200 s, bun about 155 s, short_grey 95-135 s, long_wavy 145-290 s. An idle machine should be faster, but I did not measure that.

## build.bugs_in_shared_code
While I worked, lib/human.py was changed and now prints a '[human.py NOTICE from lead]' line on import, saying add_target() is fixed (delta-decoded indices and values). I only saw this as program output. I checked the file and the cumsum decoding is there. My module contains no workaround for it, and my hairline, brow and lid values were re-checked or re-tuned after the change. I edited neither human.py nor common.py.

Notes for integration:
1. The UV range of the head in the skin texture (u 0.64-0.99) also contains part of the hands, so a UV-only head mask picks up fingers. hair.py filters this by position; any other module masking the head by UV should do the same.
2. common.render hardcodes adaptive_threshold=.02, which is too coarse for hair finals.
3. World.use_nodes / Material.use_nodes print deprecation warnings in Blender 5.3 (harmless).

## build.licences
No extra assets or packages were added. All hair geometry is procedural (numpy + bpy). It uses only the MakeHuman base mesh and skin textures already in the project (CC0, assets/mh/LICENSE.txt). The tests use the HDRIs already in assets/hdr; I did not check their licence.

## review.api
Module: film3d/lib/hair.py (edited in place; v1 backup: /tmp/claude-0/s/995746224387/scratchpad/hair2/hair_v1.py). New test script: film3d/test_hair2.py (real skin/eyes; option cast=1 uses the dressed and posed cast member).

CALL ORDER IS UNCHANGED: build, dress and pose first, then groom.
Human / cast.build_cast_member(key) -> skin.* -> hair.setup_render() -> hair.groom(...) -> hair.brows / lashes / fuzz / beard.

SIGNATURES (all v1 calls still work):
hair.setup_render(scene=None, shape='RIBBONS', subdiv=2, bounces=8)
hair.groom(human, style='long_wavy', color='brown', grey=0., seed=1, density=1., hairline=None, colliders=None, length=1., radius=None, key='hair', **kw)
hair.brows(human, color='brown', grey=0., seed=1, density=1., thickness=1., length=1., keys=None, u=0.)
hair.lashes(human, color='black', seed=1, density=1., length=1., keys=None, lower=True)
hair.beard(human, style='stubble'|'full_short', color='brown', grey=0., seed=1, density=1., length=1.)
hair.fuzz(human, seed=1, density=1., length=1., color=.12)
hair.hair_material(name, roughness=.34, radial=.45, coat=0., rand_color=.06, rand_rough=.25, offset=2.5, ior=1.55, ash=.30)

CHANGED OR NEW:
- NEW style 'bob': chin-length, side part, soft volume. It suits Ruth because it stays above her scarf.
- long_wavy defaults: part=.022, end=.05 (m below chin), wave=1, tuck=0 (was -1), volume=1. New kw face=1 (locks frame the temples; 0 = hair off the face). Tips now end soon after they touch the shoulder or collar. bob takes the same keywords.
- short_side defaults: top=.050, side=.012. The top is now brushed to the side and back; back=0..0.6 brushes it further back. Other kw: sweep, fade, thin, tex, vol.
- colliders default (long_wavy and bob) now takes any of outfit/top/shirt/collar/coat/lapels/scarf in human.parts, so nothing needs passing for the cast.
- Colours were re-tuned and are much less orange. Material now uses an explicit absorption coefficient with an 'ash' term. White hairs are neutral silver through the new point attribute hair_ash. (melanin, redness) tuples now mean redness 0 = brown, 1 = red, >1 = dyed.
- Hairlines: female and male lowered by about 7-13 mm at the front. Eyebrows are narrower and softer. The short beard is shorter and less red.

EXAMPLES FOR THE CAST:
hair.groom(lena,'long_wavy',color='darkblond',seed=3); hair.brows(lena,color='brown'); hair.lashes(lena); hair.fuzz(lena)
hair.groom(karim,'short_side',color='black',grey=.12,seed=4); hair.brows(karim,color='black'); hair.lashes(karim,length=.75); hair.beard(karim,'full_short',color='black',grey=.2); hair.fuzz(karim)
hair.groom(ruth,'bob',color='brown',grey=.85,seed=6)   # or 'bun_grey', grey=.75
hair.brows(ruth,color='brown',grey=.6); hair.lashes(ruth,length=.8); hair.fuzz(ruth)
Use density=1: test_cast_portrait.py passes .6, which I did not test with the new grooms. That script also uses 'short_side' white for ruth; 'bob' is the better match.
Remove cast.py's card brows/lashes first: for q in ('brows','lashes'): bpy.data.objects.remove(h.parts.pop(q)).

FIXED, WORST FIRST:
1. Long hair was frizzy noodles that denoised to mush. It now has three nested lock levels with shared waves and far fewer flyaways.
2. Heart-shaped silhouette with a wide bald parting. Now a narrow zigzag part with denser roots.
3. Orange colour.
4. Forehead too high, and hair not framing the face.
5. Tips piling up on the shoulders.
6. Men's top was spiky, with stray tufts. Now a coherent combing field and a flat, faded side.
7. Short hair vanished under the skin around the ears because the collision grid is too coarse there. Now an exact correction.
8. Blocky orange brows, yellow-looking grey hair, and curled baby hairs on the forehead.

CHECKS: all 6 styles ran on two posed heads with finite points. long_wavy and short_side repeat exactly for the same seed. Lash and brow shape keys were created (the brow keys were not rendered).

FINAL RENDER ADVICE: resolution helps more than samples. A crop at 1080x1350 scale with 48 samples showed crisp strands and single flyaways, while 480 px wide images at 40-48 samples look soft. common.render's adaptive_threshold=.02 is coarse for hair.

## review.renders
[
 "film3d/out/hair2_lena_castfinal_front.png (Lena in her clothes, long_wavy, final code)",
 "film3d/out/hair2_karim_cast_q.png (Karim in his clothes, short_side + full_short beard, final code)",
 "film3d/out/hair2_ruth_cast_front.png (Ruth in her clothes, new bob, silver, final code)",
 "film3d/out/hair2_lena_cast_q.png (Lena 3/4; before the forehead baby-hair fix)",
 "film3d/out/hair2_lena_hi_front.png (crop at 1080x1350 scale, 48 samples: strand detail; before the last brow change)",
 "film3d/out/hair2_lena_c_hairline.png (parting and hairline close-up; earlier parameters)",
 "film3d/out/hair2_max_f_chin.png (stubble, brow and lash close-up)",
 "film3d/out/hair2_max_g_temple.png (fade and ear area)",
 "film3d/out/hair2_karim_e_front.png (front with beard)",
 "film3d/out/hair2_ruth_bun_q.png (bun_grey; before the white hairs were neutralised)",
 "film3d/out/hair2_amara_e_q.png (curly; geometry unchanged from v1, new colour)",
 "film3d/out/hair2_lena_v1_front.png (BEFORE, for comparison)"
]

## review.weaknesses
[
 "Lock ends and the top of the head still go soft under the denoiser at 480-560 px width and 40-64 samples. I never rendered a full 1080x1920 frame or anything above 64 samples: an 80-sample crop at 1080 scale hit my 10 minute limit.",
 "With a strong rim light from behind, the thin side next to Lena's parting turns into a pale patch that can read as thin hair. Reduce the rim power or flip the part (part=-.022).",
 "short_side still has small thin spots at the temple above the ear, and on some seeds a small gap in the front fringe. Check the seed per character.",
 "Generation of long_wavy took 15-28 s on the loaded machine, so it can exceed the 20 s target. Other styles took about 8-25 s.",
 "No simulation: hair is rigid with the head after grooming. Re-groom after large pose changes. Beard, fuzz and head hair do not follow facial shape keys (talking); only lashes, and brows via keys=, do.",
 "Black beard hair still shows brownish-orange tones where low sun shines through it.",
 "Brow tails look darker than the inner brow in close-ups. I reduced this but did not re-check it in a macro render.",
 "short_grey was checked only in the software shape preview after the rewrite, not in Cycles. The bun knot seen from behind was not re-rendered.",
 "The tuck option (hair behind one ear) was softened but not looked at again. It is off by default because it crossed locks in the first try."
]

## review.score
8

## review.seconds_per_frame
Measured with threads=2 on an overloaded machine (load 8-12 on 4 cores), cropped to the head. At 480x600 scale and 40-48 samples: about 60-175 s for short hair, 110-145 s for the bob or curly, 140-250 s for long hair. 560x700 scale, 48 samples, dressed Lena: 270 s. A small crop at 1080x1350 scale (about 30% x 29% of the frame), 48 samples: 217 s. I have no idle-machine timing.

## review.bugs_in_shared_code
No new bugs found in human.py or common.py, and I edited neither.

Integration notes:
1. common.render hardcodes adaptive_threshold=.02, which is coarse for hair.
2. Cloth simulations re-ran inside build_cast_member during my tests, because the wardrobe cache was missing or outdated: about 250-500 s for a coat alone. Warm the cache before final renders.
3. Memory is tight with several agents. Around 18:55 one of my own preview processes was killed for lack of memory; I fixed that script by processing in chunks. The other agents' renders I could see were still running afterwards.

## review.licences
No assets or packages were added. All hair is procedural (numpy + bpy) on the CC0 MakeHuman base mesh already in the project. The test uses the HDRI already in assets/hdr; I did not check its licence.

