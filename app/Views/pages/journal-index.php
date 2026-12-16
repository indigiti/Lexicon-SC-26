<?php
/** Data-backed Group-only Lexicon Journal; no WordPress runtime or database. */
$journalPosts = content('journal');
usort($journalPosts, static fn(array $a, array $b): int => strcmp($b['published_at'], $a['published_at']));
$topics = array_values(array_unique(array_column($journalPosts, 'category')));
sort($topics, SORT_NATURAL | SORT_FLAG_CASE);
?>
<section class="journal-hero"><div class="container-xl">
  <nav class="journal-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span>Lexicon Journal</span></nav>
  <p class="journal-eyebrow">Ideas · Learning · Perspectives</p>
  <h1>Lexicon Journal<span>.</span></h1>
  <p class="journal-intro">Insights on learning, parenting, innovation and the experiences shaping future-ready students at The Lexicon Schools.</p>
  <p class="journal-count"><?= count($journalPosts) ?> articles from The Lexicon Schools</p>
</div></section>
<section class="journal-archive container-xl" aria-label="Lexicon Journal articles">
  <div class="journal-archive-header"><h2>Explore our thinking.</h2><p>Browse by topic or discover the latest stories.</p></div>
  <div class="journal-filters" role="group" aria-label="Filter articles by topic">
    <button type="button" class="is-active" data-journal-filter="all" aria-pressed="true">All articles</button>
    <?php foreach ($topics as $topic): ?><button type="button" data-journal-filter="<?= e($topic) ?>" aria-pressed="false"><?= e($topic) ?></button><?php endforeach; ?>
  </div>
  <p class="journal-results" data-journal-results role="status" aria-live="polite">Showing <?= count($journalPosts) ?> articles</p>
  <div class="journal-card-grid">
    <?php foreach ($journalPosts as $post): ?>
    <article class="journal-card" data-journal-topic="<?= e($post['category']) ?>">
      <a href="<?= e(url('/blog/' . $post['slug'])) ?>" class="journal-card-link" aria-label="Read: <?= e($post['title']) ?>">
        <span class="journal-card-image"><img src="<?= e($post['image']) ?>" alt="<?= e($post['image_alt']) ?>" loading="lazy" decoding="async" width="640" height="400"></span>
        <span class="journal-card-body"><span class="journal-card-meta"><span><?= e($post['category']) ?></span><time datetime="<?= e(substr($post['published_at'], 0, 10)) ?>"><?= e(date('j M Y', strtotime($post['published_at']))) ?></time></span>
          <h3><?= e($post['title']) ?></h3><span class="journal-excerpt"><?= e($post['excerpt']) ?></span>
          <span class="journal-card-bottom"><?= e($post['reading_minutes']) ?> min read <span aria-hidden="true">↗</span></span>
        </span>
      </a>
    </article>
    <?php endforeach; ?>
  </div>
</section>