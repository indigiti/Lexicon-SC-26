#!/usr/bin/env python3
"""Rebase validated campus overlay archives to their campus document directory."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib

for short, slug in {"wag": "webwag", "hdp": "webhdp", "kln": "webkln"}.items():
    source = Path("campus-packages") / short / f"lexicon-{short}-copy-paste.zip"
    out = Path("campus-public-packages") / short
    out.mkdir(parents=True, exist_ok=True)
    target = out / f"lexicon-{short}-public-html.zip"
    prefix = f"public_html/lexiconschoolgroup/{slug}/"
    entries = {}
    with ZipFile(source) as original:
        assert original.testzip() is None
        for name in original.namelist():
            assert name.startswith(prefix), name
            rel = name[len(prefix):]
            path = PurePosixPath(rel)
            assert rel and not path.is_absolute() and ".." not in path.parts and "\\" not in rel
            assert path.parts[0] not in {"public_html", "private_html", "webwag", "webhdp", "webkln", "storage"}
            assert rel not in entries
            entries[rel] = original.read(name)
    for required in ("index.html", "404.html", ".htaccess", "api/health.php", "api/integration-config.php", "api/integration-policy.php", "api/integration-defaults.json"):
        assert required in entries, (slug, required)
    assert any(name.startswith("_next/") for name in entries)
    assert f"/lexiconschoolgroup/{slug}/_next/".encode() in entries["index.html"]
    assert b"integration-defaults" in entries[".htaccess"]
    with ZipFile(target, "w", ZIP_DEFLATED, compresslevel=6) as archive:
        for name, data in sorted(entries.items()):
            archive.writestr(name, data)
    with ZipFile(target) as archive:
        assert archive.testzip() is None
        assert set(archive.namelist()) == set(entries)
        assert all(archive.read(name) == data for name, data in entries.items())
    (out / "SHA256SUMS.txt").write_text(f"{hashlib.sha256(target.read_bytes()).hexdigest()}  {target.name}\n")
    print(f"{target}: {len(entries)} files, {target.stat().st_size} bytes")
