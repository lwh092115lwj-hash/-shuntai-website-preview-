"""Final soundtrack: original score + synthesized ambience + real crane recordings (Freesound, see credits.json),
placed on picture cues. Output: film/public/audio/soundtrack.wav (48 kHz, -16 LUFS, -1.2 dBFS ceiling)."""
import os, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from pedalboard import Pedalboard, Reverb, HighpassFilter, LowpassFilter

SR = 48000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
A = os.path.join(ROOT, "assets", "audio")
OUT = os.path.join(ROOT, "film", "public", "audio", "soundtrack.wav")
LEN = 120.0


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def lookahead_limit(x, ceiling_db=-1.2, look_ms=5.0, release_ms=120.0):
    from scipy.ndimage import maximum_filter1d
    c = 10 ** (ceiling_db / 20)
    pk = maximum_filter1d(np.abs(x).max(axis=1), size=2 * int(look_ms * SR / 1000) + 1)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    a = np.exp(-1.0 / (release_ms * SR / 1000))
    out = np.empty_like(g); cur = 1.0
    for i in range(len(g)):
        cur = g[i] if g[i] < cur else a * cur + (1 - a) * g[i]
        out[i] = cur
    return x * out[:, None]


mix = np.zeros((int(LEN * SR), 2), np.float32)


def place(x, at, gain_db, fade_in=0.4, fade_out=1.2):
    x = x.copy()
    n = len(x)
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    if fi: x[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi))[:, None] ** 2
    if fo: x[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))[:, None] ** 2
    s = int(at * SR); e = min(s + n, len(mix))
    mix[s:e] += x[: e - s] * 10 ** (gain_db / 20)


score = sf.read(os.path.join(A, "score.wav"), dtype="float32")[0]
amb = sf.read(os.path.join(A, "ambience.wav"), dtype="float32")[0]
place(score[: len(mix)], 0, 0.0, 0, 0)
place(amb[: len(mix)], 0, -2.0, 0, 0)

# recordings sit "in the landscape": gentle HPF/LPF + a touch of the same hall as the score
room = Pedalboard([HighpassFilter(180), LowpassFilter(9000), Reverb(room_size=0.7, damping=0.6, wet_level=0.18, dry_level=0.9, width=1.0)])
far = Pedalboard([HighpassFilter(260), LowpassFilter(5200), Reverb(room_size=0.9, damping=0.7, wet_level=0.35, dry_level=0.7, width=1.0)])


def clip(f, t0, t1, board=room):
    x = load(os.path.join(A, "sfx", f))[int(t0 * SR): int(t1 * SR)]
    return board(x.T, SR).T.astype(np.float32)


# (file, src_in, src_out, film_at, gain_db, fade_in, fade_out, board)
CUES = [
    ("a8d7c1bd.mp3", 3.6, 9.5, 7.2, -5, 0.8, 2.5, far),        # prologue: a lone call over the golden haze
    ("945bd746.mp3", 20.0, 35.0, 43.5, 4, 3.0, 2.0, room),      # migration map: the flock comes closer
    ("7ae90fbf.mp3", 4.6, 9.0, 56.15, -11, 0.05, 2.5, room),    # downbeat of the bird section
    ("a8d7c1bd.mp3", 11.6, 18.4, 64.4, -10, 0.5, 2.0, far),     # Siberian cranes, a chorus across the water
    ("5a54aad4.mp3", 0.0, 5.5, 79.9, -16, 0.2, 2.0, room),      # take-off
    ("9f86d17b.mp3", 0.0, 15.0, 88.6, 6, 2.0, 3.0, room),       # ink section: meadow air, distant cranes
    ("a8d7c1bd.mp3", 44.6, 52.6, 103.6, -9, 1.0, 3.0, far),    # the great flock
]
for f, s0, s1, at, g, fi, fo, b in CUES:
    place(clip(f, s0, s1, b), at, g, fi, fo)

# final fade to silence
fo = int(3.0 * SR)
mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
meter = pyln.Meter(SR)

lufs = meter.integrated_loudness(mix)
mix = pyln.normalize.loudness(mix, lufs, -16.0)
print("pre-limiter peak %.2f dBFS" % (20 * np.log10(np.abs(mix).max())))
mix = lookahead_limit(mix, -1.2)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
sf.write(OUT, mix, SR, subtype="PCM_24")
print("in %.2f LUFS -> out %.2f LUFS, peak %.2f dBFS" % (lufs, meter.integrated_loudness(mix), 20 * np.log10(np.abs(mix).max())))
for a, b in [(0, 12), (12, 44), (44, 56), (56, 64), (64, 72), (72, 80), (80, 88), (88, 104), (104, 116), (116, 120)]:
    seg = mix[a * SR: b * SR]
    print(f"{a:3d}-{b:3d}s  rms {20*np.log10(np.sqrt((seg**2).mean())+1e-9):6.1f} dB")
