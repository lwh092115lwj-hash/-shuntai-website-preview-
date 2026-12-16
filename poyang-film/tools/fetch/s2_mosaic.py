"""Mosaic Sentinel-2 TCI COGs over a lon/lat bbox at a given resolution (m). Usage: s2_mosaic.py out.png res lonmin latmin lonmax latmax scene_prefix..."""
import sys, rasterio, numpy as np
from rasterio.merge import merge
from rasterio.warp import transform_bounds
from PIL import Image
B = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
out, res = sys.argv[1], float(sys.argv[2]); bb = list(map(float, sys.argv[3:7])); scenes = sys.argv[7:]
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif", GDAL_HTTP_MAX_RETRY="5", GDAL_HTTP_RETRY_DELAY="2"):
    srcs = [rasterio.open(B + s + "TCI.tif") for s in scenes]
    bounds = transform_bounds("EPSG:4326", srcs[0].crs, *bb)
    # first scene listed wins where scenes overlap; method 'first' skips nodata(0)
    arr, tr = merge(srcs, bounds=bounds, res=res, nodata=0, method="first", resampling=rasterio.enums.Resampling.average)
img = np.moveaxis(arr[:3], 0, -1)
Image.fromarray(img).save(out); print(out, img.shape, "nodata frac", float((img.sum(-1) == 0).mean()))
with open(out + ".geo.txt", "w") as f: f.write(f"crs={srcs[0].crs}\ntransform={tuple(tr)}\nbounds_utm={bounds}\nbbox_lonlat={bb}\n")
