<?php
/** $journalPost is validated against published JSON slugs in the router. */
$related = array_values(array_filter(content('journal'), static fn(array $p): bool => $p['slug'] !== $journalPost['slug']));
usort($related, static fn(array $a, array $b): int => ($a['category'] === $journalPost['category'] ? 0 : 1) <=> ($b['category'] === $journalPost['category'] ? 0 : 1) ?: strcmp($b['published_at'], $a['published_at']));
$related = array_slice($related, 0, 3);
?>
<article class="journal-article">
  <div class="journal-article-heading container-xl">
    <nav class="journal-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/blog">Journal</a><span aria-hidden="true">/</span><span aria-current="page"><?= e($journalPost['title']) ?></span></nav>
    <p class="journal-eyebrow"><?= e($journalPost['category']) ?></p>
    <h1><?= e($journalPost['title']) ?></h1>
    <p class="journal-deck"><?= e($journalPost['description']) ?></p>
    <div class="journal-byline"><span>By <?= e($journalPost['author']) ?></span><span aria-hidden="true">·</span><time datetime="<?= e(substr($journalPost['published_at'],0,10)) ?>"><?= e(date('j F Y',strtotime($journalPost['published_at']))) ?></time><span aria-hidden="true">·</span><span><?= e($journalPost['reading_minutes']) ?> min read</span></div>
  </div>
  <div class="journal-article-hero container-xl"><img src="<?= e($journalPost['image']) ?>" alt="<?= e($journalPost['image_alt']) ?>" width="1200" height="600" loading="eager" decoding="async"></div>
  <div class="journal-article-layout container-xl">
    <div class="journal-prose"><?= $journalPost['body_html'] /* Approved HTML tags/attrs sanitized at import; static JSON source only. */ ?>
    <?php if (!empty($journalPost['inline_images'])): ?>
      <section class="journal-inline-media" aria-label="Images from this article"><h2>Images from this story</h2>
      <?php foreach ($journalPost['inline_images'] as $inline): ?>
        <?php if (!empty($inline['local_url'])): ?>
          <figure><img src="<?= e($inline['local_url']) ?>" alt="<?= e($inline['alt']) ?>" loading="lazy" decoding="async"><figcaption>From the original Lexicon Journal article</figcaption></figure>
        <?php else: ?>
          <p><a href="<?= e($inline['original_url']) ?>" target="_blank" rel="noopener noreferrer">View original article image ↗</a></p>
        <?php endif; ?>
      <?php endforeach; ?></section>
    <?php endif; ?>
    </div>
    <aside class="journal-aside" aria-label="Journal information"><p class="journal-aside-label">Lexicon Journal</p><h2>Learning beyond the classroom.</h2><p>Explore education, campus life and the ideas behind the Lexicon experience.</p><a href="/blog">All journal articles →</a><a href="/admissions">Explore admissions →</a></aside>
  </div>
</article>
<?php if ($related): ?><section class="journal-related"><div class="container-xl"><div class="journal-related-head"><h2>Continue reading.</h2><a href="/blog">Explore all articles →</a></div><div class="journal-card-grid">
  <?php foreach ($related as $post): ?>
  <article class="journal-card"><a class="journal-card-link" href="<?= e(url('/blog/' . $post['slug'])) ?>"><span class="journal-card-image"><img src="<?= e($post['image']) ?>" alt="<?= e($post['image_alt']) ?>" width="640" height="400" loading="lazy" decoding="async"></span><span class="journal-card-body"><span class="journal-card-meta"><?= e($post['category']) ?></span><h3><?= e($post['title']) ?></h3><span class="journal-card-bottom">Read article <span aria-hidden="true">↗</span></span></span></a></article>
  <?php endforeach; ?>
</div></div></section><?php endif; ?>