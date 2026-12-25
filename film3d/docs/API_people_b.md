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
- Standing cloth is baked in `base_pose()` (arms hanging free), sitting cloth in the pose of `actors.py`. Changing shape, pose or a garment spec starts a new simulation (2-8 min); colours and fabrics do not.
- emil is a child: `human.macro_shape` needs `child=True` in the macro dict, and `cast.build_body` masks everything under the clothes at once. Do not remove that mask, he exists only dressed.
- Test: `python3 test_people_b.py <key> <outfit> <stand|sit> <out.png|-> [view=full,bust,back,fullr] [skin=1] [pose=<motion pose>]`
