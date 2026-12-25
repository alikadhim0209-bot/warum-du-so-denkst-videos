# motion.py – poses, faces, lip sync, props

```python
import motion as M
with M.batch(lena, karim):                 # optional: bake once at the end instead of after every call
    M.idle(lena, 0, 240, seed=1)
    M.set_pose(lena, 'steht', 0); M.set_pose(lena, 'hand_offen', 40); M.set_pose(lena, 'steht', 90)
    M.emotion(lena, 'freundlich', 0); M.emotion(lena, 'misstrauisch', 60)
    M.look(lena, karim, 0); M.look(lena, (1.2, 3., 1.5), 70, head=.8)
    M.talk(lena, words)                    # [{'word','start','end'}] in seconds, any language field is ignored: rules are German
    M.attach(lena, cup, 'R', 'tasse')
```
Place people first (`actors.place`, `Human.place`), then call `look`: world targets are converted when the call is made.
All calls only record events and re-bake the sum, so order does not matter. 120 frames take about 0.1–0.3 s per person.

**Time:** `frame = seconds*fps`, frame 0 is 0 s. A change starts at `frame` and has arrived at `frame+blend`. Events at frame <= 1 (or before the start of `idle`) hold from the start. Long arm movements automatically take up to 1.6 x `blend`, so a hand never moves faster than about 3 m/s. A new event may interrupt a running one.

## Functions
| call | notes |
|---|---|
| `set_pose(h, name, frame=1, blend=10, seat=None, table=None, mirror=False, sit=None, lean=0., **over)` | `seat` / `table` = heights in m (default: `h.seat`, table .74 seated, .95 standing). `mirror` acts with the left hand. `lean` = degrees forward. `over` replaces entries of the pose (`_poses.POSES`), e.g. `head=(5,10,0)`, `arm_L='haengt'` |
| `emotion(h, name, frame=1, strength=1., blend=6)` | absolute, replaces the previous one; works together with `talk` |
| `look(h, target, frame=1, head=.5, blend=4)` | point (x,y,z), object, other Human or `None` (straight ahead). `head` = share of the head, the eyes do the rest and lead |
| `talk(h, words, fps=24, loud=1., energy=1., offset=0.)` | mouth, tongue, brows, nods, small hand beats. `energy=0` = mouth only. `offset` in seconds |
| `idle(h, f0, f1, seed=1, amount=1., blinks=True)` | breathing, weight, small head motion, blinks, saccades. Once per shot over the whole length, a different `seed` per person |
| `attach(h, prop, hand='R', grip='klein', frame=None, until=None, offset=(0,0,0), rot=(0,0,0), fingers=True)` | prop with its origin at the grip point. `frame` = picked up, `until` = let go (outside of that the prop stays where it stands). Hand-over: `attach(a, p, until=40); attach(b, p, 'L', 'phone', frame=38)` |
| `clear(h, what=None)` | forget everything, props too, or one of `'pose','emo','look','talk','idle','att'` |
| `batch(*hs)`, `bake(h, step=1)`, `eye_point(h, frame)` | helpers; `eye_point` for close-up cameras |

**Poses:** steht, steht_frei, steht_arme_verschraenkt, steht_hand_huefte, sitzt, telefon_ohr, handy_schauen, papier_lesen, zeigt_blatt, zeigt_blatt_tief, zeigt_schein, reicht, zeigt, hand_offen, haende_tisch, tippt, trinkt, hand_mund, achselzucken, abwehr, klingelt.
All of them work standing and seated. With `actors.actor` the build decides (`pose='steht'|'sitzt'`), because the clothes are simulated for one of the two; the pose name only moves the upper body.
**Emotions:** neutral, freundlich, strahlt, lacht, besorgt, aengstlich, geschockt, wuetend, genervt, ueberheblich, traurig, geruehrt, misstrauisch, verlegen, erleichtert, schmunzelt.
**Showing something:** pose `zeigt_blatt` + grip `zeigen` = wide sheet at the chest, writing towards the viewer (`_tief` = lower, looking at it); pose `zeigt_schein` + grip `schein` = one banknote held up.
**Grips:** phone, papier, zeigen, schein, tasse, becher, karte, klein, tuete. The arm adapts to the held prop (`prop['prop']` of props.py): a cup stays upright, a parcel gets both hands, a wide sheet is held at both corners in `papier_lesen`.

## Limits
- Standing up / sitting down in the shot is not possible with actors.py people (clothes are baked). Cut instead.
- `zeigt` points forward and slightly outwards, not at the `look` target. Turn the person or use `over`.
- Sleeves follow by skinning, not by simulation. At arm's length a dark cuff opening can show for a few frames.
- No finger contact test: check close-ups of hands with new props; correct with `offset` / `rot`.
- Set `prop` to its place before `attach`; its own scale at that moment is kept.
- The people get helper empties `griff_*` (hidden from render). Remove props with `clear(h, 'att')`, not by hand.

Test sheets: `python3 test_motion.py lena posen|sitzen|emotion|reden|film out/p.jpg [names or sentence] [outfit=.. emo=..]`
Files: `motion.py` (public), `_poses.py` (data), `_speech.py` (German rules, mouth shapes), `_facerig.py` (shape keys, hair on the face follows).
