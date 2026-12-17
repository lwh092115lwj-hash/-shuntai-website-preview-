# 3D plate

The film's 3D footage (`assets/plate.mp4`) is a Three.js world rendered offline, frame by frame,
so every frame is deterministic and as heavy as it needs to be (MSAA, depth of field, bloom,
5-sample motion blur).

```bash
cd src && npm install            # three, three-bvh-csg, three-mesh-bvh, esbuild
./bake/build.sh                  # bundle world/ → bake/world.bundle.js
node bake/bake.cjs --stills 3.8,9.5,21.7 --out /tmp/stills          # look at a few frames
node bake/bake.cjs --frames 0-914 --workers 3 --out /tmp/plate       # all 915 frames (PNG)
ffmpeg -framerate 30 -i /tmp/plate/frame_%05d.png -frames:v 780 \
  -c:v libx264 -preset slow -crf 12 -pix_fmt yuv420p -movflags +faststart ../assets/plate.mp4
```

`bake.cjs` needs Playwright with Chromium (`require("playwright")`); software WebGL (SwiftShader) is fine.

| File | Shot |
| --- | --- |
| `world/sceneBearing.js` | S1 red macro, S2 精密制造, S3 montage, S8 360° |
| `world/sceneGrind.js` | S4 打磨 — wheel, ring, sparks |
| `world/sceneMeasure.js` | S5 测量 — probe, roundness trace |
| `world/sceneAssembly.js` | S6 装配 — exploded parts snap together on white |
| `world/sceneWind.js` | S7 转动 — red nose cone to a dusk offshore wind farm |
| `world/sceneHero.js` | S9 精密轴承 — hero, ends face-on at the end-card mark's size (`MARK_PX`) |
| `world/main.js` | shot list, motion-blur windows, render loop |
