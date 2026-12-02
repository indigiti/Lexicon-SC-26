# The Lexicon School — Hadapsar

Independent subdomain website (development preview). Next.js App Router + React + Tailwind CSS 4, shadcn/ui-compatible button and Lucide icons. Static export runs without Node in production. PHP 8.1+ provides optional same-origin integrations; Python/FastAPI supplies token-protected source retrieval, not a deployed generative AI system.

## Development

Node 22+, npm, PHP 8.1+ (cURL extension), Python 3.11+. From `webhdp/`: `npm install`, `node scripts/unpack-assets.mjs`, `npm run check`, `npm run typecheck`, `npm run build`. `npm run dev` for development. The root `index.html` and `lexicon-source-redesign-v3.html` in Git are original archival previews, NOT the deployment output. Deploy only `out/` to the Hadapsar subdomain's independent document root, with HTTPS, directory index `index.html` and PHP enabled for `/api/`. No basePath is configured. Do not deploy repository source or backend under webroot. Keep staging access restricted; noindex is not access control.

## Optional Python service

From `webhdp/`, create a venv, install `backend/requirements.txt`, set a strong `LEXICON_AI_TOKEN`, then `uvicorn backend.main:app --host 127.0.0.1 --port 8001`. Set `LEXICON_AI_URL` (trusted service address, e.g. http://127.0.0.1:8001) and matching token in the PHP runtime environment. Restrict backend access to the PHP service, configure hosting rate limits, and never expose secrets in the frontend. `/api/health.php` is independent; `/api/search.php` is an optional bounded retrieval proxy. The public search page works locally without the service. No LLM provider, live enquiry submission, user data collection or AI chat is configured.

## Content and rollout

`content/pages/` contains cleaned captured article content and source references; `content/routes.json` is the route registry; `content/site.json` stores public campus configuration. The original homepage redesign is carried into `content/home.html` and its CSS, with React-controlled carousel/testimonials and reusable navigation. 27 captured routes plus a derived About Us overview and search page. The press/media capture had no article; the page links to the source. Captured images are optimized/deduplicated; uncaptured images and document links remain external, including gallery items. Review `content/source-audit.json`. The existing admissions links lead to the original provider; careers submission was not replicated. Original dates and claims need school signoff; verify PDFs, image rights and external integrations before launch. No production DNS/SSL changes. The three campuses and group app remain isolated. For production, approve and verify domain, external media, SEO metadata, sitemap and indexing, accessibility and forms before removing noindex. A CI build is required before calling the site deploy-ready.

## DigiOps group staging preview

The group DigiOps workflow builds a separate export using `NEXT_PUBLIC_BASE_PATH=/lexiconschoolgroup/webhdp`, validates exported paths, and includes only `out/` in `release/public/webhdp/`. Deploy the normal `digiops-release` artifact to the existing LexiconSchoolGroup application. Preview at https://stage.digiti.in/lexiconschoolgroup/webhdp/. The independent Hadapsar workflow still builds with no base path for eventual subdomain hosting. Never deploy the staging export at a subdomain root. The optional AI backend is not included in the public artifact.

## Light experience update

MILE-inspired parent journey switcher, quick actions, FAQ accordions, light theme, layered CSS motion and bounded parallax. Motion is disabled for reduced-motion users and parallax is disabled for coarse pointers. Uses supplied campus imagery only; no stock media, external animation runtime or dark-mode preference. Both staging and root exports use the same route helper.

## Route-by-route redesign (0.2.0)

See [PAGE-REVIEW.md](PAGE-REVIEW.md) for the 27 individually reviewed inner pages, asset and document audit, shared recognition strip and browser verification. `npm run check` validates original source digests and the reviewed presentation files. `npm run recover-media` optionally recovers exact source image URLs into local WebP; failed downloads are reported, not rendered as broken remote images. `npm run check:browser` runs the built site at desktop and mobile dimensions and writes page screenshots and metrics into `browser-audit/`; install Chromium with `npx playwright install --with-deps chromium` first. For the nested export, set NEXT_PUBLIC_BASE_PATH=/lexiconschoolgroup/webhdp for both build and browser validation. The standalone export uses no base path.

## Approved Compact Motion homepage (0.3.0)

Based on the approved Concept 5.3 HTML mockup. Full-bleed three-slide photographic hero, masked headings, bounded pointer and scroll parallax, scroll-illuminated mission and a content-sized four-chapter learning journey. Each chapter has separate far/near SVG artwork (orbit, botanical, ascent geometry, innovation network). All 11 image references reuse existing local WebP assets. The existing shared header, footer, recognition strip, parent tools, gallery, school stories, Buzz, student videos and admissions links remain; the duplicate prototype recognition strip is omitted. Internal links are prefixed with sitePath/siteHtml for the nested DigiOps build. All motion handlers are scoped and cleaned up on unmount; reduced-motion users start paused, and offscreen artwork is paused. Palette uses sampled logo colours with readable variants. The previous home source is retained for school stories. Inner-page content and route definitions remain unchanged. 

### 0.3.1 — stronger homepage artwork
Decorative stroke groups use 50% opacity, 3px non-scaling strokes on desktop and 2–2.5px for smaller hero/mobile artwork. Original fills and brand colours are preserved. A local text scrim protects legibility. The About section resets a legacy outer grid collision and shares the homepage content width. Browser checks verify stroke styles and centered content at both viewport sizes.

### 0.3.2 — bold decorative linework
User-approved adjustment to 12px desktop / 10px mobile non-scaling SVG strokes at 85% opacity throughout the Compact Motion homepage. Brand colours, filled decorative elements, text scrims, compact layout and reduced-motion behaviour remain unchanged. Browser assertions require the exact new widths and opacity.

### 0.3.3 — visual polish
Homepage artwork remains 12px desktop/10px mobile, with 5% stroke opacity. Parent voices use a compact excerpt, original full testimonial on demand and accessible manual selection. Student voices replace the legacy black background with a local school-photo poster and an opt-in YouTube privacy-enhanced player using the two original video IDs; external playback depends on YouTube. Recognition tiles show images only (accessible labels remain). Awards share bounded image frames, text underneath and a native detail dialog. Shared editorial image containers are constrained and browser checks audit image containment and card text intersections on every route. 

## Consolidated platform release 0.4.0
The new parent resource centre, source-based Ask Lexicon, campus photo explorer, admission age checker (both captured sessions), document checklist, academic pathways, values explorer, visual menu, gallery filter and Buzz video library are static-export compatible. Admission checks are local and are not admission decisions. Ask uses published excerpts, not an LLM. No student personal data is submitted. No 360-degree footage, ERP credentials, live visit booking or staff account system is invented. See PLATFORM-ROADMAP.md for explicit completion and dependencies. 

Local staff draft studio: staff/draft-studio.html. Git review, npm run draft:import and publishing schema checks. Production indexing requires LEXICON_PRODUCTION_ORIGIN=https://hadapsar.lexiconedu.in and LEXICON_PRODUCTION_APPROVED=yes on standalone builds only. npm run check:links audits external PDFs. Local font packages and responsive homepage WebP variants built automatically. See PLATFORM-ROADMAP.md.
