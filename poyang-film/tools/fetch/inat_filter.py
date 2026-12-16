"""Stream the iNaturalist open-data tar (uncompressed tar on stdin) and keep Poyang-area observations, their photos, observers and taxa."""
import sys, tarfile, json, os
LAT = (28.0, 29.95); LON = (115.5, 117.2)
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
obs, taxa_needed, observers_needed = {}, set(), set()
tf = tarfile.open(fileobj=sys.stdin.buffer, mode="r|")
for m in tf:
    if not m.isfile(): continue
    name = m.name.rsplit("/", 1)[-1]; f = tf.extractfile(m)
    header = f.readline().rstrip(b"\n").split(b"\t"); print(name, header, file=sys.stderr, flush=True)
    idx = {h.decode(): i for i, h in enumerate(header)}
    w = open(os.path.join(out, name), "wb"); w.write(b"\t".join(header) + b"\n"); n = kept = 0
    if name == "observations.csv":
        ila, ilo, iu, it, io_ = idx["latitude"], idx["longitude"], idx["observation_uuid"], idx["taxon_id"], idx["observer_id"]
        for line in f:
            n += 1
            p = line.split(b"\t")
            try: la, lo = float(p[ila]), float(p[ilo])
            except ValueError: continue
            if LAT[0] <= la <= LAT[1] and LON[0] <= lo <= LON[1]:
                obs[p[iu]] = 1; taxa_needed.add(p[it]); observers_needed.add(p[io_]); w.write(line); kept += 1
            if n % 20_000_000 == 0: print(f"  obs {n/1e6:.0f}M kept {kept}", file=sys.stderr, flush=True)
    elif name == "photos.csv":
        iu = idx["observation_uuid"]
        for line in f:
            n += 1
            if line.split(b"\t", iu + 1)[iu] in obs: w.write(line); kept += 1
            if n % 50_000_000 == 0: print(f"  photos {n/1e6:.0f}M kept {kept}", file=sys.stderr, flush=True)
    elif name == "taxa.csv":
        for line in f:
            n += 1
            w.write(line); kept += 1   # taxa table is small; keep whole for ancestry lookups
    elif name == "observers.csv":
        iu = idx["observer_id"]
        for line in f:
            n += 1
            if line.split(b"\t")[iu] in observers_needed: w.write(line); kept += 1
    else:
        for line in f: n += 1
    w.close(); print(f"{name}: {n} rows, kept {kept}", file=sys.stderr, flush=True)
print("DONE", file=sys.stderr, flush=True)
