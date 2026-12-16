"""Mosaic one Sentinel-2 band (uint16) over a lon/lat bbox. Usage: s2_band.py out.npy band res lonmin latmin lonmax latmax scene..."""
import sys, rasterio, numpy as np
from rasterio.merge import merge
from rasterio.warp import transform_bounds
B = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
out, band, res = sys.argv[1], sys.argv[2], float(sys.argv[3]); bb = list(map(float, sys.argv[4:8])); scenes = sys.argv[8:]
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif", GDAL_HTTP_MAX_RETRY="5", GDAL_HTTP_RETRY_DELAY="2"):
    srcs = [rasterio.open(B + s + band + ".tif") for s in scenes]
    bounds = transform_bounds("EPSG:4326", srcs[0].crs, *bb)
    arr, tr = merge(srcs, bounds=bounds, res=res, nodata=0, method="first", resampling=rasterio.enums.Resampling.average)
np.save(out, arr[0]); print(out, arr.shape)
