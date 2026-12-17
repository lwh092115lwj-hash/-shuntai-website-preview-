# REVIEW — 精密轴承「只为这一圈」 (30.5 s, 1920×1080, 30 fps)

Delivered render: `renders/bearing-film.mp4` (not in git; re-render with `npm run render` or
`hyperframes render --quality delivery --video-frame-format png`).

## Creative calls

- **Remake, not a copy.** Same arc as the reference (red dot → 精密制造 → 打磨 → 测量 → 装配 → 转动 → 360° →
  精密轴承 / 从一颗钢珠，到一座风场 → 只为这一圈), the AI-chat opener removed. Every shot is new 3D:
  a procedurally modelled 6208-proportion bearing (9 balls, brass crown cage, one red ceramic ball),
  rendered offline with MSAA, depth of field, bloom only on sparks/spec hits, and 3–5-sample motion blur.
- **One red dot carries the film**: the red ball (macro open) → the probe's ruby → the red ball we dive
  into → the turbine's red nose cone → the red ball drawing the 360° circle → the red dot after every
  title → the end-card ring drawn by one red line, each ball lighting as the line reaches it.
- **Match cut into the end card**: the hero bearing turns face-on and shrinks to exactly the mark's
  size and position (centre 960, 481; Ø236 px), so the mark is "drawn over" the real bearing on the hit.
- **Each title enters differently**: focus-pull + light sweep (精密制造), thrown in from both edges
  (打磨), hard cut-on like a reading with a blinking dot (测量), halves rushing in with the parts and
  stopping on the snap (装配, dark ink on white), characters turning about their axis (转动),
  a counter synced to the ball's orbit (360°), left-to-right wipe (精密轴承).
- **Music** enters 3 bars before the track's drop so the drop lands on the first montage cut (6.00),
  and is cut on the bar at 26.00 under the final impact; the impact's tail carries the end card.

## Measured

- `hyperframes check`: 0 errors, 0 warnings (lint, runtime, layout, motion, contrast, craft, audio).
  Kept on purpose: the fade to black 29.9→30.5 covers the end card (`data-layout-allow-occlusion`).
- Audio of the render: −15.2 LUFS integrated, true peak −1.1 dBTP, no clipping. The drop at 6.0 jumps
  ~10 dB; the snap (15.03) peaks −5.8 dB over a −15.8 dB bed; the final hit lands at 26.04.
  **The sound was measured, not heard.**
- Plate: 915 frames baked, every PNG verified; the end bearing lands at (960, 478), 3 px off the mark.

## Looked at only

Beat, seam and phone sheets (`snapshot --review`) and frames pulled from the final MP4.

## Weakest shots / with more time

- **6.5–7.0 (montage b) and 21.0 (360°)**: the face-on softbox that makes flat ring faces read as polished
  steel also blooms a little at its peak — a touch hazy. A narrower softbox (or lower `environmentIntensity`
  in those two shots) would keep the faces crisp.
- **17.3**: the sun flare beside the nose cone is bright; it reads as a dusk sun but could be smaller.
- The 360° counter's pop at 21.6 is quiet under the music (onset strength 0.28) — fine as a detail, but it
  could be a 2–3 dB hotter if the landing should be felt.
- English lines are 28 px (the phone floor); at 360 px wide they are a texture, not reading text, by design.

## Not built

Storylines considered but not built: a single unbroken camera move ("one take" through the factory);
a data-led cut with real tolerance numbers. Markings such as "6208 · P4 · C3" are illustrative, and the
end mark is a simple bearing glyph — swap in the real brand mark and name before publishing.
