# tools

Generators used to build the sample. They were run once; the HTML in `compositions/` is now the source of truth.

- `build.py` writes `index.html` and `compositions/*.html`. Re-running it overwrites hand edits and the media-treatment grading on `#s2-lake` and `#s4-photo`; re-apply that with `hyperframes media-treatment`.
- `music_make.py` writes the 《暗香》 arrangement as MIDI (pitches from the KuiSCIMA suzipu edition, GPL-3.0); render with fluidsynth + FluidR3_GM.
- `vo_tts.py` + `vo_lines.txt` make the placeholder narration (Edge TTS, zh-CN-YunjianNeural).
- `rao-hanzi.json` is the stroke data for 饶 from hanzi-writer-data (Arphic Public License).
