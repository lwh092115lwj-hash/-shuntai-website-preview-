# 凝固的音乐 · Frozen Music

A 74-second film about architecture as music, made with [HyperFrames](https://hyperframes.heygen.com) (HTML rendered to video).
1920 × 1080, 30 fps, 120 BPM, with an original score.

> 建筑，是凝固的音乐。 —— 歌德, 1829

| Time | Chapter | What happens |
| --- | --- | --- |
| 0–8 | 线 Line | A dot draws a line; the line becomes a wall, the dot becomes the sun |
| 8–16 | 节奏 Rhythm | A colonnade passes at one column per beat; match cut to plan, shadows turn with the sun |
| 16–24 | 阶 Scale | Stair treads land on a rising scale (音阶 = 台阶); dive into a spiral stair's eye |
| 24–32 | — | Shape montage on the beat, then the half beat: one circle, many worlds |
| 32–36 | 光 Light | Silence, a beam from an oculus; the pool of light becomes the next world |
| 36–52 | 和声 Harmony | The melody is written on a staff, then rises into a city (x = time, height = pitch) |
| 52–60 | 夜曲 Nocturne | One facade at night: each note lights a window |
| 60–68 | — | Split-screen recap, 2 → 4 → 9 frozen frames, folding into one line |
| 68–74 | — | The line, the dot, the quote |

## Files

- `renders/frozen-music-web.mp4`: the film, H.264 1080p30 at about 5.6 Mbps, sized for git and the web. The delivery master (`renders/frozen-music.mp4`, about 56 Mbps) is not committed: rebuild it with the commands below.
- `index.html` + `compositions/*.html`: the editable HyperFrames project, one scene per file.
- `tools/*.py`: generators that wrote the scene files. The palette, type and geometry live here, and the timing comes from `score/events.json`.
- `score/compose.py`: the synthesised score. It writes `assets/audio/score.wav` and `score/events.json`.
- `SPEC.md`, `STORYLINES.md`, `REVIEW.md`: the brief, the alternatives, and the review notes.

## Rebuild

```bash
python3 score/compose.py                        # score + note events
ffmpeg -y -i assets/audio/score.wav -af volume=-1.5dB -c:a aac -b:a 320k assets/audio/score.m4a
cd tools && python3 scenes_a.py && python3 scenes_b.py && python3 scenes_c.py && python3 build_index.py && cd ..
npx hyperframes check
npx hyperframes render --quality delivery --output renders/frozen-music.mp4
```

The finale panes use stills of the earlier scenes (`assets/stills/`), rendered with `FM_NO_TITLES=1` so the chapter titles are hidden.

## Credits

Score, picture and type layout are original to this project. Fonts: Noto Serif SC and Archivo (SIL Open Font License, via Google Fonts).
Whoosh effects: Pixabay Content License. Quote: J. W. von Goethe to Eckermann, 23 March 1829.
