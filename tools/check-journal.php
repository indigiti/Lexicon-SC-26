<?php
declare(strict_types=1);
$root = dirname(__DIR__);
$posts = json_decode((string) file_get_contents($root . '/content/journal.json'), true, 512, JSON_THROW_ON_ERROR);
if (!is_array($posts) || count($posts) !== 21) throw new RuntimeException('Journal must contain 21 posts');
$slugs = [];
foreach ($posts as $p) {
    $slug = $p['slug'] ?? '';
    if (!is_string($slug) || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug)) throw new RuntimeException('Invalid journal slug');
    if (isset($slugs[$slug])) throw new RuntimeException('Duplicate journal slug');
    $slugs[$slug] = true;
    foreach (['title','category','published_at','modified_at','author','excerpt','description','body_html','image','original_url'] as $field) {
        if (!isset($p[$field]) || !is_string($p[$field]) || trim($p[$field]) === '') throw new RuntimeException($slug . ': missing ' . $field);
    }
    if (!preg_match('/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/', $p['published_at'])) throw new RuntimeException('Bad published date');
    if (!str_contains($p['body_html'], '<p>')) throw new RuntimeException('Empty post: ' . $slug);
    if (preg_match('~<(?:script|style|iframe|img|form|svg|video|object|embed)\b|\bon[a-z]+\s*=|javascript:|data:text/html~i', $p['body_html'])) throw new RuntimeException('Unsafe HTML: ' . $slug);
    if (!preg_match('~^/assets/images/(?:home|lex360|journal)/[a-z0-9-]+\.webp$~', $p['image']) || !is_file($root . '/public' . $p['image'])) throw new RuntimeException('Missing local WebP: ' . $p['image']);
    if (!preg_match('~^https://lexiconedu\.in/[a-z0-9-]+/$~', $p['original_url'])) throw new RuntimeException('Unexpected origin URL');
    $remote = (string) ($p['original_featured_image'] ?? '');
    if ($remote !== '' && !preg_match('~^https://lexiconedu\.in/wp-content/uploads/[0-9]{4}/[0-9]{2}/[^?#]+\.(?:webp|png|jpe?g)$~i', $remote)) throw new RuntimeException('Untrusted original image');
}
echo "21 imported Lexicon Journal posts validated.\n";
