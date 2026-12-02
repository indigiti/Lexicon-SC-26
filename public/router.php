<?php
declare(strict_types=1);

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$base = trim((string) getenv('APP_BASE_PATH'));
if ($base !== '') {
    $base = '/' . trim($base, '/');
    if ($path === $base) {
        $path = '/';
    } elseif (str_starts_with($path, $base . '/')) {
        $path = substr($path, strlen($base)) ?: '/';
    }
}

// Serve the independent static campus in the split-webroot smoke environment.
if (preg_match('~^/(webhdp|webwag|webkln)(?:/|$)~', $path, $match)) {
    $campus = realpath(__DIR__ . '/' . $match[1]);
    $candidate = $campus === false ? false : realpath(__DIR__ . $path);
    if ($campus !== false && $candidate !== false && ($candidate === $campus || str_starts_with($candidate, $campus . DIRECTORY_SEPARATOR))) {
        if (is_dir($candidate)) {
            if (!str_ends_with($path, '/')) {
                header('Location: ' . $base . $path . '/', true, 301);
                return true;
            }
            $candidate .= '/index.html';
        }
        if (is_file($candidate)) {
            $ext = strtolower(pathinfo($candidate, PATHINFO_EXTENSION));
            if ($ext === 'php') {
                if (in_array($candidate, [$campus . '/api/health.php', $campus . '/api/search.php', $campus . '/api/integration-config.php', $campus . '/api/integration-admin.php'], true)) {
                    require $candidate;
                    return true;
                }
            } elseif (!str_starts_with(basename($candidate), '.') && basename($candidate) !== 'integration-defaults.json') {
                $types = ['html'=>'text/html; charset=UTF-8','css'=>'text/css; charset=UTF-8','js'=>'text/javascript; charset=UTF-8','txt'=>'text/plain; charset=UTF-8','json'=>'application/json; charset=UTF-8','webp'=>'image/webp','png'=>'image/png','jpg'=>'image/jpeg','svg'=>'image/svg+xml','woff2'=>'font/woff2'];
                header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
                readfile($candidate);
                return true;
            }
        }
    }
    http_response_code(404);
    header('Content-Type: text/html; charset=UTF-8');
    if ($campus !== false && is_file($campus . '/404.html')) readfile($campus . '/404.html');
    else echo 'Campus page not found';
    return true;
}

// PHP's built-in server invokes the router for every request. Serve physical
// public files directly; only application routes should reach index.php.
$file = __DIR__ . '/' . ltrim($path, '/');
if ($path !== '/' && is_file($file)) {
    if ($base === '') {
        return false;
    }
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    $types = [
        'css' => 'text/css; charset=UTF-8',
        'js' => 'text/javascript; charset=UTF-8',
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'webp' => 'image/webp',
        'svg' => 'image/svg+xml',
        'json' => 'application/json; charset=UTF-8',
        'pdf' => 'application/pdf',
        'ics' => 'text/calendar; charset=UTF-8',
    ];
    if (isset($types[$ext])) {
        header('Content-Type: ' . $types[$ext]);
    }
    header('Content-Length: ' . (string) filesize($file));
    readfile($file);
    return true;
}

require __DIR__ . '/index.php';
