"""Zentrale Studio-Standards. Alle Module lesen ihre Werte von hier.

Werte, die aus der Referenz-Analyse stammen, sind mit [REF] markiert
(siehe docs/01_referenz-analyse.md). Alles andere sind Produktionsziele.
"""
from pathlib import Path

STUDIO_VERSION = "0.1.0"
BLENDER_REQUIRED = (5, 2, 0)          # Blender 5.2 LTS (getestet mit 5.2.5)

# --- Pfade -------------------------------------------------------------------
STUDIO_ROOT = Path(__file__).resolve().parent.parent          # .../animationsstudio
LIB_DIR = STUDIO_ROOT / "bibliothek"
CHAR_DIR = LIB_DIR / "figuren"
FACE_DIR = LIB_DIR / "gesichter"
SET_DIR = LIB_DIR / "sets"
SOUND_DIR = LIB_DIR / "sound"
RENDER_DIR = STUDIO_ROOT / "renders"
TOOLS_DIR = STUDIO_ROOT / "tools"

# --- Bildformat ----------------------------------------------------------------
RESOLUTION = (1080, 1920)             # 9:16 hochkant
FPS = 30                              # Standard
FPS_OPTIONS = (30, 60)                # 60 optional (doppelte Renderzeit)
SAFE_AREA = {                          # Anteile der Bildhöhe/-breite, die frei bleiben
    "oben": 0.08,                     # Plattform-UI (Suche, Kanalname)
    "unten": 0.20,                    # Titel/Beschreibung/Buttons von Shorts/TikTok/Reels
    "rechts": 0.12,                   # Like-/Kommentar-Spalte
}

# --- Farbmanagement --------------------------------------------------------------
# "Khronos PBR Neutral" hält Grundfarben (Figuren!) farbtreu und rollt nur Spitzlichter weich ab.
VIEW_TRANSFORM = "Khronos PBR Neutral"
VIEW_TRANSFORM_FALLBACK = "AgX"
LOOK = "None"

# --- Render-Engines ------------------------------------------------------------
ENGINE_PREVIEW = "BLENDER_WORKBENCH"
ENGINE_FINAL = "BLENDER_EEVEE"         # schnell, braucht GPU (PC)
ENGINE_FALLBACK_CPU = "CYCLES"         # läuft überall (Cloud ohne GPU), langsamer
EEVEE_SAMPLES = 64
CYCLES_SAMPLES = 96
MOTION_BLUR_SHUTTER = 0.5             # 180°-Verschluss; [REF] Reißschwenks sind stark verwischt

# --- Figuren-Proportionen [REF geschätzt aus Standbildern] -----------------------
CHAR = {
    "hoehe_m": 1.80,                  # Standardgröße eines Erwachsenen
    "kopf_anteil": 0.25,              # Kopfdurchmesser / Gesamthöhe  [REF ≈ 0,24–0,27]
    "rumpf_anteil": 0.34,             # Rumpfhöhe / Gesamthöhe        [REF ≈ 0,30–0,36]
    "bein_anteil": 0.41,              # Beinlänge / Gesamthöhe         [REF ≈ 0,40–0,45]
    "rumpf_breite_anteil": 0.24,      # Rumpfbreite / Gesamthöhe
    "glied_radius_m": 0.0105,         # Strich-Arme/-Beine            [REF ≈ 1 % der Höhe als Durchmesser]
    "hand_radius_m": 0.022,
    "kontur_m": 0.011,                # Konturstärke (Inverted Hull)   [REF ≈ 0,6–0,8 % der Höhe]
    "flachheit": 0.70,                # 1 = reine Flachfarbe, 0 = voll beleuchtet
}
COLOR_LINE = "#17171F"                # Kontur und Strichglieder [REF fast schwarz, leicht blau]
COLOR_SKIN_DEFAULT = "#F1E4CB"        # Kopf [REF cremeweiß]

# --- Untertitel [REF gemessen] ----------------------------------------------------
CAPTIONS = {
    "woerter_pro_einblendung": (1, 2),      # [REF Ø 1,4–1,7]
    "anzeigedauer_s": (0.35, 0.65),          # [REF Median 0,37–0,63 s]
    "mitte_y_anteil": 0.71,                  # [REF 0,706–0,711 der Bildhöhe]
    "schrift": "Montserrat ExtraBold",       # Ersatz (frei, OFL); Original-Schrift unbekannt
    "groesse_px": 58,                        # bei 1920 px Höhe  [REF Versalhöhe ≈ 2 % der Bildhöhe]
    "farbe": "#FFFFFF", "kontur": "#000000", "kontur_px": 5, "schatten_px": 3,
    "gross_klein": "normal",                 # [REF] keine Versalien
}

# --- Ton -------------------------------------------------------------------------
AUDIO = {
    "samplerate": 48000,
    "ziel_lufs": -14.0,                      # [REF EN-Originale -14,0/-14,1 LUFS]
    "max_true_peak_dbtp": -1.0,
    "musik_unter_stimme_db": 21.0,           # [REF EN: Stimme ≈ 21 dB über Musikbett]
    "sprechtempo_wpm_de": (160, 205),        # [REF DE-Fassungen 159–206 Wörter/Min.]
}

# --- Namenssystem (siehe docs/03_blender-architektur.md) ------------------------------
PREFIX = {
    "figur": "CHR", "rig": "RIG", "geometrie": "GEO", "kontur": "OUT", "material": "MAT",
    "kamera": "CAM", "licht": "LGT", "set": "SET", "objekt": "PRP", "fahrzeug": "VEH",
    "aktion": "ACT", "collection": "COL", "bild": "IMG", "welt": "WLD", "steuerung": "CTRL",
}
