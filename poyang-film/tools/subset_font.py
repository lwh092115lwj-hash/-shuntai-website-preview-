"""Subset the 25 MB Noto Serif SC to the glyphs the film uses -> film/public/fonts/NotoSerifSC-sub.woff2.
Re-run after any change of on-screen Chinese text (copy.ts, components, map/label data)."""
import glob, os, subprocess, sys, tempfile
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets/fonts/NotoSerifSC[wght].ttf")
OUT = os.path.join(ROOT, "film/public/fonts/NotoSerifSC-sub.woff2")

txt = ""
for pat in ("film/src/**/*.ts", "film/src/**/*.tsx", "film/src/**/*.json"):
    for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
        txt += open(f, encoding="utf8").read()
chars = {c for c in txt if ord(c) > 127} | {chr(i) for i in range(32, 127)}
chars |= set("·—–，。、《》“”‘’：；！？（）0123456789")
with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf8") as fh:
    fh.write("".join(sorted(chars)))
subprocess.run(["pyftsubset", SRC, f"--text-file={fh.name}", "--flavor=woff2",
                "--layout-features=*", f"--output-file={OUT}"], check=True)
cmap = TTFont(OUT).getBestCmap()
cjk = sorted(c for c in chars if 0x3000 <= ord(c) <= 0x9FFF or 0xFF00 <= ord(c) <= 0xFFEF)
miss = [c for c in cjk if ord(c) not in cmap]
print(f"{len(chars)} chars, {os.path.getsize(OUT)//1024} KB, missing CJK glyphs: {''.join(miss) or 'none'}")
sys.exit(1 if miss else 0)
