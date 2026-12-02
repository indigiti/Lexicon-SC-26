# Hadapsar integration engine

Global client manager is mounted in the campus root layout. It uses a same-origin PHP configuration endpoint and defaults to no external tags until the visitor makes a choice. SCRM uses only the fixed approved origin and configured GUID. Production SCRM requires explicit approval because the supplied origin is staging. Optional tags are disabled on staging and by default in production. No verified SCRM success callback is assumed and no lead or application conversion is synthesized.

## Hosting setup (separate per environment)

- Create a dedicated private directory outside the webroot, owned by the PHP user, mode 0700. Configure LEXICON_HDP_INTEGRATION_STORE to that absolute directory. Preserve it across DigiOps deployments; do not use an artifact directory that gets replaced.
- Configure LEXICON_HDP_INTEGRATION_USER, LEXICON_HDP_INTEGRATION_PASSWORD_HASH (PHP password_hash output), and LEXICON_HDP_INTEGRATION_ORIGIN (exact HTTPS origin without a trailing slash). Configure TLS and trusted proxy HTTPS=on. Apply hosting rate limits/access restriction to the administration endpoint. No default credentials.
- Visit the campus base path plus /api/integration-admin.php. Authenticate using the campus account, validate/preview JSON, publish, or restore a prior revision. Stored data is atomic and revision-checked; 20 previous versions are retained. No other campus uses this file.
- LEXICON_HDP_INTEGRATION_KILL=yes disables all integrations on subsequent page loads. LEXICON_HDP_MARKETING_APPROVED=yes permits optional tracking only on approved production builds and allowlisted pages with visitor consent. LEXICON_HDP_RECORDING_APPROVED=yes is an additional recording gate. LEXICON_HDP_SCRM_PRODUCTION_APPROVED=yes permits the supplied staging SCRM origin in production only after review.
- Search verification is build-time metadata, not live: edit config/integrations.json and rebuild. Do not put secrets or arbitrary scripts in JSON. Production verification is only emitted for approved production builds.
- Runtime editor does not provide group-wide RBAC or user-level audit identities beyond the configured campus account. Current group guard is host environment + code policy. Existing open tabs apply changes on reload; there is no immediate remote script removal.
- GTM requires separately governed container permissions and consent settings; optional recording and advertising must remain disabled pending school privacy and vendor review. External scripts can observe the document once loaded; full navigation is enforced for ordinary local links after optional tags initialize, but this is not a substitute for a formal privacy assessment or a tested hosting CSP. No remarketing, enhanced conversions, server-side conversion API, or PII forwarding is implemented.
- Test SCRM actual cookies, popup, and supported success callback before approval. Do not count popup opens as leads.

## Checks

The build packages PHP endpoints and the default configuration. PHP tests validate schema, page allowlists, duplicate Google ownership, atomic storage, stale edits and rollback. Existing DigiOps browser and route checks remain. Real provider delivery, HTTPS admin login, hosting permissions and runtime persistence must be verified on the target host.
