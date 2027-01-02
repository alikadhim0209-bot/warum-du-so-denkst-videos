#!/bin/bash
# bash vergleich.sh <alter-film.mp4> <ordner mit f0.png ...> : baut clip-bloodshot.mp4 und vergleich.mp4 (links bisher, rechts Bloodshot), stumm
set -e; cd "$(dirname "$0")"; F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf; T="fontfile=$F:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=12:x=(w-tw)/2:y=28"
ffmpeg -v error -y -framerate 30 -i "$2/f%d.png" -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -movflags +faststart clip-bloodshot.mp4
# links: Einstellung 3 (4,6 s), dann 6 (2,7 s), dann 0,7 s aus 13. Nichts gedehnt, kein Standbild.
ffmpeg -v error -y -i "$1" -i clip-bloodshot.mp4 -filter_complex "[0]split=3[a][b][c];[a]trim=5.3:9.9,setpts=PTS-STARTPTS[a1];[b]trim=21.5:24.2,setpts=PTS-STARTPTS[b1];[c]trim=52.6:53.3,setpts=PTS-STARTPTS[c1];[a1][b1][c1]concat=n=3,fps=30,scale=720:1280:flags=lanczos,drawtext=$T:text='bisher'[l];[1]scale=720:1280,drawtext=$T:text='Bloodshot'[r];[l][r]hstack=shortest=1" -an -c:v libx264 -crf 19 -preset slow -pix_fmt yuv420p -movflags +faststart vergleich.mp4
ffprobe -v error -show_entries stream=width,height,nb_frames,duration -of csv vergleich.mp4; du -h *.mp4
