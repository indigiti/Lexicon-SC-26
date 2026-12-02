<?php
declare(strict_types=1);
$release = dirname(__DIR__) . '/release';
$required = [
    'RELEASE.json',
    'public/index.php',
    'public/webhdp/index.html',
    'public/webhdp/404.html',
    'public/webhdp/contact/index.html',
    'public/webhdp/api/health.php',
    'public/webhdp/.htaccess',
    'public/.htaccess',
    'public/router.php',
    'public/build/assets/app.css',
    'public/assets/styles/lex360-responsive.css',
    'public/build/assets/app.js',
    'private/app/bootstrap.php',
    'private/app/Support/helpers.php',
    'private/content/schools.json',
    'private/storage/.gitkeep',
];
foreach ($required as $relative) {
    if (!is_file($release . '/' . $relative)) {
        fwrite(STDERR, "Missing release file: $relative\n");
        exit(1);
    }
}
foreach (['app', 'content', 'storage', '.git', '.env'] as $forbidden) {
    if (file_exists($release . '/public/' . $forbidden)) {
        fwrite(STDERR, "Private resource copied to web root: $forbidden\n");
        exit(1);
    }
}
foreach (['app','content','backend','node_modules','asset-packs','.env','.git'] as $forbidden) {
    if (file_exists($release . '/public/webhdp/' . $forbidden)) throw new RuntimeException('Campus source exposed: ' . $forbidden);
}
$campus = (string) file_get_contents($release . '/public/webhdp/index.html');
if (!str_contains($campus, '/lexiconschoolgroup/webhdp/_next/') || !str_contains($campus, '/lexiconschoolgroup/webhdp/contact/')) {
    throw new RuntimeException('Campus export is missing its staging base path');
}
foreach (['webwag'=>'wagholi','webkln'=>'kalyani-nagar'] as $dir=>$slug) {
    $base = $release . '/public/' . $dir;
    foreach (['index.html','404.html','contact/index.html','leadership/index.html','buzz/index.html','assets/campus.css','assets/campus.js','api/health.php','api/integration-config.php','.htaccess'] as $relative) {
        if (!is_file($base . '/' . $relative)) throw new RuntimeException('Missing campus release file: ' . $dir . '/' . $relative);
    }
    foreach (['source-pack','content','config','node_modules','.git','.env'] as $forbidden) {
        if (file_exists($base . '/' . $forbidden)) throw new RuntimeException('Campus source exposed: ' . $dir . '/' . $forbidden);
    }
    $home = (string)file_get_contents($base . '/index.html');
    if (!str_contains($home, 'data-campus="' . $slug . '"') || !str_contains($home, '/lexiconschoolgroup/' . $dir . '/assets/campus.css')) throw new RuntimeException('Campus scope mismatch: ' . $dir);
}
$index = (string) file_get_contents($release . '/public/index.php');
if (!str_contains($index, "private_html/lexiconschoolgroup")
    || str_contains($index, "require dirname(__DIR__) . '/app/bootstrap.php';")) {
    fwrite(STDERR, "Missing DigiOps private-root bootstrap bridge\n");
    exit(1);
}
if (!str_contains((string)file_get_contents($release . '/public/.htaccess'), 'RewriteRule ^ index.php')) {
    fwrite(STDERR, "Expected Apache rewrite route missing\n");
    exit(1);
}
$meta = json_decode((string) file_get_contents($release . '/RELEASE.json'), true, 512, JSON_THROW_ON_ERROR);
if (($meta['name'] ?? '') !== 'LexiconSchoolGroup' || ($meta['path'] ?? '') !== '/lexiconschoolgroup/'
    || ($meta['public'] ?? '') !== 'public' || ($meta['private'] ?? '') !== 'private') {
    fwrite(STDERR, "Invalid artifact metadata\n");
    exit(1);
}
foreach (['webwag','webkln'] as $campusSlug) {
    $dir = $release . '/public/' . $campusSlug;
    foreach (['index.html','404.html','contact/index.html','leadership/index.html','buzz/index.html','api/health.php','api/integration-config.php','.htaccess'] as $file) {
        if (!is_file($dir . '/' . $file)) throw new RuntimeException('Missing campus output: ' . $campusSlug . '/' . $file);
    }
    foreach (['app','content','backend','node_modules','source-pack','config','.env','.git'] as $forbidden) {
        if (file_exists($dir . '/' . $forbidden)) throw new RuntimeException('Campus source exposed: ' . $campusSlug . '/' . $forbidden);
    }
    $html=(string)file_get_contents($dir . '/index.html');
    if (!str_contains($html, '/lexiconschoolgroup/' . $campusSlug . '/_next/') || !str_contains($html, 'noindex')) throw new RuntimeException('Invalid campus preview: ' . $campusSlug);
}
echo "DigiOps release shape and private/public boundaries verified.\n";
