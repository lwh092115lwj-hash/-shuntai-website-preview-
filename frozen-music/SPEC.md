# SPEC — 凝固的音乐 / Frozen Music

GOAL:    The viewer leaves feeling that architecture and music are one rhythm, and remembers the last line: 建筑，是凝固的音乐。
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    74 s x 30 = 2220 frames; 120 BPM = 15 frames per beat, 60 frames per bar, 37 bars.
         Bar n starts at (n-1) x 2.0 s. Every cut sits on a beat or half-beat index (rounded from the index, never accumulated).

LOOK:    Medium = architectural orthographic drawing (elevation / plan / section) rendered as flat colour planes under hard sun.
         No gradients except the night sky; no outlines except the pen line; shadows are solid polygons, never blurred.
         plaster  #ECE5D8 (lit wall, the film's ground)   plaster-shade #D6CCBB   shadow #3B302A
         ink      #1E1A17 (all type, the pen line)
         rosa     #E0607E   ochre #E3A73F   terracotta #C4572E   sky #A9CCE0   pool #6FA6C8
         night    #1A2034   window #F2C46A
         ACCENT   vermilion #E8452C: only the dot (pen point / sun / note). One per frame, never on type.
         Display CN: Noto Serif SC 900, chapter glyph 230 px (21% of height), tracking 0.
         Quote CN: Noto Serif SC 500, 76 px, tracking 0.06em.
         Label EN: Archivo 125% width, 500, 28 px, uppercase, tracking 0.38em.
         Grain 3% monochrome, re-seeded every 2 frames. Vignette 0%.

OBJECTS: pen line (4 px ink stroke) and its vermilion dot; Barragán walls (coping line, hard cast shadow);
         colonnade (70 x 620 px columns, 240 px spacing, shadow offset 46 px on back wall);
         columns in plan = circles with capsule shadows; cantilevered stair (230 x 34 px treads, 64 px rise) with parallelogram shadows;
         spiral stair in plan (16 wedge treads around a 90 px eye); round openings with crescent reveal-shadow;
         oculus light shaft (parallelogram beam, elliptical pool); 5-line staff with note heads;
         skyline blocks with window grids; one night facade 16 x 8 windows.

MOTION:  enter = expo.out 0.5–0.9 s; move/camera = power2.inOut; exit / zoom-through = power3.in 0.3–0.45 s;
         constant truck = linear only where speed is the point (colonnade: 480 px/s = one column per beat).
         Titles: per-glyph blur 10 px -> 0 + opacity, 0.12 s, 0.08 s apart; land and hold dead still.
         Builds on the 8th note (0.25 s); layout change on the bar.

SHOTS:
  01  f0–240     (0–8)    LINE. Close-up of the dot at 4.2x pulls out (power3.out 1.8 s) while the dot draws the line (0–1.9); 线/LINE lands 2.0; wall floods rosa down from the line 3.0,
                          sky floods 3.5; walls rise out of the line on 4.0 / 5.0 / 5.5, then the camera trucks; 7.55 whip right (20 px blur), cut mid-whip.
  02  f240–480   (8–16)   RHYTHM. Colonnade trucks at one column per beat, ticks on 8ths; 节奏 per glyph 8.5.
                          12.0 match cut elevation -> plan: columns become circles, shadows sweep 18°->52°.
  03  f480–720   (16–24)  SCALE. 16.0 close on tread 1 (3.2x); tread shadows fall at 28°, the plan stripes' angle; treads extend on each 8th with the rising scale (音阶 = 台阶);
                          20.0 cut to spiral stair in plan, treads light around the eye with the arpeggio; eye becomes the dot.
  04  f720–960   (24–32)  SHAPE montage. One circle holds screen position while its world changes: 8 cuts on beats, then 16 on half-beats,
                          openings scaling 1 -> 2.6; 31.75 sound gap.
  05  f960–1080  (32–36)  LIGHT. Impact. Dark room in section, beam from oculus to pool; 光 lands 32.5; 35.0–36.0 pool grows to fill frame.
  06  f1080–1560 (36–52)  HARMONY. Staff draws 36.0, melody notes land on their pitch; 40.0 notes drop and rise into buildings by pitch;
                          44.0 three-layer parallax truck; 48.0 pull back to the whole city; sun sets into the horizon 50–51.4; night flood 50.7; windows wake; dive into the one dark building 51.5.
  07  f1560–1800 (52–60)  NOCTURNE. One facade, 16 x 8 windows; each melody note lights window (column = 8th index, row = pitch);
                          56.0 punch-in 1.45 on the playhead; 59.5 every window on.
  08  f1800–2040 (60–68)  FINALE. Split screen 2 -> 4 -> 9 panes on the bar, motifs from every chapter; 66.0 half-beat colour swaps;
                          67.4 panes collapse to one horizontal line.
  09  f2040–2220 (68–74)  END. Dot lands on the line on the tonic chord; quote per glyph grey -> ink; Goethe credit 69.6;
                          73.0 line retracts into the dot; last frame = plaster + dot.

SOUND:   Original score (synthesised, see score/), D major, IV–V–iii–vi loop (Gmaj7 A6 F#m7 Bm9), tonic only at 68.0.
         Felt piano, pad, sine bass, soft kick, ticks; impacts 32.0 / 60.0 / 68.0; whooshes on the two whip / zoom seams.

BANNED:  (added after review) an empty frame on a downbeat; a cut from lit to unlit; a punch-in that frames empty sky;
         dark void with floating elements; glow, bloom, particles, lens flare; purple/blue gradients, glass cards;
         cream-paper + serif + italic accent + mono caps labels look; numbered 01/02 labels; corner brackets, HUD readouts;
         everything centred; fade-and-slide-up entrances; titles that drift after landing; three cards in a row;
         a logo in the corner; the accent on more than one object per frame; crossfades between worlds; CSS drop-shadows.

QA:      0.0 (thumbnail: line + dot, never empty) · 2.4 (线 title) · 9.5 (colonnade) · 13.5 (plan) · 17.5 (stairs) · 21.5 (spiral)
         · 25.2 / 29.6 (montage) · 33.5 (光) · 38.5 (staff) · 42.5 (skyline) · 49.5 (city) · 57.5 (facade) · 63 / 65.5 (panes)
         · 70.5 (quote) · 73.9 (last frame).
