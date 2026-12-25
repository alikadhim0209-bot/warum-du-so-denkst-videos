#!/bin/bash
# once per machine: python3.13 + Blender as a module
set -e
python3 -c "import bpy, scipy, cv2, skimage" 2>/dev/null || pip install -q bpy==5.3.1 scipy opencv-python-headless scikit-image pillow numpy
python3 -c "import bpy, scipy, cv2; print('ok', bpy.app.version_string)"
