import hashlib
import json
import os
from pathlib import Path
import zipfile

root = Path("release")
current = json.loads(Path("release-size-audit.json").read_text())
baseline = Path("previous-release-size-audit.json")
output = Path("delta-output")
output.mkdir(exist_ok=True)
if not baseline.is_file():
    print("No baseline; full release required")
    raise SystemExit(0)
old = json.loads(baseline.read_text())
base_sha = old.get("sourceSha")
target_sha = current.get("sourceSha")
if not base_sha or not target_sha or base_sha == target_sha:
    print("No distinct baseline; full release required")
    raise SystemExit(0)
def safe(name):
    p = Path(name)
    return not p.is_absolute() and ".." not in p.parts and "\\" not in name and (name == "RELEASE.json" or name.startswith(("public/", "private/app/", "private/content/")))
before = {k:v for k,v in old["files"].items() if safe(k)}
after = {k:v for k,v in current["files"].items() if safe(k)}
added = sorted(after.keys() - before.keys())
removed = sorted(before.keys() - after.keys())
modified = sorted(k for k in after.keys() & before.keys() if after[k]["sha256"] != before[k]["sha256"])
changed = added + modified
manifest = {"schema":"LEXICON-DELTA/1", "experimental":True, "baseSha":base_sha, "targetSha":target_sha,
            "added":added, "modified":modified, "deleted":removed,
            "baseFiles":before, "targetFiles":after,
            "changedBytes":sum(after[k]["bytes"] for k in changed)}
with zipfile.ZipFile(output / "digiops-delta.zip", "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    z.writestr("DELTA.json", json.dumps(manifest, indent=2))
    for name in changed:
        p = root / name
        if p.is_symlink() or not p.is_file():
            raise RuntimeError("Invalid release path: " + name)
        data = p.read_bytes()
        if hashlib.sha256(data).hexdigest() != after[name]["sha256"] or len(data) != after[name]["bytes"]:
            raise RuntimeError("Release integrity mismatch: " + name)
        z.writestr("payload/" + name, data)
size = (output / "digiops-delta.zip").stat().st_size
summary = f"Experimental delta: {len(added)} added, {len(modified)} modified, {len(removed)} deleted; ZIP {size:,} bytes. Full release remains authoritative."
print(summary)
if os.getenv("GITHUB_STEP_SUMMARY"):
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
        f.write("\n" + summary + "\n")
