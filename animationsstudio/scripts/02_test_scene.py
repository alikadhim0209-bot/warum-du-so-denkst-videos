"""Testszenen: beweisen, dass Bibliothek, Licht, Kamera, Bewegung, Lip-Sync und QA funktionieren.
Kein fertiges Video – nur technische Tests (Ausgabe: renders/tests/).

Aufruf (Beispiele):
  blender -b -P animationsstudio/scripts/02_test_scene.py -- --tests lineup,ausdruecke
  blender -b -P animationsstudio/scripts/02_test_scene.py -- --engine CYCLES --tests animation --audio stimme.wav
Tests: lineup, ausdruecke, licht, gehen, animation
"""
import os
import shutil
import subprocess
import time
from pathlib import Path

import os as _os, sys as _sys  # Skript-Ordner in den Suchpfad (für Start per -P und aus dem Texteditor)
_here = _os.path.dirname(_os.path.abspath(globals().get("__file__", "")))
if not _os.path.exists(_os.path.join(_here, "_studio.py")):
    import bpy as _bpy
    _here = next((_os.path.dirname(_bpy.path.abspath(t.filepath)) for t in _bpy.data.texts
                  if t.filepath.endswith(".py") and "animationsstudio" in t.filepath), _here)
_sys.path.insert(0, _here)
import _studio  # noqa: E402
import bpy

from studio import camera, character, environment, lighting, lipsync, motion, props, qa, render_setup  # noqa: E402

A = _studio.args([(("--tests",), dict(default="lineup,ausdruecke,licht,gehen")),
                  (("--audio",), dict(default="")),
                  (("--text",), dict(default="")),
                  (("--nur-qa",), dict(action="store_true", help="Animation nur aufbauen und prüfen, nicht rendern"))])
OUT = Path(A.out); OUT.mkdir(parents=True, exist_ok=True)


def base_scene(preset="SONNE_MITTAG", set_kind="strasse"):
    sc = _studio.clean_scene()
    render_setup.setup_scene(sc, fps=A.fps, engine=A.engine, quality=A.quality)
    if A.engine == "CYCLES" and A.quality == "preview":
        sc.cycles.samples = 12
    if set_kind == "strasse":
        environment.ground(60, "Sand")
        for i, (x, c, fl) in enumerate(((-6.5, "#B5523B", 2), (0.0, "#C9B79C", 3), (6.8, "#5B7FA6", 2))):
            environment.building(f"Haus{i}", w=6.0, d=5.0, floors=fl, loc=(x, 9.0, 0), color=c, lit_windows=0.4 if preset == "NACHT_BLAU" else 0.0, seed=i)
        environment.scatter_trees(5, (-12, 12, 13, 22))
    elif set_kind == "raum":
        environment.room(6.0, 5.0, 3.0)
        props.table(loc=(1.6, 1.4, 0))
        props.wall_clock(loc=(-1.8, 2.43, 2.2))
    # Dunst-Volumen ist auf der CPU sehr teuer -> in CPU-Vorschauen weglassen
    lighting.apply(sc, preset, target=(0, 0, 1.4), with_haze=not (A.engine == "CYCLES" and A.quality == "preview"))
    render_setup.compositor_look(sc)
    return sc


def render_still(sc, name):
    sc.render.filepath = str(OUT / f"{name}.png")
    t = time.time(); bpy.ops.render.render(write_still=True)
    print(f"  gerendert {name}.png in {time.time() - t:.1f} s")
    return OUT / f"{name}.png"


# ---------------------------------------------------------------------------------
def test_lineup():
    sc = base_scene("SONNE_MITTAG")
    chars = [character.build(cid, location=((i - 1.5) * 0.9, 0, 0)) for i, cid in enumerate(("ben", "kaya", "willi", "ralf"))]
    cam = camera.add_camera(lens=32)
    cam.location = (0, -5.0, 1.45); camera.aim(cam, (0, 0, 1.05))
    render_still(sc, "T01_figuren_lineup")
    return chars


def test_ausdruecke():
    sc = base_scene("INNEN_WARM", "raum")
    c = character.build("willi", location=(0, 0.6, 0))
    cam = camera.add_camera()
    camera.frame_character(cam, c, "NAH", "AUGENHOEHE", yaw_deg=8)
    states = [("punkte", "neutral", "ruhe"), ("rund", "hoch", "weit"), ("boese", "boese", "zaehne"),
              ("zu_froh", "neutral", "grinsen_offen"), ("schock", "hoch", "schrei"), ("halb", "skeptisch", "schief"),
              ("traurig", "traurig", "traurig"), ("rund_links", "besorgt", "wellig")]
    paths = []
    for i, (e, b, m) in enumerate(states):
        motion.expression(c, i + 1, augen=e, brauen=b, mund=m)
    for i in range(len(states)):
        sc.frame_set(i + 1)
        paths.append(render_still(sc, f"_tmp_ausdruck_{i}"))
    _studio.montage(paths, OUT / "T02_ausdruecke.jpg", cols=4)
    for p in paths:
        os.remove(p)


def test_licht():
    paths = []
    for preset in ("SONNE_MITTAG", "GOLDENE_STUNDE", "NACHT_BLAU", "BEWOELKT"):
        sc = base_scene(preset)
        b = character.build("ben", location=(-0.45, 0, 0), rotation_z_deg=-20)
        character.build("kaya", location=(0.5, 0.3, 0), rotation_z_deg=25)
        cam = camera.add_camera()
        camera.frame_character(cam, b, "HALBTOTALE", "LEICHT_UNTEN", yaw_deg=10, offset_x=-0.15)
        paths.append(render_still(sc, f"_tmp_licht_{preset}"))
    _studio.montage(paths, OUT / "T03_licht_presets.jpg", cols=4)
    for p in paths:
        os.remove(p)


def test_gehen():
    sc = base_scene("SONNE_MITTAG")
    c = character.build("ben", location=(-1.6, 0, 0))
    sc.frame_start, sc.frame_end = 1, 60
    motion.walk(c, 1, 60, target=(3.2, 0.0))          # nach rechts gehen (Rig-Raum)
    cam = camera.add_camera()
    cam.data.lens = 35
    cam.location = (0, -6.2, 1.0); camera.aim(cam, (0, 0, 0.9))
    cam.data.dof.use_dof = False
    paths = []
    for f in range(8, 56, 6):
        sc.frame_set(f); paths.append(render_still(sc, f"_tmp_gehen_{f:03d}"))
    _studio.montage(paths, OUT / "T04_gehen_kontaktbogen.jpg", cols=8)
    for p in paths:
        os.remove(p)
    rep = qa.run(sc, stage="Test Gehen", out_dir=str(OUT / "qa_gehen"), preview=A.quality == "preview")
    print("  QA Gehen:", rep.summary())


def test_animation():
    """Kurzer Animationstest mit Ton: Ben geht ins Bild, dreht sich (mit Schritten), winkt, spricht (Lip-Sync), Kaya reagiert."""
    sc = base_scene("GOLDENE_STUNDE")
    ben = character.build("ben", location=(-1.7, 0.1, 0))
    kaya = character.build("kaya", location=(0.85, 0.35, 0), rotation_z_deg=-35)
    fps = sc.render.fps
    audio = A.audio if A.audio and os.path.exists(A.audio) else None
    dur = 5.8
    if audio:
        import wave
        with wave.open(audio) as w:
            dur = w.getnframes() / w.getframerate()
    speak0 = 60
    f_end = speak0 + int(dur * fps) + 18
    sc.frame_start, sc.frame_end = 1, f_end
    # 1) Ben geht von links ins Bild (Rig-Raum: endet bei Welt-x = 0,05)
    motion.walk(ben, 1, 34, target=(1.75, 0.0))
    # 2) Kamera rahmt beide Figuren am Zielort (Zweier-Einstellung)
    cam = camera.add_camera()
    cam_pos, _ = camera.frame_group(cam, [ben, kaya], frame=34, angle="LEICHT_UNTEN", yaw_deg=6, lens=28)
    # 3) Ben dreht sich halb zur Kamera, halb zu Kaya – mit zwei kleinen Schritten
    look = cam_pos.lerp(kaya.rig.matrix_world.translation, 0.4)
    motion.turn_to(ben, 34, 44, (look.x - ben.rig.location.x, look.y - ben.rig.location.y))
    motion.wave(ben, 44, side="R", duration_s=0.8)
    motion.expression(ben, 1, augen="punkte", brauen="neutral", mund="ruhe")
    motion.expression(ben, speak0 - 2, augen="rund", brauen="hoch")
    if audio:
        method = lipsync.from_audio(ben, audio, frame_offset=speak0, dialog_text=A.text or None)
        motion.talk(ben, speak0, speak0 + int(dur * fps), seed=4, mouth=False, gesture_side="L")
        se = sc.sequence_editor_create()
        strips = se.strips if hasattr(se, "strips") else se.sequences       # Blender 5.x: strips
        strips.new_sound("Stimme", audio, 1, speak0)
        print("  Lip-Sync:", method)
    else:
        motion.talk(ben, speak0, speak0 + int(dur * fps), seed=4, gesture_side="L")
    motion.idle(kaya, 1, f_end, seed=7)
    motion.expression(kaya, 1, augen="rund", brauen="neutral", mund="laecheln")
    motion.expression(kaya, speak0 + int(dur * fps * 0.6), augen="schock", brauen="hoch", mund="rund_klein")
    motion.auto_blink(ben, speak0, f_end, seed=2)
    # Kamera: langsamer Push-in + leichtes Wackeln [REF]
    cam.data.dof.focus_object = ben.head
    camera.push_in(cam, 1, f_end, amount=0.18)
    camera.shake(cam, strength=0.35, speed=0.8)
    frames_dir = OUT / "_frames_animation"
    if not A.nur_qa:
        shutil.rmtree(frames_dir, ignore_errors=True)
        render_setup.output_frames(sc, frames_dir)
        t = time.time(); bpy.ops.render.render(animation=True)
        print(f"  {f_end} Frames in {time.time() - t:.0f} s")
    rep = qa.run(sc, stage="Test Animation", out_dir=str(OUT / "qa_animation"), preview=A.quality == "preview",
                 audio=_pad_audio(audio, (speak0 - 1) / fps) if audio else None, lipsync_rig=ben.rig.name)
    print("  QA Animation:", rep.summary())
    if A.nur_qa:
        return
    bpy.ops.file.make_paths_relative()
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "T05_animationstest.blend"))
    if shutil.which("ffmpeg"):
        out = str(OUT / "T05_animationstest.mp4")
        cmd = ["ffmpeg", "-v", "error", "-y", "-framerate", str(fps), "-i", str(frames_dir / "f_%04d.png")]
        if audio:
            # Ton: verzögert an den Sprechbeginn, bis zum Bildende aufgefüllt, exakt auf -14 LUFS / 48 kHz Stereo
            delay = int((speak0 - 1) / fps * 1000)
            cmd += ["-i", audio, "-filter_complex", f"[1:a]adelay={delay}:all=1,apad,{loudness_filter(audio)}[a]",
                    "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k", "-shortest"]
        cmd += ["-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]
        subprocess.run(cmd, check=True)
        shutil.rmtree(frames_dir, ignore_errors=True)


def loudness_filter(audio, target=-14.0, peak_lin=0.84):
    """ffmpeg-Filter: misst die integrierte Lautheit und verstärkt exakt auf das Ziel (-14 LUFS),
    Begrenzer hält Spitzen unter ≈ -1,5 dBFS. (loudnorm ist bei kurzen Clips mit Stille ungenau.)"""
    import re
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", audio, "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    measured = float(re.search(r"I:\s+(-?[\d.]+) LUFS", err[err.rfind("Summary:"):]).group(1))
    gain = target - measured
    return f"volume={gain:.2f}dB,alimiter=limit={peak_lin}:level=disabled,aresample=48000,aformat=channel_layouts=stereo"


def _pad_audio(audio, offset_s):
    """Tonspur mit Stille davor (damit QA-Lip-Sync Frame-genau vergleichen kann)."""
    import wave
    out = str(OUT / "_qa_audio.wav")
    with wave.open(audio) as w:
        sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
        data = w.readframes(w.getnframes())
    pad = b"\x00" * int(offset_s * sr) * ch * sw
    with wave.open(out, "wb") as w:
        w.setnchannels(ch); w.setsampwidth(sw); w.setframerate(sr); w.writeframes(pad + data)
    return out


TESTS = {"lineup": test_lineup, "ausdruecke": test_ausdruecke, "licht": test_licht, "gehen": test_gehen, "animation": test_animation}
for name in A.tests.split(","):
    print(f"\n== Test: {name}")
    TESTS[name.strip()]()
print("\nFertig. Ergebnisse in", OUT)
