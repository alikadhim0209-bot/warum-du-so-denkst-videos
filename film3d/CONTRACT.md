# film3d: photoreal 3D short films (vertical 9:16, German)

The user judged the characters in `ref/*.jpg` "super". That look is the bar: **like real people in a real place, natural light, no cartoon look.**
24 videos (45-60 s) for three channels must be produced from one shared kit. Everything is rendered with Blender 5.3 as python module (`bpy`), Cycles on 4 CPU cores, no GPU.
Run `bash setup.sh` once. API reports of the existing modules: `docs/API_*.md` (human, skin, hair, cast, wardrobe, world). Read the parts you need, not all.

## Conventions
Metres, Z up, characters face **-Y**, their left is +X. `heading` = degrees added to rotation z (0 = faces -Y, 90 = faces +X, 180 = faces +Y).
Timeline 24 fps, frames rendered on twos. All modules live in `lib/`. `sys.path` gets `film3d/lib`. No absolute paths: use `os.path.dirname(__file__)`.
Only CC0 / public-domain assets (or procedural, or MakeHuman CC0). No real brands, logos, coats of arms, no readable real company names. Text on props is German and spelled correctly.
Network: only package registries and github are reachable (npm, pypi, github). Many CC0 models/textures are inside npm packages (e.g. `fitout-assets`, `com.mavrodiev.asset-library`). Keep new assets small (textures 1K, total < 40 MB per module), put them under `assets/<module>/` with a LICENSES.txt.

## Render method (important for how you build)
Animated shots are rendered in two layers, that is what makes it affordable (about 8-12 s per frame):
1. **Plate**: the set without the acting characters, one still per shot. Plus a small 360 degree **panorama** taken at the actor's place.
2. **Actor pass**: only the actors, plus objects flagged as near (`obj['near']=1`: table top, desk, counter, chair they sit on, held props), lit by the panorama and by the set's actor lights; 540x960..720x1280 at 8 spp + OIDN, transparent film. Then composited over the plate with small 2D camera moves.
So: light that matters for the actors must be area lights returned by `light_actor`, not tiny emissive meshes; near objects must look right on their own; sets are open for the camera (walls that are in the way get `obj['wild']=1` and are hidden by the engine when they are between camera and actor).

## Module contracts
### Sets: `lib/set_<name>.py`
`build(variant) -> dict(col=<bpy collection 'SET'>, marks={...}, cams={...}, exposure=float)`; `light_actor(target: Vector, heading_deg, cam: Vector, variant) -> [light objects]` (motivated soft key + fill + rim for a face at `target`, not visible to camera, key also gives a small catch light in the eyes).
marks: `name: (x, y, z, heading, 'stand'|'sit')`. For 'sit', x,y,z = point on the seat under the pelvis. In front of every mark at least 2.4 m camera room (use wild walls), nice depth behind the actor (background should never be a flat empty wall).
cams: at least `totale` (wide establishing, vertical frame) and what is useful: `name: (loc, target, lens_mm, fstop)`.
| name | variants | marks |
|---|---|---|
| supermarkt | tag, abend | kunde (at checkout, stand), kunde2 (next in line, stand), kassierer (behind till, sit), leiter (stand beside the till), regal (aisle, stand) |
| cafe | tag, abend | tisch1_a, tisch1_b (sit opposite each other), tisch2 (neighbour table, sit), steht (stands at table 1: waiter), theke (stand behind counter), tuer (stand) |
| buero | buero, abend, bank | chef (sit behind desk), gast (sit in front of desk), steht (stand beside desk), platz2 (sit, second desk), schlange (stand, waiting), beamer (stand beside a wall screen; the screen shows an image passed as `build(variant, screen=png)`) |
| wohnung | tag, abend, nacht | sofa_l, sofa_r (sit), tisch_a, tisch_b (sit at kitchen table, opposite), kueche (stand at worktop), wand (stand near a wall), raum (stand in the middle) |
| flur | tag, abend | davor (stands in the corridor facing the flat door), kind (same, 1 m to the side), offen (stands in the open doorway looking out), nachbar (at the second door), treppe (stand near the stairs); door open/closed via `build(variant, door='zu'|'offen')` |
| altstadt | tag, daemmerung | mitte, links, rechts (stand), stand (behind a small market stall with knitwear), bank (sit on a bench); wraps `world.py` |
### Actors: `lib/actors.py`
`actor(key, outfit=None, pose='steht', seed=1, detail='mid'|'close') -> h` (a `Human` with skin, eyes, hair, clothes; the look table and special fixes come from `shot.py person()`), at the origin facing -Y; `place(h, mark)` puts it on a mark (stand or sit). For speed keep hair <= 1.2 M points in 'mid', no cloth fuzz in 'mid'.
Cast: lena 28, karim 45, ruth 70 (exist), **jonas** 31 slim man, **viktor** 60 boss type, **emil** 10 boy.
Outfits: lena `strasse` (exists: camel coat), `drinnen` (sweater, no coat), `buero` (blouse/blazer), `kellnerin` (dark shirt + apron); karim `strasse` (exists), `drinnen` (shirt or jumper), `buero` (shirt + jacket); ruth `strasse` (exists), `drinnen` (cardigan); jonas `drinnen` (t-shirt/overshirt), `buero` (shirt), `strasse`; viktor `anzug`, `drinnen` (jumper + shirt collar); emil `drinnen` (hoodie), `strasse` (jacket + school bag). Every outfit must work standing and sitting.
### Motion: `lib/motion.py`
`set_pose(h, name, frame, blend=10)`; `emotion(h, name, frame, strength=1, blend=6)`; `look(h, target_vec, frame, head=.5, blend=4)`; `talk(h, words, fps=24)` with words = `[{'word','start','end'}]` in seconds (German text -> visemes, natural jaw/lip/tongue movement, small head nods and brow accents); `idle(h, f0, f1, seed)` (breathing, weight shift, blinks); `attach(h, prop, hand='R', grip='phone'|'papier'|'tasse'|'karte'|'klein'|'tuete')`. All additive, callable in any order, no pops.
Poses: `steht`, `steht_arme_verschraenkt`, `steht_hand_huefte`, `sitzt` (hands on lap/table), `telefon_ohr`, `handy_schauen`, `papier_lesen`, `reicht` (holds something out), `zeigt` (points), `hand_offen` (palm up, asks for something), `haende_tisch`, `tippt` (types), `trinkt`, `hand_mund` (shocked), `achselzucken`, `abwehr` (both palms), `klingelt` (presses a bell). Standing and sitting versions where it makes sense.
Emotions: neutral, freundlich, strahlt, lacht, besorgt, aengstlich, geschockt, wuetend, genervt, ueberheblich, traurig, geruehrt, misstrauisch, verlegen, erleichtert, schmunzelt.
### Props and inserts: `lib/props.py`
`make(kind, **data) -> object` with origin at the grip point, screen/paper front facing -Y; kinds: handy(screen=png), papier(img=png, size='a4'|'brief'|'bon'|'zettel'|'karte'), umschlag, tasse, tablett, geld(betrag), schluessel, paket, papiertuete, laptop(screen=png), ordner, stift, kalender, schild(img=png), teller_steak, teller_salat, glas, keksdose, bilderrahmen(img=png), mantel...
`graphic(kind, **data) -> png path` draws screens and documents with PIL: anruf(name, zeit, status), chat(messages, name), foto(img), app_depot(gain, date), bon(items, total), rechnung, brief(text, handschrift=True|False), kontoauszug(rows), zettel(text), folie(title, lines, name), kalenderblatt...
`insert(kind, variant, out, w, h, spp, **data) -> png` renders a finished close-up still (table top / hand holding / door bell / clock ...) with real light and shallow depth of field, main text readable on a phone (>= 1/14 of the frame width per letter block height).

## Working rules
Look at your own renders (Read the png) and be critical: does it look like a photo? Fix proportion, scale, light, repeating textures, empty rooms, wax skin, doll faces, hands. Test at 360x640..540x960 with 8-32 spp, one CPU job at a time, checks in about a minute.
Commit small and often: `git add film3d && git commit && git pull --rebase origin claude/hopeful-thompson-dj65m5 && git push origin HEAD:claude/hopeful-thompson-dj65m5`. Touch only your own files; if a shared file must change, make the smallest possible edit. Never put a model name into the repo. First usable version early (rough but obeying the contract), then improve.
