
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
  <div class="group-section-intro"><p class="group-kicker">THE LEXICON DIFFERENCE</p><h2>LEX<span>360</span></h2><p>Our holistic educational framework connects learning, growing, innovating and excelling.</p><a class="group-link" href="/lex360">Explore LEX360 →</a></div>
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
  <article><img src="/assets/images/achievements/ach-featured-main.webp" alt="Lexicon recognition" loading="lazy" decoding="async"><div><small>Recognition</small><h3>A legacy of learning.</h3><a href="/achievements#highlights">Explore highlights →</a></div></article>
  <article><img src="/assets/images/achievements/ach-moment2.webp" alt="Education conclave" loading="lazy" decoding="async"><div><small>Thought leadership</small><h3>Ideas that move education forward.</h3><a href="/achievements#moments">Explore milestones →</a></div></article>
  <article><img src="/assets/images/lex360/lex-innovate-main.webp" alt="Learning through innovation" loading="lazy" decoding="async"><div><small>LEX360</small><h3>Learning to create what's next.</h3><a href="/lex360#lexiinnovate">Discover LexiInnovate →</a></div></article>
</div></section>
<?php $homePhotos=[]; foreach ($groupLogos as $slug=>$unused) { $photos=group_gallery($slug); if ($photos) $homePhotos[]=$photos[0]; } ?>
<?php if ($homePhotos): ?><section class="group-photo-section" id="school-life"><div class="group-shell"><p class="group-kicker">LEARNING IN ACTION</p><h2>Real moments from our schools.</h2><div class="group-photo-grid"><?php foreach ($homePhotos as $photo) group_photo_card($photo); ?></div></div></section><?php endif; ?>
<section class="group-admission-band" id="admissions"><div class="group-shell group-admission-inner">
  <div><p class="group-kicker">YOUR LEXICON JOURNEY</p><h2>Begin their next chapter.</h2><p>Explore current admission information, eligibility and availability with your chosen school.</p></div>
  <div class="group-buttons"><a class="group-button group-button-white" href="/apply-now">Apply Now →</a><a class="group-button group-button-outline" href="/book-a-visit">Book a Campus Visit</a><a class="group-button group-button-outline" href="/admissions#schools">Compare Our Schools</a></div>
</div></section>
<section class="impact-section" id="impact"><div class="container-xl"><div class="row align-center"><div class="col col-5"><img alt="Student writing at a desk" class="impact-image" decoding="async" height="591" src="/assets/images/home/impact-student.webp" width="1008"/></div><div class="col col-7 impact-copy"><div class="section-label">Our Impact</div><h2>Learning that<br/>evolves with every child.</h2><p>From early years to senior school, we meet children where they are and help them grow into confident, compassionate and capable individuals — ready for the future.</p></div></div><div class="stage-grid"><div><b>Early Years</b><span>Belong · Explore · Express</span></div><div><b>Primary</b><span>Foundation · Curiosity · Confidence</span></div><div><b>Middle School</b><span>Connect · Question · Create</span></div><div><b>Senior School</b><span>Lead · Innovate · Make an Impact</span></div></div></div></section><section class="group-parent-feedback" id="voices"><div class="group-shell"><p class="group-kicker">PARENT FEEDBACK</p><div class="group-parent-heading"><h2>What families share about Lexicon.</h2><a class="group-link" href="/admissions#schools">Speak to a School →</a></div><p class="group-parent-context">From our parent feedback archive · COVID-period experiences</p><div class="group-parent-grid"><article class="group-parent-card"><span class="group-parent-mark" aria-hidden="true">“</span><blockquote><p>My kid is very happy and progressing very well. I would like to thank the teachers for their support at this critical time.</p><details><summary>Read more</summary><p>We have had minimum academic loss during Covid lockdowns due to the endless efforts and commitment of the school. Due to your sincere efforts, my child is getting an education in a safe and comfortable environment at home. Your continuous efforts to make learning more interesting is really appreciated.</p></details></blockquote><footer><strong>Kumar Gourav Tutu &amp; Ritu Mishra</strong><small>Lexicon parent feedback</small></footer></article>
<article class="group-parent-card"><span class="group-parent-mark" aria-hidden="true">“</span><blockquote><p>I am really happy with the commendable work done by teachers and the entire Lexicon staff even in this pandemic situation, the school did not compromise on student learning.</p><details><summary>Read more</summary><p>All the classes including extra-curricular activities were conducted successfully, students are able to learn via this new platform easily by completely reducing their fear of online sessions. Thanks a lot to the entire staff of Lexicon School.</p></details></blockquote><footer><strong>Biswajeet Das &amp; Panchali Das</strong><small>Lexicon parent feedback</small></footer></article>
<article class="group-parent-card"><span class="group-parent-mark" aria-hidden="true">“</span><blockquote><p>From an unsure kid to a teenager – bubbling with confidence, curiosity and enthusiasm, it has been a wonderful journey.</p><details><summary>Read more</summary><p>We attribute much of this transformation to the credit of this school. The teachers engage with both parents and students actively, which is any parent’s delight. Even during the protracted Covid period, there was no let-down in the rigour, albeit with necessary precautions.</p></details></blockquote><footer><strong>Mahua and Dibbendu Lahiri</strong><small>Lexicon parent feedback</small></footer></article>
<article class="group-parent-card"><span class="group-parent-mark" aria-hidden="true">“</span><blockquote><p>We would like to express sincere gratitude and thanks to all the teachers and staff of The Lexicon International School, for arranging the online classes for our children during this pandemic period.</p><details><summary>Read more</summary><p>Thank you for putting in so much effort for our kids because of which learning has not stopped.</p></details></blockquote><footer><strong>Tara Shankar Mishra</strong><small>Lexicon parent feedback</small></footer></article></div></div></section>
<section class="home-editorial-section warm" id="hear-from-us"><div class="container-xl"><div class="section-label">Hear From Us</div><div class="editorial-head"><h2>Leadership perspectives.</h2><a href="/about#leadership">Meet our leadership →</a></div><div class="leadership-quotes"><article><img alt="Lexicon leadership" src="/assets/images/about/about-leader3.webp"/><blockquote>Education should expand a child’s possibilities — not narrow them to marks alone.</blockquote><a href="/about#leadership">Our philosophy →</a></article><article><img alt="Lexicon education leadership" src="/assets/images/about/about-leader7.webp"/><blockquote>Great schools make learning visible in confidence, character and capability.</blockquote><a href="/about#educators">Our educators →</a></article></div></div></section>
<section class="home-editorial-section" id="insights"><div class="container-xl"><div class="section-label">Insights</div><div class="editorial-head"><h2>From the Lexicon journal.</h2><a href="/achievements#media">Explore all →</a></div><div class="blog-grid"><article><small>Parent Guide</small><h3>How to choose the right learning environment for your child.</h3><p>Start with values, classroom experience, wellbeing and the way progress is made visible.</p><a href="/admissions#schools">Choose a school →</a></article><article><small>Learning</small><h3>Why a whole-child framework matters beyond academics.</h3><p>LEX360 connects academic foundations with wellness, expression, growth and innovation.</p><a href="/lex360">Read about LEX360 →</a></article><article><small>Admissions</small><h3>A clear, parent-friendly path from enquiry to application.</h3><p>Compare campuses, check eligibility, prepare documents and book a campus visit.</p><a href="/admissions">Admission guide →</a></article></div></div></section>
<section class="parent-portal-cta container-xl" aria-label="Existing parents"><div><div class="section-label">For Existing Parents</div><h2>Your school. Your updates.</h2><p>Choose your campus to find the current parent ERP login information and school support contacts.</p></div><a class="btn btn-lexicon" href="/parent-portal">Parent ERP Access ↗</a></section>
