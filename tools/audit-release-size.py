import hashlib
import json
import os
import tempfile
import zipfile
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
# Estimate archive transfer size without altering the deployable artifact.
with tempfile.TemporaryDirectory() as tmp:
    archive = Path(tmp) / "estimate.zip"
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for name in files:
            z.write(root / name, name)
    report["estimatedZipBytes"] = archive.stat().st_size
report["referenceArtifactBytes"] = 57196088
report["estimatedZipDeltaBytes"] = report["estimatedZipBytes"] - report["referenceArtifactBytes"]
report["sizeBudgetBytes"] = int(os.getenv("LEXICON_ZIP_BUDGET_BYTES", "60000000"))
report["budgetExceeded"] = report["estimatedZipBytes"] > report["sizeBudgetBytes"]
baseline = Path("previous-release-size-audit.json")
if baseline.is_file():
    previous = json.loads(baseline.read_text())
    old = previous["files"]
    changed = [name for name, info in files.items()
               if name not in old or old[name]["sha256"] != info["sha256"]]
    removed = sorted(set(old) - set(files))
    report["comparison"] = {
        "baseSha": previous.get("sourceSha"),
        "sizeDeltaBytes": total - previous["bytes"],
        "changedBytes": sum(files[name]["bytes"] for name in changed),
        "changedFiles": changed, "removedFiles": removed}
Path("release-size-audit.json").write_text(json.dumps(report, indent=2) + "\n")
lines = ["## Deployment size audit", f"Total: {total / 1e6:.2f} MB; {len(files)} files",
         f"Identical file bytes beyond first copy: {report['duplicateBytes']/1e6:.2f} MB",
         "| Folder | MB |", "|---|---:|"]
lines += [f"| {k} | {v/1e6:.2f} |" for k,v in sorted(folders.items(), key=lambda v:-v[1])]
lines += ["", f"Estimated ZIP: {report['estimatedZipBytes']/1e6:.2f} MB",
          f"Build #82 actual artifact: {report['referenceArtifactBytes']/1e6:.2f} MB",
          f"Estimated difference: {report['estimatedZipDeltaBytes']/1e6:+.2f} MB",
          f"ZIP budget: {report['sizeBudgetBytes']/1e6:.2f} MB"]
if report["budgetExceeded"]:
    print("::warning::Estimated deployment ZIP exceeds configured budget")
    lines.append("WARNING: estimated ZIP exceeds budget")
if "comparison" in report:
    comparison = report["comparison"]
    lines += ["", f"Compared with cached main release: {comparison['baseSha']}",
              f"Changed file bytes: {comparison['changedBytes']/1e6:.2f} MB",
              f"Removed files: {len(comparison['removedFiles'])}"]
print("\n".join(lines))
if os.getenv("GITHUB_STEP_SUMMARY"):
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
        f.write("\n".join(lines) + "\n")
