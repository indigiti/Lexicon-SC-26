# Group public_html-only deployment

Extract the inner lexicon-group-public-html.zip directly into the desired Group web directory, e.g. public_html/lexiconschoolgroup/. No private_html directory or bridge is required. Overlay only; preserve campus folders. Back up first.

IMPORTANT: Before uploading, configure the web server to deny HTTP access to app/, content/, storage/ and dotfiles. Apache .htaccess is included, but Cloudways Nginx may serve static JSON directly; configure equivalent Nginx location restrictions and verify direct requests return 403/404 before making the site public. Do not use this variant if these protections cannot be enforced. The existing split-webroot artifact remains the safer default.

Enquiries fail closed until LEXICON_ENQUIRY_STORE is set to an absolute writable directory outside DOCUMENT_ROOT. No private_html directory is required; use any approved external storage location. Existing records are not migrated or modified. If no external storage is permitted, enquiry submissions cannot be saved safely by this variant. Configure SITE_CANONICAL_ORIGIN as appropriate. Verify homepage, journal, health, assets, campus links, access denials and enquiry behavior after deployment.
