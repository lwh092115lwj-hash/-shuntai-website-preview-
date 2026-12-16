"""Per-scene grids -> radiometric matching in overlaps -> feathered composite. Usage: s2_harmonize.py out.png res lonmin latmin lonmax latmax ref_scene other_scene..."""
import sys, rasterio, numpy as np
from rasterio.merge import merge
from rasterio.warp import transform_bounds
from scipy.ndimage import distance_transform_edt, binary_erosion
from PIL import Image
B = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
out, res = sys.argv[1], float(sys.argv[2]); bb = list(map(float, sys.argv[3:7])); scenes = sys.argv[7:]
grids = []
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif", GDAL_HTTP_MAX_RETRY="5", GDAL_HTTP_RETRY_DELAY="2"):
    for s in scenes:
        src = rasterio.open(B + s + "TCI.tif")
        bounds = transform_bounds("EPSG:4326", src.crs, *bb)
        a, tr = merge([src], bounds=bounds, res=res, nodata=0, resampling=rasterio.enums.Resampling.average)
        grids.append(np.moveaxis(a[:3], 0, -1).astype(np.float32)); print("read", s, a.shape, flush=True)
H, W, _ = grids[0].shape
valid = [g.sum(-1) > 0 for g in grids]
acc = grids[0].copy(); accv = valid[0].copy()
for g, v in zip(grids[1:], valid[1:]):
    ov = binary_erosion(v & accv, iterations=5)
    if ov.sum() > 1000:
        for c in range(3):   # robust linear fit g -> acc in overlap (match percentiles)
            p = np.percentile(g[ov, c], [5, 50, 95]); q = np.percentile(acc[ov, c], [5, 50, 95])
            gain = (q[2] - q[0]) / max(p[2] - p[0], 1e-3); off = q[1] - gain * p[1]
            g[..., c] = np.where(v, g[..., c] * gain + off, 0)
        print("matched overlap px", int(ov.sum()), flush=True)
    # feather: weight by distance to own nodata edge, blended where both valid
    da = distance_transform_edt(accv); dg = distance_transform_edt(v)
    w = np.clip(dg / (da + dg + 1e-6), 0, 1)
    w = np.where(accv & v, w, np.where(v, 1.0, 0.0))[..., None]
    acc = acc * (1 - w) + g * w; accv = accv | v
img = np.clip(acc, 0, 255).astype(np.uint8)
Image.fromarray(img).save(out); print(out, img.shape, "nodata", float((~accv).mean()))
with open(out + ".geo.txt", "w") as f: f.write(f"crs={src.crs}\ntransform={tuple(tr)}\nbounds_utm={bounds}\nbbox_lonlat={bb}\nres={res}\n")
