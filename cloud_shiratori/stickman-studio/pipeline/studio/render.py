"""Render-Einstellungen, Gluehen (Compositor) und Ausgabe. Braucht bpy (encode() laeuft auch ohne)."""
import subprocess
from pathlib import Path

from .config import CFG

R = CFG["render"]


def setup(scene, qualitaet="final", fps=None):
    """Setzt die Studio-Standards: 1080x1920, 30 fps, EEVEE, Farbmanagement. qualitaet: 'final' | 'vorschau'."""
    r = scene.render
    r.engine = R["engine"]
    r.resolution_x, r.resolution_y = R["breite"], R["hoehe"]
    r.resolution_percentage = 100 if qualitaet == "final" else R["vorschau_prozent"]
    r.fps, r.fps_base = int(fps or R["fps"]), 1.0
    r.film_transparent = False
    r.use_motion_blur = bool(R["bewegungsunschaerfe"])
    ee = scene.eevee
    ee.taa_render_samples = R["samples_final"] if qualitaet == "final" else R["samples_vorschau"]
    ee.use_shadows = True
    ee.shadow_ray_count, ee.shadow_step_count = (2, 6) if qualitaet == "final" else (1, 3)
    ee.use_raytracing = qualitaet == "final"
    scene.view_settings.view_transform = R["view_transform"]
    scene.view_settings.look = R["look"]
    scene.view_settings.exposure, scene.view_settings.gamma = 0.0, 1.0
    scene.display_settings.display_device = "sRGB"
    img = r.image_settings
    if hasattr(img, "media_type"):
        img.media_type = "IMAGE"
    img.file_format, img.color_mode, img.compression = "PNG", "RGB", 15
    scene["studio_qualitaet"] = qualitaet
    return scene


def add_bloom(scene, threshold=1.0, strength=0.6, size=0.5):
    """Gluehen um alles, was heller als 'threshold' ist (Lampen, Bildschirme, Scheinwerfer)."""
    import bpy
    tree = bpy.data.node_groups.get("CMP_studio") or bpy.data.node_groups.new("CMP_studio", "CompositorNodeTree")
    tree.nodes.clear()
    if not any(getattr(i, "name", "") == "Image" for i in tree.interface.items_tree):
        tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl, gl, out = (tree.nodes.new(t) for t in ("CompositorNodeRLayers", "CompositorNodeGlare", "NodeGroupOutput"))
    for key, val in (("Type", "Bloom"), ("Threshold", threshold), ("Strength", strength), ("Size", size)):
        try:
            gl.inputs[key].default_value = val
        except (KeyError, TypeError, ValueError) as exc:   # Eingang heisst in dieser Blender-Version anders
            print(f"[render] Glare-Eingang '{key}' nicht gesetzt: {exc}")
    tree.links.new(rl.outputs["Image"], gl.inputs["Image"])
    tree.links.new(gl.outputs["Image"], out.inputs["Image"])
    scene.compositing_node_group = tree
    scene.render.use_compositing = True
    return tree


def render_still(scene, path, frame=None):
    import bpy
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    if frame is not None:
        scene.frame_set(frame)
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    return path


def render_frames(scene, out_dir, f0=None, f1=None):
    """Einzelbilder als PNG-Folge (wiederaufnehmbar, verlustfrei). Der Film entsteht danach mit encode()."""
    import bpy
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    scene.frame_start, scene.frame_end = f0 or scene.frame_start, f1 or scene.frame_end
    scene.render.filepath = str(out_dir / "bild_")
    bpy.ops.render.render(animation=True)
    return out_dir


def encode(frames_dir, out_mp4, audio=None, fps=None, crf=None, start_number=1):
    """PNG-Folge (+ Ton) zu MP4: H.264, yuv420p, BT.709-Kennzeichnung, AAC 192 kbit/s."""
    cmd = ["ffmpeg", "-v", "error", "-y", "-framerate", str(fps or R["fps"]), "-start_number", str(start_number),
           "-i", str(Path(frames_dir) / "bild_%04d.png")]
    if audio:
        cmd += ["-i", str(audio)]
    cmd += ["-c:v", "libx264", "-preset", "slow", "-crf", str(crf or R["video_crf"]), "-pix_fmt", "yuv420p",
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart"]
    if audio:
        cmd += ["-c:a", "aac", "-b:a", "192k", "-ar", str(CFG["ton"]["abtastrate"]), "-shortest"]
    cmd.append(str(out_mp4))
    Path(out_mp4).parent.mkdir(parents=True, exist_ok=True)
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg-Fehler: {res.stderr[-600:]}")
    return Path(out_mp4)
