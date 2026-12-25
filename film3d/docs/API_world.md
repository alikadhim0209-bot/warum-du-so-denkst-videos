# world

## build.api
Module: film3d/lib/world.py. Test script: film3d/test_world.py. Assets: film3d/assets/world/{tex,glb,hdr,LICENSES.txt}, 63 MB before I swapped some textures, CC0 files only.

USAGE (after common.reset()):
  import world
  W = world.build_world(quality='preview'|'final', time='dusk'|'day', people=True, post=True, wet=None)
     -> dict(collection, buildings{L0..L9,R0..R5,back}, lights{lamp_*, cafe_window, awning_glow, string_*...}, cameras{...}, sky, pedestrians, materials, time). Build takes about 20-45 s.
     Everything is in the collection 'WORLD'. people=False drops the 3 far pedestrians (saves about 1 GB RAM, measured before I switched off their subdivision). wet=0..1.
     Sets the world shader, Cycles bounce limits and clamping, and the compositor (post=False leaves the compositor alone).
  world.light_people(target=(0,0,1.45), key='cafe'|'lamp', strength=1.0, portrait=False, time='dusk') -> dict(key, fill, rim)
     Warm window key from -X ('lamp' = from +X), cool sky fill, warm rim from behind. Lights are invisible to the camera; only the key shows in reflections and eyes. Calling it again replaces the previous rig. Use target = face height, portrait=True for close-ups.
  world.use_camera(W, name, focus=None, fstop=None) -> camera object. Names:
     'group' (50mm f/4 from (0,-6,1.5)), 'group_low' (42mm, never rendered), 'portrait_street' (85mm f/1.8, string-light bokeh), 'portrait_cafe' (cafe behind), 'portrait_right' (shop and lantern behind).
     focus = eye position. Portrait cameras re-aim to it, group cameras only change focus distance.
  world.setup_post(time='dusk', haze=1.0, bloom=1.0, dispersion=.006): mist-pass haze, bloom, slight dispersion. Can be called again to retune.
  Helpers: world.MB (mesh builder), world.scatter(), world.place(glb_name, col, loc, rot, scale), world.bicycle(), world.table_set(), world.area(), world.lamp_light(), world.wb(kelvin).

EXAMPLE:
  reset(); W = world.build_world('final','dusk'); ...characters at the origin...
  world.light_people((0,0,1.5)); world.use_camera(W,'group',focus=eye); render('out/x.png',1080,1920,32,exposure=.2)

NOTES:
- Free area x -1.2..1.2, y -0.5..0.8: stone tops there are designed to be 1-3 mm below z=0 (from the height formula, not measured on the mesh). Feet go on z=0.
- Suggested exposure: 0..0.4 at dusk, about 0.5 by day (the day value is a guess; the day render was at 0 and looked slightly dark).
- Tables and awning are at x < -1.7.
- Test CLI: python3 test_world.py <camera> <out.png> w h samples exposure time quality figure(0/1) pedestrians(0/1). Env vars: BORDER=x0,x1,y0,y1  NODOF=1  CAM=x,y,z,tx,ty,tz,lens  OFF=object names.

## build.renders
[
 "film3d/out/world_final_group.png (group camera, 648x1152, 28 samples, quality final, current code; best overall)",
 "film3d/out/world_final_portrait_street.png (85mm f/1.8, bokeh, 450x800, current code)",
 "film3d/out/world_final_portrait_cafe.png (85mm f/1.8, cafe behind, 450x800, current code)",
 "film3d/out/world_cafe_closeup.png (cafe terrace without figure, sharp, 450x525; rendered before the last lighting, haze and shop-interior changes)",
 "film3d/out/world_day.png (time='day', 360x640; older state, before the last puddle, haze and interior changes)",
 "film3d/out/world_facade_detail.png (sharp crop of upper facades; older state)",
 "film3d/out/world_street_detail_early.png (sharp crop of street end, early state with too much haze; reference only)"
]

## build.seconds_per_frame
The target (1080x1920 in under 6 min on 4 cores) is NOT shown to be met. I never rendered 1080x1920. Measured throughput is about 40,000 samples per CPU second, all runs with 2 threads on a machine at load 9-14.
Measured wall times incl. scene sync and denoise, excl. 20-45 s build:
- 540x960 at 20 spp: 233-262 s (263-294 CPU s)
- 450x800 at 24-28 spp portraits: 235-245 s (220-247 CPU s)
- 648x1152 at 28 spp: finished, roughly 10 min wall, not timed exactly
- 810x1440 at 40 spp: killed by the out-of-memory killer before finishing
Extrapolated for 1080x1920 with 4 free cores: about 6-7 min at 32 spp, 10-11 min at 48 spp, 28-30 min at 128 spp. 28 spp with denoise already looked clean in the group frame, so I suggest 32-48 spp.
Profiling: a plain override material saves about a third of render cost, fewer bounces about 15%; the rest is geometry and ray traversal.
For the clip: with a locked camera, render the street once as a plate and composite the characters. Untested.
MEMORY: a render of the world alone peaked at about 3 GB with pedestrians and 2 GB without. The agents share one memory limit; at least three python renders were killed for lack of memory, including one of mine, and mine may have contributed to the others. Do not run several final renders at once.

## build.licences
All files copied to assets/world are listed as CC0 1.0 in the packages' own licence files; the list is in assets/world/LICENSES.txt.
- npm fitout-assets 1.2.0 (CC0-1.0, Poly Haven models and materials: bistro set, potted plants, planters, red/white brick, plaster, stone). Meshopt-decoded with @gltf-transform and meshoptimizer.
- npm com.mavrodiev.asset-library 1.4.0 (mixed licences per file; I copied only ambientCG and Poly Haven textures and Poly Haven HDRIs. Its CC-BY plants and decals were not used). One gap: kloofendal_48d_partly_cloudy_puresky_2k.hdr, which is used for BOTH the dusk and the day sky, did not appear in the HDRI table of that package's notices that I read. It carries a Poly Haven file name and Poly Haven publishes under CC0, but confirm before publishing.
- Packages were downloaded with npm pack or installed with --ignore-scripts, in the scratchpad.
- @zaisma/materials-realistic was downloaded, found to be PolyForm Shield (not a free licence), deleted and not used.
- Sign lettering uses the installed system font Caladea; I did not check its licence.
- Everything else is procedural. Shop names are invented, but I did not check them against real businesses.

## build.bugs_in_shared_code
1) common.reset() leaves scene.render.compositor_device on 'GPU'. With any compositor nodes active, rendering aborts here (Vulkan/libEGL missing) and no image is written. world.setup_post() sets it to 'CPU'; do the same if you build your own compositor.
2) human.py: the global _cache keeps decoded packs in RAM (building with pedestrians used about 470 MB more than without). Relevant given the shared memory limit.
3) human.py prints a notice, labelled as coming from the lead, that add_target() was fixed. I took no action; world.py does not patch it.
I edited neither human.py nor common.py.

## build.weaknesses
[
 "Speed: 1080x1920 at 128 samples will be far over 6 minutes; about 32 samples is the realistic budget, and that is an extrapolation.",
 "Full 1080x1920 was never rendered. Largest finished full frame is 648x1152; sharp detail was only checked in small, low-sample crops of earlier versions.",
 "Puddles in the middle distance read as dark, hard-edged patches because they mirror dark facades. Bulb reflections only appear in the foreground puddle.",
 "Wet cobble highlights are somewhat uniform and bead-like, with a slight violet cast.",
 "Sky is pale rather than a deep blue-hour blue, and only a small part is visible at the top.",
 "Shop interiors behind the cafe portrait are still fairly flat beige areas when blurred; the lit side walls lack structure.",
 "Upper-floor walls look rather clean. Cracks are visible near the cafe, but fallen-plaster patches barely show in the frames.",
 "Far pedestrians are crude (tube coats, umbrella not really held). Only usable as blurred or distant silhouettes.",
 "Cafe orange and the red house are quite saturated and may need grading.",
 "Small sign text gets mushy after denoising at low sample counts.",
 "Day mode was only tested at 360x640 and looks slightly dark; its people lighting is not tuned.",
 "No cars, by choice. Cafe terrace is empty of guests.",
 "The test figure is the unfinished base human, so light_people strengths need re-checking on the final skin, hair and clothes.",
 "The haze is a compositor effect, not real volumetrics: no light cones around lamps."
]

## build.score
7.5

## review.api
Module: film3d/lib/world.py (public API unchanged; two new optional arguments on setup_post). My multi-view test script: film3d/test_world_views.py. The old test_world.py still works.

USAGE (after common.reset()):
  import world
  W = world.build_world(quality='preview'|'final', time='dusk'|'day', people=True, post=True, wet=None)
     -> dict(collection, buildings, lights, cameras, sky, pedestrians, materials, time). Build took 17-46 s depending on machine load.
  world.light_people(target=(0,0,1.45), key='cafe'|'lamp', strength=1.0, portrait=False, time='dusk') -> dict(key, fill, rim)
     RETUNED: fill 66 -> 17 W, key 125 -> 74 W, rim 115 -> 80 W, portrait factor .55 -> .78. The old values made the figure look overlit and pasted in. If skin or hair comes out too dark, use strength=1.2-1.4 before raising exposure.
  world.use_camera(W, name, focus=None, fstop=None); names 'group', 'group_low' (never rendered), 'portrait_street', 'portrait_cafe', 'portrait_right'.
  world.setup_post(time='dusk', haze=1.0, bloom=1.0, dispersion=.004, vignette=1.0, grain=1.0)
     NEW: vignette and film grain (grain is keyed to the frame number). Use grain=0, vignette=0 if you grade elsewhere. If you build your own compositor, call build_world(post=False).

EXAMPLE:
  reset(); W = world.build_world('final','dusk'); ...characters at the origin...
  world.light_people((0,0,eye.z-.1)); world.use_camera(W,'group',focus=eye); render('out/x.png',1080,1920,24,exposure=.35)
  Portraits: light_people(..., portrait=True), use_camera(W,'portrait_cafe',focus=eye), exposure .35.

SEVERAL VIEWS FROM ONE BUILD (saves build time):
  python3 test_world_views.py final dusk 1 1 name:group:810:1440:18:.35 name2:portrait_cafe:450:800:24:.35
  Options per view: border as x0,x1,y0,y1; NODOF; CAM=x,y,z,tx,ty,tz,lens. Env OUT = output folder.

MEASURED: 330 cobbles in the acting area have their tops at -4.3 to -0.6 mm (median -2.1 mm) below z=0. Feet go on z=0. Two consecutive builds gave identical mesh data (checked with people=False).

WHAT GAVE IT AWAY AS CGI, AND WHAT I CHANGED (worst first):
1. Street lamps lit nothing. All 6 lantern lights sat inside their opaque bulb meshes (200 of 200 test rays blocked). Bulb materials now let shadow rays through, so walls and ground get real warm pools. The three big overhead sheets are replaced by one strip light per bulb cable; puddles and cables are light-linked out of these helper lights.
2. Cobbles looked like identical violet beads. They are now squarer, flatter setts with tighter joints, uneven wetness and a soaked rim near puddles.
3. Puddles were hard black ellipses. They are now fewer and irregular, and stones emerge one by one along the shore.
4. Violet, milky cast. The pink sky band is gone and the haze is weaker and neutral.
5. People light was flat (see light_people above).
6. Shop interiors were blank tan panels. Rooms were overlapping into neighbouring bays; they are now clamped to their own bay. The cafe is one deep room with bar, bottles, shelves, tables and lamps. Upper windows vary in brightness and colour temperature. Fairy lights hang under the awning.
7. Board-like stripes on the plaster are reduced; the cafe and red house are less saturated.
8. Oversized planter leaves are replaced by procedural geraniums. Pedestrians have corrected knees and elbows and a held umbrella. String bulbs are smaller and yellower. Vignette and grain added.

## review.renders
[
 "film3d/out/world2_group.png (group camera, 810x1440, 18 samples, quality final, with pedestrians; best overall. Rendered just before the last small bulb change: slightly yellower and less bright)",
 "film3d/out/world2_portrait_street.png (85mm f/1.8, string-light bokeh, 450x800, current code)",
 "film3d/out/world2_portrait_cafe.png (85mm f/1.8, cafe behind, 450x800, current code)",
 "film3d/out/world2_portrait_right.png (85mm f/1.8, paper shop behind, 450x800, 16 samples, current code)",
 "film3d/out/world_final_group.png (first version, for before/after only)"
]

## review.seconds_per_frame
The target of under 6 min for 1080x1920 is still NOT shown to be met, and 1080x1920 was never rendered as a full frame (only crops at that scale).
Measured wall times, 2 threads, machine load mostly 7-11, incl. sync and denoise, excl. build:
- 810x1440 at 18 spp with figure and pedestrians: 530 s
- 720x1280 at 18 spp with figure and pedestrians: 469 s
- 540x960 at 18 spp, world only: 190 s
- 450x800 portraits at 16-18 spp: 185-221 s
Extrapolated for 1080x1920 at 18-24 spp: about 15-20 min under those conditions, perhaps 6-10 min with 4 free cores. 18 spp with denoise looked clean in the 810x1440 group frame, so I suggest 20-24 spp for finals.
Speed lever: scene.cycles.use_light_tree=False cut CPU time by about 25% (69 to 52 s in a small test) with a nearly identical picture. I left it on because it should be steadier for the clip. Fewer bounces save only about 5%.
For the clip: render the street once as a plate with a locked camera and composite the characters. Untested.

## review.licences
I added no external files; everything new in this pass is procedural. The status of the existing assets is unchanged and comes from the first builder's report, not re-verified by me: assets/world is CC0 per the packages' own licence files (list in film3d/assets/world/LICENSES.txt).
Open points carried over:
- kloofendal_48d_partly_cloudy_puresky_2k.hdr, used for both skies, was missing from the HDRI table in its package's notices. It carries a Poly Haven name, so probably CC0; confirm before publishing.
- Sign lettering uses the installed system font Caladea; licence not checked.
- The invented shop names were not checked against real businesses.

## review.bugs_in_shared_code
No new bugs found in human.py or common.py; neither was edited.
Still relevant from the first report: common.reset() leaves the compositor device on GPU, which aborts rendering here as soon as compositor nodes are active. world.setup_post() sets it to CPU; do the same if you build your own compositor.
Practical note for posing with human.py: positive X rotation moves a limb BACKWARDS, so knees bend with + and elbows with -. The first version's pedestrians had this inverted.

## review.weaknesses
[
 "Render time: a full 1080x1920 frame is unproven and extrapolates to well over 6 minutes on the shared machine.",
 "The test figure is the unfinished base human. light_people strengths need re-checking on the final skin, hair and clothes; faces are on the dark side by design.",
 "The haze is a compositor effect, not real volumetrics, so there are no light cones around the lamps.",
 "The mid-distance road turns into a smooth brown sheen where individual stones are lost, most visible at low sample counts.",
 "Some puddle outlines in the middle distance are still fairly crisp and dark because they mirror dark facades.",
 "Upper plaster walls still show faint vertical streaking on two left-hand houses.",
 "Some far shop panes still have flat luminous areas next to the shelves.",
 "String bulbs clip to near white in the group frame and all look alike.",
 "Pedestrians hold up only as distant silhouettes (tube coats, cap-like hair). Their corrected poses were only checked in the group frame, not close up.",
 "Small sign text gets mushy at low samples, and the chalkboard uses a printed serif face because no handwriting font is installed.",
 "Day mode still works (one 360x640 test at exposure .4) but the ground is rather dark and it was not tuned further; use about .7 to start.",
 "No cars, by choice. The cafe terrace has no guests."
]

## review.score
8

