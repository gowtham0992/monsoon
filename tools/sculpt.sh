#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p .cache/blender/{config,data,scripts,extensions,cache} .cache/tmp
export BLENDER_USER_RESOURCES="$PWD/.cache/blender" BLENDER_USER_CONFIG="$PWD/.cache/blender/config" BLENDER_USER_DATAFILES="$PWD/.cache/blender/data" BLENDER_USER_SCRIPTS="$PWD/.cache/blender/scripts" BLENDER_USER_EXTENSIONS="$PWD/.cache/blender/extensions" XDG_CACHE_HOME="$PWD/.cache/blender/cache" TMPDIR="$PWD/.cache/tmp/"
exec /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P tools/sculpt.py -- "$1"
