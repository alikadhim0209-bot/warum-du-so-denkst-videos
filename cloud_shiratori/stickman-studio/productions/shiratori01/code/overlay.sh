#!/bin/bash
# shiratori01: Untertitel v7 (Wort fuer Wort, weiss, Schluesselwoerter #C8102E aus daten/rot_woerter.txt) -> ausgabe/ut_v7.mov
cd "$(dirname "$0")/.."
python -X utf8 C:/Users/Alika/stickman-studio/pipeline/studio/stil_3d_plastisch/overlay_v7.py . "$@"
