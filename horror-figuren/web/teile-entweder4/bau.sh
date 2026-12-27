#!/bin/bash
# setzt szenen-entweder4.js aus den Teilen zusammen
cd "$(dirname "$0")" && { cat [0-9]*.js; echo "}"; } > ../szenen-entweder4.js && node --input-type=module --check < ../szenen-entweder4.js
