#!/usr/bin/env bash
# Blender als Python-Modul (bpy) einrichten, ~1 min. Danach: /tmp/bl/bin/python
set -euo pipefail
[ -x /tmp/bl/bin/python ] || python3 -m venv /tmp/bl
/tmp/bl/bin/python -c "import bpy, fontTools, PIL, brotli" 2>/dev/null || /tmp/bl/bin/pip install -q bpy==5.3.1 pillow fonttools brotli
/tmp/bl/bin/python -c "import bpy, fontTools, PIL, brotli; print('3D bereit: Blender', bpy.app.version_string)"; nproc | sed 's/$/ Kerne/'
