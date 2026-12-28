# Native PHP campus migration candidate

Independent PHP front controllers render campus-owned JSON using shared views. Compiled CSS and optimized public media are reused; no Next JS runtime or index.html pages are shipped. The existing Group and static campus artifacts remain available. Apache must protect app and content; configure equivalent Nginx rules if applicable. PHP 8.1+ required.

Launch gate: exact campus domain, LEXICON_LAUNCH_APPROVED=yes and no unresolved legacy paths. Tracking has separate existing production activation flags. No consent banner.

Current scope is candidate, not pixel-perfect parity: native homepage, editorial content, searchable resources, basic testimonials, gallery, FAQ and admission tools. Existing React interactions (visual mega menus, gallery lightbox, rich award filtering, publication scheduling, learning stage selectors and student video player) need explicit parity checks and additional development. Legacy paths absent from captured source are reported, not retired or fabricated. Test direct hosting, mobile layouts, CRM delivery, retained media URLs and legacy redirects before launch.
