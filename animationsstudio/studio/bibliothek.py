"""Asset-Bibliothek: Kataloge, Markieren, Speichern, Laden und Fingerabdruecke.

Die zehn Bibliotheken liegen als .blend-Dateien unter animationsstudio/bibliothek/ und erscheinen im
Asset-Browser von Blender, sobald dieser Ordner als Bibliothek eingetragen ist
(Bearbeiten > Einstellungen > Dateipfade > Asset-Bibliotheken) – per Skript: registriere().
"""
import hashlib
import json
import uuid
import bpy
from . import konfig

KATALOGE = ["Figuren", "Gesichter", "Bewegungen", "Objekte", "Fahrzeuge", "Kulissen", "Materialien", "Kamera", "Licht", "Ton"]
DATEIEN = {"Figuren": "figuren/figuren.blend", "Monster": "figuren/monster.blend", "Gesichter": "gesichter/gesichter.json", "Bewegungen": "bewegungen/bewegungen.blend", "Objekte": "objekte/objekte.blend",
           "Fahrzeuge": "fahrzeuge/fahrzeuge.blend", "Kulissen": "kulissen/kulissen.blend", "Materialien": "materialien/materialien.blend",
           "Kamera": "kamera/kamerapresets.json", "Licht": "licht/licht.blend", "Ton": "ton/tonbibliothek.json"}


def katalog_id(name):
    return str(uuid.uuid5(uuid.NAMESPACE_DNS, "animationsstudio/" + name))


def schreibe_kataloge(ordner=None):
    ordner = ordner or konfig.BIBLIOTHEK
    ordner.mkdir(parents=True, exist_ok=True)
    zeilen = ["# This is an Asset Catalog Definition file for Blender.", "#", "# Empty lines and lines starting with `#` will be ignored.",
              "# The first non-ignored line should be the version indicator.", '# Other lines are of the format "UUID:catalog/path/for/assets:simple catalog name"', "", "VERSION 1", ""]
    for k in KATALOGE:
        zeilen.append(f"{katalog_id(k)}:{k}:{k}")
    (ordner / "blender_assets.cats.txt").write_text("\n".join(zeilen) + "\n", encoding="utf-8")


def markiere(block, katalog, beschreibung="", tags=()):
    """Markiert einen Datenblock (Objekt, Sammlung, Material, Aktion, Knotengruppe) als Asset im Katalog."""
    block.asset_mark()
    block.asset_data.catalog_id = katalog_id(katalog)
    block.asset_data.description = beschreibung
    block.asset_data.author = "Animationsstudio"
    for t in tags:
        block.asset_data.tags.new(t, skip_if_exists=True)
    return block


def speichere(katalog, bloecke):
    """Schreibt die Datenbloecke (samt allem, wovon sie abhaengen) in die Bibliotheksdatei des Katalogs."""
    pfad = konfig.BIBLIOTHEK / DATEIEN[katalog]
    pfad.parent.mkdir(parents=True, exist_ok=True)
    bpy.data.libraries.write(str(pfad), set(bloecke), fake_user=True, compress=True)
    return pfad


def lade(katalog, typ, namen, verknuepfen=False):
    """Holt Datenbloecke aus einer Bibliothek. typ: 'collections', 'objects', 'materials', 'actions', 'node_groups'."""
    pfad = konfig.BIBLIOTHEK / DATEIEN[katalog]
    with bpy.data.libraries.load(str(pfad), link=verknuepfen) as (quelle, ziel):
        vorhanden = list(getattr(quelle, typ))
        fehlend = [n for n in namen if n not in vorhanden]
        if fehlend:
            raise KeyError(f"{fehlend} nicht in {pfad.name} (vorhanden: {vorhanden[:20]})")
        setattr(ziel, typ, list(namen))
    geladen = list(getattr(ziel, typ))
    duplikate_aufloesen()
    return geladen


def duplikate_aufloesen():
    """Beim Laden bringt jedes Asset eigene Kopien von Knotengruppen und Materialien mit (Name.001 ...).

    Ohne Bereinigung haetten geladene Teile ihr eigenes Szenenlicht und blieben z. B. bei Nacht taghell.
    Hier werden alle Kopien auf das Original der Szene umgehaengt und geloescht.
    """
    import re
    n = 0
    for sammlung in (bpy.data.node_groups, bpy.data.materials, bpy.data.actions):
        for block in list(sammlung):
            m = re.match(r"^(.*)\.(\d{3})$", block.name)
            if not m:
                continue
            original = sammlung.get(m.group(1))
            if original is not None and original != block:
                block.user_remap(original)
                sammlung.remove(block)
                n += 1
    return n


def registriere(name="Animationsstudio"):
    """Traegt den Bibliotheksordner in die Blender-Einstellungen ein (einmal pro Rechner)."""
    libs = bpy.context.preferences.filepaths.asset_libraries
    for l in libs:
        if l.path.rstrip("/") == str(konfig.BIBLIOTHEK):
            return l
    l = libs.new(name=name, directory=str(konfig.BIBLIOTHEK))
    return l


def fingerabdruck(objekte):
    """Kurzer Hash ueber Form und Farbe einer Figur / eines Gegenstands. Aendert sich das Aussehen, aendert sich der Hash."""
    h = hashlib.sha256()
    for o in sorted(objekte, key=lambda o: o.name):
        if o.type != "MESH":
            continue
        h.update(o.name.split(".", 1)[-1].encode())
        for v in o.data.vertices:
            h.update(("%.4f,%.4f,%.4f;" % tuple(v.co)).encode())
        for m in o.data.materials:
            h.update(str(m.get("stil_hex", m.name) if m else "-").encode())
    return h.hexdigest()[:16]


def schreibe_manifest(eintraege):
    pfad = konfig.BIBLIOTHEK / "manifest.json"
    alt = json.loads(pfad.read_text(encoding="utf-8")) if pfad.exists() else {}
    alt.update(eintraege)
    pfad.write_text(json.dumps(alt, indent=1, ensure_ascii=False), encoding="utf-8")
    return pfad


def lies_manifest():
    pfad = konfig.BIBLIOTHEK / "manifest.json"
    return json.loads(pfad.read_text(encoding="utf-8")) if pfad.exists() else {}
