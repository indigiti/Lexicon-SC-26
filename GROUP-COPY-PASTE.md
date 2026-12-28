# Group-only manual deployment

The GitHub DigiOps release workflow publishes lexicon-group-copy-paste, containing the inner lexicon-group-copy-paste.zip and SHA256SUMS.txt. Use the inner ZIP. Extract locally, back up the current site, then overlay the two directories onto the Cloudways application root containing public_html and private_html. Never delete or replace the whole destination tree. Never place private_html inside public_html.

The archive excludes webwag, webkln, webhdp and private storage. Existing storage must remain writable and private; on a fresh install create it separately. This overlay is intended for an existing split-webroot installation at /lexiconschoolgroup/. It does not delete obsolete files. Preserve any host-specific configuration and check for conflicting files before copying.

After copying, purge relevant caches and test homepage, Journal, campus links, health endpoint and approved enquiry test. Roll back from the backup if any check fails. This is not a DigiOps delta and must not be imported as one.

The package is derived from the validated full release, so it still depends on the existing campus build pipeline; only deployment is independent.
