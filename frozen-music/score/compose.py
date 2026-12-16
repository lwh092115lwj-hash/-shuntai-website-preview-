"""Original score for "Frozen Music" — 120 BPM, D major, 74 s.

Everything is synthesised here (felt piano, pad, bass, drums, risers, reverb) on the
same beat grid the picture uses. Writes:
  assets/audio/score.wav     the mixed bed (pre-loudness)
  score/events.json          note events the scenes are built from
Run:  python3 score/compose.py   (from the project root)
"""
import json
import numpy as np
from scipy import signal

SR = 48000
BPM = 120
BEAT = 60 / BPM          # 0.5 s
BAR = 4 * BEAT           # 2.0 s
EIGHTH = BEAT / 2        # 0.25 s
SIX = BEAT / 4           # 0.125 s
LENGTH = 74.0
N = int(SR * LENGTH)
rng = np.random.default_rng(7)


def bar(n):              # bar n (1-based) start time
    return (n - 1) * BAR


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


NOTE = {}
for octave in range(1, 8):
    for name, pc in [("C", 0), ("C#", 1), ("D", 2), ("D#", 3), ("E", 4), ("F", 5), ("F#", 6),
                     ("G", 7), ("G#", 8), ("A", 9), ("A#", 10), ("B", 11)]:
        NOTE[f"{name}{octave}"] = 12 * (octave + 1) + pc


def n(name):
    return NOTE[name]


# ---------------------------------------------------------------- buffers
def stereo():
    return np.zeros((2, N + SR * 6))


buses = {k: stereo() for k in ["piano", "pad", "bass", "kick", "clap", "hat", "tick", "fx", "impact"]}


def add(bus, t0, sig, pan=0.0, gain=1.0):
    """Mix a mono or stereo signal into a bus at time t0 (s), constant-power pan."""
    i0 = int(round(t0 * SR))
    if sig.ndim == 1:
        sig = sig.copy()
        tail = min(int(0.012 * SR), sig.size)
        sig[-tail:] *= np.linspace(1, 0, tail)
        l = np.cos((pan + 1) * np.pi / 4)
        r = np.sin((pan + 1) * np.pi / 4)
        sig = np.vstack([sig * l * np.sqrt(2), sig * r * np.sqrt(2)])
    end = min(i0 + sig.shape[1], buses[bus].shape[1])
    buses[bus][:, i0:end] += gain * sig[:, : end - i0]


def env_ar(length, a, r, total):
    """Attack a s, hold to `length`, release r s; array of `total` s."""
    t = np.arange(int(total * SR)) / SR
    e = np.clip(t / max(a, 1e-4), 0, 1)
    e = 0.5 - 0.5 * np.cos(np.pi * e)
    rel = np.clip((t - length) / max(r, 1e-4), 0, 1)
    return e * (1 - rel) ** 2


# ---------------------------------------------------------------- instruments
def piano(m, dur, vel=0.7):
    f0 = mtof(m)
    L = min(dur + 2.2, 7.0)
    t = np.arange(int(L * SR)) / SR
    out = np.zeros_like(t)
    B = 0.00022
    base_tau = 3.2 * (261.6 / f0) ** 0.55
    for k in range(1, 24):
        fk = k * f0 * np.sqrt(1 + B * k * k)
        if fk > 9000:
            break
        amp = (1.0 / k) ** (1.55 - 0.55 * vel)
        tau = base_tau / (1 + 0.55 * (k - 1))
        e = 0.72 * np.exp(-t / tau) + 0.28 * np.exp(-t / (tau * 4.5))
        det = 1 + (0.6 + 0.15 * k) * 1e-4      # second string, slow beating
        ph = rng.uniform(0, 2 * np.pi)
        out += amp * e * (np.sin(2 * np.pi * fk * t + ph) + 0.8 * np.sin(2 * np.pi * fk * det * t + ph * 1.3))
    # felt hammer: soft thump
    hn = rng.standard_normal(int(0.02 * SR)) * np.exp(-np.arange(int(0.02 * SR)) / (0.004 * SR))
    hn = signal.sosfilt(signal.butter(2, 1400, "lp", fs=SR, output="sos"), hn)
    out[: hn.size] += hn * 0.35 * vel
    # attack + damper
    att = np.clip(t / 0.004, 0, 1)
    damp = np.clip((t - dur) / 0.35, 0, 1)
    out *= att * (1 - damp) ** 2
    cutoff = 2600 + 6000 * vel
    out = signal.sosfilt(signal.butter(2, cutoff, "lp", fs=SR, output="sos"), out)
    return out * vel * 0.16


def pad_voice(m, length, bright, a=0.6, r=1.4):
    f0 = mtof(m)
    total = length + r + 0.1
    t = np.arange(int(total * SR)) / SR
    out = np.zeros_like(t)
    for d, p in [(-7, -0.6), (0, 0.0), (7, 0.6)]:
        f = f0 * 2 ** (d / 1200)
        for k in range(1, 9):
            if f * k > 6000:
                break
            amp = (1 / k) * np.exp(-(k - 1) / bright)
            out += amp * np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6.28))
    # slow movement
    lfo = 1 + 0.06 * np.sin(2 * np.pi * 0.23 * t + rng.uniform(0, 6.28))
    return out * env_ar(length, a, r, total) * lfo * 0.022


def bass_note(m, dur, vel=1.0):
    f0 = mtof(m)
    L = dur + 0.15
    t = np.arange(int(L * SR)) / SR
    s = np.sin(2 * np.pi * f0 * t) + 0.32 * np.sin(4 * np.pi * f0 * t) + 0.12 * np.sin(6 * np.pi * f0 * t)
    e = np.clip(t / 0.008, 0, 1) * (0.65 + 0.35 * np.exp(-t / 0.18))
    e *= 1 - np.clip((t - dur) / 0.08, 0, 1)
    return s * e * 0.2 * vel


def kick(vel=1.0):
    L = 0.6
    t = np.arange(int(L * SR)) / SR
    f = 46 + 110 * np.exp(-t / 0.045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / 0.26)
    click = rng.standard_normal(int(0.004 * SR)) * np.linspace(1, 0, int(0.004 * SR)) * 0.25
    s[: click.size] += click
    s = signal.sosfilt(signal.butter(2, 3500, "lp", fs=SR, output="sos"), s)
    return s * 0.55 * vel


def clap(vel=1.0):
    L = 0.4
    t = np.arange(int(L * SR)) / SR
    noise = rng.standard_normal(t.size)
    e = np.zeros_like(t)
    for off in [0.0, 0.011, 0.022]:
        e += np.where(t >= off, np.exp(-(t - off) / 0.008), 0) * 0.6
    e += np.where(t >= 0.03, np.exp(-(t - 0.03) / 0.11), 0)
    s = signal.sosfilt(signal.butter(2, [900, 2600], "bp", fs=SR, output="sos"), noise * e)
    return s * 0.42 * vel


def hat(open_=False, vel=1.0):
    L = 0.25 if open_ else 0.08
    t = np.arange(int(L * SR)) / SR
    s = rng.standard_normal(t.size) * np.exp(-t / (0.07 if open_ else 0.018))
    s = signal.sosfilt(signal.butter(3, 8000, "hp", fs=SR, output="sos"), s)
    return s * 0.07 * vel


def tick(vel=1.0, pitch=3200):
    """Clock / metronome tick: short resonant ping plus a grain of noise."""
    L = 0.05
    t = np.arange(int(L * SR)) / SR
    s = np.sin(2 * np.pi * pitch * t) * np.exp(-t / 0.004)
    s += 0.4 * rng.standard_normal(t.size) * np.exp(-t / 0.0015)
    s = signal.sosfilt(signal.butter(2, 900, "hp", fs=SR, output="sos"), s)
    return s * 0.10 * vel


def riser(length, f_lo=250, f_hi=7000, vel=1.0):
    t = np.arange(int(length * SR)) / SR
    x = t / length
    noise = rng.standard_normal(t.size)
    out = np.zeros_like(t)
    # sweep a band-pass through blocks
    blk = 1024
    zi = None
    for i in range(0, t.size, blk):
        fc = f_lo * (f_hi / f_lo) ** (x[i] ** 1.6)
        sos = signal.butter(2, [fc * 0.7, min(fc * 1.4, SR / 2 - 100)], "bp", fs=SR, output="sos")
        if zi is None:
            zi = signal.sosfilt_zi(sos) * 0
        y, zi = signal.sosfilt(sos, noise[i:i + blk], zi=zi)
        out[i:i + blk] = y
    tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2 * x ** 1.5)) / SR) * 0.15
    return (out + tone) * (x ** 2.2) * 0.35 * vel


def impact(vel=1.0):
    L = 2.6
    t = np.arange(int(L * SR)) / SR
    f = 34 + 40 * np.exp(-t / 0.09)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.75)
    nz = signal.sosfilt(signal.butter(2, 900, "lp", fs=SR, output="sos"), rng.standard_normal(t.size)) * np.exp(-t / 0.12) * 0.6
    return (s + nz) * 0.6 * vel


def pen_swish(length):
    t = np.arange(int(length * SR)) / SR
    x = t / length
    nz = rng.standard_normal(t.size)
    s = signal.sosfilt(signal.butter(2, [2500, 6500], "bp", fs=SR, output="sos"), nz)
    grain = 0.75 + 0.25 * np.sin(2 * np.pi * 31 * t) * np.sin(2 * np.pi * 7 * t)
    e = np.sin(np.pi * x) ** 1.5
    return s * e * grain * 0.03


# ---------------------------------------------------------------- harmony
CH = {
    "G":   {"root": n("G2"), "pad": [n("G3"), n("B3"), n("D4"), n("F#4")], "arp": [n("G4"), n("B4"), n("D5"), n("F#5")]},
    "A":   {"root": n("A2"), "pad": [n("A3"), n("C#4"), n("E4"), n("B4")],  "arp": [n("A4"), n("C#5"), n("E5"), n("B4")]},
    "F#m": {"root": n("F#2"), "pad": [n("A3"), n("C#4"), n("E4"), n("F#4")], "arp": [n("F#4"), n("A4"), n("C#5"), n("E5")]},
    "Bm":  {"root": n("B1"), "pad": [n("A3"), n("C#4"), n("D4"), n("F#4")], "arp": [n("B4"), n("D5"), n("F#5"), n("C#5")]},
    "Em":  {"root": n("E2"), "pad": [n("G3"), n("B3"), n("D4"), n("F#4")], "arp": [n("E4"), n("G4"), n("B4"), n("D5")]},
    "Asus": {"root": n("A2"), "pad": [n("A3"), n("D4"), n("E4"), n("B4")], "arp": [n("A4"), n("D5"), n("E5"), n("B4")]},
    "D":   {"root": n("D2"), "pad": [n("A3"), n("C#4"), n("E4"), n("F#4")], "arp": [n("D5"), n("F#5"), n("A5"), n("E5")]},
}
LOOP = ["G", "A", "F#m", "Bm"]
chords = {}                       # bar -> list of (start_offset, chord)
for b in range(1, 17):
    chords[b] = [(0, LOOP[(b - 1) % 4])]
chords[17] = [(0, "Em")]
chords[18] = [(0, "Asus"), (1.0, "A")]
for b in range(19, 31):
    chords[b] = [(0, LOOP[(b - 19) % 4])]
chords[31] = [(0, "G")]
chords[32] = [(0, "A")]
chords[33] = [(0, "F#m"), (1.0, "Bm")]
chords[34] = [(0, "Em"), (1.0, "A")]
chords[35] = [(0, "D")]
chords[36] = [(0, "D")]
chords[37] = [(0, "D")]


def chord_at(time):
    b = int(time // BAR) + 1
    off = time - bar(b)
    cur = chords[b][0][1]
    for o, c in chords[b]:
        if off + 1e-6 >= o:
            cur = c
    return cur


events = {"bpm": BPM, "length": LENGTH, "melody": [], "scale": [], "spiral": [], "nocturne": [], "kicks": [], "intro": []}

# ---------------------------------------------------------------- pad (whole film)
segments = []
for b in range(1, 38):
    for i, (o, c) in enumerate(chords[b]):
        nxt = chords[b][i + 1][0] if i + 1 < len(chords[b]) else BAR
        segments.append((bar(b) + o, nxt - o, c))


def pad_bright(t):
    # filter opens over builds; darkest in the night section
    if t < 8: return 1.2
    if t < 24: return 1.6
    if t < 32: return 1.6 + 2.2 * (t - 24) / 8
    if t < 36: return 1.4
    if t < 52: return 3.2
    if t < 60: return 1.1
    if t < 68: return 3.6
    return 2.0


def pad_level(t):
    if t < 8: return 0.35 + 0.25 * t / 8
    if t < 16: return 0.65
    if t < 24: return 0.8
    if 31.75 <= t < 32: return 0.0
    if 52 <= t < 60: return 0.8
    if t >= 70: return max(0.0, 1 - (t - 70) / 4) ** 1.5
    return 1.0


for (t0, length, c) in segments:
    if 31.75 <= t0 < 32:
        continue
    L = length
    if abs(t0 + length - 32.0) < 1e-6:
        L = length - 0.25          # leave the gap before 32.0 empty
    for j, m in enumerate(CH[c]["pad"]):
        v = pad_voice(m, L, pad_bright(t0), a=0.35 if t0 > 0 else 0.9, r=1.2)
        add("pad", t0, v, pan=[-0.5, -0.15, 0.15, 0.5][j], gain=pad_level(t0))
    # sub-octave warmth
    v = pad_voice(CH[c]["root"] + 12, L, 0.8, a=0.4, r=1.0)
    add("pad", t0, v, pan=0, gain=0.8 * pad_level(t0))

# ---------------------------------------------------------------- intro piano (bars 1-4)
intro = [(0.0, "F#5", 1.4, 0.62), (1.5, "E5", 0.5, 0.45), (2.0, "D5", 1.0, 0.7), (2.0, "A4", 1.0, 0.4),
         (3.0, "B4", 0.5, 0.5), (3.5, "D5", 0.5, 0.42), (4.0, "C#5", 1.0, 0.55), (4.0, "A3", 2.0, 0.35),
         (5.0, "E5", 0.5, 0.45), (5.5, "B4", 0.5, 0.4), (6.0, "A4", 1.0, 0.55), (6.0, "F#3", 2.0, 0.35),
         (7.0, "C#5", 0.5, 0.45), (7.5, "E5", 0.5, 0.5)]
for t0, nm, d, v in intro:
    add("piano", t0, piano(n(nm), d, v), pan=(n(nm) - 64) / 40)
    events["intro"].append({"t": t0, "note": nm})
add("fx", 0.04, pen_swish(1.9), pan=-0.2, gain=1.0)

# ---------------------------------------------------------------- rhythm (bars 5-8): ticks + arpeggio
for i in range(int(8 / EIGHTH)):
    t0 = 8.0 + i * EIGHTH
    accent = 1.0 if i % 2 == 0 else 0.55
    add("tick", t0, tick(accent, 3400 if i % 2 == 0 else 2700), pan=0.25 if i % 2 else -0.25)
    c = chord_at(t0)
    m = CH[c]["arp"][[0, 1, 2, 3, 2, 1, 3, 1][i % 8]]
    add("piano", t0, piano(m, 0.3, 0.38 + 0.12 * (i % 2 == 0)), pan=(m - 64) / 40)
for b in range(7, 9):  # bass enters with the plan view
    for beat in range(4):
        t0 = bar(b) + beat * BEAT
        add("bass", t0, bass_note(CH[chord_at(t0)]["root"], 0.42, 0.7))

# ---------------------------------------------------------------- scale (bars 9-10): rising steps
scale_notes = ["D4", "E4", "F#4", "G4", "A4", "B4", "C#5", "D5", "E5", "F#5", "G5", "A5", "B5", "C#6", "D6", "E6"]
for i, nm in enumerate(scale_notes):
    t0 = 16.0 + i * EIGHTH
    add("piano", t0, piano(n(nm), 0.45, 0.5 + 0.02 * i), pan=-0.6 + 1.2 * i / 15)
    add("tick", t0, tick(0.5, 3000))
    events["scale"].append({"t": t0, "note": nm, "i": i})
# spiral (bars 11-12): circling arpeggio
spiral = ["F#4", "A4", "C#5", "E5", "F#5", "E5", "C#5", "A4", "B4", "D5", "F#5", "A5", "C#6", "A5", "F#5", "D5"]
for i, nm in enumerate(spiral):
    t0 = 20.0 + i * EIGHTH
    add("piano", t0, piano(n(nm), 0.4, 0.5), pan=0.6 * np.sin(2 * np.pi * i / 16))
    add("tick", t0, tick(0.45, 3000), pan=0.6 * np.cos(2 * np.pi * i / 16))
    events["spiral"].append({"t": t0, "note": nm, "i": i})
for b in range(9, 13):
    for beat in range(4):
        t0 = bar(b) + beat * BEAT
        add("bass", t0, bass_note(CH[chord_at(t0)]["root"], 0.42, 0.8))
for b in range(11, 13):
    for beat in [0, 2]:
        t0 = bar(b) + beat * BEAT
        add("kick", t0, kick(0.75))
        events["kicks"].append(t0)

# ---------------------------------------------------------------- build (bars 13-16)
for b in range(13, 17):
    for beat in range(4):
        t0 = bar(b) + beat * BEAT
        add("kick", t0, kick(0.9))
        events["kicks"].append(t0)
        c = CH[chord_at(t0)]
        add("bass", t0, bass_note(c["root"], 0.2, 0.9))
        add("bass", t0 + EIGHTH, bass_note(c["root"] + 12, 0.18, 0.6))
        # piano stab on each beat
        for m in c["arp"][:3]:
            add("piano", t0, piano(m, 0.22, 0.42), pan=(m - 64) / 40)
        if b >= 15 and beat in (1, 3):
            add("clap", t0, clap(0.8), pan=0.05)
    step = SIX if b >= 15 else EIGHTH
    for i in range(int(BAR / step)):
        t0 = bar(b) + i * step
        if b == 16 and t0 >= 31.75:
            continue
        if step == EIGHTH and i % 2 == 0:
            continue
        add("hat", t0, hat(False, 0.9 if i % 2 else 0.6), pan=0.3)
add("fx", 29.0, riser(2.75, vel=1.0))

# ---------------------------------------------------------------- light (bars 17-18): breath
add("impact", 32.0, impact(1.0))
add("piano", 32.0, piano(n("F#6"), 3.0, 0.55), pan=0.3)
add("piano", 32.0, piano(n("B5"), 3.0, 0.35), pan=0.2)
add("piano", 33.5, piano(n("E6"), 1.0, 0.35), pan=0.35)
add("piano", 34.0, piano(n("A5"), 2.0, 0.45), pan=0.1)
add("piano", 35.0, piano(n("C#6"), 1.0, 0.35), pan=0.25)
add("fx", 35.0, riser(1.0, 400, 9000, 0.9))

# ---------------------------------------------------------------- chorus melody
melody_bars = {
    19: [(0, "F#5", 3), (3, "E5", 1), (4, "D5", 2), (6, "B4", 2)],
    20: [(0, "C#5", 2), (2, "E5", 1), (3, "A5", 3), (6, "E5", 2)],
    21: [(0, "A5", 2), (2, "F#5", 1), (3, "E5", 1), (4, "C#5", 4)],
    22: [(0, "D5", 2), (2, "C#5", 1), (3, "D5", 1), (4, "F#5", 2), (6, "E5", 2)],
    23: [(0, "F#5", 3), (3, "E5", 1), (4, "D5", 2), (6, "G5", 2)],
    24: [(0, "A5", 2), (2, "B5", 1), (3, "C#6", 3), (6, "B5", 2)],
    25: [(0, "A5", 3), (3, "F#5", 1), (4, "E5", 2), (6, "C#5", 2)],
    26: [(0, "D5", 2), (2, "E5", 2), (4, "F#5", 4)],
}
# finale reuses the chorus with a lift
finale_bars = {
    31: [(0, "F#5", 3), (3, "E5", 1), (4, "D5", 2), (6, "G5", 2)],
    32: [(0, "A5", 2), (2, "B5", 1), (3, "C#6", 3), (6, "E6", 2)],
    33: [(0, "D6", 2), (2, "C#6", 1), (3, "A5", 1), (4, "B5", 2), (6, "F#5", 2)],
    34: [(0, "G5", 2), (2, "F#5", 1), (3, "E5", 1), (4, "E5", 2), (6, "C#5", 2)],
}
for bars_, tag in [(melody_bars, "chorus"), (finale_bars, "finale")]:
    for b, notes in bars_.items():
        for (s, nm, d) in notes:
            t0 = bar(b) + s * EIGHTH
            add("piano", t0, piano(n(nm), d * EIGHTH, 0.72), pan=(n(nm) - 72) / 50)
            add("piano", t0, piano(n(nm) - 12, d * EIGHTH, 0.3), pan=-0.2)
            events["melody"].append({"t": t0, "note": nm, "dur": d * EIGHTH, "bar": b, "section": tag, "midi": n(nm)})

# ---------------------------------------------------------------- chorus + finale rhythm section
for b in list(range(19, 27)) + list(range(31, 35)):
    for beat in range(4):
        t0 = bar(b) + beat * BEAT
        add("kick", t0, kick(1.0))
        events["kicks"].append(t0)
        c = CH[chord_at(t0)]
        add("bass", t0, bass_note(c["root"], 0.22, 1.0))
        add("bass", t0 + EIGHTH, bass_note(c["root"] + 12, 0.2, 0.7))
        if beat in (1, 3):
            add("clap", t0, clap(1.0), pan=0.05)
        # chord comp on offbeats
        for m in c["arp"][:3]:
            add("piano", t0 + EIGHTH, piano(m - 12, 0.2, 0.28), pan=-(m - 64) / 40)
    sub = SIX if b >= 31 else EIGHTH
    for i in range(int(BAR / sub)):
        t0 = bar(b) + i * sub
        if sub == EIGHTH and i % 2 == 0:
            continue
        add("hat", t0, hat(sub == EIGHTH, 0.9 if (i % 2) else 0.55), pan=0.3)
add("impact", 36.0, impact(0.6))
add("fx", 58.0, riser(2.0, 300, 8000, 0.9))
add("impact", 60.0, impact(0.8))
add("fx", 66.0, riser(2.0, 300, 9000, 1.0))

# ---------------------------------------------------------------- nocturne (bars 27-30)
noct = [["D5", "G5", "B5", "D6", "B5", "G5", "F#5", "G5"],
        ["C#6", "A5", "E5", "A5", "B5", "C#6", "E5", "A5"],
        ["F#5", "A5", "C#6", "A5", "E5", "F#5", "A5", "C#6"],
        ["B5", "A5", "F#5", "D5", "F#5", "A5", "C#6", "D6"]]
ROWS = ["D6", "C#6", "B5", "A5", "G5", "F#5", "E5", "D5"]   # row 0 = top
for bi, notes in enumerate(noct):
    for i, nm in enumerate(notes):
        k = bi * 8 + i
        t0 = 52.0 + k * EIGHTH
        add("piano", t0, piano(n(nm), 0.5, 0.48 + 0.08 * (i % 4 == 0)), pan=-0.5 + (k % 16) / 15)
        add("tick", t0, tick(0.28, 2600), pan=0.2)
        events["nocturne"].append({"t": t0, "note": nm, "col": k % 16, "row": ROWS.index(nm)})
for b in range(27, 31):
    add("bass", bar(b), bass_note(CH[chord_at(bar(b))]["root"], 1.9, 0.55))
# all windows on: a full chord at 59.5
for m in [n("D5"), n("F#5"), n("A5"), n("C#6"), n("E6")]:
    add("piano", 59.5, piano(m, 0.5, 0.5), pan=(m - 76) / 30)

# ---------------------------------------------------------------- end (bars 35-37)
add("impact", 68.0, impact(0.7))
add("kick", 68.0, kick(0.9))
for m in [n("D3"), n("A3"), n("C#4"), n("E4"), n("F#4"), n("D5")]:
    add("piano", 68.0, piano(m, 5.0, 0.55), pan=(m - 60) / 40)
add("bass", 68.0, bass_note(n("D2"), 4.0, 0.9))
for t0, nm in [(69.0, "F#5"), (69.5, "E5"), (70.0, "D5")]:
    add("piano", t0, piano(n(nm), 2.5 if nm == "D5" else 0.5, 0.5), pan=0.15)
    events["intro"].append({"t": t0, "note": nm, "end": True})
add("piano", 73.0, piano(n("D6"), 1.0, 0.25), pan=0.3)  # the line retracts into the dot

# ---------------------------------------------------------------- reverb
def make_ir(seconds=2.8, predelay=0.022):
    L = int(seconds * SR)
    t = np.arange(L) / SR
    ir = np.zeros((2, L + int(predelay * SR)))
    for ch in range(2):
        nz = rng.standard_normal(L)
        lo = signal.sosfilt(signal.butter(2, 700, "lp", fs=SR, output="sos"), nz) * np.exp(-t / 0.75)
        mid = signal.sosfilt(signal.butter(2, [700, 4000], "bp", fs=SR, output="sos"), nz) * np.exp(-t / 0.5)
        hi = signal.sosfilt(signal.butter(2, 4000, "hp", fs=SR, output="sos"), nz) * np.exp(-t / 0.22)
        x = lo + mid + 0.6 * hi
        x *= np.clip(t / 0.01, 0, 1)
        ir[ch, int(predelay * SR):] = x
    # a few early reflections
    for d, g in [(0.011, 0.5), (0.017, 0.35), (0.029, 0.28), (0.041, 0.2)]:
        ir[0, int(d * SR)] += g
        ir[1, int((d * 1.13) * SR)] += g
    return ir / np.sqrt(np.sum(ir ** 2) / 2)


IR = make_ir()
sends = {"piano": 0.32, "pad": 0.38, "tick": 0.18, "clap": 0.28, "hat": 0.08, "fx": 0.3, "impact": 0.35, "kick": 0.02, "bass": 0.0}
wet_in = sum(buses[k] * s for k, s in sends.items())
wet = np.vstack([signal.fftconvolve(wet_in[c], IR[c])[: wet_in.shape[1]] for c in range(2)]) * 0.22

# ---------------------------------------------------------------- sidechain from kicks
duck = np.ones(buses["pad"].shape[1])
for t0 in events["kicks"]:
    i0 = int(t0 * SR)
    L = int(0.32 * SR)
    shape = 1 - 0.45 * np.exp(-np.arange(L) / (0.09 * SR))
    end = min(i0 + L, duck.size)
    duck[i0:end] = np.minimum(duck[i0:end], shape[: end - i0])

levels = {"piano": 1.05, "pad": 0.8, "bass": 0.7, "kick": 0.8, "clap": 0.6, "hat": 1.5, "tick": 1.3, "fx": 0.8, "impact": 0.85}
mix = np.zeros_like(buses["pad"])
for k, b in buses.items():
    g = levels[k]
    if k in ("pad", "bass"):
        mix += b * g * duck
    else:
        mix += b * g
mix += wet * duck

# gap before 32.0: let only tails through at -14 dB
gi0, gi1 = int(31.75 * SR), int(32.0 * SR)
mix[:, gi0:gi1] *= 0.2

# trim to length, gentle fade at the very end
mix = mix[:, :N]
fade = int(0.6 * SR)
mix[:, -fade:] *= np.linspace(1, 0, fade) ** 2
mix[:, :int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))

# air: +2.5 dB shelf above ~5 kHz (parallel high band)
air = signal.sosfiltfilt(signal.butter(2, 5000, "hp", fs=SR, output="sos"), mix, axis=1)
mix = mix + 0.33 * air
# high-pass rumble, then a soft bus compressor + peak limiter
mix = signal.sosfiltfilt(signal.butter(2, 28, "hp", fs=SR, output="sos"), mix, axis=1)
level = np.sqrt(signal.sosfiltfilt(signal.butter(1, 6, "lp", fs=SR, output="sos"), np.mean(mix ** 2, axis=0)).clip(1e-12))
db = 20 * np.log10(level)
thr, ratio = -15.0, 1.5
gain_db = np.where(db > thr, (thr - db) * (1 - 1 / ratio), 0.0)
mix *= 10 ** (gain_db / 20)

peak_target = 10 ** (-1.5 / 20)
from scipy.ndimage import minimum_filter1d
pk = np.max(np.abs(mix), axis=0)
# lookahead limiter: required gain, spread over a 6 ms window, then smoothed (zero-phase)
g = np.minimum(1.0, peak_target / np.maximum(pk, 1e-9))
g = minimum_filter1d(g, size=int(0.012 * SR))
g = signal.sosfiltfilt(signal.butter(1, 40, "lp", fs=SR, output="sos"), g)
mix *= g
mix /= max(1.0, np.max(np.abs(mix)) / peak_target)

import soundfile as sf
sf.write("assets/audio/score.wav", mix.T.astype(np.float32), SR, subtype="PCM_24")
with open("score/events.json", "w") as f:
    json.dump(events, f, indent=1)
print("peak dBFS", 20 * np.log10(np.max(np.abs(mix))), "rms dBFS", 20 * np.log10(np.sqrt(np.mean(mix ** 2))))
