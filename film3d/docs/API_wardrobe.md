# wardrobe

## build.api
FILES: film3d/lib/wardrobe.py, film3d/lib/cast.py. Test scripts: test_cast.py, test_cast_portrait.py (integration preview with skin.py + hair.py), test_cast_idle.py, test_cast_faces.py, test_cast_pose.py. Simulation cache: film3d/cache/{lena,karim,ruth}_*.npz - keep it.

cast.py
- CAST[key], keys 'lena' | 'karim' | 'ruth'. Fields: age, sex, height (nominal), macro, detail, expression, skin (texture id), eyes, brows, lashes, hair(style, proxy, colour, rgb, roughness, [beard]), skin_notes, pose, outfit.
- build_cast_member(key, clothes=True, pose=True, cache=True) -> Human. Posed, dressed, feet on z=0. h.parts also holds trousers, top, collar, coat, lapels, pocket0/1, buttons, shoes, plus scarf/scarf_fringe, bag*, cup_* and shirtcollar where used. h.garments = {name: Garment}, h.spec = CAST[key]. Example: h = cast.build_cast_member('lena'); h.rig.location.x = -.95
- build_body(key) -> body with eyes/teeth/brows/lashes and placeholder materials, UNDRESSED.  dress(h, cache=True) simulates or loads the outfit.
- pose_member(h, pose=None, frame=None); solve_pose(h, posedict) -> Poser; rest_pose(h, frame=None). Pose dicts: stance, hip/chest/neck/head angles, foot targets, two-bone IK hand targets relative to the shoulder.
- idle_animation(h, start, end, seed=1, fps=30, amount=1., step=3, blinks=True, saccades=True, pose=None) -> list of blink frames. Shape keys 'blink' and 'smile_more' on the body, stock lashes and stock brows. Example: cast.idle_animation(h, 1, 121, seed=3)
- face_key(h, name, expression_dict) -> shape keys. hair.lashes / hair.brows need their own keys= argument, because replaced lashes/brows are skipped here.

INTEGRATION ORDER (tested in test_cast_portrait.py): build_cast_member -> skin.apply_skin / apply_eyes / apply_mouth -> hair.groom(colliders=[h.parts[c] for c in ('coat','lapels','top','collar','scarf') if c in h.parts]), brows, lashes, beard -> idle_animation. The combination idle_animation + skin.py + hair.py was NOT tested.
Move a character with h.rig.location / h.rig.rotation_euler. Location was tested. For rotation, only the stock-clothes tests were rotated.

wardrobe.py (reusable parts)
- top_shell(...), trouser_shell(...): cut and seamed pattern shells with metric UVs
- make_garment(h, B, key, shell_fn, spec, colliders, fabric, ...) -> Garment; finish_cloth(h, ob, thick, hem_w)
- fabric_mat(name, kind, color, color2, ...), kind = knit | rib | denim | twill | poplin | herring | wool; leather_mat(name, color, ...)
- lapel_and_collar, stand_collar, shirt_collar, neckband, patch (pockets), placket, buttons, scarf, shoulder_bag, hand_bag, coffee_cup

NOTE: changing macro, body details, leg pose, arm/head pose, soles or garment spec triggers a new simulation (about 6-14 min per person on the loaded machine; build from cache 8-17 s). Face details, expression and colours do not.

## build.renders
[
 "film3d/out/cast_final_karim.png",
 "film3d/out/cast_final_ruth.png",
 "film3d/out/cast_final_lena.png",
 "film3d/out/cast_lena9.png",
 "film3d/out/cast_ruth9.png",
 "film3d/out/cast_karim7.png",
 "film3d/out/cast_group.png",
 "film3d/out/cast_idle_karim.png"
]

## build.weaknesses
[
 "The cast_final_* images predate the last two fixes: Lena's strap still dips into the lapel in cast_final_lena.png (fixed in cast_lena9.png), and the wool/knit shader was made less shiny afterwards. Only cast_lena9.png and cast_group.png show the final code, both with placeholder skin and no hair.",
 "Lena's bent right coat sleeve balloons at the upper arm. The lapel notch has a small fold lump, visible on her left side.",
 "Lapels and coat collars read soft and hood-like, not as crisp tailoring. The coats have no lining and no visible inner seams.",
 "Karim's shirt collar is a bit large and stiff. Only the collar exists, there is no shirt underneath.",
 "The fingers of Karim's pocket hand are masked out, because the hand enters the coat surface and there is no real pocket opening. Do not animate that hand out of the pocket. The jumper under the coats and the body under the clothes are masked too, so the coats cannot be opened further or taken off.",
 "Ruth's coat is collarless (the scarf covers the neckline). Its folds look slightly satin-like in low sun. The scarf edge stands up sharply next to the jaw, and one button sits partly in the fabric.",
 "Fabric structure is bump only. There are no real protruding fibres, so silhouettes in extreme close-ups are too clean.",
 "Bags are simple rounded boxes without buckles, zips or stitching. Shoes are tinted MakeHuman models and too smooth for close-ups.",
 "In the idle animation clothes follow through rig weights (no live simulation). That is fine for small motion only, and walking would need a new simulation. Only Karim was tested over 120 frames, with placeholder skin: soles stayed on z=0, maximum shoe drift 0.9 mm.",
 "Feet are correct to about 1 mm above z=0 (Lena 0.6 mm, Ruth 1.0 mm).",
 "Hair styles in the preview were my stand-ins: Ruth got a very short side cut instead of the recommended silver bob, and Lena's brows from hair.py look too strong and dark. Lena reads a few years older than 28.",
 "Everything was judged in one warm low-sun HDRI plus an area light, not in the street scene from world.py."
]

## build.score
6.5

## build.seconds_per_frame
All times with threads=2 on a machine shared with the other agents (load about 8-13), so they are upper bounds. Placeholder skin: 420x640 at 20 samples about 45-100 s (knit/collar close-ups up to 160 s); group of three 900x720 at 32 samples 143 s. With skin.py + hair.py: 460x580 at 32-48 samples about 100-275 s per image. No 1080x1920 frame was rendered.

## build.bugs_in_shared_code
1) human.py originally failed on proxy outfit_toigo_female_suit (its scale entries are None -> TypeError in proxy()). human.py was changed by someone else while I worked; I did not re-test this outfit. 2) add_target() decoded the shape targets wrongly at first. human.py has since been fixed and prints a NOTICE on every import that is labelled as coming from the lead. I treated that printout only as a claim and checked it: nose-hump, eyelid and ear-lobe targets now move the correct regions. My face values were tuned with the fixed version. I had no workaround of my own. 3) h.hide() masks body vertices for the modifiers as well, so the body cannot serve as a cloth collider once dressed. I use a separate collider copy. 4) The stock shoes sit above the body's ground level, so I take the sole offset from the shoe mesh (spec['sole']). 5) During the session the kernel killed at least one process for lack of memory, and one of my test runs died. Avoid running several large scenes at once.

## build.licences
No additional assets or packages were downloaded by me. Used: MakeHuman body, shape targets, shoe and eye proxies and textures from the existing assets/mh folder (the task describes the body as CC0; I did not read LICENSE.txt myself) and the existing HDRIs in assets/hdr (licence not checked by me). All garments, fabric textures, scarf, bags, cup, buttons and collars are procedural and made for this project. test_cast_portrait.py additionally uses the other agents' skin.py and hair.py; skin.py states that it needs scipy (BSD) and opencv-python-headless (Apache-2.0).

## review.api
MODULES: film3d/lib/cast.py, film3d/lib/wardrobe.py. Test scripts: film3d/test_cast2.py, film3d/test_cast_faces2.py. Import has no side effects (object count is the same before and after).

MAIN CALLS
- cast.build_cast_member(key, clothes=True, pose=True, cache=True, fuzz=1.) -> Human. key: 'lena' (28) | 'karim' (45) | 'ruth' (70). Example: h = cast.build_cast_member('lena')
- cast.dress(h, cache=True, fuzz=1.) is called by build_cast_member.
- cast.pose_member(h, pose=None, frame=None)
- cast.idle_animation(h, start, end, seed=1, fps=30, amount=1., step=3, blinks=True, saccades=True, pose=None) -> list of blink frames. Example: cast.idle_animation(h, 1, 121, seed=3)
- cast.face_key(h, name, ex); cast.IDLE_KEYS (dict); cast.CAST / POSES / OUTFITS (pure data)
- h.parts holds the objects, h.garments the Garment objects.

RECOMMENDED ORDER: build_cast_member -> skin.apply_skin -> hair -> hair.lashes(h, keys=cast.IDLE_KEYS), so the lashes follow blinks -> idle_animation last. The LOOK dict in test_cast2.py has the skin/hair settings per person that I used.

API CHANGES (additive; existing calls keep working)
- fuzz argument on build_cast_member and dress: real protruding wool fibres. Use fuzz=0 for distant figures or to save memory.
- cast.IDLE_KEYS is new. face_key is now relative to the actual mesh and reuses shape keys already made by hair.py.
- h.parts may also contain top_fuzz, collar_fuzz, coat_fuzz, lapels_fuzz, scarf_fuzz, bag, bag_flap, bag_lock, bag_rings, bag_tabs, bag_handle. Iterate over it instead of assuming a fixed list.
- Outfits and poses changed: Lena carries a satchel in her right hand (no shoulder strap); Karim's left arm hangs (no hand in pocket), he holds the cup lower and his coat is charcoal wool instead of herringbone; Ruth has a ribbed mustard scarf and a leather handbag.
- New in wardrobe.py: tailored_collar, leather_bag, carried_bag, metal_mat, cloth_fuzz, relax_uv, sleeve_uv, limit_curvature, soft_push, trunk_copy, poking. New optional arguments: collider(smooth=3), make_garment(limit=None, spread=0), shirt_collar(close=None, under=None), leather_mat(stitch=0.). lapel_and_collar still exists but is no longer used.
- New per-outfit coat keys: free_sleeve, limit, sleeve_pin, arm_pin, arm_infl, hip_ease, sim, over.

CACHE: simulated cloth is in film3d/cache. Changing macro, body shape, pose or garment spec triggers a re-simulation (about 1.5-7 min per person, longer when the CPU is busy). Changes to face details, expression or colours do not. Keep the folder.

TEST CALL: python3 film3d/test_cast2.py karim out.png 540 700 40 bust34r,waist34,full34 real=1 [idle=60] [clay=1] [fuzz=0]

CGI GIVEAWAYS WORKED ON: (1) balloon/torn/collapsed coat sleeves; (2) sausage-like lapels, now notched with a real gorge seam; (3) shelf at the hip and flaring coat skirts; (4) flat tabard jumpers; (5) Lena and Ruth looking too old/masculine; (6) toy-box bags; (7) stretched fabric texture on sleeves and scarf; (8) perfectly smooth cloth edges without fibres; also Karim's bib-like shirt collar, and jumper parts poking through the coats.

## review.renders
[
 "film3d/out/cast2_karim_hi.png",
 "film3d/out/cast2_karim.png",
 "film3d/out/cast2_lena.png",
 "film3d/out/cast2_ruth.png",
 "film3d/out/cast2_group.png"
]

## review.weaknesses
[
 "Full-body and group views look clearly more CG than the bust portraits: coats hang heavy and lumpy at the hem, trousers are plain tubes, and the standing poses are stiff.",
 "Karim: faint light speckle and scribble-like texture remains on the upper right coat sleeve where the simulated cloth is compressed; there is also a hard pinch at the shoulder seam and a bunched right cuff. Visible in cast2_karim_hi.png.",
 "Karim: a tiny orange sliver (probably skin) shows at the lower edge of the jumper neckband at high resolution. Not fixed; retouch it or avoid very tight crops there.",
 "Karim's jumper front is still too smooth and flat, and his coat, jumper and trousers are all dark and similar in tone, so he separates poorly from dark backgrounds.",
 "Ruth: a deep dent/crease on the front of the right coat sleeve reads as slightly artificial, and the scarf stands high and stiff like a funnel under the chin.",
 "Lena: the hair ends look blurry and clumped and the brows are too dark and drawn-on in some views (hair.py settings, not my module). At group distance her face loses its softness.",
 "Hands are smooth and somewhat puffy; Lena's free hand and Karim's hanging hand look posed.",
 "Idle animation was only checked on single frames (Lena mid-blink, the group at frame 60). No clip was rendered, so foot sliding, cloth clipping and bag movement over time are unverified.",
 "The clothes are baked for one pose plus small idle motion. Walking or large arm movements would need a new simulation.",
 "The high-resolution check exists only for Karim. The Lena high-resolution render ran into the time limit, and Ruth was not tried at that size.",
 "All checks were made against a simple HDRI/plain-floor test setup, not inside world.py's street."
]

## review.score
6

## review.bugs_in_shared_code
human.shape_key builds absolute coordinates from h.V, so shape keys created after skin.py edits the mesh could undo skin.py's lip-seal and eyelid corrections. I inferred this from the code and did not reproduce it. Worked around in cast.face_key, which writes the key relative to the actual mesh; anyone calling human.shape_key directly after apply_skin should do the same. human.py, common.py, skin.py, hair.py and world.py were not edited.

## review.licences
No new external assets or packages were added in this pass. Base body, shape targets and shoes come from the MakeHuman assets already in the project (CC0). Clothing, fabrics, leather, bags, buttons and cup are procedural code.

## review.seconds_per_frame
Cycles CPU, 2 threads, with skin, hair and fuzz: 540x700 at 40 samples 38-73 s; group of three 900x700 at 40 samples 85 s; 900x1150 at 64 samples 272 s (one measurement). Building from cache takes about 33-55 s per person with skin and hair, 104 s for all three. A final 1080x1920 still was not measured; expect well above the 272 s case.

