# REVIEW — 凝固的音乐 / Frozen Music

## Creative calls

- Built storyline A ("Frozen Music"): every architectural element is shown as a musical one, and the edit itself follows the score.
  Not built: B "One Day" (a single courtyard from dawn to night) and C "Endless Window" (one continuous zoom). Both are in `STORYLINES.md`.
- Every image is drawn, not sourced. Stock-media APIs (Wikimedia, Openverse) were rate-limited from this machine, so the film uses one
  drawn medium: orthographic architectural drawings (elevation, plan, section) in flat Barragán colour, lit by a hard sun.
- The score is original, synthesised in `score/compose.py` on the same 120 BPM grid as the picture. Picture is generated from the
  score's note events (`score/events.json`):
  - stair treads land on the rising scale (音阶 = 台阶);
  - the staff notes are the chorus melody, and each building is one note: x = time, width = duration, height = pitch;
  - the night facade lights one window per note (column = 8th note, row = pitch).
- Editing forms used: a whip pan (8.0), match cuts from elevation to plan (12.0) and stripe to stair (16.0), a dive into a spiral's eye
  into a shape match-cut montage (24–32), a sound gap before the light (31.75), object-becomes-world (light pool to plaster, 35–36),
  a playhead camera (39–50), a zoom through a window (51.5), a punch-in (56.0), a split-screen recap that steps 2 → 4 → 9 panes
  on the bar, then a fold into one line (67.4). The ending rhymes with the opening: one line, one dot.

## Measured

- `hyperframes check`: 0 errors. Runtime, layout, contrast, craft and audio checks are clean. 11 lint warnings kept on purpose:
  - same still used in several finale panes;
  - montage has 24 timed shots;
  - harmony file size.
- Score: −15 LUFS integrated, true peak ≤ −1.5 dBFS before the render. Section loudness runs from about −22 dB RMS (intro) to −13.5 dB (chorus).
- Every cut sits on a beat index (15 frames per beat).
- Snapshot review: contact sheets, 8 seam strips and the phone sheet. Fixes made after review:
  - blank finale downbeat (P0);
  - sparse opening frame, now a close-up pull-out (P1);
  - weak stripe-to-stair match, shadows now at the same 28° (P1);
  - city zoom cutting from lit windows to a dark facade (P1);
  - empty half-frame in the nocturne punch-in (P1);
  - title remnant at 4.0, colliding outro lines (P2).

## Not checked

- The sound was measured (loudness, spectrum, peaks), never heard. The synthesised felt piano and pad are the least certain part of the film.
- Only sampled frames were reviewed. Motion between samples was judged from range snapshots, not watched in real time.

## Weakest shot, and what I'd do with more time

- 8–12 s, colonnade: it is right but plain, and the beam above it is featureless. With more time I'd add a second depth layer
  (a far colonnade at half speed) and let the sun's shadow sweep the floor.
- The finale panes are stills with slow drift. Live re-renders of each scene inside the panes would be stronger.
- A real recorded score (or the HeyGen music catalog once signed in) would lift the film more than any picture change.
