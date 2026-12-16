"""Chinese narration (Microsoft Edge neural TTS, zh-CN-YunjianNeural) -> assets/audio/vo/<id>.mp3 + vo.json
Run with network access to speech.platform.bing.com. `say` is what the voice reads (homophones fix polyphones),
`show` is what appears on screen."""
import json, os, subprocess, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "assets", "audio", "vo")
VOICE = "zh-CN-YunjianNeural"

LINES = [
    # id, speech onset (film s), rate, say
    ("p1a", 1.3, "-22%", "落霞与孤鹜齐飞，"),
    ("p1b", 3.9, "-22%", "秋水共长天一色。"),
    ("n1", 16.6, "-12%", "长江南岸，庐山脚下，是中国最大的淡水湖——鄱阳湖。"),
    ("n2", 23.6, "-12%", "夏秋水涨，烟波浩渺，一望无际。"),
    ("n3a", 28.7, "-20%", "洪水一片，"),
    ("n3b", 30.6, "-20%", "枯水一线。"),
    ("n4", 33.7, "-12%", "入冬水落，草洲与碟形湖，渐次浮出水面，"),
    ("n5", 39.4, "-12%", "为远方的客人，备下一场盛宴。"),
    ("n6", 45.9, "-10%", "每年冬天，七十余万只候鸟，沿着东亚澳大利西亚迁飞通道，飞越千山万水，来到这里。"),
    ("n7", 64.6, "-12%", "这里，是全球最大的白鹤越冬地。"),
    ("n8", 80.4, "-12%", "它们在这里觅食、栖息，度过一整个冬天。"),
    ("n9a", 89.9, "-22%", "渔舟唱晚，"),
    ("n9b", 91.6, "-22%", "响穷彭里之滨。"),  # 彭蠡 reads péng lǐ
    ("n10", 94.7, "-12%", "彭里，是鄱阳湖的古称。"),
    ("n11", 98.0, "-12%", "长江十年禁渔，渔舟停泊。人与万物，共此一湖。"),
    ("n12", 105.3, "-12%", "年复一年，它们如约而至。"),
    ("n13a", 110.8, "-22%", "鄱阳湖。"),
    ("n13b", 112.15, "-22%", "万羽来归。"),
]

def speech_bounds(fn, thr_db=-42.0):
    """seconds of the first and last 10 ms frame above thr_db"""
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", fn, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, np.float32)
    e = np.sqrt(np.convolve(a ** 2, np.ones(160) / 160, mode="valid")[::160])
    db = 20 * np.log10(e + 1e-9)
    on = int(np.argmax(db > thr_db)); off = len(db) - int(np.argmax(db[::-1] > thr_db))
    return round(on * 0.01, 3), round(off * 0.01, 3)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    meta = []
    for lid, start, rate, say in LINES:
        fn = os.path.join(OUT, f"{lid}.mp3")
        if not os.path.exists(fn) or "--force" in sys.argv:
            cmd = ["edge-tts", "--voice", VOICE, f"--rate={rate}", "--text", say, "--write-media", fn]
            if proxy: cmd[1:1] = ["--proxy", proxy]
            subprocess.run(cmd, check=True, capture_output=True)
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", fn],
                                   capture_output=True, text=True).stdout)
        on, off = speech_bounds(fn)
        meta.append(dict(id=lid, start=start, rate=rate, say=say, file=f"{lid}.mp3", dur=round(dur, 3), onset=on, offset=off))
        print(f"{lid:5s} speech {start:6.2f} -> {start + off - on:6.2f}  ({off - on:4.2f}s)  {say}")
    json.dump(dict(voice=VOICE, lines=meta), open(os.path.join(OUT, "vo.json"), "w"), ensure_ascii=False, indent=1)
