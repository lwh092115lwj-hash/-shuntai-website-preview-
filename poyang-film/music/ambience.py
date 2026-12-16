"""Synthesised ambience beds: lake wind and soft water lapping. Writes ../assets/audio/ambience.wav (48 kHz stereo).
Level is kept low here; final balance happens in the film mix."""
import os, numpy as np, soundfile as sf
from pedalboard import Pedalboard, LowpassFilter, HighpassFilter, Reverb

SR = 48000
LEN = 121.0
rng = np.random.default_rng(3)
n = int(LEN * SR)
t = np.arange(n) / SR


def pink(n):
    # Voss-McCartney-ish pink noise via FFT shaping
    w = rng.standard_normal(n)
    f = np.fft.rfft(w)
    freqs = np.fft.rfftfreq(n, 1 / SR)
    f[1:] /= np.sqrt(freqs[1:])
    f[0] = 0
    p = np.fft.irfft(f, n)
    return p / np.abs(p).max()


def smooth_lfo(n, rate_hz, seed):
    r = np.random.default_rng(seed)
    k = int(LEN * rate_hz) + 4
    pts = r.uniform(0.0, 1.0, k)
    x = np.linspace(0, k - 3, n)
    i = x.astype(int); fr = x - i
    # cosine interpolation between random points
    m = (1 - np.cos(fr * np.pi)) / 2
    return pts[i] * (1 - m) + pts[i + 1] * m


# wind: band-limited pink noise, gusting
wl = Pedalboard([HighpassFilter(180), LowpassFilter(1400)])(pink(n)[None, :].astype(np.float32), SR)[0]
wr = Pedalboard([HighpassFilter(180), LowpassFilter(1400)])(pink(n)[None, :].astype(np.float32), SR)[0]
gust = 0.35 + 0.65 * smooth_lfo(n, 0.12, 11) ** 1.5
wind = np.stack([wl * gust, wr * (0.35 + 0.65 * smooth_lfo(n, 0.12, 12) ** 1.5)], 1)

# water lapping: short filtered noise swells at irregular intervals
water = np.zeros((n, 2), np.float32)
tt = 0.3
while tt < LEN - 1:
    dur = rng.uniform(0.25, 0.6)
    L = int(dur * SR)
    env = np.sin(np.linspace(0, np.pi, L)) ** 3
    burst = rng.standard_normal(L) * env * rng.uniform(0.4, 1.0)
    pos = rng.uniform(-0.6, 0.6)
    s = int(tt * SR)
    water[s:s + L, 0] += burst * (1 - pos) / 2
    water[s:s + L, 1] += burst * (1 + pos) / 2
    tt += rng.uniform(0.35, 1.1)
water = Pedalboard([HighpassFilter(250), LowpassFilter(2200), Reverb(room_size=0.3, wet_level=0.2, dry_level=0.8)])(water.T.astype(np.float32), SR).T

wind /= np.abs(wind).max(); water /= np.abs(water).max()
amb = 0.55 * wind + 0.35 * water
# envelope: present in prologue & satellite sections, gone under the bird climax, back softly at the end
env = np.interp(t, [0, 1.5, 12, 30, 44, 50, 88, 92, 104, 110, 121], [0, 1, 0.8, 0.6, 0.55, 0.0, 0.0, 0.45, 0.45, 0.0, 0.0])
amb = amb * env[:, None]
amb = amb / np.abs(amb).max() * 10 ** (-12 / 20)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "audio", "ambience.wav")
sf.write(out, amb.astype(np.float32), SR, subtype="PCM_24")
print("wrote", out)
