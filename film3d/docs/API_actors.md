# actors

`lib/actors.py` (registry, `actor`, `place`), `lib/people_a.py` (jonas, viktor), `lib/people_b.py` (emil, indoor outfits).

```python
import actors
h = actors.actor('viktor', 'anzug', pose='sitzt', seed=1, detail='mid')   # at the origin, faces -Y
actors.place(h, marks['chef'])                                            # (x, y, z, heading, 'stand'|'sit')
```

- `actor(key, outfit=None, pose='steht'|'sitzt', seed=1, detail='mid'|'close', hair=True, clothes=True, keys=None) -> Human`.
  `outfit=None` = default outfit. `keys`: expression dicts that get shape keys on the lashes (default `cast.IDLE_KEYS`).
  `mid`: skin 2048, subdiv 2, hair density .6, no cloth fuzz. `close`: skin 3072, subdiv 3, density 1, cloth fuzz (where the outfit is built by `cast.dress`).
- `place(h, mark, dx=0, dy=0, turn=0)`: raises if a standing actor goes on a 'sit' mark or the other way round (the cloth bake differs).
  On 'sit' marks the legs are solved again for that seat height, feet on z=0.
- `eyes(h)`: world point between the eyes. `h.key, h.outfit, h.sit, h.seat, h.seed, h.detail` are set.
- Registry format for new people / outfits: docstring of `lib/actors.py`.

| person | outfits |
|---|---|
| jonas | `drinnen` (t-shirt, open petrol overshirt, jeans), `buero` (light blue shirt, navy chinos, belt), `strasse` (olive field jacket, grey jumper, jeans) |
| viktor | `anzug` (dark suit, white shirt, tie), `drinnen` (green jumper over a white shirt collar) |

Building blocks for shirts and suits in `people_a.py`: `begin` (shoes, trousers), `shirt`, `band`, `belt`, `tie`, `jacket`, `finish`.

Test render: `python3 lib/actors.py jonas buero sitzt out.png 360 640 24 view=full,bust`

**Sitting cloth**: `wardrobe.make_garment` recognises `h.spec['pose']['sit']`: slower simulation, cloth is brought back outside the bent hips (`push_deep`) and laid flat on the seat (`seat_clamp`).
Changing body shape, base pose or garment spec triggers a new simulation (1-6 min per outfit and pose); face, hair, expression and colours do not.

**Checked** (jonas, viktor): all outfits standing and sitting, seated on a mark, standing and seated `motion` poses, `close` portraits.
Build from cache about 10-35 s; hair at `mid`: jonas (`buero`) 1.11 M points, viktor (`anzug`) 0.76 M.

**Known limits**
- Seated open jackets (jonas `drinnen`, `strasse`): crumpled cloth and tiny specks at the bent hip in side close-ups. Frame from the front, or keep the hip behind a table.
- Suit: small dark fold on the shoulder when the arm is lifted. Trouser hems ride up when seated (socks visible).
- Cloth is baked per pose (`steht` / `sitzt`) and then follows the rig: no new folds during a motion.

**Script fields (film.py)**: `props` = list of further things in the hands (besides `prop`); `look` may be `[to his left, forward, up]` in metres from the eyes, also in beats.
