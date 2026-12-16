<?php
declare(strict_types=1);
/**
 * Build-time WordPress featured image migration: source host restricted,
 * size-limited downloads, optional GD WebP conversion and offline fallback.
 * Never call external services from a public page request.
 */
$root = dirname(__DIR__);
$source = $root . '/content/journal.json';
$posts = json_decode((string) file_get_contents($source), true, 512, JSON_THROW_ON_ERROR);
$dir = $root . '/public/assets/images/journal';
$cache = $root . '/.media-cache/journal';
foreach ([$dir, $cache] as $folder) {
    if (!is_dir($folder) && !mkdir($folder, 0755, true) && !is_dir($folder)) throw new RuntimeException('Cannot create Journal asset directory');
}
$report = ['downloaded' => [], 'fallback' => [], 'skipped' => [], 'source' => 'Lexicon Schools WordPress WXR', 'inline_imported' => [], 'inline_fallback' => []];
$available = function_exists('imagecreatefromstring') && function_exists('imagewebp') && function_exists('curl_init');
foreach ($posts as &$post) {
    $slug = (string) $post['slug'];
    $uri = (string) ($post['original_featured_image'] ?? '');
    if (!$available || !preg_match('~^https://lexiconedu\.in/wp-content/uploads/[0-9]{4}/[0-9]{2}/[a-zA-Z0-9_.%/-]+\.(?:webp|png|jpg|jpeg)$~', $uri)) {
        $report['skipped'][] = $slug;
        continue;
    }
    $target = $dir . '/' . $slug . '.webp';
    $cached = $cache . '/' . $slug . '-' . substr(sha1($uri), 0, 12) . '.webp';
    if (!is_file($cached) || filesize($cached) < 1024) {
        $bytes = '';
        $curl = curl_init($uri);
        if ($curl === false) { $report['fallback'][] = $slug . ':curl'; continue; }
        curl_setopt_array($curl, [
            CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 10,
            CURLOPT_USERAGENT => 'LexiconSchoolsJournalMigration/1.0',
            CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_WRITEFUNCTION => static function ($h, string $chunk) use (&$bytes): int {
                if (strlen($bytes) + strlen($chunk) > 12 * 1024 * 1024) return 0;
                $bytes .= $chunk;
                return strlen($chunk);
            },
        ]);
        $result = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        curl_close($curl);
        $size = $result && $status === 200 ? @getimagesizefromstring($bytes) : false;
        if (!$size || $size[0] < 120 || $size[1] < 90 || $size[0] * $size[1] > 8000000) {
            $report['fallback'][] = $slug . ':source'; continue;
        }
        $im = @imagecreatefromstring($bytes);
        unset($bytes);
        if (!$im) { $report['fallback'][] = $slug . ':decode'; continue; }
        $w = imagesx($im); $h = imagesy($im);
        $scale = min(1.0, 1200 / $w, 800 / $h);
        $nw = max(1, (int) round($w * $scale)); $nh = max(1, (int) round($h * $scale));
        $out = imagecreatetruecolor($nw, $nh);
        if ($out === false) { imagedestroy($im); $report['fallback'][] = $slug . ':memory'; continue; }
        imagealphablending($out, false); imagesavealpha($out, true);
        imagecopyresampled($out, $im, 0, 0, 0, 0, $nw, $nh, $w, $h);
        imagedestroy($im);
        $encoded = imagewebp($out, $cached . '.tmp', 79);
        imagedestroy($out);
        if (!$encoded || !is_file($cached . '.tmp') || filesize($cached . '.tmp') < 1024 || !rename($cached . '.tmp', $cached)) {
            @unlink($cached . '.tmp'); $report['fallback'][] = $slug . ':encode'; continue;
        }
    }
    if (!copy($cached, $target)) { $report['fallback'][] = $slug . ':copy'; continue; }
    $post['image'] = '/assets/images/journal/' . $slug . '.webp';
    $post['image_alt'] = $post['title'] . ' — original article featured image';
    $report['downloaded'][] = ['slug' => $slug, 'bytes' => filesize($target)];
}
unset($post);
/** Restore the two originally embedded editorial images as local WebP files when the origin permits. */
if ($available) {
    foreach ($posts as &$post) {
        foreach (($post['inline_images'] ?? []) as $i => $item) {
            $uri = (string) ($item['original_url'] ?? '');
            $slug = $post['slug'] . '-inline-' . ($i + 1);
            if (!preg_match('~^https://lexiconedu\.in/wp-content/uploads/[0-9]{4}/[0-9]{2}/[a-zA-Z0-9_.%/-]+\.(?:webp|png|jpg|jpeg)$~', $uri)) {
                $report['inline_fallback'][] = $slug . ':url'; continue;
            }
            $target = $dir . '/' . $slug . '.webp';
            $cached = $cache . '/' . $slug . '-' . substr(sha1($uri), 0, 12) . '.webp';
            if (!is_file($cached) || filesize($cached) < 1024) {
                $bytes = '';
                $ch = curl_init($uri);
                if (!$ch) { $report['inline_fallback'][] = $slug . ':curl'; continue; }
                curl_setopt_array($ch, [
                    CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 10,
                    CURLOPT_USERAGENT => 'LexiconSchoolsJournalMigration/1.0',
                    CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
                    CURLOPT_WRITEFUNCTION => static function ($h, string $chunk) use (&$bytes): int {
                        if (strlen($bytes) + strlen($chunk) > 12 * 1024 * 1024) return 0;
                        $bytes .= $chunk; return strlen($chunk);
                    },
                ]);
                $ok = curl_exec($ch);
                $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
                curl_close($ch);
                $size = $ok && $status === 200 ? @getimagesizefromstring($bytes) : false;
                if (!$size || $size[0] < 120 || $size[1] < 90 || $size[0] * $size[1] > 8000000) {
                    $report['inline_fallback'][] = $slug . ':source'; continue;
                }
                $img = @imagecreatefromstring($bytes); unset($bytes);
                if (!$img) { $report['inline_fallback'][] = $slug . ':decode'; continue; }
                $w = imagesx($img); $h = imagesy($img);
                $scale = min(1.0, 1200 / $w, 800 / $h);
                $nw = max(1, (int) round($w * $scale)); $nh = max(1, (int) round($h * $scale));
                $out = imagecreatetruecolor($nw, $nh);
                if (!$out) { imagedestroy($img); $report['inline_fallback'][] = $slug . ':memory'; continue; }
                imagealphablending($out, false); imagesavealpha($out, true);
                imagecopyresampled($out, $img, 0, 0, 0, 0, $nw, $nh, $w, $h);
                imagedestroy($img);
                $written = imagewebp($out, $cached . '.tmp', 79);
                imagedestroy($out);
                if (!$written || !is_file($cached . '.tmp') || filesize($cached . '.tmp') < 1024 || !rename($cached . '.tmp', $cached)) {
                    @unlink($cached . '.tmp'); $report['inline_fallback'][] = $slug . ':encode'; continue;
                }
            }
            if (!copy($cached, $target)) { $report['inline_fallback'][] = $slug . ':copy'; continue; }
            $post['inline_images'][$i]['local_url'] = '/assets/images/journal/' . $slug . '.webp';
            $report['inline_imported'][] = ['slug' => $slug, 'bytes' => filesize($target)];
        }
    }
    unset($post);
}
if (file_put_contents($source, json_encode($posts, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) . "\n") === false) throw new RuntimeException('Cannot update generated Journal content');
file_put_contents($root . '/journal-media-report.json', json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR) . "\n");
echo 'Lexicon Journal original featured images: ' . count($report['downloaded']) . ' optimized WebP; ' . count($report['fallback']) . ' retained local fallbacks; ' . count($report['skipped']) . " skipped; " . count($report['inline_imported']) . " inline images.\n";
