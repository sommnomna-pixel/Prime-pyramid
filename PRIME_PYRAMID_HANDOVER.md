# Prime Pyramid — Permanent Handover

Updated: 2026-12-10

## Continuity gate — required at the start of every new project chat

Begin by asking the user:

**“Continue from the previous Prime Pyramid project conversation and handover? Yes / No”**

Do not begin implementation until the user answers.
- **Yes:** Read this handover, retrieve the most recent relevant project chat/context when available, and verify the live repository state before acting.
- **No:** Treat the chat as a separate discussion. Do not automatically resume the implementation workflow.

If a native Yes/No control is unavailable, present the two choices plainly and accept the user's reply.

## Source of truth and build identity

- Repository: https://github.com/sommnomna-pixel/Prime-pyramid
- Main branch: `main`
- Active development prototype: **`core-rebuild.html`**
- Current prototype test URL: https://sommnomna-pixel.github.io/Prime-pyramid/core-rebuild.html
- Legacy version: **`index.html`**
- Root URL (legacy): https://sommnomna-pixel.github.io/Prime-pyramid/
- README explicitly identifies `core-rebuild.html` as the current interactive rebuild and `index.html` as a separate legacy edition.
- Last source blob SHA checked for `core-rebuild.html`: `b481c894315103a94bb062ee2ff39c19a56f87a3`. This is a recorded checkpoint, not a claim that it remains the latest; always fetch current `main` before editing.
- The touch-camera commit `c53c73e91595e5ea4cad6729299415b1ad10db4d` was made to **legacy `index.html`**, not the active prototype. Do not assume that fix is present in `core-rebuild.html`.

## Non-negotiable build safety

1. Before every code edit, fetch the current repository README, branch head, active prototype file, and relevant commit history.
2. Confirm the file being edited is `core-rebuild.html` unless the user explicitly requests legacy work.
3. Never infer the active build from a screenshot, filename alone, or a previous assistant statement. Verify deployment/source routing.
4. After each commit, report the exact file, commit SHA, and test URL. Distinguish committed, deployed, and actually browser/device-tested states.
5. If build identity or deployment target is uncertain, stop and resolve it before editing.
6. Preserve this handover and update its “Current state / next task” section after meaningful development milestones.

## Product objective

Create an interactive four-sided geometric prime explorer. Geometry and visual patterns should help form and investigate hypotheses; exact integer algorithms verify candidates. Do not present visual trails as proof of primality.

## Core requirements and user decisions

- Correct four-face wrapping and exact user-defined face sequence: 1A, 2B, 3C, 4D, 5A, 6B, 7C, 8D, continuing cyclically.
- Keep the current green/teal futuristic prototype appearance as the design reference: dark atmospheric canvas, luminous cyan/teal geometry, gold highlights, glass-like panels, clean mobile layout.
- Preserve the screenshot's integrated controls and selected-integer panel; do not silently revert to the legacy blue interface.
- Fix number/face-label collisions and improve mobile readability without losing the visual identity.
- Touch rotation must actually orbit the pyramid and be scoped to the canvas. Tap selects; drag rotates; pinch zooms. Camera interaction must not interrupt autonomous trail/search progress.
- Provide reliable Y-axis/view controls, smooth scale navigation, and phone-friendly operation (user tests on iPhone 14 Pro Max; Brave previously worked more reliably than Safari).
- High/astronomical tiers and multi-scale exploration are the primary purpose; low tiers are orientation.
- Mersenne and other prime-family overlays must map to the same canonical geometry. A trail may explore beyond known values but must distinguish tested, known, probable, and unverified values.
- Autopilot/trail must progress independently of camera movement, pause/resume safely, avoid stalling, and preserve exact sequential candidate checking. Never claim skipped-number guarantees without testing the actual implementation.
- Maintain accurate discovery records and distinguish new verified results from known primes.
- Avoid paid infrastructure or purchases unless the user explicitly changes that constraint.

## Current state and next task

Current release checkpoint: M0.08–M0.13 passed automated validation. Resume at the physical acceptance gate M0.14 in the latest dated entry below.

- Two builds were confirmed in the repository: legacy blue `index.html` and newer green/teal `core-rebuild.html`.
- The user clarified that the green/teal screenshot is the prototype they were working on. Continue on `core-rebuild.html`.
- The most recent continuity mistake was editing the legacy file. A touch-camera fix was committed there; it must not be represented as a fix to the active prototype.
- 2026-12-10 continuation: inspected current main and active `core-rebuild.html` (still blob SHA `b481c894315103a94bb062ee2ff39c19a56f87a3`). Pointer orbit handlers existed but had no regression test; pointer-cancel could be misread as a tap. Added active-build pointer-cancel/lost-capture cleanup, drag event prevention/capture guard, screen-space label collision avoidance, camera state diagnostics, and Chromium checks for drag yaw/pitch plus label-box non-overlap at tier 150. Await CI result before treating this milestone as validated.
- No physical iPhone test or verified live deployment should be claimed unless performed and confirmed.

- 2026-12-10: User reported single-finger drag still scrolls the entire page on iPhone after the previous release. Confirmed canvas itself already had `touch-action:none`, while its enclosing `.view` only had `overscroll-behavior:contain`. New active-file commit `44f2a5c1df5e0b891f612346a86d6ecccf06d21e` applies `touch-action:none` to the whole model viewport, strengthens canvas touch CSS, and adds a non-passive `touchmove` preventDefault guard for iOS Safari. Regression test checks both canvas and viewport computed touch-action. Deploy workflow started; physical iPhone test remains necessary.

## Change log

- 2026-12-10: Created this handover after the two-build continuity error. Verified README identifies `core-rebuild.html` as the active test build and `index.html` as legacy.

- Follow-up: CI exposed that collision suppression reduced tier-32 label count below the existing density expectation. Changed the active prototype to use stride 1 through tier 40, then coarser adaptive strides at higher tiers; collision checks still prevent label rectangles from overlapping. Need validation of this change in the latest workflow.

- 2026-12-10 repeat failure: user tested deployed active build and confirmed page still scrolls during single-finger pyramid drag. The prior CSS + passive touch-start shim did not stop it. Replaced the shim with a dedicated non-passive native TouchEvent path: preventDefault immediately on touchstart and touchmove, directly update yaw/pitch and pinch pan/zoom, tap-select on touchend; ignore compatibility pointer events of type touch to avoid double processing. Added Playwright regression test dispatching cancelable touchstart/move and asserting cancellation plus camera yaw/pitch changes. Do not claim fixed until workflow passes and user confirms on iPhone.

- User confirmed on iPhone that the latest native touch implementation fixed page scrolling/rotation. This closes the touch-scroll regression (user-confirmed; still distinguish from physical tests by assistant).
- Next implementation milestone: tier-150 rendering responsiveness. The old label collision code linearly scanned all prior accepted labels for every new label. Replaced it in active `core-rebuild.html` with a screen-space uniform-grid index (64×16 px cells), checking only nearby boxes while preserving exact rectangle intersection and collision priority. Added a max-tier browser render-time regression target (<8s) alongside existing label density/non-overlap checks. Await CI before declaring performance validated.

- Test-harness correction: the first performance assertion referenced a nonexistent `renderDurationMs` API field, and its full pairwise overlap audit was itself O(label-count²). Replaced it with a synchronous render measurement around the actual tier-slider redraw and a spatial-grid overlap audit. This avoids benchmarking an undefined value or making the regression test the performance bottleneck. This correction is in the next test commit.

- User reminder confirmed the face cycle is 1A, 2B, 3C, 4D, 5A… therefore every B/D slot is even. Active renderer now preserves all four structural triangular faces/edges but skips number dots and text on faces B and D; selected/trail out-of-tier ordinary markers on B/D are also suppressed. The ordinary trail line samples only odd values. Test API exposes rendered number IDs, and tier-150 regression asserts every rendered number/label is odd. This is a mathematical render optimisation, not removing the 3D faces themselves.


- User reported the B/D number layer still visibly appeared on all four faces after the previous successful deployment. Reasserted the render exclusion directly from integer parity (`n % 2 === 0`), rather than relying on the derived face index, and made the intended A/C-only number rendering explicit in the visible hint. Bumped service-worker shell cache revision so installed/PWA clients update to the corrected shell. This needs a fresh device-side check after deployment; do not call it visually confirmed until the user verifies.


- Screenshot review identified the real ordinary-pyramid layout defect: row 0 used a fixed radius while row 1+ used tier-normalized radii, causing later rows to fold back toward the apex at large visible-tier counts; and the within-face slot interpolation was only half-width. Repaired geometry so the apex remains 1A, the other row-0 face anchors are distinct, subsequent rows move monotonically outward, and each row spans the complete face width. Added browser assertions for monotonic row radii and full slot progression. This is a geometry correction, separate from the B/D even-number visibility rule.


- User specified exact triangular face occupancy: level 1 has 1 number per face, level 2 has 2, level 3 has 3, continuing linearly. Existing exact address mapping already assigns each face `r+1` slots on row `r`; added explicit regression coverage for all four faces across six levels. Added a live Face opacity slider (0–100%, default 18%) controlling the coloured triangular face fills, with a numeric readout and test API state. Bumped service-worker shell cache version. Verify CI/deployment and user device rendering before calling visually confirmed.


- User explicitly reversed the earlier parity optimisation: draw ordinary number dots and labels on all four faces, including even-numbered B/D. Removed the even-number exclusion from the active `core-rebuild.html` render loop. Updated regression tests to require even-number labels/dots and marker coverage on all four face indices. Retained the face-opacity slider. Previous validation failures were also traced to a stale hard-coded service-worker cache name in the test; updated the test to use the current v3 cache key. Await the new validation run before claiming success.


- User supplied screenshot showing missing numbers despite four-face restoration. Root cause: low-tier label collision suppression was silently dropping labels where projected positions converged near the apex/face edges. Added face-specific label offsets and disabled collision suppression at tiers <=12 so all labels remain visible there; retained collision filtering only at higher tiers for legibility. Updated visible hint to say all four faces display their own numbers and markers. Added regression asserting all 180 labels and dots are drawn at tier 9. This addresses visible omissions without changing integer-to-face mapping. Verify CI and deployment.


- User requested numbers be moved slightly inward from face edges to avoid labels sitting on the boundaries. Added a 10% edge inset to ordinary integer face coordinates and applied the same inset consistently to exact BigInt/Mersenne coordinates. Corrected the existing row-radius regression fixture: previous sample [1,5,9,13,17,21] accidentally included multiple values from the same triangular row, so its strict outward progression assertion was invalid; it now samples one value per row [1,5,13,25,41,61]. Updated edge-position regression to require the 10% inset and bumped service-worker cache to v6. Validate before reporting deployment.


- Follow-up after deployment: GitHub Pages deployment succeeded for edge-inset commit `6f1c0c7`, but browser regression failed because the test expected the final slot's interpolation parameter to be 0.1. For the last slot the correct inset parameter is 0.9 (10% inward from the opposite edge). Corrected the assertion and added a paired first/last-slot check; geometry itself already applies the symmetric 10% inset. Re-run browser validation.


- User requested labels directly under their location points, a slightly smaller font as zoom increases, and numbers further from face edges. Implemented centre-aligned labels directly below each dot (7px gap), smooth font reduction from 10px toward 7px as zoom rises, and symmetric 18% edge inset for both ordinary and BigInt/Mersenne coordinates. Added rendered point coordinates to test state and browser assertions for centred label alignment and zoom font scaling. Updated edge inset regression wording and bumped service-worker cache to v7.

## 2026-12-10 master reconciliation audit — read before continuing

- New controlling consolidated roadmap: [docs/MASTER_IMPLEMENTATION_PLAN.md](docs/MASTER_IMPLEMENTATION_PLAN.md). Read it after this handover. It preserves the original design decisions, later supersessions, 27 active feature groups, 59 checklist items, 9 milestones (M0–M8) and all 50 D0001–D5000 ranges. Earlier 001–250 audit and original registers remain traceability evidence; individual closure still outstanding.
- Active baseline audited at main commit 5ed37275c96ee614b8465cc09a8034db50e6fb71; core-rebuild.html blob 5474ef22f27e200dfcf2b4f414accd1c3398ecb9. Pages passed but required active browser validation failed on incorrect inset assertion (run 48392337430; legacy browser/math jobs passed). Test-only correction commit 8a3982dd5c9ecbbbc478e55e928f1672ec94d7c3 uses both face corners without weakening the assertion. No product source changes in reconciliation audit. Full active CI and physical iPhone acceptance remain required; do not infer release readiness.
- Current development stage: M0 foundational rebuild stabilization. Next task M0.03 inspect latest active browser regression run, fix any subsequent failures, then M0.04 onward. Active defects include distinct ordinary/BigInt render coordinates, residual odd-only ordinary trail/out-of-tier markers, coupled inspection/checkpoint state, outdated priority label rectangles, no prime-only layer. Earlier research modules (path/diagonal, Evolution Lab, Frontier Atlas, relationship inspector, multiple prime families, notebook/export/proof evidence) must be restored in later milestones, not silently assumed complete or discarded.
- Canonical geometry is cyclic A/B/C/D and L slots per face on level L, total 2L(L+1); older 6r² convention superseded. 1 neither prime nor composite; M(p) actual values for p>=2 always on C under this mapping, even if other overlay trails wrap. All ordinary faces/numbers eligible, parity filter optional only; 18% inset and centered labels below points.
- Development preference: user explicitly chose standalone HTML/HTTP preview to avoid constant GitHub updates on 8 Dec 2026 13:53:50 UTC; no ZIP, no GitHack/HTMLPreview. Independent public HTTP preview not established; user accepted GitHub Pages as practical fallback for now. Do not reopen hosting debate unless requested; direct core-rebuild.html preview on usable updates. Keep legacy index.html untouched. No paid services without approval.
- On future continuation, retrieve prior context and verify live head/file/deploy/test; follow first open prerequisite in master plan, maintain evidence and update both master checklist and handover after meaningful milestones. Never infer active completion from legacy tests or from a green deployment. No fresh physical iPhone test performed in this audit.

- Follow-up: test-only fix run 48513256359 reached line 227 and failed tier-32 label density (>100 labels in 390×844 viewport); earlier active assertions passed including level 9, inset, label alignment, zoom, opacity, simulated touch, bounded scans, Mersenne/MR32 samples and high-tier inspection/flight. Later tier-150 and million-integer tests not reached. **Next concrete task M0.03: reproduce and diagnose tier-32 label density and correct the rendering/priority/LOD implementation; rerun full active suite.** Master plan follow-up recorded at c2192d728fdc132066559417ffa60df7072d24c4. Do not treat deployment or documentation changes as product validation.

## User-required milestone instruction panel

Use the user's iPhone screenshot IMG_6137.webp as the visual reference on every Prime Pyramid reply. Render an interactive inline chat card headed **Development controls**, followed by a current milestone status line. Place **Continue development** in a full-width primary pill. Below it use three two-column rows in this exact order: **View build** / **Test & fix**, **Report fault** / **Audit & status**, **Research** / **Adjust design**. Use the corresponding outline icons. Beneath a divider place **Master plan** and **Handover** links. View build opens the active prototype. Command buttons submit the corresponding chat instruction. The user explicitly rejected the picker. Render the screenshot-style button card with native disclosure controls and direct links. Every command must give an immediate local result even when scripts or chat submission are unavailable. Continue reveals the current actionable checkpoint. Attempt follow-up submission only when supported. Do not claim it reached chat without evidence. Keep the card in chat; show the current checkpoint and respect pauses and outstanding release gates.


### M0.03 completed — active browser regression green (2026-12-10)

- Implementation commit `73c034b10238f3fd4c2d25da812a3729a2eb2cff`, active app blob `7a2d000fa80491f87798208b578a03878c273559`. Atomic change to core-rebuild.html, tests/core-rebuild-smoke.mjs and service-worker.js only; legacy index.html unchanged. V8 cache shell.
- Fixed label density with actual centered rectangle packing, selected/trail priority, dense-tier font gradually reduced from 10px to 7.5px (zoom minimum 7px), balanced row/slot marker sampling on all faces. Preserve full low-tier labels and existing 18% inset, 7px below-point alignment, geometry, opacity. Dense labels are sampled, not omitted mathematical addresses. Priority labels may be suppressed if they overlap each other; both markers remain. Low-tier intentional overlapping labels remain per prior completeness rule, not claimed collision-free. No prime-search/coordinate logic changed in this batch.
- Local Chromium isolated rendering harness (not full app) at 372x540 canvas, five camera angles: tier 32 had 123–141 aligned, non-overlapping labels; tier 150 had 113–127 and 1,967–1,982 markers. Nine tiers retained all 180 dots and labels. Real-device readability/performance still pending.
- GitHub CI [48520845950](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48520845950): mathematical-regressions: success; core-rebuild-browser-smoke: success; browser-smoke: in_progress at recording. Active browser job 149062855929 passed the full suite including million-integer scan against independent sieve, all-face and collision checks, tier-150 performance, worker and camera tests. Logs: tier 32 133 labels, 132 on-canvas default camera; tier 150 112 labels, 112 on-canvas, 1,963 markers, 42.9ms synchronous draw on CI. Existing tier-32 threshold unchanged, added default camera visible-label and centered alignment checks. Tier-150 now tested with reset/default camera; rotated-camera high-tier coverage provided only by isolated harness, expand integrated tests in M0.09/M0.12. These results do not certify physical iPhone performance, all future inputs, or absence of latent bugs. Pages deployment [48520846081](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48520846081) succeeded for implementation SHA; direct preview https://sommnomna-pixel.github.io/Prime-pyramid/core-rebuild.html .
- M0.03 closes for this active source version. M0.09/M0.12 remain partial: exact bounds and tier-150 CI pass, but interaction/low-tier legibility, device and long-run tests remain. **Next M0.04:** unify Number and BigInt exact-node coordinate generation without altering canonical mapping/18% inset; test exact equivalence, scale-lens distinction, first-row anchors, all face seams and inverse address; then M0.05 remove obsolete parity trail exclusions. Do not skip blockers or silently change locked visuals. Subsequent documentation-only head may trigger fresh workflows; verify live before edits.


### M0.04–M0.05 completed — canonical coordinate equivalence and four-face trail (2026-12-10)

- Implementation commit `a5b9705bce8f64d13c2dc171686d07298d00bdcd`, active blob `fbb43f7e685b7d27f9e0e71cbc3d52a73dc92d83`, branch main. Atomic change to core-rebuild.html, tests/core-rebuild-smoke.mjs and service-worker.js. Legacy index.html untouched; cache V9. Pages deployment [48521953455](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48521953455) succeeded.
- Shared exactTierRadius/facePoint geometry preserves prior ordinary positions, first-row anchors, 18% inset and canonical cyclic mapping. Exact displayed BigInt nodes use identical coordinates even with scale lens active; beyond-window nodes use bounded compressed radius, not a claim of exact physical spacing. BigInt inverse integerAtAddress validates face, row, slot. Overlay coordinates refreshed on tier/lens changes; exact small Mersenne values align with ordinary nodes. Broader rolling-scale behavior, high-tier ring highlights, performance of huge address refreshes and lens/camera independence remain M0.07–M0.08/M0.12; do not infer them complete.
- Removed obsolete odd-only trail and marker restrictions: rendered ordinary path includes each of the last 61 consecutive addresses (or fewer near start), with all four faces eligible for out-of-tier markers. Browser seam test observes 181A,182B,183C,184D after 180D, all even markers included, and no missing consecutive path values. This is navigation, not proof of primality or exhaustive search. All 180 exact addresses at tier 9 explicitly checked. Existing state-coupling and safe-integer transition issues remain scheduled M0.06–M0.07.
- Reopened regression after doc-only head 88a79a8 failed pause comparison on timer race. Tests now capture checkpoint and Stop in same event turn and assert frozen value after 180ms; inspection snapshot likewise atomic. This corrects test sampling, not a claim that all pilot-state defects are resolved.
- Isolated JS execution of actual production address/coordinate functions passed 45,505 checks (including huge integer inverse/face seam cases), plus identical 180 exact-node positions with active lens and sequential trail values. Integrated CI [48521953585](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48521953585): mathematical-regressions: success; core-rebuild-browser-smoke: success; browser-smoke: in_progress when recorded. Active browser job 149066705839 passed the entire suite including 45,505 address/coordinate checks, Mersenne refresh, actual trail seam, pause, prior million-integer sieve comparison and label/marker requirements. Tier 32: 136 labels, 131 visible with default camera; tier 150: 114 labels, 1,964 markers, 32.9ms CI draw. No physical iPhone test. Verify latest CI/deployment before next implementation.
- M0.04 and M0.05 close for tested implementation. M0.03 remains passed for this version; future failures must be investigated. Next M0.06: correct 1=neither during startup and selected details; validate exact decimal input and reject malformed/unsafe Number values; enforce deterministic worker domain at 2^64 before small factor checks; tests around 2^53 and 2^64. Then M0.07 separate inspection, camera, trail/search checkpoints and safely cross safe-integer boundary. Do not mark M0.06/M0.07 complete prematurely.


### M0.06–M0.07 completed — exact input and independent pilot state (2026-12-10)

- Implementation commit `96820ca0987bdc32bc00da1ece110599eb91d74e`; active blob `8c81a1a871f8e57f6947b776685aad29b0b808af`; added running-pilot regression coverage at `587c805ad4eb9d19641e51c792f9e689a490ac1c`. Changes restricted to core-rebuild.html, tests/core-rebuild-smoke.mjs and service-worker.js (V10 cache). Legacy index.html untouched. Pages deployments 48523236707 and 48523542178 succeeded.
- Positive exact decimal input or safe Number/BigInt only; malformed, fractional, signed, exponent, hex and unsafe Number inputs rejected without mutating selection. 1 displays NEITHER from initial markup and selection. Shared deterministic classifier limits supported exact classification to n < 2^64 before trial factors; outside that range selection is NOT TESTED, candidate screening remains probable only. Exact scan stops at the boundary with accurate checkpoint. Isolated actual production classifier matched independent sieve for 0–100,000 (9,592 primes); all 12 invalid input vectors rejected; actual worker test starting 2^64−2 stopped at 2^64 with two checked. No arbitrary-size proof claim.
- Pilot owns exact BigInt checkpoint, step/flight mode and bounded history; selection and scan input no longer overwrite it. Normal Start resumes previous checkpoint, or starts from selection on first run. New explicit Set trail start to selection and Return to active trail controls in Core controls; selection follows until manual inspection, then stays independent. New separate BigInt search start/resume input and checkpoint readout. Pause and resume preserve exact position, including transitions through 2^53−1/2^53/2^53+1. Navigation while scan running and pausing scan do not stop pilot. Existing worker modes are still mutually exclusive and resume-count/lifecycle robustness remains M0.13.
- Active browser validation [48523542209](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48523542209) status at recording: mathematical-regressions: success; browser-smoke: in_progress; core-rebuild-browser-smoke: success. Active job 149072226543 passed full suite including 45,505 geometry checks, malformed inputs, 64-bit boundary, pause/inspect/resume, exact safe-Number boundary transition, native synthetic tap/rotate/pinch/pan while running, concurrent scan/pilot, prior million-integer sieve comparison. Tier 32: 137 labels, all 137 on-canvas default camera; tier 150: 112 labels, 1,963 markers, 18.9ms synchronous draw in CI. These are not physical device benchmarks. Earlier run 48523236786 active job and mathematical job also passed. Prior documentation-head run 48522299058 all jobs passed.
- M0.06/M0.07 close for tested source version. Physical iPhone Safari/Brave touch feel, one→two→one/cancel gesture details and endurance remain M0.10/M0.12/M0.14. Ordinary rendered trail is still a geometric recent-address window (not necessarily actual traversed history) and sampled scale flight can also render an ordinary context trail; do not treat either as checked coverage. M0.08 should distinguish actual visited/sample path from context, implement automatic rolling scale beyond visible base, correct active tier ring radius, update all overlays and test exact checkpoints at tiers 146–150 and beyond without camera resets. Preserve selected/pilot independence and explicit return-to-trail behavior. Next M0.08, not a feature-complete release. Verify latest CI/deployment before editing.


### M0.08–M0.15 checkpoint, 10 December 2026

The active release is `c0b0ea944ec687fb6ab7a288dd80bad82ef00ee6`. The product change comprises `core-rebuild.html`, `service-worker.js` and `tests/core-rebuild-smoke.mjs`. The deployed HTML matches source blob `40dc00e48f7a6a7c06725a433bb706147a4907fe`. The service worker, manifest and icon also matched the repository byte for byte. [Deployment](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48527287981) · [Validation](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48527287955) · [Active preview](https://sommnomna-pixel.github.io/Prime-pyramid/core-rebuild.html?release=c0b0ea944ec687)

- M0.08. Sequential trail rendering starts at its actual seed, shows up to 61 visited ordinary addresses and retains 240 visits. Sampled flight draws sampled visits. The following lens rolls at row intervals of max(50, anchor/4). The highlighted ring passes through the pilot's projected tier across its full face. Selection and camera remain independent. Regression covered tier seams 146–150, 265 consecutive beyond-base steps spanning the boundary, and 30 doubling steps. The final exact sequential checkpoint was 45563 from seed 45298.
- M0.09–M0.11. Cached geometry and text metrics retain the centered below-dot labels, 18% inset and low-tier completeness. Dense labels prioritize selection. All 180 ordinary addresses appear at tier 9 in all-integers mode. A separate sieve comparison confirmed every dot in primes-only mode, including 2 on face B. Gold/teal/grey indicate prime/composite/neither or untested, and the inspector supplies exact status. Family, focus and navigation overlays have independent meaning. Browser tests cover opacity 0/100, native one–two–one, cancellation, Y-dominant pan, outside scrolling and landscape viewport height. Physical readability and handling await M0.14.
- M0.12. The active Chromium suite passed the 315-cycle tier-150 profile, the existing density, hit and bounded-render gates, and million-integer worker cross-check. A separate five-second timed pilot with continuous orbit from 45298 reached 45350, sampled 213 animation frames, retained at least 112 visible labels and covered four faces. Frame intervals were 16.7 ms median and 50 ms at the 95th percentile on the test host. Device frame rate is unmeasured.
- M0.13. One worker owns the engine at a time. Other starts report busy and unrelated Stop controls leave the owner running. Completion, cancellation, worker errors and message errors release ownership. BigInt candidate counts survive resume at the reported address. The active suite includes owner conflict, injected worker error/retry, resumed checkpoint distance, deterministic boundary, LL/exponent and million-scan checks.
- M0.14 remains open. Chromium verified cache upgrade from V10 to V11, retention of an unrelated cache, service-worker control and a real offline navigation that initialized the active page with all 180 markers. Physical iPhone 14 Pro Max Safari and Brave acceptance is required for this release.
- M0.15 remains open for the physical results and final release decision. The previous validated main checkpoint is `53c6249bb7fa6cac2d16cf780dc66da495f11c74`. If rollback is required, revert the implementation commit and advance the shell cache revision so installed clients refresh. No rollback has been applied.

**Next action for M0.14.** On the iPhone, open the active preview in each browser, set Visible tiers to 150, focus 45298, set the trail start, then run Step trail across 45300. Check one-finger orbit, pinch, two-finger vertical pan, finger lift, portrait/landscape readability, Stop/resume and offline reload after the initial online visit. Record browser, outcome and any failing step. Repair and retest failures. After both browsers pass, record the release decision in both documents and close M0.15. Keep the milestone instruction panel in chat.

Physical-device update: the user reports the browser test seemed fine and believes it was Safari. The exact checks and offline reload are unconfirmed. Brave acceptance remains open.

### M0.14 device follow-up — high-tier trail reversal

The iPhone report showed nine display tiers and 2^45, consistent with sampled Scale Flight. The browser regression reproduced a backwards jump in model height at 128 → 256. The former lens centered the new row independently of the base geometry. The following lens now compresses all layers together and tracks the frontier continuously. Manual high-tier focus keeps its centered placement. The test checks model height across frames and compares consecutive addresses within the same frame, through 46 doublings at nine tiers and the 45300 → 45301 crossing at 150 tiers. Camera perspective can still move a point vertically on screen as it wraps around a face. Release source blob e6703de720863611362ea7e9c7f3c0990e96d4fb, shell V12. M0.14 and M0.15 remain open for physical retest. Recheck the reported nine-tier flight from 1 before the remaining Safari/Brave acceptance checks.


### M0.14 expanded continuous-lens property regression

- Test-only commit `b4db655863bd2d6a4cf5b1c055379d821605eba3` adds a source-level sweep of the actual geometry functions to `tests/core-rebuild-smoke.mjs`. No change to the active HTML (blob `e6703de720863611362ea7e9c7f3c0990e96d4fb`), legacy page or V12 shell.
- Executed the exact new property sweep against the current source in an isolated JS runtime: all 148 visible tier settings (3–150), all 32 scale-span settings (4–128 by 4), 256 sampled doublings and 12 sequential steps at each base seam, totaling 1,269,248 checks including 56,832 sequential checks. No model-space backward movement or non-finite height detected. This supplements, not replaces, the previous full Chromium validation (run 48531493720, successful) and physical device retest. New CI run not yet verified when recorded.
- M0.14 and M0.15 remain open. Next: physical iPhone retest of nine-tier Scale Flight from 1 (V12), then remaining Safari/Brave checklist. Do not claim screen-space monotonicity under arbitrary camera projection, verified device acceptance, or completion of later milestones.


### M0.14 — physical Safari Scale Flight retest passed

- User explicitly reported: “The scale flight is operating correctly now I tested it in safari.” Record the previously reported high-tier trail reversal as resolved in the user's Safari test of the V12 active prototype (source blob `e6703de720863611362ea7e9c7f3c0990e96d4fb`). Exact run length/tier settings were not stated; do not infer them.
- Expanded property-test CI succeeded at documentation commit `26013f65f003122f4e4d6117cd67bbe0f7e8c16d` ([validation run 48563065360](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48563065360)). Pages deployment succeeded at `15044a62ae9b8d7ac71beca05b759da4a6741eb5` ([run 48563100367](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48563100367)).
- Remaining M0.14 gate: confirm sequential Step trail across 45300 at 150 visible tiers, camera gestures and pause/resume, portrait/landscape and offline reload in Safari and Brave where not already explicitly confirmed. Brave Scale Flight acceptance also outstanding. Do not reopen the resolved Safari Scale Flight fault unless new evidence arises. M0.15 release evidence remains open. No app code or cache changes made in this acceptance update.


### M0.14 — Safari visual defects, V13 candidate

- User reported that program functions work apart from faults visible in three screenshots: compressed ordinary labels and markers pile up near the apex, sampled flight draws dense lateral golden chords, and zoom/pan can hide the active region behind controls. Retain the prior Safari Scale Flight progression pass, but reopen high-tier presentation acceptance.
- Atomic implementation commit `bb4ca37d9c2bc6be9bd656ceffb6b33b7eb7763d`, source blob `60b35435d65db7d452de9efd555f95feffc455d8`, changes only core-rebuild.html, tests/core-rebuild-smoke.mjs and service-worker.js (V13). When projected compressed base height is under 120px, render a summary marker instead of unreadable individual dots and labels; above that size use collision packing even at low tier. Sampled Scale Flight renders up to 32 screen-spaced hollow gold markers representing actual sampled values, rather than connecting chords through unvisited values. Exact history still retained up to existing 240 cap. Following high-tier projection uses more screen margin; new CENTER TRAIL button resets zoom/pan and resumes following the exact checkpoint without changing it or starting/stopping the pilot. Manual zoom/pan remains independent and may intentionally move objects off-screen. Normal uncompressed low-tier layout and mathematical geometry/step functions unchanged (verified verbatim and script syntax checked).
- New browser regression drives 180 doublings, checks exact checkpoint/history, compressed base aggregation, bounded spaced actual sample marks and center action preserving checkpoint/history. Full CI [48564799843](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48564799843) and Pages [48564799751](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48564799751) pending at recording. Do not claim V13 validated or deployed until confirmed. Next check CI and fresh Safari screenshot at high-tier flight and zoom/pan, then finish remaining physical acceptance; M0.14/M0.15 open. Keep legacy index untouched.


### M0.14 — V13 automated acceptance and WebKit compatibility expansion

- V13 implementation `bb4ca37d9c2bc6be9bd656ceffb6b33b7eb7763d`, active HTML blob `60b35435d65db7d452de9efd555f95feffc455d8`, passed required Chromium core browser and mathematical tests; legacy browser job also succeeded. [Validation 48564903737](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48564903737), [deployment 48564903785](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48564903785) both successful at `e94fd5d39647c581b2e1db709a179d7d946a2ab1`. V13 device screenshots and remaining physical checks are not yet confirmed.
- Added separate WebKit mobile-engine regression job and `tests/core-rebuild-webkit.mjs` to supplement Chromium: 180 exact doublings, visual aggregation and marker spacing, synthetic touch handlers, recenter and exact resume, portrait/landscape control bounds. Script syntax checked; execution awaits CI. This is not physical iPhone Safari or Brave acceptance. No app code or cache changes. M0.14/M0.15 remain open; M1 product integration awaits acceptance.


### M0.14 — V13 Chromium and WebKit validation confirmed

- Main checkpoint `c1612043fd46de2e4ae50cee1639c457ee76ee46`, active HTML blob `60b35435d65db7d452de9efd555f95feffc455d8`. [Validation run 48574527058](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48574527058) and [Pages deployment 48574526865](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48574526865) completed successfully. All four jobs individually confirmed successful.
- WebKit job 149251346588 log confirms 180 doublings, compressed base, spacing, synthetic gestures, recenter, resume and layout passed. Chromium job 149251346775 log confirms 1,269,248 progression checks (56,832 sequential seam checks), 135 visible tier-32 labels, 113 visible tier-150 labels and 1,962 markers, 30.5 ms synchronous tier-150 render, 315 step/pause cycle median 10.5 ms and p95 20.2 ms, final exact step checkpoint 45563 and bounded history 240. Mathematical job 149251346556: 27 tests, 27 passes, zero failures. These measurements are CI-host results, not physical iPhone benchmarks.
- No automated fault found and no application change required in this validation batch. Preserve V13 source and prior V12 Safari Scale Flight confirmation. M0.14/M0.15 remain open pending V13 visual/device acceptance and remaining physical Safari/Brave checks. Do not falsely close gates or treat desktop WebKit emulation as physical Safari. Next action: user retest of V13 compressed apex, sampled trail and Center Trail, plus remaining device checklist; M1 pure mathematical design/test preparation may proceed separately without changing the active product.


### M0.14 — V14 number selection regression candidate

- User reports unable to select numbers after V13. Source audit found the tap picker only used the ordinary rendered-dot list, which V13 intentionally empties when the base is compressed; sampled high-tier marks, BigInt focus and Mersenne overlays were not in the picker, and printed labels were not separate targets. Exact cause of the user's individual touch failure remains subject to physical retest.
- Active HTML registers rendered overlay positions with exact decimal identities, supports label rectangles and a tappable compressed-base summary plus explicit INSPECT BASE TIERS control. Both native touch and pointer taps share the picker and capture the target at gesture start; minor finger jitter does not rotate or cancel a tap, drag/pinch/cancel suppress selection. Base expansion changes the view, preserves exact pilot checkpoint and bounded history; manual inspection does not pause the pilot. V14 shell cache revision.
- Added Chromium and WebKit regression for dispatched taps on ordinary dot with jitter, printed label, historical exact high-tier sample and compressed base expansion, including no camera motion from tap and no pilot reset. Script syntax checked; full CI/deployment pending. M0.14/M0.15 remain open; verify CI and physical selection on V14 before closure.


### M0.14 — V15 repeated device number-selection fault

- V14 commit `c8dad5dd2f3fbf97c317b8f75a1ecb22434b8f7d` passed [validation 48576141020](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48576141020) and [deployment 48576140929](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48576140929), but user again reports unable to select pyramid numbers. Automated synthetic event success is insufficient; exact physical-device cause unconfirmed. Do not close selection fault.
- V15 adds an independent touch-pointer selection fallback when no native TouchEvent is active, guarded compatibility click fallback and native release-position retry if start missed. Native touch drag/pinch path retained; suppress compatibility clicks after handled gestures and reset on cancellation. Added visible V15 version and selection/no-hit feedback in hint to distinguish stale shell from missed hit; V15 cache revision. No change to mathematical geometry or pilot logic.
- Both browser suites now include actual Playwright touchscreen taps on hit-tested visible canvas coordinates (two different targets), plus isolated pointer-only fallback check. Retain previous synthetic gesture and high-tier tests. Syntax checked; CI and physical iPhone retest pending. M0.14/M0.15 remain open.
