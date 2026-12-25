# sh kurz_hoch.sh k1 k2 ... : fertige Shorts ins Repo, hochladen, URL pruefen, posts.json mit URL -> kurz/urls.txt
R=/home/user/warum-du-so-denkst-videos; D=/home/user/doku/kurz; cd $R || exit 1
for k in "$@"; do [ -f $D/$k/$k.mp4 ] && ln -f $D/$k/$k.mp4 mordakte/shorts4/$k.mp4; done
git add mordakte/shorts4 && git commit -q -m "Neue eigene Shorts: $*

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01DQ8sE7CPHun3FDGniDxe5a"
git push -q origin ccr-327ac3c4-txirh5 || exit 1
c=$(git rev-parse HEAD)
for k in "$@"; do u=https://media.githubusercontent.com/media/alikadhim0209-bot/warum-du-so-denkst-videos/$c/mordakte/shorts4/$k.mp4
 s=$(curl -sIL $u | tr -d '\r' | awk 'tolower($1)=="content-length:"{l=$2} END{print l}'); echo "$k $s $(stat -c %s mordakte/shorts4/$k.mp4) $u" | tee -a $D/urls.txt; done
find .git/lfs/objects -type f -size +1M -mmin +1 -delete 2>/dev/null; true
