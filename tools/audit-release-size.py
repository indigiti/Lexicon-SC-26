import hashlib
import json
import os
from pathlib import Path
from collections import defaultdict

root = Path("release")
assert (root / "RELEASE.json").is_file()
files = {}
folders = defaultdict(int)
types = defaultdict(int)
hashes = defaultdict(list)
for p in sorted(root.rglob("*")):
    if p.is_symlink():
        raise RuntimeError(f"Unexpected symlink: {p}")
    if not p.is_file():
        continue
    name = p.relative_to(root).as_posix()
    size = p.stat().st_size
    with p.open("rb") as f:
        digest = hashlib.file_digest(f, "sha256").hexdigest()
    files[name] = {"bytes": size, "sha256": digest}
    parts = name.split("/")
    bucket = "/".join(parts[:2]) if len(parts) > 2 else parts[0]
    folders[bucket] += size
    types[p.suffix.lower() or "(none)"] += size
    hashes[digest].append(name)
duplicates = [v for v in hashes.values() if len(v) > 1]
total = sum(v["bytes"] for v in files.values())
report = {"sourceSha": os.getenv("GITHUB_SHA", ""), "bytes": total,
          "fileCount": len(files), "folders": dict(folders), "extensions": dict(types),
          "duplicateBytes": sum(files[v[0]]["bytes"] * (len(v)-1) for v in duplicates),
          "duplicates": duplicates, "largest": sorted(files.items(), key=lambda v: -v[1]["bytes"])[:25],
          "files": files}
Path("release-size-audit.json").write_text(json.dumps(report, indent=2) + "\n")
lines = ["## Deployment size audit", f"Total: {total / 1e6:.2f} MB; {len(files)} files",
         f"Identical file bytes beyond first copy: {report['duplicateBytes']/1e6:.2f} MB",
         "| Folder | MB |", "|---|---:|"]
lines += [f"| {k} | {v/1e6:.2f} |" for k,v in sorted(folders.items(), key=lambda v:-v[1])]
print("\n".join(lines))
if os.getenv("GITHUB_STEP_SUMMARY"):
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
        f.write("\n".join(lines) + "\n")
