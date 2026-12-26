#!/bin/bash
# Holt die Geräusche aus ton/sfx_archiv (Opus, klein genug fürs Repository) als WAV nach ton/sfx, wenn sie dort fehlen.
cd "$(dirname "$0")/.." && mkdir -p ton/sfx && for f in ton/sfx_archiv/*.opus; do z="ton/sfx/$(basename "$f" .opus).wav"; [ -f "$z" ] || ffmpeg -v error -i "$f" -ar 48000 -c:a pcm_s24le "$z"; done
