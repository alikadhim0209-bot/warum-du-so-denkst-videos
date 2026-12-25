# people_b
Indoor and work outfits of lena, karim and ruth, plus the schoolboy emil (10, 1.40 m). Registered in `actors.py`; use them through `actors.actor(key, outfit, 'steht'|'sitzt')`.

| person | outfit | clothes |
|---|---|---|
| lena | drinnen | cream roll-neck jumper, jeans |
| lena | buero | navy blazer, light blouse top, dark trousers |
| lena | kellnerin | black shirt, brown bib apron with waist tie, dark trousers |
| karim | drinnen | navy jumper with shirt collar, dark trousers |
| karim | buero | anthracite suit, light blue shirt without tie |
| ruth | drinnen | green knitted cardigan over a light fine-knit top |
| emil | drinnen | rust-red hoodie, jeans, white trainers |
| emil | strasse | teal jacket over the hoodie, school satchel (not when sitting) |

- `dress(h, O)` is a generic layered outfit (trousers, top `knit|shirt|sweat`, open outer layer with lapel or knitted band, hood, cords). New outfits are only a dict, see `KARIM_OFF`.
- Standing cloth is baked in `base_pose()` (arms hanging free), sitting cloth in the pose of `actors.py`. Changing shape, pose or a garment spec starts a new simulation (2-10 min); colours and other `mat` settings do not.
- emil is a child: `human.macro_shape` needs `child=True` in the macro dict, and `cast.build_body` masks everything under the clothes at once. Do not remove that mask, he exists only dressed.
- Test: `python3 test_people_b.py <key> <outfit> <stand|sit> <out.png|-> [view=full,bust,back,fullr] [skin=1] [pose=<motion pose>]`

## Known limits
- Cached: standing, and sitting on a .46 m seat. Other seat heights simulate once (5-10 min per garment).
- Loading from cache on one core: indoor outfits and waitress 38-51 s, jackets and coat 44-71 s.
- Hair points at detail 'mid': emil .66 M, karim .88 M, ruth 1.63 M, lena 1.85 M (set by the hair recipes, not by the clothes; there is no cloth fuzz).
- Clothes are not re-simulated for motion poses, they follow the skeleton. Tried with lena buero + telefon_ohr only.
- ruth: a fold at the upper sleeve of the cardigan. karim: shirt collar stands high and closed.
