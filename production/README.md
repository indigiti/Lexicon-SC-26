# Production release packages

Four independent document-root ZIPs are produced alongside the staging exports. Group retains the approved legacy URLs and removes the five approved obsolete routes. Campus legacy-report.json inventories missing pages; do not silently retire them. Preserve old WordPress media and documents when replacing the website.

Group is indexable on lexiconedu.in by default (LEXICON_LAUNCH_APPROVED=no overrides this). Campus root builds contain indexable public pages, noindex search/ask pages, canonical tags, XML sitemap index and page sitemap. Deploy ONLY to the designated production host; use the separate staging packages for previews. Production icons derive from the approved campus/group logos.

Tracking loader is exact-host HTTPS-only. The administrator must verify applicable privacy requirements and CRM endpoint before setting LEXICON_ANALYTICS_APPROVED=yes, LEXICON_SCRM_APPROVED=yes and, for Group only, LEXICON_ADVERTISING_APPROVED=yes or LEXICON_RECORDING_APPROVED=yes. There is no visitor-facing consent banner. Clarity remains disabled when the enquiry embed is enabled. Production integration endpoint reports activation flags. No production tracking is activated by CI.

Group enquiry storage still requires LEXICON_ENQUIRY_STORE outside document root. Before launch review missing legacy pages, preserve legal and regulatory content, preserve verification records, confirm CRM delivery and production headers, validate all legacy URLs and retain old media. Production HTTP and end-to-end CRM/analytics verification are not performed by the build. Conversion events and full media migration remain outstanding.
