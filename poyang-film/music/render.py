"""Render stems with FluidSynth (MuseScore General), then mix + master with pedalboard.
Output: ../assets/audio/score.wav (48 kHz stereo, -16 LUFS integrated, <= -1 dBTP)."""
import os, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from pedalboard import Pedalboard, Reverb, HighpassFilter, LowpassFilter, HighShelfFilter, LowShelfFilter, Compressor, Gain, Limiter, PeakFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SF = "/usr/share/sounds/sf2/MuseScore_General_Full.sf2"
SR = 48000
LEN = 121.0
MID, WAV = os.path.join(HERE, "stems_midi"), os.path.join(HERE, "stems_wav")
os.makedirs(WAV, exist_ok=True)

# name: (gain dB, pan -1..1, reverb wet, extra fx)
MIX = {
    "pad":     (-6.0, 0.0, 0.35, [HighpassFilter(60), HighShelfFilter(6000, -3)]),
    "air":     (-14.0, 0.0, 0.5, [HighpassFilter(200), LowpassFilter(7000)]),
    "cello":   (-8.0, -0.15, 0.3, [HighpassFilter(45)]),
    "koto":    (-3.0, 0.25, 0.4, [HighpassFilter(150), PeakFilter(2500, 2.0, 1.0)]),
    "piano":   (1.0, -0.1, 0.45, [HighpassFilter(70)]),
    "harp":    (-5.0, 0.3, 0.45, [HighpassFilter(90)]),
    "pizz":    (-4.0, -0.25, 0.3, [HighpassFilter(60)]),
    "flute":   (-1.0, 0.05, 0.4, [HighpassFilter(200)]),
    "violins": (-6.0, -0.2, 0.4, [HighpassFilter(150), HighShelfFilter(7000, -2)]),
    "choir":   (-8.0, 0.0, 0.55, [HighpassFilter(150)]),
    "timpani": (-6.0, 0.0, 0.35, [HighpassFilter(35)]),
}


def render_stem(name):
    out = os.path.join(WAV, name + ".wav")
    subprocess.run(["fluidsynth", "-ni", "-R", "0", "-C", "0", "-g", "0.6", "-r", str(SR), "-F", out, SF,
                    os.path.join(MID, name + ".mid")], check=True, capture_output=True)
    a, sr = sf.read(out, dtype="float32", always_2d=True)
    assert sr == SR
    full = np.zeros((int(LEN * SR), 2), np.float32)
    n = min(len(a), len(full))
    full[:n] = a[:n]
    return full


def pan(a, p):
    l = np.cos((p + 1) * np.pi / 4); r = np.sin((p + 1) * np.pi / 4)
    mono = a.mean(axis=1)
    return np.stack([a[:, 0] * l * 1.414 * 0.5 + mono * l * 0.707, a[:, 1] * r * 1.414 * 0.5 + mono * r * 0.707], axis=1)


def lookahead_limit(x, ceiling_db=-1.2, look_ms=5.0, release_ms=120.0):
    """Peak limiter: gain = min(1, ceiling/peak) with look-ahead max filter and smooth release."""
    from scipy.ndimage import maximum_filter1d
    c = 10 ** (ceiling_db / 20)
    peak = np.abs(x).max(axis=1)
    look = int(look_ms * SR / 1000)
    pk = maximum_filter1d(peak, size=2 * look + 1)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    # release smoothing (attack is instant thanks to look-ahead)
    a = np.exp(-1.0 / (release_ms * SR / 1000))
    out = np.empty_like(g); cur = 1.0
    for i in range(len(g)):
        cur = g[i] if g[i] < cur else a * cur + (1 - a) * g[i]
        out[i] = cur
    return x * out[:, None]


STEMS = {}
hall = lambda wet: Reverb(room_size=0.88, damping=0.55, wet_level=wet, dry_level=1.0 - wet * 0.6, width=1.0)
mix = np.zeros((int(LEN * SR), 2), np.float32)
for name, (g, p, wet, fx) in MIX.items():
    a = render_stem(name)
    board = Pedalboard(fx + [hall(wet), Gain(g)])
    y = board(a.T, SR).T
    y = pan(y, p)
    peak = float(np.abs(y).max())
    print(f"{name:8s} peak {20*np.log10(peak+1e-9):6.1f} dBFS")
    mix += y
    STEMS[name] = y

master = Pedalboard([HighpassFilter(28), LowShelfFilter(120, 1.0), HighShelfFilter(9000, 1.0),
                     Compressor(threshold_db=-20, ratio=1.8, attack_ms=40, release_ms=400)])
y = master(mix.T, SR).T
meter = pyln.Meter(SR)
lufs = meter.integrated_loudness(y)
y = y * 10 ** ((-16.0 - lufs) / 20)
y = lookahead_limit(y, ceiling_db=-1.2)
# gentle fade out at the very end
fade = int(3.0 * SR)
y[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
os.makedirs(os.path.join(HERE, "..", "assets", "audio"), exist_ok=True)
out = os.path.join(HERE, "..", "assets", "audio", "score.wav")
sf.write(out, y, SR, subtype="PCM_24")
print("integrated", round(meter.integrated_loudness(y), 2), "LUFS; peak", round(20 * np.log10(np.abs(y).max()), 2), "dBFS ->", out)

SECTIONS = [(0, 12, "prologue"), (12, 32, "lake"), (32, 44, "wetlands"), (44, 56, "migration"), (56, 88, "birds"), (88, 104, "people"), (104, 116, "finale")]
print("\nper-section RMS dBFS (stems, pre-master)")
print("section    " + " ".join(f"{n[:6]:>7s}" for n in STEMS))
for t0, t1, lab in SECTIONS:
    row = []
    for n, y_ in STEMS.items():
        seg = y_[int(t0 * SR):int(t1 * SR)]
        r = np.sqrt((seg ** 2).mean() + 1e-12)
        row.append(f"{20*np.log10(r):7.1f}")
    print(f"{lab:10s} " + " ".join(row))
