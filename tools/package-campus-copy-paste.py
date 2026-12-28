#!/usr/bin/env python3
"""Generate independent campus overlays from the validated DigiOps release."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib
import json

for short, slug in {"wag": "webwag", "hdp": "webhdp", "kln": "webkln"}.items():
    source = Path("release/public") / slug
    out = Path("campus-packages") / short
    out.mkdir(parents=True, exist_ok=True)
    target = out / f"lexicon-{short}-copy-paste.zip"
    prefix = f"public_html/lexiconschoolgroup/{slug}/"
    forbidden = {"storage", "node_modules", ".git", "source-pack", "asset-packs", "backend", "app", "content", "config"}
    entries = {}
    for path in sorted(source.rglob("*")):
        rel = path.relative_to(source)
        if path.is_symlink():
            raise RuntimeError(f"Unexpected symlink: {path}")
        if any(p in forbidden or p == ".env" or p.startswith(".env.") for p in rel.parts):
            raise RuntimeError(f"Unexpected private or source path: {path}")
        if path.is_file():
            entries[prefix + rel.as_posix()] = path
    for name in ["index.html", "404.html", ".htaccess", "api/health.php", "api/integration-config.php", "api/integration-policy.php", "api/integration-defaults.json"]:
        assert prefix + name in entries, (slug, name)
    assert any(k.startswith(prefix + "_next/") for k in entries)
    assert f"/lexiconschoolgroup/{slug}/_next/" in (source / "index.html").read_text()
    defaults = json.loads((source / "api/integration-defaults.json").read_text())
    assert defaults["campus"] == {"wag":"wagholi","hdp":"hadapsar","kln":"kalyani-nagar"}[short]
    # Preserve the canonical release rules, adding a direct-access guard where absent.
    rules = (source / ".htaccess").read_bytes()
    if b"integration-defaults" not in rules:
        rules += b'\n<FilesMatch "^(integration-defaults\\.json|integration-policy\\.php)$">\nRequire all denied\n</FilesMatch>\n'
    with ZipFile(target, "w", ZIP_DEFLATED, compresslevel=6) as z:
        for name, path in entries.items():
            if name == prefix + ".htaccess":
                z.writestr(name, rules)
            else:
                z.write(path, name)
    with ZipFile(target) as z:
        assert z.testzip() is None
        assert set(z.namelist()) == set(entries)
        for name, path in entries.items():
            expected = rules if name == prefix + ".htaccess" else path.read_bytes()
            assert hashlib.sha256(z.read(name)).digest() == hashlib.sha256(expected).digest(), name
    (out / "SHA256SUMS.txt").write_text(f"{hashlib.sha256(target.read_bytes()).hexdigest()}  {target.name}\n")
    print(f"{target}: {len(entries)} files, {target.stat().st_size} bytes")
