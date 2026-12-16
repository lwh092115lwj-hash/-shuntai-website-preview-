"""Build the migration map data (SVG path strings in a 1920x1080 space) -> film/src/data/map.json"""
import json, os, math
import numpy as np
import shapely
from pyproj import Transformer
from shapely.geometry import shape, box, LineString, mapping
from shapely.ops import transform as shp_transform

NE = "/tmp/claude-0/s/333219546814/scratchpad/ne/"
OUT = os.path.join(os.path.dirname(__file__), "..", "film", "src", "data", "map.json")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
tr = Transformer.from_crs("EPSG:4326", "+proj=laea +lat_0=48 +lon_0=125 +datum=WGS84", always_xy=True)
POYANG = (116.25, 29.1)
# view: fit this lon/lat window
clip_ll = box(20, -5, 200, 84)  # generous: the real crop happens in screen space (view_box)
W, H = 1920, 1080
_px, _py = tr.transform(*POYANG)
_ax, _ay = tr.transform(148.0, 70.3)
ANCHOR = (780, 850)              # where Poyang sits on screen
scale = (850 - 150) / (_ay - _py)  # Yakutia lands ~150 px from the top


def proj(lon, lat):
    x, y = tr.transform(lon, lat)
    return (ANCHOR[0] + (x - _px) * scale, ANCHOR[1] - (y - _py) * scale)


def to_path(geom, tol=0.6):
    g = shp_transform(lambda x, y, z=None: tuple(np.array(proj(np.array(x), np.array(y)))), geom)
    g = shapely.make_valid(g).intersection(view_box)  # crop off-screen so no clip edge is ever visible
    if g.is_empty: return ""
    g = g.simplify(tol)
    parts = []
    def ring(coords):
        c = list(coords)
        if len(c) < 3: return ""
        return "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in c) + "Z"
    def line(coords):
        c = list(coords)
        return "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in c)
    geoms = getattr(g, "geoms", [g])
    for gg in geoms:
        if gg.geom_type == "Polygon":
            parts.append(ring(gg.exterior.coords))
            for i in gg.interiors: parts.append(ring(i.coords))
        elif gg.geom_type == "LineString":
            parts.append(line(gg.coords))
    return "".join(parts)


view_box = box(-200, -200, W + 200, H + 200)
land = []
for f in json.load(open(NE + "ne_50m_land.geojson"))["features"]:
    g = shape(f["geometry"]).intersection(clip_ll)
    if g.is_empty: continue
    p = to_path(g)
    if p: land.append(p)
lakes = []
for f in json.load(open(NE + "ne_50m_lakes.geojson"))["features"]:
    g = shape(f["geometry"]).intersection(clip_ll)
    if g.is_empty or g.area < 0.3: continue
    lakes.append(to_path(g))
rivers = []
for f in json.load(open(NE + "ne_50m_rivers_lake_centerlines.geojson"))["features"]:
    nm = (f["properties"].get("name") or "")
    if any(k in nm for k in ["Chang", "Yangtze", "Amur", "Lena", "Huang", "Yellow", "Heilong", "Yenisey", "Kolyma", "Indigirka"]):
        g = shape(f["geometry"]).intersection(clip_ll)
        if not g.is_empty: rivers.append(to_path(g, tol=0.4))
grat = []
for lon in range(70, 200, 10):
    pts = [proj(lon, lat) for lat in np.linspace(5, 82, 60)]
    grat.append("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in pts))
for lat in range(10, 90, 10):
    pts = [proj(lon, lat) for lon in np.linspace(60, 200, 100)]
    grat.append("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in pts))

ROUTES = [
    # id, label zh, label en, breeding lon/lat, bulge
    ("siberian_crane", "白鹤", "Siberian Crane", (148.0, 70.3), -0.10),
    ("tundra_swan", "小天鹅", "Tundra Swan", (161.0, 68.8), -0.16),
    ("bean_goose", "豆雁", "Bean Goose", (124.0, 63.5), 0.05),
    ("common_crane", "灰鹤", "Common Crane", (104.5, 56.5), 0.14),
    ("swan_goose", "鸿雁", "Swan Goose", (117.5, 48.8), 0.10),
    ("oriental_stork", "东方白鹳", "Oriental Stork", (132.5, 48.2), -0.12),
]
P = proj(*POYANG)
routes = []
for rid, zh, en, (lon, lat), bulge in ROUTES:
    A = proj(lon, lat)
    # quadratic bezier with perpendicular bulge
    mx, my = (A[0] + P[0]) / 2, (A[1] + P[1]) / 2
    dx, dy = P[0] - A[0], P[1] - A[1]
    L = math.hypot(dx, dy)
    nx, ny = -dy / L, dx / L
    C = (mx + nx * bulge * L, my + ny * bulge * L)
    d = f"M{A[0]:.1f},{A[1]:.1f}Q{C[0]:.1f},{C[1]:.1f} {P[0]:.1f},{P[1]:.1f}"
    # approximate length
    ts = np.linspace(0, 1, 200)
    bx = (1 - ts) ** 2 * A[0] + 2 * (1 - ts) * ts * C[0] + ts ** 2 * P[0]
    by = (1 - ts) ** 2 * A[1] + 2 * (1 - ts) * ts * C[1] + ts ** 2 * P[1]
    length = float(np.hypot(np.diff(bx), np.diff(by)).sum())
    km = None
    if rid == "siberian_crane":
        from pyproj import Geod
        km = Geod(ellps="WGS84").inv(lon, lat, *POYANG)[2] / 1000
    routes.append(dict(id=rid, zh=zh, en=en, start=A, ctrl=C, end=P, d=d, length=length, km=km))
regions = [dict(zh=zh, en=en, xy=proj(lon, lat)) for zh, en, lon, lat in [
    ("西伯利亚", "SIBERIA", 112, 64), ("蒙古高原", "MONGOLIAN PLATEAU", 104, 46.5), ("北冰洋", "ARCTIC OCEAN", 150, 77.5),
    ("太平洋", "PACIFIC OCEAN", 152, 30), ("长江", "YANGTZE", 111.5, 30.6)]]
json.dump(dict(width=W, height=H, land=land, lakes=lakes, rivers=rivers, graticule=grat, routes=routes, regions=regions, poyang=P), open(OUT, "w"))
print("land paths", len(land), "rivers", len(rivers), "poyang at", [round(v) for v in P], "km", [round(r["km"]) for r in routes if r["km"]])
