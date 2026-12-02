# Independent campus websites

Hadapsar remains in `webhdp`. Wagholi and Kalyani Nagar use `tools/prepare-campus.mjs` and `campus-engine/` with independently verified source packs. The DigiOps workflow builds all three for `/lexiconschoolgroup/webhdp/`, `/lexiconschoolgroup/webwag/`, and `/lexiconschoolgroup/webkln/`. Only exported public files enter the release. All new campuses are noindex previews. Campus-specific integration settings start disabled; host approval and credentials are required for runtime activation. No production DNS or hosting changes are made by this build.
