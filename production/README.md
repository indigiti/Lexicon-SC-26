# Production candidates — launch gate

Four separate document-root ZIPs are produced alongside unchanged staging packages. Group preserves original approved URLs and removes the five approved obsolete routes. Campus inventories are compared to the supplied sitemap paths; unresolved routes must be reviewed before launch. No automatic campus retirements.

The Group production package is noindex until LEXICON_LAUNCH_APPROVED=yes on lexiconedu.in. Campus candidates are deliberately noindex, and need an approved indexing activation release after the missing-route report is resolved. Do not replace an indexed production website with a noindex candidate.

There is no visitor consent banner in production candidates. Host flags LEXICON_LAUNCH_APPROVED, LEXICON_ANALYTICS_APPROVED, LEXICON_ADVERTISING_APPROVED, LEXICON_RECORDING_APPROVED, LEXICON_SCRM_APPROVED default off and require explicit operator verification of privacy requirements and the sCRM endpoint. Clarity is disabled when the sCRM embed is enabled, to protect enquiry data. No staging measurement. Group enquiry storage still requires LEXICON_ENQUIRY_STORE outside document root.

Before deployment: review legacy reports, preserve missing legal and student transfer content, verify existing WordPress media/document URLs are retained separately, configure webserver access restrictions, preserve verification records, confirm CRM delivery with an authorized test, validate metadata and remove noindex only after approval. Favicon generation, full legacy-document audit, conversion events and production HTTP/browser checks are not completed by this initial candidate builder.
