"""Flicken fuer s_film.py: von 59,0 bis 63,8 s faellt der Schatten des Helden nicht mehr auf das Maedchen. Die Sonne der Figuren wandert kurz auf seine andere Seite (nur Figuren, der Boden bleibt).
Aufruf im Ordner mit s_film.py:  ../v45/bin/python licht_maedchen.py   (zweimal aufrufen schadet nicht)"""
s=open('s_film.py').read(); a="        t=st(T); s.t=t; s.cam=stell_kamera(t); D=s.held.D; M=klinge_M(t); D.teil['r'].matrix_world=M\n"; assert s.count(a)==1
n=a+"        az=an_aus(t,58.95,59.35,63.15,63.85); bpy.data.objects['SonneFig'].rotation_euler=(rad(56),0,rad(36-62*az)); bpy.data.objects['SonneGesicht'].rotation_euler=(rad(62),0,rad(24-50*az))\n"
if n not in s: s=s.replace(a,n); open('s_film.py','w').write(s); print('eingebaut')
