# Independent campus websites

The three campus websites are independent of the existing group application.

| Campus | Source directory | Default entry point | Example future hostname (not configured) |
| --- | --- | --- | --- |
| Hadapsar | webhdp/ | index.html | hadapsar.example.com |
| Kalyani Nagar | webkln/ | index.html | kalyani-nagar.example.com |
| Wagholi | webwag/ | index.html | wagholi.example.com |

## Deployment contract

- Publish only the contents of the corresponding campus directory to each subdomain's document root, not the entire repository. Configure index.html as the default document.
- Each campus must work at its own origin root (/); keep internal asset and page links relative to that site's directory or origin. Do not hardcode the current staging prefix or depend on sibling directories.
- Keep campus content, images, navigation, admissions, disclosures and future configuration separate. Shared development utilities may live elsewhere but any runtime dependencies must be included in each site's own deployment output.
- The existing group PHP app, build process, routing and deployment remain unchanged. These campus directories are not automatically included in the existing group deployment.
- Configure DNS, HTTPS certificates and separate document roots on the hosting provider after confirming actual domain names.
- Keep preview pages noindex,nofollow and use authentication or IP restrictions for private staging; robots directives are not access controls. Set production canonical URLs and indexing only after approval.
- No DNS, hosting or CI changes have been made.

## Current state

Hadapsar: index.html is a copy of the supplied lexicon-source-redesign-v3.html; the original is retained. Its existing external images and links still depend on the original sites. Audit these and the supplied content before production.

Kalyani Nagar and Wagholi: independent, minimal branded preview entry points only. They deliberately do not reuse unverified Hadapsar campus details, media, testimonials or admissions links. Obtain approved campus-specific content before building full websites.

For future releases, build and test each campus independently and publish only that campus's approved output. Do not overwrite the existing group website or another campus's document root.
