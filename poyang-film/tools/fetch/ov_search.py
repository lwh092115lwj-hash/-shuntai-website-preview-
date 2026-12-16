"""Search Openverse (anonymous) for commercially usable, modifiable CC media. Usage: ov_search.py images|audio out.json query [query...]"""
import json, sys, time, requests
UA = {"User-Agent": "video-asset-collector/1.0 (generic client)"}
kind, out, queries = sys.argv[1], sys.argv[2], sys.argv[3:]
res = {}
try: res = {x["id"]: x for x in json.load(open(out))}
except Exception: pass
for q in queries:
    for page in (1, 2, 3):
        time.sleep(1.5)
        r = requests.get(f"https://api.openverse.org/v1/{kind}/", headers=UA, timeout=60,
            params=dict(q=q, license_type="commercial,modification", page_size=20, page=page))
        if r.status_code == 429: print("429 on", q, file=sys.stderr); time.sleep(30); continue
        if not r.ok: print(r.status_code, q, r.text[:200], file=sys.stderr); break
        j = r.json(); new = 0
        for x in j["results"]:
            if x["id"] not in res:
                x["_q"] = q; res[x["id"]] = x; new += 1
        print(f"{q!r} p{page}: {len(j['results'])} results, {new} new (total {j.get('result_count')})", file=sys.stderr)
        if page >= j.get("page_count", 1): break
json.dump(list(res.values()), open(out, "w"), ensure_ascii=False, indent=1)
