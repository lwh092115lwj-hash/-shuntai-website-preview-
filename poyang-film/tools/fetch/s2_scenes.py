import sys, re, json, requests, concurrent.futures as cf
B = "https://sentinel-cogs.s3.us-west-2.amazonaws.com"
def ls(prefix):
    r = requests.get(B + "/", params={"list-type": "2", "prefix": prefix, "delimiter": "/"}, timeout=60)
    return re.findall(r"<Prefix>([^<]*)</Prefix>", r.text)[1:]
tile = sys.argv[1]; years = sys.argv[2].split(","); months = sys.argv[3].split(",")
z, band, sq = tile[:2], tile[2], tile[3:]
prefixes = [f"sentinel-s2-l2a-cogs/{z}/{band}/{sq}/{y}/{int(m)}/" for y in years for m in months]
scenes = [s for p in prefixes for s in ls(p)]
def cc(s):
    name = s.rstrip("/").rsplit("/", 1)[-1]
    try:
        j = requests.get(f"{B}/{s}{name}.json", timeout=60).json(); p = j["properties"]
        return (p["datetime"][:10], p.get("eo:cloud_cover"), p.get("s2:nodata_pixel_percentage"), s)
    except Exception as e: return (name, None, None, s)
with cf.ThreadPoolExecutor(6) as ex: res = sorted(ex.map(cc, scenes), key=lambda r: (r[1] is None, r[1] or 0))
for r in res[:25]: print(r)
