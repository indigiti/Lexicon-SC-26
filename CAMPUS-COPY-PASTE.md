# Independent campus manual deployment

Each artifact contains an inner ZIP and SHA256SUMS.txt. Extract the inner ZIP and overlay its public_html directory onto the Cloudways application root, not into public_html itself.

- lexicon-wag-copy-paste: public_html/lexiconschoolgroup/webwag/
- lexicon-hdp-copy-paste: public_html/lexiconschoolgroup/webhdp/
- lexicon-kln-copy-paste: public_html/lexiconschoolgroup/webkln/

Back up before copying. Do not delete or replace the parent group directory. Keep existing host-specific API environment variables, private integration stores and credentials outside the webroot. The packaged integration defaults and policy are application files, not live storage. Retain Apache access protections and configure equivalent Nginx restrictions as required. Verify health, navigation, images, search, integration-config and access restrictions after clearing cache. Existing stale files are not removed by an overlay. The ZIPs use the current nested base paths and do not support arbitrary domains or root paths without rebuilding. Builds still depend on the full release pipeline.
