#!/bin/bash
# Richtet das Messprogramm fuer Laute ein (Montreal Forced Aligner + deutsches Modell, rund 2 GB, etwa 2 Minuten). Aufruf: bash laute-einrichten.sh [ordner, sonst /tmp/mfa]; danach laute.py mit MFA_ORDNER=<ordner>
set -e; Z=${1:-/tmp/mfa}; mkdir -p $Z/dl; cd $Z; C=https://conda.anaconda.org/conda-forge/linux-64; M=https://github.com/MontrealCorpusTools/mfa-models/releases/download
[ -f /root/.ccr/ca-bundle.crt ] && export SSL_CERT_FILE=/root/.ccr/ca-bundle.crt
curl -sfL -o dl/german_mfa.zip $M/acoustic-german_mfa-v3.0.0/german_mfa.zip & curl -sfL -o dl/german_mfa.dict $M/dictionary-german_mfa-v3.0.0/german_mfa.dict & curl -sfL -o dl/g2p.zip $M/g2p-german_mfa-v3.0.0/german_mfa.zip &
curl -sfL -o mm.tar.bz2 $C/micromamba-2.10.0-1.tar.bz2; tar xjf mm.tar.bz2 bin/micromamba; rm mm.tar.bz2
MAMBA_ROOT_PREFIX=$Z/root ./bin/micromamba create -y -q -n mfa -c conda-forge python=3.11 montreal-forced-aligner; rm -rf $Z/root/pkgs; wait; ls $Z/dl; $Z/root/envs/mfa/bin/python -c "import montreal_forced_aligner; print('fertig')"
