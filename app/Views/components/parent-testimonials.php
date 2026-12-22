<?php
/** Shared parent testimonial cards for home and achievements. */
$parentReviews = content('parent-testimonials');
$parentReviewsFull = ($parentTestimonialMode ?? 'preview') === 'full';
?>
<div data-parent-voices-version="2" class="lex-parent-cards <?= $parentReviewsFull ? 'lex-parent-cards--full' : 'lex-parent-cards--preview' ?>" aria-label="Parent testimonials" tabindex="0" data-parent-track>
  <?php foreach ($parentReviews as $review): ?>
    <article class="lex-parent-card" id="parent-<?= e($review['id']) ?>">
      <div class="lex-parent-card-content">
        <span class="lex-parent-quote-mark" aria-hidden="true">“</span>
        <blockquote class="lex-parent-quote">
          <?php if ($parentReviewsFull): ?>
            <?php foreach ($review['paragraphs'] as $paragraph): ?><p><?= e($paragraph) ?></p><?php endforeach; ?>
            <?php if (!empty($review['signoff'])): ?><p><?= e($review['signoff']) ?></p><?php endif; ?>
          <?php else: ?><p><?= e($review['excerpt']) ?></p><?php endif; ?>
        </blockquote>
        <div class="lex-parent-attribution">
      <div class="lex-parent-card-photo">
        <img src="<?= e($review['image']) ?>" alt="Family of <?= e($review['parents']) ?>" loading="lazy" decoding="async" width="88" height="88">
      </div>
          <div class="lex-parent-identity">
          <strong><?= e($review['parents']) ?></strong>
          <span>Parents of <?= e($review['student']) ?> · Class <?= e($review['class']) ?></span>
          </div>
        </div>
      </div>
    </article>
  <?php endforeach; ?>
</div>
<div class="lex-parent-controls" hidden><button type="button" aria-label="Previous parent testimonial">←</button><button type="button" aria-label="Next parent testimonial">→</button></div>
