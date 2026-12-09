# Prime Pyramid

Browser-based prime-number exploration across a continuously numbered four-sided pyramid.

Calculations run locally in your browser. Prime candidates and modular filters are screening tools, not proofs; exact prime status is determined by primality testing within the supported range.

**Data note:** browser storage is specific to the site origin. Data saved by a locally opened HTML file does not automatically transfer to GitHub Pages. Export important research results from the old copy before switching.

GitHub Pages deployment will be configured through GitHub Actions.
## Native Mersenne placement

Mersenne values are represented as the actual integers `2^p - 1`, not as exponent-number substitutes. The native Mersenne pin uses `BigInt` to calculate the exact integer, pyramid ring, and within-ring slot. Values that fit the currently generated pyramid use their ordinary node coordinates. Larger values are shown on the same four-face pyramid through a clearly labelled scale lens: their exact ring/slot address is retained while the selected ring is compressed onto the visible outer shell. This avoids claiming that billions of intervening tiers are rendered. The pin can be selected to open a Mersenne detail card showing exponent, decimal digit count, ring address scale, face, and placement mode.

The scale-lens marker is a navigation/visualisation aid, not a claim that a finite viewport contains every intervening integer. Exact primality proof status remains separate from the geometric display status.

## Automated validation

Run `node --test tests/mersenne-address.test.js` with Node.js 22 or later to execute the Mersenne address regression suite and syntax-check every inline JavaScript block in `index.html`. GitHub Actions runs this suite for pull requests and pushes to the project branches. These tests validate the address arithmetic and script syntax; they do not replace interactive browser testing of the canvas, pointer handling, or rendering performance.

## Lucas–Lehmer computation

The supported local Lucas–Lehmer test (exponent p ≤ 5,000) runs in an isolated Web Worker when the browser permits Blob workers. The worker reports progress and can be terminated with Stop; the main interface is not occupied by the modular-squaring loop. The single-file offline edition embeds the worker source in the HTML document. If the browser blocks workers in its current preview/security context, the app reports that no result was obtained rather than presenting a failed test as a composite result.

The worker computes the Lucas–Lehmer recurrence with BigInt modular remainder and then recomputes it using a separate Mersenne bit-fold reduction path; the final residues must agree before a result is returned. The worker regression suite checks known small Mersenne primes and composites, including the p = 2 special case, and rejects exponents outside its supported range. Agreement between two reduction paths in one worker is still a single-device, single-project verification event: it is not independent specialist reproduction, a live GIMPS register check, or a claim of a new discovery.

## Large-exponent address performance

The native Mersenne address calculation now seeds integer square root from the known exponent scale and computes bit lengths with BigInt comparisons. It avoids converting the full Mersenne value, ring, or slot into enormous binary strings merely to count bits. This reduces avoidable temporary string allocation; it does not remove the fundamental memory cost of constructing a huge BigInt or establish that the current upper exponent cap is practical on every device.

## Exact integer primality classification

The ordinary integer classifier is now an isolated deterministic Miller–Rabin core using the established seven-base set for the 64-bit integer domain, while the application accepts only JavaScript safe integers for Number-based pyramid operations. The existing sieve remains a fast exact lookup for generated ranges; values outside that sieve use the deterministic BigInt-backed core. Inputs outside the safe-integer domain are rejected rather than silently rounded. Regression cases include a large safe prime, composites that defeat weaker small-base Miller–Rabin checks, and the safe-integer boundary.

## Modular arithmetic and quadratic tracks

The shared arithmetic core now owns normalized modular reduction, the wheel-30 residue set, a bounded Eratosthenes sieve, modular signatures, and exact safe-integer evaluation of the project's quadratic column formula. The renderer and research calculations call the same production primitives instead of maintaining separate sieve and track-value copies. The sieve has an explicit 50,000,000-entry guard; the visible pyramid currently uses it only for generated ranges up to 5,000,000.

## Ordinary-integer proof certificates

The local Pratt certificate generator/verifier is now a shared mathematical core. A certificate recursively proves the prime factors of n − 1, records a witness for each distinct prime factor, checks the complete factor product, and validates the modular witness conditions. The verifier rejects duplicate or unordered factors, missing/mismatched witnesses, incomplete factorisations, invalid witness ranges, malformed inputs, and tampered certificates. The existing UI limit of 10,000,000,000 still applies; certificate generation can fail to find a witness within its bounded search and will report that no certificate was produced.

## Composite factorisation and cofactor verification

The selected-integer inspector now uses a bounded BigInt factor core for safe integers. It combines deterministic 64-bit Miller–Rabin factor checks with Pollard-rho splitting, sorts and groups prime factors, and verifies that every reported factor is prime and that their product exactly reconstructs the input. Pollard-rho has finite work and recursion limits; if it cannot finish, the UI reports an unresolved cofactor rather than claiming a complete factorisation. Arbitrary-precision inputs at or above 2^64 are not supported by this core.

## Discovery evidence and verification states

Saved discoveries now carry a versioned evidence record that separates the mathematical result from the verification process. Ordinary integers are accepted only after exact safe-integer classification; an attached Pratt certificate must itself verify. Mersenne entries remain candidates until a structurally valid Lucas–Lehmer result is present; a zero final residue records a prime result from one local run and explicitly awaits independent reproduction. A non-zero in-range final residue records a composite result. Malformed residues, inconsistent iteration counts, invalid exponents, and unsupported record families are rejected or retained only as untested candidates. The register displays the evidence method and verification state separately from its human-readable status.

## Four-face pyramid geometry

The main renderer and native Mersenne placement now share a canonical geometry core. It maps every ring/slot to one of the four faces and computes the face-interior coordinate. The hot path writes directly into the existing typed coordinate arrays without allocating a JavaScript object for each rendered number. The reference suite checks face boundaries and coordinate agreement across every slot through ring 100. This is still the existing canvas projection, not yet a WebGL mesh or a completed interactive 3D scene.

The geometry core also owns the camera projection transform and nearest-node hit test. This keeps screen-space picking tied to the same camera transform used to render points and makes the distance threshold explicit. Tests cover the projection baseline, nearest-node selection, the pick-radius boundary, and empty rendered sets.

## Canonical address and quadratic-sequence arithmetic

The shared arithmetic core now provides the ordinary pyramid integer-to-ring/slot address, ring start, slot-to-integer conversion, and both positive-tier and residue-polynomial forms of the quadratic track formula. Deep-column scans, neighbouring-column comparisons, local congruence analysis, column summaries, and the residue-lab tool have been redirected to these shared functions. The regression suite round-trips every slot through ring 100 and checks address/value round trips across multiple origins.

## Production Mersenne address core

The native Mersenne integer address logic is now isolated as a testable production core. It computes the exact BigInt value, index, ring, slot, face and within-face coordinate, using an exponent-derived square-root seed and BigInt bit-length comparisons. The UI's scale lens consumes this exact address; it does not substitute the exponent for the Mersenne integer. The diagnostics report the known bit length p directly and no longer create a full binary string simply to count its bits.

Quadratic column navigation also shares a tested column-to-slot function and a formula for the first valid tier. The research trail and deep-column analysis use the same column start and slot arithmetic as the pyramid's ring layout.

The discovery evidence schema accepts a Mersenne prime result only when the two final residues agree, the bit-fold cross-check is identified, the iteration count is exactly p − 2, and the modulus expression matches the exponent. Otherwise the record remains an untested candidate.

## Mersenne exponent reference catalogue

All Mersenne-related views now use one shared, sorted 52-exponent snapshot instead of maintaining separate duplicate lists. The catalogue records its source and explicitly warns that an absent exponent is not evidence of novelty; the live GIMPS register must be checked before making any discovery claim. Automated checks confirm that every embedded exponent is prime and the list is strictly ascending and duplicate-free.

## Quadratic residue and constellation profiles

The track-statistics panels and the residue-lab now share one exact residue-profile engine. It enumerates forbidden tier residues for each supplied modulus, computes the allowed residues and the corresponding truncated local factor, and supports both a single quadratic track and finite offset constellations. This remains a finite congruence analysis and heuristic; it is not a primality proof or an asymptotic theorem.

## Selection relationship graph

A shared relationship-analysis core now produces structured links from a selected ordinary integer to its same-quadratic-column neighbours, previous/next primes and gap, exact prime factorisation, modular signatures, and Mersenne form when applicable. It returns graph nodes and typed edges for a future cross-highlight/3D inspector. This is a tested data model; the full interactive relationship graph and 3D visual highlighting still need browser/UI implementation.

The main canvas now uses that relationship graph when an ordinary integer is selected. It overlays same-column peers, prime factors, previous/next primes and a related Mersenne exponent when those integers exist in the currently generated range. The underlying graph data is tested; visual legibility and hit behaviour still require real-browser and mobile acceptance checks.

## Keyboard and assistive-technology access

The main canvas is keyboard-focusable and exposes its navigation shortcuts through ARIA metadata. Arrow keys rotate the view, Page Up/Page Down change the selected integer, plus/minus zoom, Home resets the camera, and Enter/Space re-announces the current selection. The selected-value and detail areas are marked as polite live regions. This is an initial accessibility foundation; screen-reader testing, full focus order, contrast audits, reduced-motion support and complete keyboard coverage remain to be done.

Selection history is retained locally on the current device (up to 500 entries). Alt+Left and Alt+Right navigate backward/forward; choosing a new integer after going backward truncates the forward branch. History is not uploaded or synced.

## Chromium browser smoke tests

The pull-request workflow now runs both the Node mathematical regression suite and a real Chromium smoke test. The browser test launches the page over a local HTTP server and exercises startup, the exported pyramid API, native Mersenne marker/detail-card placement (including exact-node versus scale-lens labelling), integer selection, keyboard history, Lucas–Lehmer worker completion, worker cancellation, mobile canvas visibility and uncaught runtime errors. The latest completed run passed both jobs. This is a focused smoke test, not a complete browser/device, screen-reader or visual-regression audit.

The native Mersenne anchor is cached by exponent, origin and generated range. The 17 MB-scale BigInt for the largest supported exponent is therefore not rebuilt on every animation frame. The Chromium smoke test now asserts that repeated redraws do not increment the anchor-cache build count.

The embedded 52-exponent list was checked against the live GIMPS register on 2026-11-30. The register still lists M(136,279,841) as the largest known Mersenne prime, with 41,024,320 decimal digits, but marks its #52 ranking provisional because not all candidates between M(82,589,933) and M(136,279,841) have been eliminated. The code records that caveat explicitly; the prime's status and its ordinal ranking are distinct facts. Source: https://www.mersenne.org/primes/

Exploration history can also be exported as a versioned JSON file and imported back through the controls dock. Import validation rejects unsupported schema versions, malformed values and oversized files; a failed import leaves the existing local history unchanged. The file is parsed as data only and is never evaluated.

The full D0001–D5000 register is tracked by subsystem in [the implementation progress matrix](docs/decision-register/progress.md). This matrix deliberately records partial and designed work as such; no subsystem is complete merely because its requirements are documented.

The verified-prime constellation renderer now calls a shared exact finite enumerator for twin-prime pairs and the two three-prime patterns with offsets (0,2,6) and (0,4,6). It only consumes values already marked prime by the active sieve or exact-test cache; it does not infer primality from a pattern. Regression tests validate exact tuple membership and range boundaries.


## Isolated core rebuild preview

The current foundation work is available at [core-rebuild.html](https://sommnomna-pixel.github.io/Prime-pyramid/core-rebuild.html). It is a separate single-file interactive prototype; the existing main application remains untouched while the core is being rebuilt. The prototype currently provides canonical four-face integer assignment, inspectable tier/slot addresses, deterministic primality checks for safe JavaScript integers, monotonic compressed placement beyond the visible tiers, and a sequential start/stop trail. Two-finger input supports combined pinch zoom and pan; one finger rotates and taps inspect a point.

A dedicated Playwright smoke test now covers the prototype itself, including the face/tier/slot map, prime/composite cases, phone-sized layout, trail progression, pause state and runtime errors. Passing these checks is a baseline only: the prototype is not yet the production replacement, and large-scale BigInt addressing, fast exhaustive search, Mersenne-family overlays and full research controls remain in the rebuild roadmap.


## Current interactive core rebuild

The current GitHub Pages test build is [Prime Pyramid Core](https://sommnomna-pixel.github.io/Prime-pyramid/core-rebuild.html). The original `index.html` remains a separate legacy edition; use the core rebuild link when testing the current work.

### Exploration and search modes

- **Four-face address:** integers cycle A, B, C, D. The first point `1A` remains at the apex; `2B`, `3C`, and `4D` have distinct face positions.
- **Tier display:** up to 150 tiers. Above the low-tier range, dots are adaptively sampled and labels retained; the address calculation still covers the full displayed integer range.
- **Exact step trail:** BigInt values advance consecutively by one. This is geometric navigation, not a primality scan.
- **Scale Flight:** doubles the exact BigInt address and recenters the multiscale window. It is intentionally sampled navigation and does not claim to test skipped integers.
- **Mersenne search:** sieves prime exponents, runs Lucas–Lehmer, and draws the exact `M(p)=2^p−1` candidate-address trail. A gold candidate is LL-confirmed; cyan marks a tested composite candidate.
- **Exact integer scan:** deterministic primality classification for the supported unsigned 64-bit domain, with exact BigInt checkpoints. A browser regression checks at least one million consecutive integers and compares its prime count to an independent sieve.
- **BigInt candidate search:** examines odd candidates from an exact decimal starting value. It uses deterministic testing below `2^64` and 32 fixed Miller–Rabin bases above that range. Above `2^64`, a hit is labelled **probable**, not a proof; use independent verification before claiming a prime discovery.
- **Session discoveries:** verified results are kept in a recent-results panel, can be focused on the pyramid, and have a FactorDB reference check. FactorDB status `U` means not listed there; it does not establish that a prime is the first ever found.

### Install on iPhone / offline use

1. Open the Core rebuild link in **Safari**.
2. Tap **Share** and choose **Add to Home Screen**.
3. Launch it once while online so the service worker can cache the app shell. The core HTML and manifest can then be opened offline; external FactorDB lookups require a connection.

The app's mathematical engines run locally in the browser. The optional FactorDB lookup sends the selected prime integer to that public service.

### Current validation

The required browser regression covers face mapping, distinct first-row coordinates, mobile layout, exact scan checkpoints, a million consecutive integer checks, Mersenne LL results and trail, MR32 candidate search, scale-flight state, inspection/autopilot continuity, 150-tier label/render limits, and the offline app shell. The mathematical regression suite runs separately. These automated tests do not replace real-device Safari testing of touch feel and rendering performance.
