#!/usr/bin/env python3
"""python3 engine/randbild.py <vorgaenger.mp4> <kapitel.mp4>
Ersetzt Bild 0 des Kapitels durch das letzte Bild des Vorgaengers. Noetig, wenn der Kapitelanfang zwischen zwei Bildern
liegt und der Vorgaenger spaeter neu gerendert wurde. Nur die erste Bildgruppe wird neu geschrieben, der Rest kopiert."""
import os, subprocess, sys, tempfile
vor, kap = sys.argv[1:3]
run = lambda *a: subprocess.run(a, check=True, capture_output=True, text=True).stdout
md5 = lambda f: [l.split(',')[-1].strip() for l in run('ffmpeg', '-v', 'error', '-i', f, '-map', '0:v', '-f', 'framemd5', '-').splitlines() if l and l[0] != '#']
key = [round(float(l.split(',')[0]) * 30) for l in run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', kap).split() if 'K' in l]
g = key[1]; alt = md5(kap); nv = len(md5(vor))
with tempfile.TemporaryDirectory(dir=os.path.dirname(os.path.abspath(kap))) as T:
    run('ffmpeg', '-v', 'error', '-i', kap, '-c', 'copy', '-an', '-f', 'segment', '-segment_frames', str(g), '-reset_timestamps', '1', f'{T}/s%d.mp4')
    run('ffmpeg', '-v', 'error', '-i', vor, '-vf', f"select='eq(n,{nv - 1})'", '-frames:v', '1', f'{T}/b.png')
    run('ffmpeg', '-v', 'error', '-i', f'{T}/s0.mp4', '-i', f'{T}/b.png', '-filter_complex', "[1]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[b];[0][b]overlay=enable='eq(n,0)':format=yuv420[o]",
        '-map', '[o]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-g', '60', '-video_track_timescale', '15360', f'{T}/n0.mp4')
    open(f'{T}/l.txt', 'w').write("file 'n0.mp4'\nfile 's1.mp4'\n")
    run('ffmpeg', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{T}/l.txt', '-c', 'copy', '-movflags', '+faststart', f'{T}/neu.mp4')
    neu = md5(f'{T}/neu.mp4')
    assert len(neu) == len(alt) and neu[g:] == alt[g:], ('passt nicht', len(neu), len(alt)); os.replace(f'{T}/neu.mp4', kap)
print(os.path.basename(kap), 'Bild 0 ersetzt,', len(neu), 'Bilder, ab Bild', g, 'unveraendert')
