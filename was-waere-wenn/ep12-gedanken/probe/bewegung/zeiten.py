#!/usr/bin/env python3
"""Stumme Zeitleiste der Bewegungsprobe (8 s): python3 ep12-gedanken/probe/bewegung/zeiten.py"""
import json, pathlib
o = pathlib.Path(__file__).resolve().parents[3] / 'build/ep12-gedanken/probe/bewegung'; o.mkdir(parents=True, exist_ok=True)
json.dump(dict(total=8.0, fps_env=60, lines=[dict(id='hook.1', ch='hook', n=1, sp='STUMM', text='-', pause=0, t0=0, t1=.1, words=[['stumm', 0, .1]], env=[0] * 12)]), open(o / 'timeline.json', 'w'))
