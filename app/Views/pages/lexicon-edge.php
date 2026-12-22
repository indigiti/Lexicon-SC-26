<?php $edge=content('lexicon-edge'); ?>
<section class="group-shell" style="padding-block:clamp(32px,6vw,80px)">
<p class="group-kicker">THE LEXICON SCHOOLS</p><h1>The Lexicon Edge</h1><p><?= e($edge['intro']) ?></p>
<?php foreach($edge['sections'] as $section): ?>
<section style="padding-block:32px;border-top:1px solid #e2e8f0">
<h2><?= e($section['title']) ?></h2>
<div><?= $section['html'] ?></div>
<?php if(!empty($section['items'])): ?>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:16px;margin-top:20px">
<?php foreach($section['items'] as $photo): ?>
<a href="<?= e($photo['src']) ?>" target="_blank" rel="noopener noreferrer"><img src="<?= e($photo['src']) ?>" alt="<?= e($photo['alt']) ?>" loading="lazy" decoding="async" style="display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:#f5f6f8;border-radius:8px"></a>
<?php endforeach; ?></div><p><small>Photographs from Kalyani Nagar's published Lexicon Edge page.</small></p>
<?php endif; ?>
</section>
<?php endforeach; ?>
<a class="group-button" href="<?= e(url('/admissions')) ?>">Explore admissions →</a>
</section>
