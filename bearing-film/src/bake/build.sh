#!/usr/bin/env bash
# Bundle src/world into src/bake/world.bundle.js (needs three, three-bvh-csg, three-mesh-bvh, esbuild).
# NODE_MODULES points at a folder holding those packages (npm i three three-bvh-csg three-mesh-bvh esbuild).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
NM="${NODE_MODULES:-$here/../node_modules}"
NODE_PATH="$NM" "$NM/.bin/esbuild" "$here/../world/main.js" --bundle --format=iife --log-level=warning --outfile="$here/world.bundle.js"
