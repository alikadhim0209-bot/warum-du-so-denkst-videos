"""Setzt Text und aktuellen Code zu CODE_ANLEITUNG.md und .pdf zusammen. Aufruf: python vorlagen/baue_anleitung.py
Paket-Fassung: Pfade relativ zum Paket-Ordner code/. Ausgabe nach $ANIME_AUSGABE (Standard code/ausgabe). Braucht: pip install markdown, Chromium/Chrome/Edge."""
import subprocess, html, re, shutil, os
from pathlib import Path
import markdown
A = Path(__file__).resolve().parent.parent; F = A / "flach2d"; M = A / "muster"; S = A / "anime_studio/studio"
Z = Path(os.environ.get("ANIME_AUSGABE", A / "ausgabe")); Z.mkdir(parents=True, exist_ok=True)
L = [F / n for n in ("form2d.js", "stile.js", "tusche2d.js", "tusche_plus.js", "figur_muster.js", "welt_hafen.js")] + [M / n for n in ("film.js", "probe.js", "ausgabe2x.js", "index.html", "blatt.py", "pruef_skelett.mjs")] + [S / "figuren.py", S / "bewegung.py"]
t = (A / "vorlagen/code_anleitung_text.md").read_text(encoding="utf-8")
t += "\n\n# Teil B – Der vollständige Code\n\nStand der Dateien beim Erstellen. Maßgeblich sind die Dateien selbst.\n"
for i, p in enumerate(L, 1):
    art = {".js": "js", ".mjs": "js", ".py": "python", ".html": "html"}[p.suffix]
    t += f"\n## B{i}. {p.name}\n\n`{p.relative_to(A).as_posix()}`\n\n```{art}\n{p.read_text(encoding='utf-8').rstrip()}\n```\n"
(Z / "CODE_ANLEITUNG.md").write_text(t, encoding="utf-8")
css = "@page{size:A4;margin:14mm}body{font:10.5pt/1.5 Segoe UI,sans-serif;color:#1c1b20}h1{font-size:20pt;border-bottom:3px solid #3d8a72;page-break-before:always}h1:first-child{page-break-before:auto}h2{font-size:14pt;color:#215546;margin-top:18pt;page-break-after:avoid}h3{page-break-after:avoid}table{border-collapse:collapse;width:100%;margin:8pt 0}td,th{border:1px solid #cfc9bb;padding:4pt 6pt;text-align:left;vertical-align:top}th{background:#efe9da}tr{page-break-inside:avoid}pre{background:#f5f2ea;border-left:3px solid #3d8a72;padding:6pt;font:7.4pt/1.35 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere}code{font-family:Consolas,monospace;font-size:.92em}img{max-width:46%;margin-right:2%}"
k = markdown.markdown(t, extensions=["tables", "fenced_code", "sane_lists"])
b = Z / "film_v4_bild.png"   # optional: ein Bild aus dem Muster-Film (node render/render.mjs muster --bild 60 --param o=film --aus ausgabe/film_v4_bild.png)
if b.exists(): k = k.replace("</h1>", f'</h1><p><img src="{b.as_uri()}"></p>', 1)
h = Z / "_anleitung.html"; h.write_text(f"<!DOCTYPE html><html lang=de><meta charset=utf-8><title>Code-Anleitung</title><style>{css}</style><body>{k}", encoding="utf-8")
kand = [os.environ.get("CHROME_PFAD")] + [shutil.which(n) for n in ("chromium", "chromium-browser", "google-chrome", "google-chrome-stable", "microsoft-edge", "msedge", "chrome")] + [str(Path(w) / s) for w in (os.environ.get("ProgramFiles(x86)"), os.environ.get("ProgramFiles")) if w for s in ("Microsoft/Edge/Application/msedge.exe", "Google/Chrome/Application/chrome.exe")]
edge = next(p for p in kand if p and Path(p).exists())
subprocess.run([edge, "--headless=new", "--no-sandbox", "--no-pdf-header-footer", f"--print-to-pdf={Z / 'CODE_ANLEITUNG.pdf'}", h.as_uri()], check=True, capture_output=True); h.unlink()
print("fertig", len(t.splitlines()), "Zeilen")
