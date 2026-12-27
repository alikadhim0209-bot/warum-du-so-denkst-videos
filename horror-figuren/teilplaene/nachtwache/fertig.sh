set -e
S=/tmp/claude-0/s/720148068619/scratchpad; R=/home/user/warum-du-so-denkst-videos/horror-figuren; cd $S/b; ls bilder | wc -l
F="hqdn3d=1.5:1.5:4:4,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"; C="-colorspace bt709 -color_primaries bt709 -color_trc bt709"
ffmpeg -v error -y -framerate 24 -i bilder/%05d.jpg -i mix.wav -vf "$F" $C -c:v libx264 -preset medium -crf 22 -maxrate 5M -bufsize 10M -c:a aac -b:a 320k -shortest -movflags +faststart $S/nachtwache.mp4
V="-c:v libx264 -preset slow -b:v 1380k -maxrate 4M -bufsize 8M -pix_fmt yuv420p"
ffmpeg -v error -y -framerate 24 -i bilder/%05d.jpg -vf "$F" $C $V -pass 1 -passlogfile $S/p2 -an -f null /dev/null
ffmpeg -v error -y -framerate 24 -i bilder/%05d.jpg -i mix.wav -vf "$F" $C $V -pass 2 -passlogfile $S/p2 -c:a aac -b:a 192k -shortest -movflags +faststart $S/t/nachtwache.mp4
cd $R; python3 /tmp/claude-0/s/720148068619/scratchpad/teile-klar.py $S/t/plan.json; ls -la $S/t
