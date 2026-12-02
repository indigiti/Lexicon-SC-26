"""Restore audited campus content packs without network access."""
import hashlib
import io
import json
import sys
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
PACKS = {
    "webkln": ("6844200762df94a4170c2e1ce1fb631a3a32b5a47eabcfc02a930ee181ef5bd1", 172, "kalyani-nagar", 28),
    "webwag": ("ecd2130d9abc344ab6f7edfad3c9121f1dc455d427e4d23bc14c1f8a3ac4754e", 227, "wagholi", 29),
}

def restore(campus, verify_only=False):
    digest, count, slug, route_count = PACKS[campus]
    root = ROOT / campus
    parts = sorted((root / "source-pack").glob("part-*.bin"))
    if [p.name for p in parts] != [f"part-{i:02}.bin" for i in range(1, 10)]:
        raise ValueError(f"{campus}: incomplete pack")
    data = b"".join(p.read_bytes() for p in parts)
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"{campus}: archive checksum mismatch")
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        entries = archive.infolist()
        if len(entries) != count or len({e.filename for e in entries}) != count or archive.testzip():
            raise ValueError(f"{campus}: archive integrity failure")
        for entry in entries:
            path = PurePosixPath(entry.filename)
            if path.is_absolute() or ".." in path.parts or "\\" in entry.filename or path.parts[0] not in {"content", "public", "config"} or entry.is_dir() or (entry.external_attr >> 16) & 0o170000 == 0o120000:
                raise ValueError(f"Unsafe archive path: {entry.filename}")
        site = json.loads(archive.read("content/site.json"))
        routes = json.loads(archive.read("content/routes.json"))
        if site["slug"] != slug or len(routes) != route_count or len({r["slug"] for r in routes}) != route_count:
            raise ValueError(f"{campus}: campus or route mismatch")
        for route in routes:
            filename = route["slug"].replace("/", "__") + ".json"
            for folder in ("pages", "experience"):
                json.loads(archive.read(f"content/{folder}/{filename}"))
        if not verify_only:
            for entry in entries:
                target = root / entry.filename
                if not target.resolve().is_relative_to(root.resolve()):
                    raise ValueError(f"Unsafe destination: {entry.filename}")
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(archive.read(entry))
    print(f"{campus}: {count} files, {route_count} non-home routes, checksum verified")

if __name__ == "__main__":
    args = sys.argv[1:]
    selected = [a for a in args if a != "--verify-only"] or list(PACKS)
    for campus in selected:
        restore(campus, "--verify-only" in args)
