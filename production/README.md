# Production release packages

Four independent document-root ZIPs are produced alongside the staging exports. Group retains the approved legacy URLs and removes the five approved obsolete routes. Campus legacy-report.json inventories missing pages; do not silently retire them. Preserve old WordPress media and documents when replacing the website.

Group is indexable on lexiconedu.in by default (LEXICON_LAUNCH_APPROVED=no overrides this). Campus root builds contain indexable public pages, noindex search/ask pages, canonical tags, XML sitemap index and page sitemap. Deploy ONLY to the designated production host; use the separate staging packages for previews. Production icons derive from the approved campus/group logos.

Tracking loader is exact-host HTTPS-only. GA4 and the campus-specific sCRM embed initialize automatically on the designated production domain, without environment variables or a PHP activation request. Verify applicable privacy requirements and CRM delivery before deploying. Optional Group advertising retains LEXICON_ADVERTISING_APPROVED=yes; Clarity is suppressed when sCRM is configured. No visitor-facing consent banner. The production integration endpoint reports configuration eligibility, not successful third-party delivery. CI does not send production measurement events.

Group enquiry storage still requires LEXICON_ENQUIRY_STORE outside document root. Before launch review missing legacy pages, preserve legal and regulatory content, preserve verification records, confirm CRM delivery and production headers, validate all legacy URLs and retain old media. Production HTTP and end-to-end CRM/analytics verification are not performed by the build. Conversion events and full media migration remain outstanding.
