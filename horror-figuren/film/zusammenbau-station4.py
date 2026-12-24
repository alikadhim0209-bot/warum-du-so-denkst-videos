# Setzt station4.mp4 aus einem vollstaendigen Bilderordner zusammen; der Ton kommt unveraendert aus einer vorhandenen Fassung.
# python3 zusammenbau-station4.py <bilderordner> <tonquelle.mp4> <ziel.mp4>
import subprocess as sp, sys, os, tempfile
B, TON, ZIEL = sys.argv[1:4]; N = 14678
for n in range(N): assert os.path.getsize(f'{B}/{n:05d}.jpg') > 6000 or n > 14550, n
T = tempfile.mkdtemp(); COL = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709']
def durch(p, aus): sp.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', f'{B}/%05d.jpg', '-frames:v', str(N), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,hqdn3d=1.2:1.2:3:3,setsar=1', '-c:v', 'libx264', '-preset', 'medium', '-b:v', '1010k', '-maxrate', '5M', '-bufsize', '10M', '-color_range', 'tv', *COL, '-passlogfile', f'{T}/log', '-pass', str(p), '-an', *aus], check=True)
durch(1, ['-f', 'null', '/dev/null']); durch(2, [f'{T}/stumm.mp4'])
sp.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{T}/stumm.mp4', '-i', TON, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', ZIEL], check=True)
