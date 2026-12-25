# sh kurz_alle.sh k1 k2 ...: plant, wenn laenger als 45 s etwas schneller (hoechstens 1.18)
for k in "$@"; do echo $k; done | xargs -P4 -I{} python3 -c "
import subprocess,json,re
import kurz_spec
k='{}'
r=subprocess.run(['python3','kurz_plan.py',k],capture_output=True,text=True);print((r.stdout+r.stderr).strip().splitlines()[-1])"
