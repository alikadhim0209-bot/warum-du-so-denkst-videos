"""Render- und Ausgabe-Presets (9:16, 30/60 fps), Farbmanagement und Compositing-Look."""
import bpy

from . import config


def setup_scene(scene=None, fps=config.FPS, engine="EEVEE", quality="final", frame_start=1, frame_end=None):
    """Setzt alle technischen Standards. engine: EEVEE | CYCLES | WORKBENCH. quality: final | preview."""
    sc = scene or bpy.context.scene
    if fps not in config.FPS_OPTIONS:
        raise ValueError(f"fps muss eines von {config.FPS_OPTIONS} sein")
    r = sc.render
    r.resolution_x, r.resolution_y = config.RESOLUTION
    r.resolution_percentage = 100 if quality == "final" else 50
    r.fps, r.fps_base = fps, 1.0
    sc.frame_start = frame_start
    if frame_end:
        sc.frame_end = frame_end
    r.use_motion_blur = quality == "final"
    r.motion_blur_shutter = config.MOTION_BLUR_SHUTTER
    r.film_transparent = False
    r.use_stamp = False
    r.use_persistent_data = True
    eng = {"EEVEE": config.ENGINE_FINAL, "CYCLES": config.ENGINE_FALLBACK_CPU, "WORKBENCH": config.ENGINE_PREVIEW}[engine]
    r.engine = eng
    if eng == "BLENDER_EEVEE":
        e = sc.eevee
        e.taa_render_samples = config.EEVEE_SAMPLES if quality == "final" else 16
        e.use_shadows = True
        if hasattr(e, "use_raytracing"):
            e.use_raytracing = quality == "final"
        if hasattr(e, "use_fast_gi"):
            e.use_fast_gi = True
    elif eng == "CYCLES":
        c = sc.cycles
        c.samples = config.CYCLES_SAMPLES if quality == "final" else 24
        c.use_denoising = True
        c.use_adaptive_sampling = True
        c.max_bounces = 6 if quality == "final" else 3
        if quality != "final":                        # schnelle CPU-Vorschau
            c.diffuse_bounces, c.glossy_bounces, c.volume_bounces = 2, 2, 0
        c.caustics_reflective = c.caustics_refractive = False
        c.device = "GPU" if _has_gpu() else "CPU"
    # Farbmanagement
    vs = sc.view_settings
    try:
        vs.view_transform = config.VIEW_TRANSFORM
    except TypeError:
        vs.view_transform = config.VIEW_TRANSFORM_FALLBACK
    vs.look = "None"
    vs.exposure = 0.0
    vs.gamma = 1.0
    sc.display_settings.display_device = "sRGB"
    sc.sequencer_colorspace_settings.name = "sRGB"
    sc["studio_version"] = config.STUDIO_VERSION
    return sc


def _has_gpu():
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for t in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
            try:
                prefs.compute_device_type = t
                prefs.get_devices()
                if any(d.type != "CPU" for d in prefs.devices):
                    for d in prefs.devices:
                        d.use = True
                    return True
            except TypeError:
                continue
    except Exception:
        pass
    return False


def output_frames(scene, folder):
    """Einzelbilder (PNG, verlustfrei) – Standard für die Produktion (Abbruch-sicher)."""
    s = scene.render.image_settings
    if hasattr(s, "media_type"):
        s.media_type = "IMAGE"
    s.file_format = "PNG"; s.color_mode = "RGB"; s.color_depth = "8"; s.compression = 15
    scene.render.filepath = str(folder).rstrip("/") + "/f_"


def output_mp4(scene, path, crf="HIGH"):
    """Direkt als MP4 (H.264 + AAC) – nur für schnelle Vorschauen."""
    s = scene.render.image_settings
    if hasattr(s, "media_type"):
        s.media_type = "VIDEO"
    s.file_format = "FFMPEG"
    f = scene.render.ffmpeg
    f.format = "MPEG4"; f.codec = "H264"; f.constant_rate_factor = crf
    f.ffmpeg_preset = "GOOD"; f.gopsize = scene.render.fps
    f.audio_codec = "AAC"; f.audio_bitrate = 192; f.audio_mixrate = config.AUDIO["samplerate"]; f.audio_channels = "STEREO"
    scene.render.filepath = str(path)


def compositor_look(scene, bloom=0.25, bloom_threshold=0.9, vignette=0.22, saturation=1.06, contrast=4.0):
    """Look [REF]: satte Farben, leichtes Glühen heller Stellen, dezente Vignette.
    Werte pro Einstellung änderbar; 0 schaltet den Effekt ab."""
    ng = bpy.data.node_groups.get("NG_Studio_Look") or bpy.data.node_groups.new("NG_Studio_Look", "CompositorNodeTree")
    ng.nodes.clear()
    if not ng.interface.items_tree:
        ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    N, L = ng.nodes, ng.links
    rl = N.new("CompositorNodeRLayers"); rl.location = (-900, 0)
    img = rl.outputs["Image"]
    if bloom > 0:
        g = N.new("CompositorNodeGlare"); g.location = (-650, 0)
        g.inputs["Type"].default_value = "Bloom"
        g.inputs["Threshold"].default_value = bloom_threshold
        g.inputs["Strength"].default_value = bloom
        g.inputs["Size"].default_value = 0.55
        L.new(img, g.inputs["Image"]); img = g.outputs["Image"]
    hs = N.new("CompositorNodeHueSat"); hs.location = (-400, 0)
    hs.inputs["Saturation"].default_value = saturation
    L.new(img, hs.inputs["Image"]); img = hs.outputs["Image"]
    bc = N.new("CompositorNodeBrightContrast"); bc.location = (-200, 0)
    bc.inputs["Contrast"].default_value = contrast
    L.new(img, bc.inputs["Image"]); img = bc.outputs["Image"]
    if vignette > 0:
        em = N.new("CompositorNodeEllipseMask"); em.location = (-400, -300)
        em.inputs["Size"].default_value = (0.95, 0.80)
        bl = N.new("CompositorNodeBlur"); bl.location = (-200, -300)
        bl.inputs["Size"].default_value = (220, 220)
        L.new(em.outputs[0], bl.inputs["Image"])
        mix = N.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.location = (50, 0)
        fac = [s for s in mix.inputs if s.name == "Factor" and getattr(s, "enabled", True)][0]
        a = [s for s in mix.inputs if s.name == "A" and s.type == "RGBA"][0]
        b = [s for s in mix.inputs if s.name == "B" and s.type == "RGBA"][0]
        fac.default_value = vignette
        L.new(img, a); L.new(bl.outputs["Image"], b)
        img = [s for s in mix.outputs if s.name == "Result" and s.type == "RGBA"][0]
    go = N.new("NodeGroupOutput"); go.location = (300, 0)
    L.new(img, go.inputs[0])
    scene.compositing_node_group = ng
    scene.render.use_compositing = True
    if hasattr(scene.render, "compositor_device"):
        # CPU-Compositor läuft überall (auch Cloud ohne GPU); auf dem PC ggf. "GPU" setzen
        scene.render.compositor_device = "CPU"
    return ng
