"""figur_rc - Figur-Baukasten im Look der sechs Original-Videos (Eddie, Zahlen, Speer, Teleport, Rubbel, Zeitlupe).
Siehe README.md. Importieren NUR in Blender (braucht bpy): from studio.figur_rc import koerper, figuren, licht, effekte, gang."""


def neue_figur(*args, **kwargs):
    """Neue Figur im Stil der Originale (Stil-Bibel stil.json) - siehe generator.py. Braucht bpy."""
    from .generator import neue_figur as _nf
    return _nf(*args, **kwargs)


def spec_bauen(*args, **kwargs):
    """Nur das Spec-dict (reines Python)."""
    from .generator import spec_bauen as _sb
    return _sb(*args, **kwargs)
