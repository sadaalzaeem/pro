# pro
SADA HOST PRO — isolated PS4 &amp; PS5 testing project. BY EISSA SALEH.

The classic interface includes firmware-matched GamerHack launch links and a local WebKitty bundle. The two-minute GamerHack redirect follows the previous PRO policy for PS4 10.50, 12.52 and 13.04. Other firmware entries retain manual launch options; PS5 and unidentified devices never receive a PS4 redirect.

The Pages workflow builds the self-contained interface, checks public PlayStation sources, packages WebKitty at commit df37e9510f569dd1ae0923be3226b85a724e9c1c and verifies the existing nexHEN v1.05 payload hash. It runs every six hours. Pull requests run the build and tests without deploying; main publishes the complete _public directory.

Run node test-routing.cjs, node build-info.cjs, node build-pro.mjs upstream-webkitty and node test-pro.mjs from the repository root. The upstream-webkitty directory must contain the pinned WebKitty checkout. Tests cover redirects, cancellation, pause/resume, compiled-page routing, cache dependencies, CSP and payload integrity. These checks do not constitute a PlayStation hardware test.

The saved PRO interface and WebKitty's own payload cache are separate. Caching the interface does not make the external GamerHack host available offline. Original project licenses and WebKitty source files are included in the published bundle.

