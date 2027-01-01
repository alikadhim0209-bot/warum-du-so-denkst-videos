#!/bin/bash
# Zeitplan, Stimmspuren, Lippen und Schritte neu: bash film/anruf110-plan.sh <stimmen-ordner> <build> <groesse: .5 oder 1>
set -e; cd "$(dirname "$0")/.."; V=$1; B=$2; mkdir -p $B
python3 ../was-waehlst-du/buecher/anruf110_plan.py --json $B/plan.json
python3 -c "import json,sys; p=sys.argv[1]; P=json.load(open(p)); P['klein']=float(sys.argv[2]); json.dump(P,open(p,'w'))" $B/plan.json ${3:-.5}
python3 film/anruf110-stimmen.py spuren $V $B; python3 film/laute.py $B; python3 film/lippenpruefe.py $B
