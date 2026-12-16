"""Original score for the Poyang Lake film. 60 bpm (1 beat = 1 s), D major pentatonic.
Writes one MIDI file per stem into ./stems_midi/ ; render.py turns them into audio.

Timeline (seconds) — the edit follows these section marks:
  0-12   prologue   drone + koto
 12-32   lake       piano motif over pad
 32-44   wetlands   harp "water" arpeggios
 44-56   migration  pizzicato pulse, strings rise
 56-88   birds      flight theme (flute + violins), full strings, harp
 88-104  people     koto solo over pad
104-116  finale     theme fragment, resolve on D at 112
116-120  credits    tail
"""
import os, random
import pretty_midi as pm

random.seed(7)
OUT = os.path.join(os.path.dirname(__file__), "stems_midi")
os.makedirs(OUT, exist_ok=True)

N = {}  # note names -> midi
for octv in range(1, 8):
    for name, pc in [("C", 0), ("D", 2), ("E", 4), ("F", 5), ("F#", 6), ("G", 7), ("A", 9), ("B", 11), ("C#", 1)]:
        N[f"{name}{octv}"] = 12 * (octv + 1) + pc


def mk(program, name):
    return pm.Instrument(program=program, name=name)


def note(inst, pitch, start, dur, vel, human=0.012):
    if isinstance(pitch, str):
        pitch = N[pitch]
    s = max(0.0, start + random.uniform(-human, human))
    v = int(max(1, min(127, vel + random.randint(-4, 4))))
    inst.notes.append(pm.Note(velocity=v, pitch=pitch, start=s, end=s + dur))


def cc_ramp(inst, cc, t0, t1, v0, v1, steps=40):
    for i in range(steps + 1):
        t = t0 + (t1 - t0) * i / steps
        inst.control_changes.append(pm.ControlChange(number=cc, value=int(v0 + (v1 - v0) * i / steps), time=t))


# chord per bar (bar = 4 s). voicings low->high
CH = {
    "D5": ["D2", "A2", "D3", "A3"],
    "Dadd9": ["D3", "A3", "E4", "F#4"],
    "Bm7": ["B2", "F#3", "A3", "D4"],
    "Gmaj9": ["G2", "D3", "F#3", "A3", "B3"],
    "Asus2": ["A2", "E3", "A3", "B3"],
    "Asus4": ["A2", "D3", "E3", "A3"],
    "A": ["A2", "E3", "A3", "C#4"],
    "Em7": ["E2", "B2", "D3", "G3", "A3"],
    "D/F#": ["F#2", "D3", "A3", "E4"],
    "D": ["D2", "A2", "F#3", "A3", "D4"],
}
BARS = (["D5"] * 3 +                                   # 0-12 prologue
        ["Dadd9", "Bm7", "Gmaj9", "Asus2", "Em7"] +     # 12-32 lake (bar 7 = 28-32 swell)
        ["Dadd9", "Gmaj9", "Asus4"] +                   # 32-44 wetlands
        ["Bm7", "Gmaj9", "A"] +                         # 44-56 migration
        ["D", "Bm7", "Gmaj9", "A", "D/F#", "Em7", "Gmaj9", "Asus4"] +  # 56-88 birds
        ["Bm7", "Gmaj9", "Em7", "Asus2"] +              # 88-104 people
        ["Gmaj9", "Asus4", "D"] +                        # 104-116 finale
        ["D5"])                                          # 116-120 tail
assert len(BARS) == 30


def bar_t(i):
    return 4.0 * i


# ---------------- strings pad (String Ensemble 2, slow attack) ----------------
pad = mk(49, "pad")
for i, c in enumerate(BARS):
    vel = 72 if i < 3 or i == 29 else 58
    if 14 <= i <= 21 or 26 <= i <= 28:
        vel = 64
    for p in CH[c]:
        note(pad, p, bar_t(i), 4.15, vel, human=0.0)
# expression: fade in over prologue, swell at 28-32, big at birds, dip at people, swell finale, fade tail
pad.control_changes.append(pm.ControlChange(11, 0, 0.0))
cc_ramp(pad, 11, 0.0, 8.0, 0, 100)
cc_ramp(pad, 11, 10.0, 13.0, 100, 70)     # step back for the piano motif
cc_ramp(pad, 11, 26.0, 31.0, 70, 100)     # flood -> drought swell
cc_ramp(pad, 11, 31.0, 34.0, 100, 66)     # make room for the harp
cc_ramp(pad, 11, 44.0, 55.0, 66, 100)     # migration rise
cc_ramp(pad, 11, 55.0, 57.0, 100, 78)     # flute enters
cc_ramp(pad, 11, 86.0, 89.0, 78, 58)      # koto solo
cc_ramp(pad, 11, 102.0, 111.0, 58, 92)    # finale
cc_ramp(pad, 11, 113.0, 120.0, 92, 0)

# ---------------- warm synth pad underneath for air ----------------
air = mk(89, "air")
for i, c in enumerate(BARS):
    top = CH[c][-2:]
    for p in top:
        note(air, N[p] + 12, bar_t(i), 4.2, 38, human=0.0)
air.control_changes.append(pm.ControlChange(11, 70, 0.0))
cc_ramp(air, 11, 113.0, 120.0, 70, 0)

# ---------------- cello: roots from the lake swell onward ----------------
cello = mk(42, "cello")
for i, c in enumerate(BARS):
    if i >= 6 and not (22 <= i <= 23) and i < 29:
        root = CH[c][0]
        note(cello, root, bar_t(i), 3.9, 62 if i < 14 else 74, human=0.0)
cello.control_changes.append(pm.ControlChange(11, 90, 0.0))

# ---------------- koto (guzheng colour) with slides ----------------
koto = mk(107, "koto")


def bend(inst, t, semis_from, dur=0.18):
    # start the note bent, glide to pitch (guzheng 'shang hua')
    inst.pitch_bends.append(pm.PitchBend(int(semis_from / 2 * 8191), t))
    steps = 8
    for k in range(1, steps + 1):
        inst.pitch_bends.append(pm.PitchBend(int(semis_from / 2 * 8191 * (1 - k / steps)), t + dur * k / steps))


# prologue phrase
for t, p, d, v, b in [(2.0, "A4", 1.5, 72, 0), (3.6, "B4", 0.6, 60, 0), (4.2, "D5", 2.0, 78, -1),
                      (7.0, "E5", 0.5, 58, 0), (7.5, "D5", 0.5, 56, 0), (8.0, "B4", 1.2, 62, 0),
                      (9.4, "A4", 2.4, 66, -1)]:
    if b:
        bend(koto, t, b)
    note(koto, p, t, d, v, human=0.0)
# people section: koto solo (bars 22-25 -> 88-104)
solo = [(88.0, "F#5", 1.0, 74, -1), (89.0, "E5", 0.5, 62, 0), (89.5, "D5", 0.5, 60, 0), (90.0, "B4", 2.0, 70, 0),
        (92.5, "A4", 0.5, 58, 0), (93.0, "B4", 0.5, 60, 0), (93.5, "D5", 2.5, 72, -2),
        (96.0, "E5", 1.0, 70, 0), (97.0, "F#5", 0.5, 62, 0), (97.5, "E5", 0.5, 60, 0), (98.0, "D5", 1.5, 68, 0),
        (99.5, "B4", 0.5, 56, 0), (100.0, "A4", 3.0, 70, -1), (103.0, "E4", 0.5, 50, 0), (103.5, "F#4", 0.5, 54, 0)]
for t, p, d, v, b in solo:
    if b:
        bend(koto, t, b)
    note(koto, p, t, d, v, human=0.0)
# tremolo-ish echo of the last note an octave down
for k in range(6):
    note(koto, "A3", 100.2 + k * 0.18, 0.2, 30 - k * 4, human=0.0)

# ---------------- piano motif (lake, finale, tail) ----------------
piano = mk(0, "piano")
motif = [(0, "D6", 1.0), (1, "A5", 1.0), (2, "B5", 2.0), (4, "F#5", 2.0), (6, "E5", 2.0)]
for base, vel in [(12.0, 62), (20.0, 66), (28.0, 58)]:
    for dt, p, d in motif:
        note(piano, p, base + dt, d + 0.6, vel)
    note(piano, "D3", base, 3.5, 44); note(piano, "A3", base + 0.02, 3.5, 40)
# finale & tail
for t, p, d, v in [(112.0, "D6", 2.0, 64), (112.0, "A5", 2.0, 52), (112.0, "D3", 4.0, 52), (112.02, "A3", 4.0, 46),
                   (114.0, "F#5", 2.0, 54), (116.0, "E5", 1.5, 48), (117.5, "D5", 2.5, 44)]:
    note(piano, p, t, d, v, human=0.0)
# sustain pedal on during motif passages
for t0, t1 in [(12, 19.9), (20, 27.9), (28, 35.9), (112, 120)]:
    piano.control_changes.append(pm.ControlChange(64, 127, t0))
    piano.control_changes.append(pm.ControlChange(64, 0, t1))

# ---------------- harp: water arpeggios (32-44) & birds/finale accompaniment ----------------
harp = mk(46, "harp")


def arpeggio(t0, chord, bars, step=0.5, vel=50, up=True):
    tones = [N[p] for p in CH[chord]]
    pool = sorted(set(tones + [x + 12 for x in tones[1:]] + [x + 24 for x in tones[2:]]))
    seq = pool + pool[-2:0:-1]
    n = int(bars * 4 / step)
    for k in range(n):
        p = seq[k % len(seq)]
        accent = 8 if k % 4 == 0 else 0
        note(harp, p, t0 + k * step, step * 3, vel + accent)


for i in range(8, 11):
    arpeggio(bar_t(i), BARS[i], 1, step=0.5, vel=58)
for i in range(14, 22):
    arpeggio(bar_t(i), BARS[i], 1, step=0.25, vel=40)
for i in range(26, 28):
    arpeggio(bar_t(i), BARS[i], 1, step=0.5, vel=42)
# final rolled chord on D at 112
for k, p in enumerate(["D2", "A2", "D3", "F#3", "A3", "D4", "E4", "F#4", "A4", "D5"]):
    note(harp, p, 112.0 + k * 0.06, 5.0, 58 - k * 2, human=0.0)

# ---------------- pizzicato pulse (migration -> birds) ----------------
pizz = mk(45, "pizz")
for i in range(11, 22):
    root = CH[BARS[i]][0]
    fifth = CH[BARS[i]][1]
    for b in range(4):
        t = bar_t(i) + b
        ramp = min(1.0, (t - 44.0) / 12.0 + 0.35)
        note(pizz, root if b % 2 == 0 else fifth, t, 0.4, int(40 + 30 * ramp))

# ---------------- flight theme: flute lead (56-88), violins double below ----------------
flute = mk(73, "flute")
violin = mk(48, "violins")
theme = [
    # bar a
    (0.0, "A5", 1.5), (1.5, "B5", 0.5), (2.0, "D6", 2.0),
    # bar b
    (4.0, "E6", 1.0), (5.0, "D6", 0.5), (5.5, "B5", 0.5), (6.0, "A5", 2.0),
    # bar c
    (8.0, "F#5", 1.0), (9.0, "A5", 1.0), (10.0, "B5", 1.5), (11.5, "D6", 0.5),
    # bar d
    (12.0, "E6", 3.5),
    # bar e
    (16.0, "F#6", 1.5), (17.5, "E6", 0.5), (18.0, "D6", 2.0),
    # bar f
    (20.0, "B5", 1.0), (21.0, "D6", 0.5), (21.5, "B5", 0.5), (22.0, "A5", 2.0),
    # bar g
    (24.0, "F#5", 1.0), (25.0, "E5", 1.0), (26.0, "F#5", 1.0), (27.0, "A5", 1.0),
    # bar h (resolves to A over Asus4 -> leads into people section)
    (28.0, "A5", 3.8),
]
for dt, p, d in theme:
    v = 74 if dt < 16 else 82
    note(flute, N[p] - 12, 56.0 + dt, d + 0.05, v)       # flute in its warm low-mid register
    note(violin, N[p] - 24, 56.0 + dt, d + 0.1, v - 14)  # violins an octave lower, soft
flute.control_changes.append(pm.ControlChange(11, 100, 0.0))
violin.control_changes.append(pm.ControlChange(11, 0, 0.0))
cc_ramp(violin, 11, 56.0, 64.0, 40, 100)
cc_ramp(violin, 11, 84.0, 88.0, 100, 70)
# finale fragment (104-112): bars e-f of theme, resolve to D at 112
for dt, p, d in [(0.0, "F#6", 1.5), (1.5, "E6", 0.5), (2.0, "D6", 2.0), (4.0, "B5", 1.0), (5.0, "D6", 0.5),
                 (5.5, "E6", 0.5), (6.0, "E6", 2.0)]:
    note(flute, N[p] - 12, 104.0 + dt, d + 0.05, 70)
    note(violin, N[p] - 24, 104.0 + dt, d + 0.1, 66)
note(violin, "D5", 112.0, 5.0, 64, human=0.0)
note(violin, "A4", 112.0, 5.0, 58, human=0.0)
cc_ramp(violin, 11, 104.0, 108.0, 70, 105)
cc_ramp(violin, 11, 113.0, 119.0, 105, 0)

# ---------------- choir: only at the bird climax and the title ----------------
choir = mk(52, "choir")
for i in range(18, 22):
    for p in CH[BARS[i]][1:4]:
        note(choir, N[p] + 12, bar_t(i), 4.1, 46, human=0.0)
for p in ["D4", "F#4", "A4"]:
    note(choir, p, 112.0, 6.0, 48, human=0.0)
choir.control_changes.append(pm.ControlChange(11, 0, 0.0))
cc_ramp(choir, 11, 72.0, 80.0, 0, 90)
cc_ramp(choir, 11, 84.0, 88.0, 90, 0)
cc_ramp(choir, 11, 110.0, 113.0, 0, 85)
cc_ramp(choir, 11, 114.0, 119.5, 85, 0)

# ---------------- soft timpani swells into the birds and the title ----------------
timp = mk(47, "timpani")
for k in range(24):  # roll 52-56 crescendo
    note(timp, "A2", 52.0 + k * 0.166, 0.2, 18 + k * 3, human=0.0)
note(timp, "D2", 56.0, 2.5, 88, human=0.0)
for k in range(18):  # roll 109-112
    note(timp, "A2", 109.0 + k * 0.166, 0.2, 16 + k * 3, human=0.0)
note(timp, "D2", 112.0, 3.0, 84, human=0.0)

for inst in [pad, air, cello, koto, piano, harp, pizz, flute, violin, choir, timp]:
    mid = pm.PrettyMIDI(initial_tempo=60)
    inst.control_changes.sort(key=lambda c: c.time)
    inst.pitch_bends.sort(key=lambda b: b.time)
    mid.instruments.append(inst)
    mid.write(os.path.join(OUT, f"{inst.name}.mid"))
    print(inst.name, len(inst.notes))
