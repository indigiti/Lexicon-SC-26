#!/usr/bin/env python3
"""Create an overlay-only Group archive from the validated split release."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib

root = Path("release")
out = Path("group-package")
out.mkdir(exist_ok=True)
target = out / "lexicon-group-copy-paste.zip"
entries = {}
for source, prefix, excluded in [
    (root / "public", "public_html/lexiconschoolgroup", {"webwag", "webkln", "webhdp"}),
    (root / "private", "private_html/lexiconschoolgroup", {"storage"}),
]:
    assert source.is_dir(), source
    for path in sorted(source.rglob("*")):
        rel = path.relative_to(source)
        if rel.parts[0] in excluded:
            continue
        if path.is_symlink():
            raise RuntimeError(f"Unexpected symlink: {path}")
        if path.is_file():
            if path.name in {".env", "integration-policy.php", "integration-defaults.json"} or path.name.startswith(".env."):
                raise RuntimeError(f"Unexpected configuration file: {path}")
            entries[f"{prefix}/{rel.as_posix()}"] = path
for required in ["public_html/lexiconschoolgroup/index.php", "public_html/lexiconschoolgroup/.htaccess", "private_html/lexiconschoolgroup/app/bootstrap.php"]:
    assert required in entries, required
assert any(k.startswith("private_html/lexiconschoolgroup/content/") for k in entries)
assert any(k.startswith("public_html/lexiconschoolgroup/build/") for k in entries)
with ZipFile(target, "w", ZIP_DEFLATED, compresslevel=6) as archive:
    for name, path in entries.items():
        archive.write(path, name)
with ZipFile(target) as archive:
    assert archive.testzip() is None
    assert set(archive.namelist()) == set(entries)
    for name, path in entries.items():
        assert hashlib.sha256(archive.read(name)).digest() == hashlib.sha256(path.read_bytes()).digest(), name
(out / "SHA256SUMS.txt").write_text(f"{hashlib.sha256(target.read_bytes()).hexdigest()}  {target.name}\n")
print(f"{target}: {len(entries)} files, {target.stat().st_size} bytes")
