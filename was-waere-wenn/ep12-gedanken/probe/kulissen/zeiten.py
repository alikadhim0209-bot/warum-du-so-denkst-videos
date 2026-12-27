#!/usr/bin/env python3
"""Stumme Zeitleiste fuer die Kulissenbilder: python3 ep12-gedanken/probe/kulissen/zeiten.py"""
import json, pathlib
o = pathlib.Path(__file__).resolve().parents[3] / 'build/ep12-gedanken/probe/kulissen'; o.mkdir(parents=True, exist_ok=True)
json.dump(dict(total=8.0, fps_env=60, lines=[dict(id=f'kulissen.{i+1}', ch='kulissen', n=i + 1, sp='STUMM', text='-', pause=0, t0=i * 2 + .12, t1=i * 2 + .2, words=[['stumm', i * 2 + .12, i * 2 + .2]], env=[0] * 12) for i in range(4)]), open(o / 'timeline.json', 'w'))
