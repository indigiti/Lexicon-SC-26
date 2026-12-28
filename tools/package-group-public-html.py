#!/usr/bin/env python3
"""Group-only public_html overlay; no private_html dependency."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import hashlib

out = Path("group-public-package")
out.mkdir(exist_ok=True)
target = out / "lexicon-group-public-html.zip"
entries = {}
for source, prefix, excluded in [
    (Path("release/public"), "", {"webwag", "webhdp", "webkln", "router.php", "index.php", ".htaccess"}),
    (Path("release/private/app"), "app/", set()),
    (Path("release/private/content"), "content/", set()),
]:
    assert source.is_dir()
    for path in sorted(source.rglob("*")):
        rel = path.relative_to(source)
        if rel.parts[0] in excluded:
            continue
        assert not path.is_symlink(), path
        if path.is_file():
            assert not any(p in {".git", "storage", "node_modules"} or p.startswith(".env") for p in rel.parts), path
            entries[prefix + rel.as_posix()] = path.read_bytes()

index = Path("public/index.php").read_text()
old = "require dirname(__DIR__) . '/app/bootstrap.php';"
assert index.count(old) == 1
index = index.replace(old, "require __DIR__ . '/app/bootstrap.php';")
# Never write personal enquiry records into public_html. Use a host-provided
# directory outside the document root; fail closed if it is not configured.
old = "$store=BASE_PATH.'/storage/enquiries.ndjson';"
assert index.count(old) == 1
index = index.replace(old, """$configured=getenv('LEXICON_ENQUIRY_STORE');
    $dir=$configured ? realpath($configured) : false;
    $doc=realpath($_SERVER['DOCUMENT_ROOT']??'');
    if (!$dir || !$doc || !is_dir($dir) || $dir===$doc || str_starts_with($dir,$doc.DIRECTORY_SEPARATOR) || !is_writable($dir)) json_response(['ok'=>false,'error'=>'Enquiry storage is not configured. Please contact the school directly.'],503);
    $store=$dir.'/enquiries.ndjson';
    if (is_link($store)) json_response(['ok'=>false,'error'=>'Enquiry storage unavailable.'],503);""")
entries["index.php"] = index.encode()
entries[".htaccess"] = b"""Options -Indexes -MultiViews
DirectoryIndex index.php
RewriteEngine On
RewriteRule ^(?:app|content|storage|private_html)(?:/|$) - [F,L,NC]
RewriteRule (^|/)\\. - [F,L]
RewriteRule ^(?:webhdp|webwag|webkln)(?:/|$) - [L,NC]
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]
RewriteRule ^ index.php [L,QSA]
"""
for folder in ("app", "content"):
    entries[folder + "/.htaccess"] = b"Require all denied\n"
assert "app/bootstrap.php" in entries and "content/schools.json" in entries
assert any(k.startswith("build/") for k in entries)
assert not any(k.split("/")[0] in {"webwag","webhdp","webkln","private_html","storage"} for k in entries)
with ZipFile(target, "w", ZIP_DEFLATED, compresslevel=6) as z:
    directories = sorted({str(parent) + "/" for name in entries for parent in Path(name).parents if str(parent) != "."})
    for directory in directories:
        info = ZipInfo(directory)
        info.create_system = 3
        info.external_attr = (0o40755 << 16) | 0x10
        z.writestr(info, b"")
    for name, data in sorted(entries.items()):
        info = ZipInfo(name)
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        info.compress_type = ZIP_DEFLATED
        z.writestr(info, data)
with ZipFile(target) as z:
    assert z.testzip() is None
    assert {i.filename for i in z.infolist() if not i.is_dir()} == set(entries)
    assert all((i.external_attr >> 16) & 0o777 == (0o755 if i.is_dir() else 0o644) for i in z.infolist())
    assert all(z.read(k) == v for k,v in entries.items())
    z.extractall(out / "smoke")
(out / "SHA256SUMS.txt").write_text(f"{hashlib.sha256(target.read_bytes()).hexdigest()}  {target.name}\n")
print(f"{target}: {len(entries)} files, {target.stat().st_size} bytes")
