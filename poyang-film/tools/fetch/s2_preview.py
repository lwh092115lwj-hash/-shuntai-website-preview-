import sys, rasterio, numpy as np
from PIL import Image
B = "https://sentinel-cogs.s3.us-west-2.amazonaws.com/"
scene, out, factor = sys.argv[1], sys.argv[2], int(sys.argv[3])
name = scene.rstrip("/").rsplit("/", 1)[-1].replace("_L2A", "")
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif"):
    with rasterio.open(B + scene + "TCI.tif") as src:
        h, w = src.height // factor, src.width // factor
        a = src.read(out_shape=(3, h, w))
Image.fromarray(np.moveaxis(a, 0, -1)).save(out, quality=90); print(out, w, h)
