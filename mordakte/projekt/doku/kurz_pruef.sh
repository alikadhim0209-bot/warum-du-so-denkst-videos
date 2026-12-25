# sh kurz_pruef.sh k1 k2 ...: Schwarzbild, Standbild, Lautheit, Kontaktbogen kurz/pruef.jpg
for k in "$@"; do echo $k; done | xargs -P2 -I{} sh -c 'ffmpeg -v error -y -i kurz/{}/{}.mp4 -vf "fps=1/3,scale=120:-1,tile=16x1" -frames:v 1 kurz/{}/f.png; echo {} $(ffmpeg -hide_banner -i kurz/{}/{}.mp4 -vf scale=270:-1,blackdetect=d=0.3:pix_th=0.06,freezedetect=n=0.0005:d=1.5 -af ebur128=framelog=quiet -f null - 2>&1 | grep -oE "black_start:[0-9.]+|freeze_start: [0-9.]+|I: +-[0-9.]+ LUFS")'
python3 -c "
import sys;from PIL import Image
a=[Image.open(f'kurz/{k}/f.png').convert('RGB') for k in sys.argv[1:]];o=Image.new('RGB',(a[0].width,a[0].height*len(a)))
for i,x in enumerate(a):o.paste(x,(0,i*a[0].height))
o.save('kurz/pruef.jpg')" "$@"
