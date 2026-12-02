# Hadapsar route-by-route redesign

All 27 original inner routes have a distinct reviewed presentation in `content/experience/`. Original capture data remains unchanged in `content/pages/`; `content/page-review.json` records source blob digests and page-specific image counts, duplicate counts, removed footer decoration, section types and document references. The homepage and search complete 29 primary routes. The light theme, header, footer, mobile action bar and nested staging path remain shared. This is a source-based preview: document availability, admissions dates, school content, media rights and actual hosting must still be approved by the school.

| Route | Reviewed presentation |
|---|---|
| About Us | editorial overview, source photograph and related pages |
| Vision, Mission & Values | separate vision and mission panels, six accessible I ASSENT value cards |
| Leadership | nine profile panels with expandable original biographies and achievements |
| Awards & Recognition | sixteen recognition cards, contained certificate images |
| Faculty | staff photo and staff list PDF |
| Press & Media | 127 distinct links recovered from the embedded source frame; searchable and paginated |
| Mandatory Disclosure – General Information | responsive regulatory table, unchanged values |
| Mandatory Disclosure – Documents | responsive document table, unchanged source URLs |
| Mandatory Disclosure – Results & Academics | responsive document table |
| Mandatory Disclosure – Staff | responsive table and supporting staff list |
| Mandatory Disclosure – Infrastructure | responsive infrastructure table |
| Mandatory Disclosure – Full Disclosure | document resource card |
| The Lexicon Edge | four editorial sections, deduplicated local image groups |
| Facilities | infrastructure, transport, ERP, smart board, recovered bus-route link |
| Student Council | grouped published roles, portrait cards without substituted people |
| FAQs | 20 searchable native accordions and school contact link |
| Admissions | separate session buttons, application guidelines, documents, age criteria, and both fee schedules; source values retained |
| Programmes | learning philosophy and course overview with deduplicated media |
| Assessment Pattern | promotion guidance and assessment PDF |
| Academic Calendar | original 2026–27 planner PDF URL recovered from MHTML frame |
| Holiday Calendar | holiday list PDF |
| Booklist | searchable 16 distinct document links |
| Curriculum | searchable 15 class-wise document links |
| Buzz | 11 distinct original YouTube links recovered from source widget settings |
| Gallery | 22 selectable original event albums, progressively displayed photos, keyboard lightbox |
| Careers | original published positions/qualifications and email application |
| Contact | structured address, phone, email, affiliation and directions link |

The six decorative source image identifiers are excluded from article content. The five recognition banners appear once per page in a compact horizontally scrollable strip above the shared footer. Low-resolution original photos and certificates are not cropped or artificially enlarged.

`node scripts/check-page-experiences.mjs` validates all inner routes, source integrity, section types, expected document counts and original WebP files. `node scripts/recover-media.mjs` is a bounded optional build-time recovery for the exact image URLs in the original archive (HTTPS, approved school hosts and image MIME types, capped size and time, no redirects). Unavailable URLs produce source links/fallbacks, not browser image requests. `node scripts/check-browser.mjs` verifies every primary route at desktop/mobile viewport widths against built output; screenshots and machine-readable results are retained separately from the public site.
