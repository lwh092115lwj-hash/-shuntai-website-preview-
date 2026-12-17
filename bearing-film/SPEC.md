# SPEC — 精密轴承品牌片「只为这一圈」(remake of the reference, AI-chat opener removed)

GOAL:    The viewer follows one red dot from a single steel ball, through grinding, measuring and
         assembly, out to a turning wind farm, and leaves remembering 「只为这一圈」.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps. 3D plate baked from Three.js (src/world) to
         assets/plate.mp4; titles, end card and audio live in HyperFrames (editable).
TIME:    30.5 s x 30 = 915 frames. Music 120 BPM, 15 frames a beat, 60 frames a bar.
         Drop (track 53.59 s) lands at film 6.00 s; bar lines at 6, 8, 10 ... 26.
         Music cuts at 26.00 under the final impact; impact tail carries the end card.

LOOK:    Medium = macro product cinematography of machined steel.
         Ground: graphite #08080A gradient sweeps (never a flat void), white cyc #EDEDEB for
         assembly, dusk sea for the wind farm, oxblood #2A0308→#060102 for the hero.
         Ink #F2F2F0. Accent red #E10A23 — only the red ball, the probe ruby, the turbine nose,
         aviation lights, the trailing dot of each title, the logo.
         Steel: metalness 1, roughness 0.12–0.22 with concentric turning marks; balls roughness
         0.04; brass cage #D9A85B roughness 0.28; red ball = glossy ceramic, clearcoat 1.
         Light: warm key strip upper-left, cool rim strip right; environment rotates
         0.3–0.6 rad/s so highlights sweep across a still object.
         Post: AgX tone map, bloom only above luminance 0.92 (sparks, spec hits), grain 3%,
         vignette 12%, DOF on macro shots (aperture tuned per shot).
         Type: chapter verbs Noto Sans SC Black, tracking 0.06em, ink, one red dot (0.16 em)
         after the last character — 2-char verbs 160–176 px, 4-char titles 144–150 px;
         English line Inter 400 28 px tracking 0.42em at 62% ink; tagline Noto Serif SC
         SemiBold 38 px; end line Noto Sans SC Bold 60 px tracking 0.32em.
         Mark: outer ring r110/16 px, inner ring r67/16 px, 9 dots r8.2 on r88.5, centre
         (960, 481) — the plate's bearing lands on it at 26.0 (MARK_PX 236 in sceneHero.js).

OBJECTS: deep-groove ball bearing 6208 proportions (outer Ø80, bore Ø40, width 18, 9 balls,
         crown cage), one ball red; grinding wheel (dark abrasive, coarse grain), sparks
         (hot white → orange → red, gravity, streaked); CMM probe (steel shank, red ruby tip);
         roundness trace (thin red polar line, micron wiggles); offshore wind turbines (white
         tower, nacelle, 3 blades, red nose cone, red aviation lights) on a dusk sea.

MOTION:  arrivals expo.out 0.5–0.7 s; camera moves power2.inOut; zoom-through power3.in;
         titles land then hold dead still; exits 0.2 s blur-out. Hits are 0-frame sets on
         the beat. Every shot has one hero move (camera or object), secondary moves 50–70%.

SHOTS (film seconds):
  S1  0.00–2.60  Macro on the red ball, strip highlight sweeping. 1.9→2.6 camera pulls back
                 (power3.in) revealing the ball inside a bearing.            sound: build
  S2  2.60–6.00  Bearing 3/4 right of frame, cropped, rotating; 「精密制造」 left, per-char
                 metallic blur-in at 3.2, PRECISION MANUFACTURING 3.6. Riser into 6.0.
  S3  6.00–8.00  DROP. 4 macro cuts on beats: raceway sweep / ball row / cage orbit /
                 etched ring face.
  S4  8.00–11.00 「打磨」GRINDING. Ring on spindle, grinding wheel contact, spark fan toward
                 lens. Chars converge from both edges (0.35 s, motion blur).
  S5 11.00–14.00 「测量」MEASURING. Red-ruby probe descends, touches raceway at 11.70;
                 red roundness trace draws 360° (11.7→13.4). Per-char cut-on.
  S6 14.00–17.00 「装配」ASSEMBLY. White cyc. Exploded parts on axis rush together, snap at
                 15.00 (beat), red ball last. Dark ink title. Ends pushing into red ball.
  S7 17.00–20.00 「转动」IN MOTION. Red fills frame → red turbine nose cone → pull back to
                 a dusk offshore wind farm, red aviation lights. Chars rotate in.
  S8 20.00–22.00 360°. Top-down bearing, red ball orbits leaving a red arc that closes the
                 circle; counter 0→360° lands on 21.6.
  S9 22.00–26.00 「精密轴承」+「从一颗钢珠，到一座风场」. Hero bearing, oxblood studio,
                 light sweep; bearing turns face-on by 25.8.
  S10 26.00–30.50 END. Impact; the face-on bearing is left as a ghost and one red line goes
                 round it (26.08→27.03), each ball lighting as the line reaches it; inner ring
                 closes; 「只为这一圈」 per character from 27.45; fade to black 29.9→30.5.

BANNED:  dark void with small floating objects; glow/bloom on anything but sparks and
         specular hits; decorative particles; purple/blue gradients; glass cards; HUD
         brackets and corner labels; everything centred; every title fading and sliding up;
         titles that drift after landing; logo docked in a corner; AI-chat/prompt-box opener.

QA:      0.0 (thumbnail = red ball, not black), 2.3 (pull-back mid), 3.8 (title + bearing),
         6.1/6.6/7.1/7.6 (montage), 9.5 (sparks), 12.5 (probe + trace), 14.6 / 15.1 (snap),
         17.3 (red→hub), 18.8 (wind farm), 21.7 (360°), 24.0 (hero copy), 27.0 / 29.5 (end).
