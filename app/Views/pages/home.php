
<?php
$groupSchools = array_column(content('schools'), null, 'slug');
$groupLogos = ['hadapsar'=>'hadapsar-light.png','kalyani-nagar'=>'kalyani-nagar-light.png','wagholi'=>'wagholi-light.png'];
$groupPillars = [
 ['LexiCore','Academic excellence','lexicore','book-open','#30347f'],
 ['LexiFit','Health & wellbeing','lexifit','heart','#08783e'],
 ['LexiExpression','Arts & communication','lexiexpression','music','#b11d28'],
 ['LexiThrive','Personal growth & values','lexithrive','sprout','#7950a2'],
 ['LexiInnovate','Technology & future skills','lexiinnovate','bulb','#235b9e'],
 ['LexiConnect','Beyond the classroom','lexiconnect','users','#087b79'],
 ['LexiTrack','Growth made visible','lexitrack','chart','#ad520e'],
];
?>
<section class="group-hero" id="top">
  <?php $heroSlides = content('group-hero-generated'); ?>
  <div class="group-hero-media">
    <?php if (count($heroSlides) === 3): foreach ($heroSlides as $i => $slide): ?>
      <div class="group-hero-slide<?= $i === 0 ? ' is-active' : '' ?>" aria-hidden="<?= $i === 0 ? 'false' : 'true' ?>">
        <img src="<?= e($slide['src']) ?>" srcset="<?= e($slide['srcset']) ?>" sizes="(max-width: 760px) 100vw, 66vw" alt="<?= e($slide['alt']) ?>" width="<?= e($slide['width']) ?>" height="<?= e($slide['height']) ?>" style="--hero-desktop:<?= e($slide['desktop']) ?>;--hero-mobile:<?= e($slide['mobile']) ?>" loading="<?= $i === 0 ? 'eager' : 'lazy' ?>" fetchpriority="<?= $i === 0 ? 'high' : 'low' ?>" decoding="async">
      </div>
    <?php endforeach; else: ?>
      <img src="/assets/images/home/hero-student.webp" alt="Student in a classroom" width="1344" height="924" fetchpriority="high" decoding="async">
    <?php endif; ?>
  </div>
  <div class="group-shell group-hero-inner">
    <div class="group-hero-copy">
      <p class="group-kicker">THE LEXICON SCHOOLS · PUNE</p>
      <h1>A holistic CBSE education for a <em>future-ready generation.</em></h1>
      <p>Three campuses. One shared vision. Academic excellence, wellbeing, creativity and real-world learning through LEX360.</p>
      <div class="group-buttons"><a class="group-button" href="#schools">Explore Our Schools <span aria-hidden="true">→</span></a><a class="group-button group-button-outline" href="/about#story">Discover Our Story <span aria-hidden="true">↗</span></a></div>
      <?php if (count($heroSlides) === 3): ?>
        <div class="group-hero-controls" role="group" aria-label="Campus photographs" hidden>
          <button type="button" data-hero-prev aria-label="Previous campus photograph">←</button>
          <span class="group-hero-label" data-hero-label aria-live="off"><?= e($heroSlides[0]['label']) ?></span>
          <button type="button" data-hero-next aria-label="Next campus photograph">→</button>
          <button type="button" data-hero-pause aria-label="Pause campus photographs" aria-pressed="false">Ⅱ</button>
        </div>
        <div data-hero-labels hidden><?php foreach ($heroSlides as $slide): ?><span><?= e($slide['label']) ?></span><?php endforeach; ?></div>
      <?php endif; ?>
    </div>
  </div>
</section>
<section class="group-discovery" id="schools">
  <div class="group-shell group-discovery-grid">
    <div class="group-section-intro"><p class="group-kicker">OUR SCHOOLS IN PUNE</p><h2>Discover a Lexicon School near you.</h2><p>Shared values. Distinct school communities. Explore the campus that fits your family.</p><a class="group-link" href="/admissions#schools">Compare our schools →</a></div>
    <?php foreach ($groupLogos as $slug=>$logo): $school=$groupSchools[$slug]; ?>
      <article class="group-campus-card" data-campus="<?= e($slug) ?>">
        <a href="/schools/<?= e($slug) ?>" class="group-campus-photo" aria-label="Explore <?= e($school['name']) ?>">
          <img src="<?= e($school['cardImage'] ?? $school['image']) ?>" alt="<?= e($school['name']) ?> campus entrance" width="320" height="158" loading="lazy" decoding="async">
          <span class="group-campus-location"><?= e($school['short']) ?> · Pune</span>
        </a>
        <div class="group-campus-body">
          <a href="/schools/<?= e($slug) ?>" class="group-campus-brand"><img src="/assets/images/brand/campuses/<?= e($logo) ?>" alt="<?= e($school['name']) ?> — Believe in Yourself" width="240" height="104" loading="lazy" decoding="async"></a>
          <h3><?= e($school['name']) ?></h3>
          <p><?= e($school['grades']) ?> · CBSE</p>
          <div class="group-campus-links"><a href="<?= e($school['website']) ?>">School Website ↗</a></div>
        </div>
      </article>
    <?php endforeach; ?>
  </div>
</section>
<section class="group-learning" id="lex360"><div class="group-shell group-learning-grid">
  <div class="group-section-intro"><p class="group-kicker">THE LEXICON DIFFERENCE</p><h2>LEX<span>360</span></h2><p>Our holistic educational framework connects learning, growing, excelling and innovating.</p><a class="group-link" href="/lex360">Explore LEX360 →</a><p><a class="group-link" href="/lexicon-edge">Discover The Lexicon Edge →</a></p></div>
  <div class="group-pillar-grid">
  <?php foreach ($groupPillars as [$name,$description,$anchor,$icon,$color]): ?>
    <a class="group-pillar" href="/lex360#<?= e($anchor) ?>" style="--pillar-color:<?= e($color) ?>">
      <span class="group-pillar-icon" aria-hidden="true">
      <?php $paths=['book-open'=>'M3 5c4-1 7 0 9 3 2-3 5-4 9-3v14c-4-1-7 0-9 3-2-3-5-4-9-3z M12 8v14','heart'=>'M12 21S3 15 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12z','music'=>'M9 18V5l12-2v13 M9 18a3 3 0 1 1-3-3h3 M21 16a3 3 0 1 1-3-3h3','sprout'=>'M12 22V12 M12 14C3 14 2 7 3 3c6 0 9 4 9 11 M12 11c0-5 4-8 9-8 1 5-2 10-9 10','bulb'=>'M9 18h6 M9 21h6 M8 15c-2-2-3-4-3-6a7 7 0 0 1 14 0c0 2-1 4-3 6l-1 3H9z','users'=>'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 4a4 4 0 0 1 0 8 M20 21v-2a4 4 0 0 0-3-4','chart'=>'M3 3v18h18 M7 16l5-5 4 3 5-7 M17 7h4v4']; ?>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="<?= e($paths[$icon]) ?>"/></svg></span>
      <strong><?= e($name) ?></strong><small><?= e($description) ?></small>
    </a>
  <?php endforeach; ?>
  </div>
</div></section>
<section class="group-shell group-impact-strip" aria-label="The Lexicon Schools at a glance">
  <div><strong>3</strong><span>Campuses in Pune</span></div><div><strong>CBSE</strong><span>Affiliated schools</span></div><div><strong>Since 2006</strong><span>Lexicon education journey</span></div><div><strong>5 + 2</strong><span>LEX360 programmes &amp; supports</span></div>
</section>
<section class="group-stories" id="latest"><div class="group-shell group-stories-grid">
  <div class="group-section-intro"><p class="group-kicker">LIFE AT LEXICON</p><h2>Lexicon Stories.</h2><p>Highlights and experiences across our school communities.</p><a class="group-link" href="/achievements">View achievements →</a></div>
  <article><img src="https://hadapsar.lexiconedu.in/wp-content/uploads/sites/6/2025/09/Times-School-Survey-2024.jpg" alt="Lexicon recognition" loading="lazy" decoding="async"><div><small>Recognition</small><h3>#1 CBSE School in Pune — Times School Survey 2024</h3><a href="/achievements#highlights">10 consecutive years · Explore recognition →</a></div></article>
  <article><img src="/assets/images/achievements/ach-moment2.webp" alt="Education conclave" loading="lazy" decoding="async"><div><small>Thought leadership</small><h3>Ideas that move education forward.</h3><a href="/achievements#moments">Explore milestones →</a></div></article>
  <article><img src="/assets/images/lex360/lex-innovate-main.webp" alt="Learning through innovation" loading="lazy" decoding="async"><div><small>LEX360</small><h3>Learning to create what's next.</h3><a href="/lex360#lexiinnovate">Discover LexiInnovate →</a></div></article>
</div></section>
<?php $homePhotos=[]; foreach ($groupLogos as $slug=>$unused) { $photos=group_gallery($slug); if ($photos) $homePhotos[]=$photos[0]; } ?>
<?php if ($homePhotos): ?><section class="group-photo-section" id="school-life"><div class="group-shell"><p class="group-kicker">LEARNING IN ACTION</p><h2>Real moments from our schools.</h2><div class="group-photo-grid"><?php foreach ($homePhotos as $photo) group_photo_card($photo); ?></div></div></section><?php endif; ?>
<section class="group-admission-band" id="admissions"><div class="group-shell group-admission-inner">
  <div><p class="group-kicker">YOUR LEXICON JOURNEY</p><h2>Begin their next chapter.</h2><p>Explore current admission information, eligibility and availability with your chosen school.</p></div>
  <div class="group-buttons"><a class="group-button group-button-white" href="/apply-now">Apply Now →</a><a class="group-button group-button-outline" href="/book-a-visit">Book a Campus Visit</a><a class="group-button group-button-outline" href="/admissions#schools">Compare Our Schools</a></div>
</div></section>
<section class="impact-section" id="impact"><div class="container-xl"><div class="row align-center"><div class="col col-5"><img alt="Student writing at a desk" class="impact-image" decoding="async" height="591" src="/assets/images/home/impact-student.webp" width="1008"/></div><div class="col col-7 impact-copy"><div class="section-label">Our Impact</div><h2>Learning that<br/>evolves with every child.</h2><p>From early years to senior school, we meet children where they are and help them grow into confident, compassionate and capable individuals — ready for the future.</p></div></div><div class="stage-grid"><div><b>Early Years</b><span>Belong · Explore · Express</span></div><div><b>Primary</b><span>Foundation · Curiosity · Confidence</span></div><div><b>Middle School</b><span>Connect · Question · Create</span></div><div><b>Senior School</b><span>Lead · Innovate · Make an Impact</span></div></div></div></section><section class="testimonial-section" id="voices"><div class="container-xl testimonial-grid">
  <div><div class="section-label">Parent Voices</div><h2>What families<br/>notice.</h2><p>Reflections from parents on their children’s school experience, including online learning during the pandemic.</p></div>
  <div class="lex-parent-preview">
    <?php $parentTestimonialMode = 'preview'; require BASE_PATH . '/app/Views/components/parent-testimonials.php'; ?>
    <a class="lex-parent-more" href="/achievements#parents">Read all four parent stories <span aria-hidden="true">→</span></a>
  </div>
</div></section>
<section class="home-editorial-section warm" id="hear-from-us"><div class="container-xl"><div class="section-label">Hear From Us</div><div class="editorial-head"><h2>Leadership perspectives.</h2><a href="/about#leadership">Meet our leadership →</a></div><div class="home-leadership-scroll" role="region" aria-label="All leadership profiles" tabindex="0" style="display:grid;grid-auto-flow:column;grid-auto-columns:clamp(190px,24%,280px);gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;padding:8px 0 20px"><article class="leader" style="scroll-snap-align:start"><div class="leader-portrait"><img alt="Portrait of S. D. Sharma" src="/assets/images/about/about-leader1.webp?v=20261105" loading="lazy" decoding="async" width="200" height="200"></div><b>S. D. Sharma</b><span><strong>Chairman</strong>The Lexicon Group of Institutes</span></article><article class="leader" style="scroll-snap-align:start"><div class="leader-portrait"><img alt="Portrait of Late Mrs. Kamal Sharma" src="/assets/images/about/about-leader2.webp?v=20261105" loading="lazy" decoding="async" width="200" height="200"></div><b>Late Mrs. Kamal Sharma</b><span><strong>Trustee</strong>The Lexicon Group of Institutes</span></article><article class="leader" style="scroll-snap-align:start"><div class="leader-portrait"><img alt="Portrait of Mr. Pankaj Sharma" src="/assets/images/about/about-leader3.webp?v=20261105" loading="lazy" decoding="async" width="200" height="200"></div><b>Mr. Pankaj Sharma</b><span><strong>President &amp; Managing Trustee</strong>The Lexicon Group of Institutes</span></article><article class="leader" style="scroll-snap-align:start"><div class="leader-portrait"><img alt="Portrait of Mr. Neeraj Sharma" src="/assets/images/about/about-leader4.webp?v=20261105" loading="lazy" decoding="async" width="200" height="200"></div><b>Mr. Neeraj Sharma</b><span><strong>Vice Chairman</strong>The Lexicon Group · Director, Pune Times Mirror</span></article><article class="leader" style="scroll-snap-align:start"><div class="leader-portrait"><img alt="Portrait of Mrs. Monisha Sharma" src="/assets/images/about/about-leader5.webp?v=20261105" loading="lazy" decoding="async" width="200" height="200"></div><b>Mrs. Monisha Sharma</b><span><strong>Director</strong>The Lexicon Group</span></article><article class="leader" style="scroll-snap-align:start"><div class="leader-portrait"><img alt="Portrait of Mrs. Deepti Sharma" src="/assets/images/about/about-leader6.webp?v=20261105" loading="lazy" decoding="async" width="200" height="200"></div><b>Mrs. Deepti Sharma</b><span><strong>Director</strong>The Lexicon Group</span></article><article class="leader" style="scroll-snap-align:start"><div class="leader-portrait"><img alt="Portrait of Mrs. Anju Luthra" src="/assets/images/about/about-leader7.webp?v=20261105" loading="lazy" decoding="async" width="200" height="200"></div><b>Mrs. Anju Luthra</b><span><strong>Deputy Director</strong>The Lexicon Schools</span></article></div><p class="section-sub">Scroll to meet all seven leaders.</p></div></section>
<?php $latestJournal = content('journal'); usort($latestJournal, static fn(array $a,array $b): int => strcmp($b['published_at'],$a['published_at'])); $latestJournal = array_slice($latestJournal,0,3); ?>
<section class="home-editorial-section" id="insights"><div class="container-xl"><div class="section-label">Insights</div><div class="editorial-head"><h2>From the Lexicon Journal.</h2><a href="/blog">Explore all →</a></div><div class="home-journal-grid">
  <?php foreach ($latestJournal as $post): ?>
  <article class="journal-card"><a class="journal-card-link" href="<?= e(url('/blog/'.$post['slug'])) ?>" aria-label="Read: <?= e($post['title']) ?>"><span class="journal-card-image"><img src="<?= e($post['image']) ?>" alt="<?= e($post['image_alt']) ?>" width="640" height="400" loading="lazy" decoding="async"></span><span class="journal-card-body"><span class="journal-card-meta"><span><?= e($post['category']) ?></span><time datetime="<?= e(substr($post['published_at'],0,10)) ?>"><?= e(date('j M Y',strtotime($post['published_at']))) ?></time></span><h3><?= e($post['title']) ?></h3><span class="journal-excerpt"><?= e($post['excerpt']) ?></span><span class="journal-card-bottom">Read article <span aria-hidden="true">↗</span></span></span></a></article>
  <?php endforeach; ?>
</div></div></section>
<section class="parent-portal-cta container-xl" aria-label="Existing parents"><div><div class="section-label">For Existing Parents</div><h2>Your school. Your updates.</h2><p>Choose your campus to find the current parent ERP login information and school support contacts.</p></div><a class="btn btn-lexicon" href="/parent-portal">Parent ERP Access ↗</a></section>
