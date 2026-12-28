# Campus public_html-only archives

Download the artifact and extract its inner ZIP directly into the matching existing folder:

- WAG: public_html/lexiconschoolgroup/webwag/
- KLN: public_html/lexiconschoolgroup/webkln/
- HDP: public_html/lexiconschoolgroup/webhdp/

Each ZIP begins at index.html, _next/, api/ and other campus files, without public_html or campus wrappers. These are directory-layout variants of the validated campus overlays, not root-domain builds. Existing nested URL paths remain unchanged. No private_html dependency or live state is packaged. Preserve existing external integration stores, host environment variables and credentials. Optional integration administration still requires its existing secure external storage configuration. Before public deployment ensure Nginx and Apache deny direct requests to integration-defaults.json and integration-policy.php; verify HTTP 403/404. Overlay after backup; no deletion of obsolete files is performed. Test campus homepage, assets, navigation, health and integration endpoints. Do not extract all three ZIPs into the same folder.
