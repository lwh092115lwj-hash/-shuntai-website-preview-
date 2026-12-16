"""Grade the selected iNaturalist photos into a consistent film look -> film/public/photos/<key>.jpg"""
import os, glob, json
import numpy as np, cv2

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "assets", "photos")
DST = os.path.join(ROOT, "film", "public", "photos")
os.makedirs(DST, exist_ok=True)

# key: (source index, preset, extra)
SHOTS = {
    "golden_cranes": (139, "golden", {"exp": -0.13}),
    "common_cranes_sky": (147, "sky", {}),
    "tundra_swans": (113, "sky", {"exp": -0.03}),
    "siberian_family": (197, "natural", {"clahe": 1.6, "exp": 0.02}),
    "spoonbills": (226, "natural", {"clahe": 1.8, "exp": 0.03}),
    "stork_flight": (70, "sky", {"warm": 0.03}),
    "crane_takeoff": (142, "natural", {"clahe": 2.2, "exp": 0.02}),
    "swan_geese": (26, "natural", {"clahe": 1.4}),
    "cormorant_mist": (211, "ink", {}),
    "heron_landing": (37, "ink", {"clahe": 1.6}),
    "heron_flight": (40, "ink", {"exp": 0.05}),
    "egret_mist": (115, "ink", {"exp": 0.08}),
    "crane_flock": (143, "natural", {"clahe": 2.4, "sat": 0.82}),
}

# second pass (non-commercial version): CC BY-NC photos from iNaturalist, see assets/photos/selection_nc.json
NC_SHOTS = {
    "crane_pair": ("sky", {"exp": -0.05}),
    "swan_flight": ("natural", {"exp": -0.03, "sat": 0.92}),
    "siberian_pair": ("sky", {"sat": 0.72, "exp": -0.04}),
    "siberian_flock_ground": ("natural", {"clahe": 1.3}),
    "spoonbill_trio": ("sky", {"exp": -0.05}),
    "avocet_flock": ("sky", {"con": 1.14, "exp": 0.02}),
    "swan_goose_flight": ("sky", {"sat": 0.7, "exp": -0.04}),
    "birdwatchers": ("ink", {"exp": -0.14, "con": 1.08}),
    "siberian_takeoff": ("natural", {"sat": 0.88, "exp": -0.08}),
}

PRESETS = {
    # contrast, saturation, warm (highlights), cool (shadows), lift, exposure
    "natural": dict(con=1.10, sat=0.88, warm=0.025, cool=0.015, lift=0.035, exp=0.0),
    "sky":     dict(con=1.08, sat=0.85, warm=0.02, cool=0.02, lift=0.03, exp=-0.07),
    "golden":  dict(con=1.18, sat=1.02, warm=0.03, cool=0.01, lift=0.03, exp=-0.02),
    "ink":     dict(con=1.16, sat=0.16, warm=0.03, cool=0.0, lift=0.05, exp=0.0),
}


def clahe(rgb, clip):
    lab = cv2.cvtColor((rgb * 255).astype(np.uint8), cv2.COLOR_RGB2LAB)
    c = cv2.createCLAHE(clipLimit=clip, tileGridSize=(6, 6))
    lab[..., 0] = c.apply(lab[..., 0])
    return cv2.cvtColor(lab, cv2.COLOR_LAB2RGB).astype(np.float32) / 255.0


def grade(rgb, p):
    x = rgb
    if p.get("clahe"):
        x = clahe(x, p["clahe"])
    x = np.clip(x * (1 + p["exp"]) + p["exp"] * 0.3, 0, 1)
    # contrast around mid grey with soft shoulder (filmic)
    x = 0.5 + (x - 0.5) * p["con"]
    x = np.clip(x, 0, 1)
    x = x - (np.clip(x - 0.8, 0, 1) ** 2) * 0.9          # highlight roll-off
    l = (x[..., 0] * 0.2126 + x[..., 1] * 0.7152 + x[..., 2] * 0.0722)[..., None]
    x = l + (x - l) * p["sat"]
    sh = np.clip(1 - l * 2.0, 0, 1); hi = np.clip((l - 0.5) * 2.0, 0, 1)
    x = x + sh * np.array([-0.5, 0.1, 0.6]) * p["cool"] + hi * np.array([1.0, 0.55, -0.4]) * p["warm"]
    x = p["lift"] + x * (1 - p["lift"])                    # lifted blacks
    return np.clip(x, 0, 1)


meta = {}
sel = {r["idx"]: r for r in json.load(open(os.path.join(SRC, "selection.json")))}
sel_nc = json.load(open(os.path.join(SRC, "selection_nc.json")))
jobs = [(k, os.path.join(SRC, f"i{idx:03d}_" + "*"), pr, ex, sel[idx]) for k, (idx, pr, ex) in SHOTS.items()]
jobs += [(k, os.path.join(SRC, sel_nc[k]["file"]), pr, ex, sel_nc[k]) for k, (pr, ex) in NC_SHOTS.items()]
for key, pattern, preset, extra, r in jobs:
    f = glob.glob(pattern)[0]
    rgb = cv2.imread(f, cv2.IMREAD_COLOR)[:, :, ::-1].astype(np.float32) / 255.0
    p = dict(PRESETS[preset]); p.update(extra)
    out = grade(rgb, p)
    # light denoise for the hazy/noisy ones keeps the grain overlay in charge of texture
    out8 = (out * 255 + 0.5).astype(np.uint8)
    if preset in ("ink", "natural"):
        out8 = cv2.fastNlMeansDenoisingColored(out8, None, 3, 3, 5, 15)
    cv2.imwrite(os.path.join(DST, key + ".jpg"), out8[:, :, ::-1], [cv2.IMWRITE_JPEG_QUALITY, 94])
    meta[key] = dict(w=out8.shape[1], h=out8.shape[0], taxon=r["taxon"], license=r["license"], author=r["name"] or r["login"],
                     login=r["login"], url=f"https://www.inaturalist.org/photos/{r['photo_id']}")
    print(key, out8.shape)
json.dump(meta, open(os.path.join(ROOT, "film", "src", "data", "photos.json"), "w"), ensure_ascii=False, indent=1)
