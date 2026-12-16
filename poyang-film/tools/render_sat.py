"""Render the satellite sequence (film 11.0s -> 45.0s) to film/public/sat.mp4 and the per-frame camera to film/src/data/sat_camera.json.

Inputs (scratch): low_20h.png / high_20h.png (harmonised TCI mosaics, 20 m, UTM 50N), low/high B03 & B08 (20 m),
wucheng_10h.png (10 m detail). Contains modified Copernicus Sentinel data 2020, 2024.
"""
import json, os, subprocess, sys, math
import numpy as np, cv2
from scipy.ndimage import distance_transform_edt, gaussian_filter, binary_fill_holes
from pyproj import Transformer

S2 = "/tmp/claude-0/s/333219546814/scratchpad/s2/"
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT_MP4 = os.path.join(ROOT, "film", "public", "sat.mp4")
OUT_CAM = os.path.join(ROOT, "film", "src", "data", "sat_camera.json")
FPS, W, H = 30, 1920, 1080
T0, T1 = 11.0, 45.0
PREVIEW = "--preview" in sys.argv          # render a handful of stills instead of the video
BG = np.array([0.043, 0.055, 0.063], np.float32)  # ink background (matches film)

def geo(path):
    d = dict(l.strip().split("=", 1) for l in open(path + ".geo.txt"))
    t = eval(d["transform"])
    return t[0], t[2], t[4], t[5]   # res, x0, -res, y0

RES, X0, _, Y0 = geo(S2 + "low_20h.png")
utm = Transformer.from_crs("EPSG:4326", "EPSG:32650", always_xy=True)
def ll2px(lon, lat, res=RES, x0=X0, y0=Y0):
    x, y = utm.transform(lon, lat)
    return (x - x0) / res, (y0 - y) / res

# ---------------------------------------------------------------- load + grade
def load_rgb(p):
    a = cv2.imread(p, cv2.IMREAD_COLOR)[:, :, ::-1]
    return a.astype(np.float32) / 255.0

low = load_rgb(S2 + "low_20h.png"); high = load_rgb(S2 + "high_20h.png")
valid = binary_fill_holes((low.sum(-1) > 0.0) & (high.sum(-1) > 0.0))   # only the outer no-data border counts as edge
print("loaded", low.shape, flush=True)

lum = lambda a: a[..., 0] * 0.2126 + a[..., 1] * 0.7152 + a[..., 2] * 0.0722
samp = np.concatenate([lum(low)[valid][::97], lum(high)[valid][::97]])
BP, WP = np.percentile(samp, 0.05) * 0.7, np.percentile(samp, 99.85)

def grade(a, warm=0.0):
    x = np.clip((a - BP) / (WP - BP), 0, 1)
    x = x ** 0.86
    x = 0.035 + x * 0.965                                     # lifted toe: keep forest/mountain texture
    x = x * 0.72 + (x * x * (3 - 2 * x)) * 0.28                 # gentle S-curve
    l = lum(x)[..., None]
    x = l + (x - l) * 1.12                                      # saturation
    sh = np.clip(1 - l * 2.2, 0, 1); hi = np.clip((l - 0.45) * 1.8, 0, 1)
    x = x + sh * np.array([-0.012, 0.004, 0.018]) + hi * np.array([0.022 + warm, 0.012, -0.012])
    return np.clip(x, 0, 1).astype(np.float32)

low_g, high_g = grade(low), grade(high)
del low, high

# ---------------------------------------------------------------- water masks + emergence field
def ndwi(tag):
    g = np.load(S2 + f"{tag}_B03.npy").astype(np.float32); n = np.load(S2 + f"{tag}_B08.npy").astype(np.float32)
    return (g - n) / (g + n + 1e-6)
wl = gaussian_filter(ndwi("low"), 1.0) > 0.02
wh = gaussian_filter(ndwi("high"), 1.0) > 0.02
emerging = wh & ~wl & valid
dist = distance_transform_edt(~wl)                       # distance from the winter channels
D = np.percentile(dist[emerging], 97) if emerging.any() else 1.0
rng = np.random.default_rng(5)
noise = gaussian_filter(rng.standard_normal(dist.shape).astype(np.float32), 18)
noise /= np.abs(noise).max() + 1e-6
te = 1.0 - np.clip(dist / D, 0, 1)                       # far from channel -> emerges first (small te)
te = np.clip(te * 0.82 + 0.08 + noise * 0.07, 0, 1).astype(np.float32)
te[~emerging] = -1.0                                     # marker: not an emerging pixel
print("emerging fraction", float(emerging.mean()), flush=True)

# edge alpha (float in the void)
alpha = np.clip(distance_transform_edt(np.pad(valid, 1))[1:-1, 1:-1] / 520.0, 0, 1).astype(np.float32)   # 520 px = 10 km feather
alpha = alpha * alpha * (3 - 2 * alpha)

# ---------------------------------------------------------------- pyramids
def pyramid(a, levels=4):
    out = [a]
    for _ in range(levels - 1):
        a = cv2.resize(a, (a.shape[1] // 2, a.shape[0] // 2), interpolation=cv2.INTER_AREA)
        out.append(a)
    return out
P_low, P_high, P_te, P_alpha = pyramid(low_g), pyramid(high_g), pyramid(te), pyramid(alpha)

# ---------------------------------------------------------------- 10 m detail (Wucheng), colour matched to the 20 m low mosaic
DRES, DX0, _, DY0 = geo(S2 + "wucheng_10h.png")
det = load_rgb(S2 + "wucheng_10h.png")
dvalid = binary_fill_holes(det.sum(-1) > 0.0)
det_g = grade(det)
# match colour statistics against the same area of the graded 20 m mosaic
dx0, dy0 = (DX0 - X0) / RES, (Y0 - DY0) / RES
ref = low_g[int(dy0):int(dy0 + det.shape[0] / 2), int(dx0):int(dx0 + det.shape[1] / 2)]
small = cv2.resize(det_g, (ref.shape[1], ref.shape[0]), interpolation=cv2.INTER_AREA)
m = (small.sum(-1) > 0.02) & (ref.sum(-1) > 0.02)
for c in range(3):
    a, b = small[..., c][m], ref[..., c][m]
    det_g[..., c] = np.clip((det_g[..., c] - a.mean()) / (a.std() + 1e-6) * b.std() + b.mean(), 0, 1)
dalpha = np.clip(distance_transform_edt(np.pad(dvalid, 1))[1:-1, 1:-1] / 260.0, 0, 1).astype(np.float32)
dalpha = dalpha * dalpha * (3 - 2 * dalpha)
del det
print("detail", det_g.shape, flush=True)

# ---------------------------------------------------------------- camera
# (film time s, lat, lon, metres per screen pixel)
KEYS = [
    (11.0, 29.685, 116.12, 24.0),
    (17.0, 29.52, 116.15, 40.0),
    (23.0, 29.26, 116.08, 88.0),
    (28.0, 29.03, 115.90, 136.0),
    (32.5, 29.02, 115.93, 124.0),
    (37.5, 29.16, 116.03, 46.0),
    (45.0, 29.195, 116.035, 12.5),
]
def ease(u): return u * u * (3 - 2 * u)
def cam_at(t):
    t = min(max(t, KEYS[0][0]), KEYS[-1][0])
    for i in range(len(KEYS) - 1):
        a, b = KEYS[i], KEYS[i + 1]
        if a[0] <= t <= b[0]:
            u = (t - a[0]) / (b[0] - a[0])
            # Catmull-Rom on position (smooth through keys), eased log-zoom
            p0 = KEYS[max(i - 1, 0)]; p3 = KEYS[min(i + 2, len(KEYS) - 1)]
            def cr(k):
                y0, y1, y2, y3 = p0[k], a[k], b[k], p3[k]
                return 0.5 * ((2 * y1) + (-y0 + y2) * u + (2 * y0 - 5 * y1 + 4 * y2 - y3) * u * u + (-y0 + 3 * y1 - 3 * y2 + y3) * u ** 3)
            lat, lon = cr(1), cr(2)
            z = math.exp(math.log(a[3]) + (math.log(b[3]) - math.log(a[3])) * ease(u))
            return lat, lon, z
    return KEYS[-1][1], KEYS[-1][2], KEYS[-1][3]

# recede progress (film time)
def recede(t): return ease(min(max((t - 28.4) / 4.4, 0), 1))

def warp(src, cx, cy, s, border=0.0):
    """sample src so that src pixel (cx,cy) lands at screen centre, s = src px per screen px"""
    M = np.array([[1 / s, 0, W / 2 - cx / s], [0, 1 / s, H / 2 - cy / s]], np.float32)
    flags = cv2.INTER_LINEAR if s < 1.0 else cv2.INTER_LINEAR
    return cv2.warpAffine(src, M, (W, H), flags=flags | cv2.WARP_FILL_OUTLIERS, borderMode=cv2.BORDER_CONSTANT, borderValue=border)

def sample_level(P, lvl_f, cx, cy, mpp, border=0.0):
    """trilinear: blend pyramid levels floor/ceil of lvl_f"""
    l0 = int(np.clip(math.floor(lvl_f), 0, len(P) - 1)); l1 = min(l0 + 1, len(P) - 1); f = float(np.clip(lvl_f - l0, 0, 1))
    def at(l):
        res = RES * 2 ** l
        return warp(P[l], cx / 2 ** l, cy / 2 ** l, mpp / res, border)
    a = at(l0)
    if f < 1e-3 or l1 == l0: return a
    return a * (1 - f) + at(l1) * f

def frame(t):
    lat, lon, mpp = cam_at(t)
    cx, cy = ll2px(lon, lat)
    lvl = max(0.0, math.log2(max(mpp, RES) / RES))
    p = recede(t)
    lo = sample_level(P_low, lvl, cx, cy, mpp); hi = sample_level(P_high, lvl, cx, cy, mpp)
    if p <= 0: img = hi
    elif p >= 1: img = lo
    else:
        tt = sample_level(P_te, lvl, cx, cy, mpp, border=-1.0)
        band = 0.06
        m_emerg = np.clip((p * 1.08 - tt + band) / (2 * band), 0, 1)
        m_emerg = m_emerg * m_emerg * (3 - 2 * m_emerg)
        m_other = np.float32(min(max((p - 0.15) / 0.75, 0), 1))
        m = np.where(tt >= 0, m_emerg, m_other)[..., None]
        img = hi * (1 - m) + lo * m
    al = sample_level(P_alpha, lvl, cx, cy, mpp)[..., None]
    # 10 m detail fades in below 22 m/px
    wdet = float(np.clip((22.0 - mpp) / 8.0, 0, 1))
    if wdet > 0:
        dcx, dcy = ll2px(lon, lat, DRES, DX0, DY0)
        d = warp(det_g, dcx, dcy, mpp / DRES)
        da = warp(dalpha, dcx, dcy, mpp / DRES)[..., None] * wdet
        img = img * (1 - da) + d * da
    out = BG + (img - BG) * al
    return out, (lat, lon, mpp, cx, cy)

# ---------------------------------------------------------------- labels (geo) for the Remotion overlay
LABELS = [
    dict(id="yangtze", zh="长江", en="YANGTZE RIVER", lon=115.97, lat=29.728, t0=11.8, t1=15.3),
    dict(id="hukou", zh="湖口", en="HUKOU", lon=116.215, lat=29.735, t0=12.2, t1=15.6),
    dict(id="lushan", zh="庐山", en="MOUNT LU", lon=115.975, lat=29.545, t0=15.0, t1=23.5),
    dict(id="nanchang", zh="南昌", en="NANCHANG", lon=115.87, lat=28.68, t0=22.5, t1=31.5),
    dict(id="poyang", zh="鄱阳湖", en="POYANG LAKE", lon=116.30, lat=29.05, t0=21.5, t1=31.5),
]
for L in LABELS:
    L["px"], L["py"] = ll2px(L["lon"], L["lat"])

if PREVIEW:
    os.makedirs("/tmp/claude-0/s/333219546814/scratchpad/satprev", exist_ok=True)
    for t in [11.0, 15.0, 20.0, 26.0, 28.0, 29.6, 30.6, 31.6, 33.0, 36.0, 40.0, 44.5]:
        img, _ = frame(t)
        cv2.imwrite(f"/tmp/claude-0/s/333219546814/scratchpad/satprev/t{t:05.1f}.jpg", (np.clip(img, 0, 1)[:, :, ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
        print("preview", t, flush=True)
    sys.exit(0)

os.makedirs(os.path.dirname(OUT_MP4), exist_ok=True)
n = int(round((T1 - T0) * FPS))
CH = [a for a in sys.argv if a.startswith("--chunk=")]
ci, cn = (map(int, CH[0][8:].split("/")) if CH else (0, 1))
k0, k1 = n * ci // cn, n * (ci + 1) // cn
if cn > 1: OUT_MP4 = OUT_MP4.replace(".mp4", f"_part{ci}.mp4")
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                       "-c:v", "libx264", "-preset", "slow", "-crf", "12", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT_MP4], stdin=subprocess.PIPE)
cams = []
rng2 = np.random.default_rng(1)
for k in range(k0, k1):
    t = T0 + k / FPS
    img, cam = frame(t)
    # tiny dither to avoid banding in the dark void
    img = img + (rng2.random((H, W, 1), dtype=np.float32) - 0.5) / 255.0
    ff.stdin.write((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes())
    cams.append([round(v, 3) for v in cam])
    if k % 60 == 0: print(f"frame {k}/{n} [{k0}-{k1})", flush=True)
ff.stdin.close(); ff.wait()
if cn > 1: OUT_CAM = OUT_CAM.replace(".json", f"_part{ci}.json")
json.dump(dict(t0=T0, fps=FPS, res=RES, w=W, h=H, k0=k0, cams=cams, labels=LABELS), open(OUT_CAM, "w"))
print("wrote", OUT_MP4)
