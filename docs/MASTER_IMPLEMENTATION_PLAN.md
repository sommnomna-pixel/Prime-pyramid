# Prime Pyramid X — master specification, reconciliation audit and implementation checklist

**Audit date:** 2026-12-10. **Audited source:** main at 5ed37275c96ee614b8465cc09a8034db50e6fb71; core-rebuild.html blob 5474ef22f27e200dfcf2b4f414accd1c3398ecb9. Test-only correction 8a3982dd5c9ecbbbc478e55e928f1672ec94d7c3 (not a product fix). This document is the current consolidated product roadmap, not a claim that the backlog is implemented. The original registers remain immutable historical evidence.

## 1. Evidence, scope and development point

- Repository: https://github.com/sommnomna-pixel/Prime-pyramid ; main; active core-rebuild.html; legacy index.html must remain untouched.
- Direct active preview: https://sommnomna-pixel.github.io/Prime-pyramid/core-rebuild.html ; root URL is legacy. Pages deployment for audited head passed (run 48392337581). Active validation run 48392337430 failed; its mathematical and legacy-browser jobs passed, but the required active browser job failed at tests/core-rebuild-smoke.mjs:50. This was an invalid expected-coordinate assertion omitting the first face corner contribution: for 9A, t=.06, u=.82, x=.0492, z=.0108, not z=0. The test-only patch retains both corner contributions and independently verifies the fixture is the final slot. Full rerun needed; no subsequent tests can be inferred to have passed from the failed run. No new physical iPhone test.
- Inspected active source, README, handover, active browser regression source and error log, 100-decision register (relevant sections), implementation ledger, 50-subsystem progress matrix, 5 register parts (mechanically checked 5,000 sequential unique IDs), recovered earlier conversations and Build33 function inventory, Build37 audit 001–250, and historical Build19/26/32 module evidence. Older source and reports are not automatically proof of current runtime behavior. Earlier project artifacts may contain additional details; individual 5,000-item code/test trace and every historical conversation are NOT certified.
- Earlier 250 decisions: historical Build37 audit remains a separate traceability input. D0001–D5000 are later subsystem requirements, not 5,000 independently validated features; the old progress ledger mixed legacy/branch status with present state. Do not use it as an active release certificate. All 50 ranges are carried forward below.
- User-confirmed native touch rotation fix in handover is historical acceptance, not a fresh result at current SHA. Chromium is not physical iPhone Safari/Brave.
- No product source changed during this audit. A single incorrect test assertion was repaired; documentation is updated. Do not claim defects fixed or all features shipped.

**Current stage:** foundational interactive rebuild / stabilization (pre-research integration), not completed prime-discovery instrument. Earlier prototypes contained many research modules now absent. Restore with canonical geometry and tests; do not copy old coordinates or silently switch builds.

### Historical sequence and decisions
1. Nov 27: standalone HTML prime locator, exact search/coordinates, modular fingerprints and relationships; visual rather than brute-force discovery ambition. Earlier segmented sieve, modular shadow, polynomial/track tools, SVG fallback and exports reported in historical discussions.
2. Build19: continuous four-face wrap, relationship and pattern layers, trail tools; Mersenne actual values mapped on the pyramid. Build26 added path and evolutionary search; Build32 added Frontier Atlas/multiscale and unified shell; Build33 catalogued all controls and common workflow. Build37 audit noted address/provenance/holdout/verification/QA gaps. Later reports describe Mersenne plus nine other families; recover actual family definitions before porting; no unsupported list inferred.
3. Dec 8 13:53:50 UTC: user chose standalone HTML/HTTP development to avoid repeated GitHub update waits, provide a direct test link. Desired single-file prototype, no ZIP, publish only when needed. Independent HTTP link capability not established in this session; user explicitly reverted to GitHub Pages for now and rejected GitHack/HTMLPreview. Preserve preference, no fabricated preview, no paid hosting.
4. Dec 8–10: rebuild to address overlapped controls, absent numbers and five-point looping. Two-build confusion discovered; native touch fix, 150-tier performance work, odd-only B/D optimization (later reversed), row/slot geometry correction, opacity, all four faces restored, low-tier missing-label fix, 10% inset later 18%, centered under-dot labels and smaller font on zoom. Latest deployment successful but active CI failed as described above.


### Follow-up validation: confirmed second blocking failure
Test-only commit 8a3982d was tested in completed run [48513256359](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48513256359). Mathematical and legacy browser jobs passed; active browser job now reaches line 227 and fails the tier-32 label count >100 assertion (390×844 viewport). This establishes that the preceding assertions passed in that run, including inset, all 180 labels/dots at level 9, centered labels, zoom font, opacity, address and primality sample vectors, simulated touch/camera, bounded exact scan, Mersenne and MR32 samples, checkpoint and high-tier inspection/scale-flight cases. It does not certify long-run behavior, all interactions, or all possible inputs. Tier-150 density, non-overlap, point cap, timing, million-integer independent-sieve comparison, and final uncaught-error assertion were not reached. **M0.03 next concrete task: reproduce the tier-32 label-density failure, capture actual counts and on-screen legibility, correct the priority rectangle/density/LOD implementation without silently loosening the gate, and rerun the entire suite.** No product source change performed in this audit. Documentation-only commits do not change audited app blob. Subsequent workflows may have started; verify live status next session.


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

## 2. Locked target design

One interactive, futuristic, game-like, low-clutter four-sided prime-discovery instrument with pyramid as dominant display. Low tiers are orientation; astronomical tiers are primary research objective. Geometry proposes hypotheses and directs computational effort; verified mathematics establishes primality. Goal: investigate potentially novel primes and eventually help guide a record-prime search; no guarantee a visual method predicts primes or beats existing search algorithms. Compare against ordinary search baselines.

Canonical address: for positive n, q=floor((n-1)/4), f=(n-1) mod 4 (A=0,B=1,C=2,D=3); zero-based r is unique integer with T_r<=q<T_(r+1), T_r=r(r+1)/2; slot c=q-T_r. Level L=r+1 has L positions per face and cumulative 2L(L+1) integers. Inverse n=4(T_r+c)+f+1. Examples 1A/2B/3C/4D; 5A–12D on level 2; 13A–24D level 3. At level 150, mathematical capacity 45,300; display sampling not checked coverage. 1 is neither prime nor composite; only 2 is an even prime. For p>=2, M(p)=2^p-1 is always 3 mod 4 (face C under the locked mapping). Any apparent cross-face Mersenne result needs correction or a separately labelled exponent/comparison layer. Do not promise actual M values wrap through all faces; ordinary trails and general family paths may wrap.
- One pure BigInt address engine, one inverse, versioned mapping, numeric fast path only if proven equivalent. Distinct geometry for first level: 1 at apex and 2/3/4 distinguishable anchors per established user-approved prototype. Insets are presentation, not topology.
- All faces visible, all numbers eligible for display; default low-tier full display. High-tier density management disclosed; prime-only and optional odd/face filters are optional views, not deletions. Use green/teal dark canvas and gold emphasis; not legacy blue UI. Opacity 0–100 default 18; label centered under point 7px, font 10→7px as zoom increases, symmetric 18% edge inset. Maintain visual legibility without silently dropping low-tier numbers.
- Camera orbit, pinch, two-finger vertical pan, reset, compact controls, return-to-selection / active-scale / trail; independent of selection, search, trail and workers. One consistent status legend, normal numbers and special-family layers separately toggleable.
- Exact tier/address vs compressed display always distinguishable. Adaptive rolling windows, tier pulses and a continuous meteor/spark trail; when fast or beyond visible extent use scale transitions and active-region highlighting, not cyclic resets or upward zigzags. Never claim sampled navigation checked skipped values.
- User controls Start/Stop on display. Stop pauses at exact checkpoint; resume no reset. Inspect while running; no camera action stops or changes search. Distinguish exact sequential navigation, exhaustive classification, candidate-filtered search, sampled scale flight and path-guided search.

### Superseded, retained, and deferred
| Earlier item | Disposition |
|---|---|
| 6r² ring capacity and unequal face segments [3r−1,3r−2,3r−1,3r−2] in original 100-decision register items 11–12 | Superseded by triangular rows and cyclic face mapping; old data needs mapping version, not reinterpretation. |
| Configurable top/apex number/origin (decision 13, old Classic control) | Retain as proposed alternate view/offset only, not change canonical n=1 address; migration/semantics pending. |
| B/D numbers omitted as optimization | Superseded; all faces restored. Optional filter may be implemented. Residual parity logic is defect, not accepted exception. |
| 10% edge inset, side offsets, old zoom font behavior | Superseded by 18%, centered below points, reduced font as zoom rises. |
| Legacy blue build | Reference/rollback only; do not develop there. Green/teal active reference retained. |
| Separate incompatible Mersenne pyramid/exponent map | Actual value overlay on shared canonical geometry is primary; exponent map only explicitly labelled optional comparison. |
| Standalone browser preview without GitHub | Preferred, currently blocked by lack of verified independent hosting; Pages fallback explicitly accepted. No GitHack, HTMLPreview or ZIP. |
| SVG fallback, true WebGL mesh, sound, auto-rotate, specialist controls | Retain as backlog/optional where compatible; no evidence user permanently discarded them. True 3D renderer decision gated by mobile performance; current canvas is projected 3D geometry. |
| Cloud/background computation | Deferred pending need, permissions, costs; local iPhone-first, no paid services without permission. Browser suspension cannot be promised continuous background work. |
| All known primes database | Replace impossible complete materialization with finite source-versioned catalogues and queried ranges; authoritative reference checks, no false novelty. |
| Independent proof / record discovery | Retained ultimate verification goal; never equate local test or missing DB record with first discovery. |

## 3. Current active source reconciliation
Statuses: C = code present, final active validation open; P = partial, defect or missing material acceptance; R = restore older functionality into active architecture; N = future requirement not evidenced active; S = superseded. Only [x] denotes actually verified specific audit evidence, not release acceptance. Priority P0 blocking, P1 core, P2 research, P3 production. Acceptance conditions in checklist are proposed engineering gates where user did not prescribe numeric thresholds.

| ID | Requirement | Active evidence / status |
|---|---|---|
| A01 | Build identity | Confirmed main/source/deployment; handover + README. |
| A02 | Face cycle, triangular rows, apex/anchors | C; addr/addressBigInt, xyz; latest test passed initial face/radial assertions before faulty inset assertion. Broader inverse tests missing. |
| A03 | All-face low-tier dots and labels | C; draw loop no parity exclusion; 180 at L9 required by test, latest run did not reach it. |
| A04 | Centered labels, zoom font, opacity, inset | C/P; draw sets 7px gap, 10→7px, 18% inset/opacity; priorityRects still uses old above-dot geometry and can conflict. |
| A05 | Tier 150 / adaptive display | P; label stride/grid and dot sampling, target 4,000 points and <8s broad regression; real interaction responsiveness unverified. Sampling n%pointStride may bias face coverage. |
| A06 | Mobile orbit, pinch, two-finger pan, tap/reset | C/P; native touch and mouse pointer handlers, historical user-confirmed rotation; current iPhone acceptance and dense hit accuracy open. |
| A07 | Selected integer panel / locate | P; val/kind, exact decimal focus, hidden legacy find; HTML initially says COMPOSITE but show(1) corrects to NEITHER at initialization. Safe-number show() can round unbounded input. BigInt focus leaves small numbers untested even when exact classifier supports them. |
| A08 | Canonical ordinary and huge plotting | P; xyz vs xyzBigInt different radial laws and first-row offsets. Small M(p) overlays can miss ordinary node; stale Mersenne point arrays after rescale; high-tier pulse uses Euclidean radius instead of tier radius. |
| A09 | Step trail and safe pause | P; advance/go/halt; ordinary trail path draws odd only and ordinary out-of-range marker excludes B/D; ordinary traversal can project beyond viewport rather than roll; checkpoint and inspected value not fully independent; halt text reports Number trail even in BigInt mode. Boundary transition unsafe at MAX_SAFE_INTEGER. |
| A10 | Scale Flight | P; doubles exact BigInt addresses, recenter, scale span; sampled, not exhaustive; recomputes prior addresses, no automatic performance budget/long-run proof. |
| A11 | Prime-only and visual search mode | R; ordinary draw colors by face, not prime status. No ordinary prime-only, shadows/heatmap/path ranking controls. |
| A12 | Exact integer classification | C/P; deterministic seven-base MR below 2^64 in worker; Number safe classifier; 1 neither after initialization. Worker exact scan should explicitly enforce 64-bit boundary before classifying all values; no new full active run. |
| A13 | Exhaustive scan | C/P; batches, progress, checkpoint, million-sieve comparison defined; current test not reached. Rerun unreported tail safely; persist range/attempt vs distinct count, reject overlap and manual start change ambiguity. Scan not linked to active visual trail. |
| A14 | BigInt odd-candidate search | C/P; exact below 2^64; MR32 probable above, bounded batch; distinguish filtered evens, exact checkpoint and record; no arbitrary-size proof engine. |
| A15 | Mersenne overlay | P; literal 2^p−1 plotted for prime exponents, 80-sample overlay cap, exponent plot cap 20,000, focus cap 100,000; cannot navigate latest known record scale; markers not in ordinary pick list; known/proven/composite/not-tested legend and independent layer controls missing. |
| A16 | Mersenne search and LL | P; prime-exponent sieve, p=2 special handling, finite search through 100,000, single LL capped 20,000; one worker, one recurrence, progress; no dual-reduction evidence record (legacy has it), no explicit individual LL stop, no persistent queue or frontier. |
| A17 | Session discoveries and database | P; recent records + FactorDB check, auto-check first 3 opted-by-code hits (disclose before transmission), capped internal list but DOM not pruned, no durable proof/provenance ledger. U not proof new. |
| A18 | Offline/install | P; manifest/service-worker wiring present; origin-specific storage; current active cache/install regression not reached, offline behavior not physically tested. |
| A19 | Full inspector relationships, factors/certificates | R; earlier legacy math and relationship modules documented; not in active inspector. |
| A20 | Prime tracks, columns, diagonal corridor research | R; old Classic/Euler/Path tools and user corridor examples; not in active. |
| A21 | Evolutionary path search | R; earlier Build26/32 module; not active. |
| A22 | Frontier Atlas and research notebook | R; earlier Build32/33/37 partial; active scale lens and session list are not equivalent; no JSON/CSV import/export in active. |
| A23 | Other large-prime families and alignment comparison | R/N; earlier overlays reported, exact family definitions need recovery; active Mersenne only. |
| A24 | Proof/known catalogue and external jobs | R/N; legacy known 52 snapshot (dated 2026-11-30), dual LL/Pratt/evidence cores reported; active no catalogue, certificate or external job handoff. |
| A25 | Performance / scheduler / resilience | P; one worker killed when another begins, stopping wrong engine can terminate current one; no independent scheduler, durable jobs, worker error handling or resource cap strategy; synchronous redraw/address formatting work. |
| A26 | Accessibility, unified simple/advanced UI | P/R; basic canvas label, responsive CSS; keyboard/history/assistive controls from legacy absent active; no final visual/contrast/motion audit. |
| A27 | Research reproducibility | R/N; Build37 freeze/range partial, no active holdout, provenance, multiple testing, baseline or independent confirmation pipeline. |

## 4. Release-blocking checklist (milestone M0: stable active prototype)

- [x] M0.01 Verify active branch, file, source SHA, deployment and latest run; record exact evidence.
- [x] M0.02 Locate first CI failure and repair mathematically wrong assertion without deleting the gate. Test-only commit 8a3982d. Await full rerun.
- [x] M0.03 Run all current active browser regressions to completion; fix every subsequent failure at root, do not relax tests to obtain green. Passed on implementation commit 73c034b (see follow-up).
- [x] M0.04 Unify coordinate generation for Number and BigInt exact-node positions; test all four face seams, low tiers, inverse, first row and huge boundary. Distinguish scale projection. Passed on a5b9705 (see follow-up).
- [x] M0.05 Eliminate old parity exclusions in ordinary trail/out-of-range marker; test contiguous A/B/C/D crossing, all numbers 1–100, all 180 at tier 9 and at tier seams. Passed on a5b9705 (see follow-up).
- [x] M0.06 Preserve explicit 1=neither throughout loading; reject malformed/unsafe numbers, use exact decimal path; test above 2^53 and 2^64 boundary. Passed on 96820ca/587c805 (see follow-up).
- [x] M0.07 Separate inspection, camera, pilot checkpoint, search checkpoint and scale state; resume safely, focus/tap/rotate/pinch/zoom/pan while running; prevent old trail/BigInt boundary reset or silent skip. Passed on 96820ca/587c805 (see follow-up).
- [x] M0.08 Rolling scale and beyond-base progression; test tier 146–150 and long-running transition with exact n counters, no looping. Recompute all overlay coordinates on scale changes; fix active ring highlighting.
- [x] M0.09 Label bounds use actual centered below-dot coordinates; priority/occlusion handling, all low-tier labels, readable high-tier all-face sampling; 18% and opacity endpoints verify.
- [x] M0.10 Test mobile touch including one→two→one transitions, touchcancel, pan predominantly Y as requested, canvas scoping, page scroll outside, actual 3D camera pivot and portrait/landscape layout.
- [x] M0.11 Add prime/composite/unknown encoding and prime-only toggle as expected basic visual function, never treat face color as prime evidence.
- [x] M0.12 Active tier-150 browser regression + long-run profiling. Proposed device target responsive gestures (aim 30fps or more), progressive detail rather than freezing; existing 8s CI threshold is only hang guard, not interactive acceptance.
- [x] M0.13 Worker cancel/error/status consistency; isolate or explicitly serialize jobs; correct checkpoint counters, no skipped candidates, tested resume, no silent worker termination.
- [ ] M0.14 Verify current service-worker manifest/cache and no stale shell; exact deployed SHA and preview, offline launch; physical iPhone 14 Pro Max Safari/Brave acceptance by user. Never mark device-tested based on simulation.
- [ ] M0.15 Record release evidence and preserve rollback; do not move to integration as if stable until all P0 checks pass.

## 5. Feature implementation plan (M1–M8)

### M1 — Canonical mathematical engine and visual inspector
- [ ] One pure, versioned integer/address/inverse API shared by renderer, atlas, workers and all families; test round trip, seams, first/last level slots, huge random/boundary values, legacy migration.
- [ ] Modular arithmetic, wheel-6/30 (including 2,3,5 exceptions), exact sieve/segmented sieve, deterministic MR, arbitrary-precision probable test vs proof, exact symbolic values and robust formatting; port vetted legacy primitives not old address formulas.
- [ ] Selected integer panel: n, face/level/slot, prime state/method, factorization and unresolved cofactors, gap and neighboring primes, residue classes, modular signature, polynomial/track identity, related Mersenne exponent, copyable details. Cross-highlight relationships only where mathematically justified; hit tests and exact factor reconstruction.
- [ ] Reconcile quadratic track definitions under new mapping; derive formula rather than port ring convention. Exact track/inverse and row/gap/constellation enumeration tests, twin primes and both triplet patterns.
- [ ] Ordinary prime-only view, all-numbers view, layer and optional face filter, known-prime dimming, selected relationship overlays, modular shadow/sieve heatmap, search-region glow. Explain every legend/state.
- [ ] Restore locate, selected-location reset, tier/depth controls, view/camera controls, quick compare; configurable origin only separate view with canonical identity preserved.

### M2 — Geometry, multi-scale, autonomous trail and UI
- [ ] Single scene for ordinary and special families; projected 3D fallback and evaluate WebGL mesh against iPhone budgets (do not replace stable renderer prematurely). Accurate pick, depth/occlusion, label alignment, camera pivot and smooth interactions.
- [ ] Compact display controls Start/Stop/speed, selected integer top-left, scale/zoom/opacity, return to active scale and trail, presets, reset; touch/keyboard/accessible status, reduced-motion alternative; optional sound and auto-rotate off by default.
- [ ] Exact, path-follow, prime-filter, family and sampled-flight modes clearly distinguished. Follow fixed quadratic, prime-rich route, twin/triplet, multitrack/diagonal/hybrid path. Run independently from view; preserve job and selected-path IDs, resume after pause without reset, no upward zigzag or bottom loops.
- [ ] Smooth meteor/glow/spark, active tier pulse, highlighted region, auto scale out/rolling windows and rate-limited frames when path too fast; exact counters remain visible, no lost checks.
- [ ] Multiscale individual cells, region tiles, frontier emphasis and adaptive level-of-detail. Zoom in/out changes display only. Distinguish visible vs visited vs tested vs classified coverage. High tier is primary emphasis; scale lens explicitly approximate coordinates, exact address retained.
- [ ] Simple / Advanced interface, one Explore → Hypothesize → Validate → Record workflow, no duplicate or overlapping controls. Green/teal reference, pyramid dominant. Screenshot/device acceptance.

### M3 — Mersenne and other families
- [ ] Source-dated, refreshable known Mersenne catalogue; last-known→frontier navigation, true value symbolic address at record-scale without giant decimal/allocations by default; distinguish prime exponent and M(p) primality.
- [ ] Shared exact-node/scale-lens coordinates, selectable M(p) labels, details (exponent, digits, actual address, mode, proof, known status), independent normal/family layer toggles, multiple pins and cross-family comparison. Composite and unknown candidates remain available; exponent-position overlay separate and labelled.
- [ ] Continuous prime-exponent frontier queue with individual/batch tests, exact per-exponent checkpoint, optional small-factor sieve, LL for prime p including 2, dual independent reduction cross-check + final residue, proof record; stop/resume, no missing exponents or false classification.
- [ ] External test-job/log export/import, independent specialist verification and authoritative catalogue/coverage handoff for huge exponents; resource guards, avoid giant text, benchmark on supported devices. No claim local phone handles record-prime LL.
- [ ] Recover and register actual definitions and source records of earlier nine additional family overlays; reintroduce each via canonical integer/symbolic address and valid family-specific candidate test. Keep family/exponent coordinates separate, compare matched ranges and intersections.

### M4 — Geometric research and diagonal corridors
- [ ] Restore Prime Path Discovery Lab, modular-shadow lab, Classic/Euler track and residue lab, alignment/column tools as unified workflow. Enumerate vertical, diagonal, straight, quadratic, cubic, modular wrap, hybrid/oscillating and cross-face paths with exact discrete address membership.
- [ ] Investigate user-marked face C lines 3→139 (reported 6), 3→547 (6), 11→691 (11), 59→859 (15). Treat counts as historical observations pending exact membership and primality verification; do not force them to fit new geometry.
- [ ] Enumerate all precisely defined diagonal corridors through n=1,000,000 (not one million tiers), all row totals and prime counts/ratios/percentages, exposure counts, per-face comparisons and row/local baseline, range boundaries, collision/intersection handling. Export reproducible results. Validate with independent sieve and direct enumeration.
- [ ] Compare neighboring columns, same level/track/mod-30, exact offsets, prime gaps, constellations, matched-window alignment, permutation runs. Distinguish exact from near intersection and tolerance. Search mode shadows known/composite regions and highlights candidates without implying proof.
- [ ] Rank candidate paths by density adjusted for local baseline, sample size, cost and sieve survivorship; preserve formula, membership, parameters and training/test ranges. Evaluate comparable random, wheel/sieve and ordinary prime-search baselines. No uncalibrated 'probability' labels.
- [ ] Quick/Deep/Wide presets (historical 600/3,000/10,000 paths, resource-dependent), selectable ranked path, compare, forecast candidates, ray family scan, strongest alignment, clear rays, build exploratory score field, blind/out-of-sample test, test individual candidate.
- [ ] Freeze hypothesis and selection rule before confirmation; disjoint training/holdout gap/fresh domain, reserve exact ranges, guard against overlap/dependence, multiple testing and cherry picking, log null and negative results. Report uncertainty and independent replication.

### M5 — Evolutionary autonomous search / Frontier Atlas
- [ ] Restore Evolution Lab: reproducible seed, candidate genome/shape, mutations/recombination, generation count, training-only fitness, budget, start/pause/resume/stop; independent holdout only after freeze. Don't optimize on confirmation data.
- [ ] Evolution selects proposed paths and regions mapped onto same pyramid, shows candidates/paths and progress, ranked hypotheses, no automatic claim of prime/proof. Integrate chosen trail and verification queue.
- [ ] Typed Atlas exact-address/symbolic records, stable tile IDs and mapping version, individual vs region rendering, exact inclusive ranges, coverage gap prioritization (novelty, structural score, cost, coverage weights), no overlapping-range double counting. Keep rendered/computed/classified coverage separate.
- [ ] Range reservation, provenance and dependency ledger; frozen-path confirmation, independent validation and integrity test; record visual coverage, locate exact entry, review partial ranges. Check old classic vs Atlas mapping before importing.
- [ ] Separate durable computation scheduler; queue isolation, job IDs, validated checkpoint state, progress, cancellation, resume/recovery, CPU/memory budgets, page-suspension limits and optional free external compute later only when approved.

### M6 — Evidence, discovery database and notebook
- [ ] Versioned candidate record (exact/symbolic value, family, mapping, path/seed, tested range, method/version, witness/residue/certificate, time, result, source, independent status, DB check); distinguish unknown, screened composite, probable, locally exact, independently verified, known and novelty unresolved.
- [ ] Port bounded Pollard-rho factorization and Pratt proof certificate generation/verification within stated limits, exact reconstruction/recursion validation; import external proof format safely; independent audit for stronger claim.
- [ ] Separate bundled catalogue and local discoveries; FactorDB/GIMPS/reference check source/date/status, consent before data sent, absence not proof of novelty, no automatic global-discovery claim. New prime finding list with focus-to-pyramid and verified records.
- [ ] Central notebook, history/back-forward, bookmarks, named sessions, comparison pins, results/CSV and versioned full Atlas JSON import/export, external test jobs/logs, manifest/checksum, integrity/schema/migration, reject bad inputs without data loss. Preserve older data via explicit mapping conversion; never execute imported data.
- [ ] Persistent local storage with quota/recovery, backup and restore test, origin migration local HTML ↔ Pages, no silent truncation. Session panel cap both records and DOM; keep full durable history separate.

### M7 — Reliability, mobile and performance
- [ ] Unit/property/fuzz tests exact addresses, inverse, Number/BigInt equivalence, all face boundaries, known prime/composite vectors and proof tampering, worker checkpoints, range ledger and migrations. Cross-check with independent algorithm.
- [ ] Browser E2E for every user control and interaction, no console/runtime errors, worker failure/cancel/unsupported contexts, actual desktop and mobile gestures, layer toggles, overlays, imports, search continuity, offline. Chromium + WebKit + real iPhone Safari and Brave; portrait/landscape.
- [ ] Measure rendering latency/frame rate, memory, battery/thermal and long-run progression; progressive rendering/caching/LOD, resource guards, no excessive BigInt/decimal conversions or synchronous large work. Profile million-number research; avoid misleading <8s render as responsiveness target.
- [ ] Accessibility: full keyboard, readable contrast, screen reader labels/announcements, focus order, reduced motion, settings, clear error/recovery, input bounds, privacy/security audit. No network by default except disclosed reference requests.
- [ ] Test standalone single HTML and Pages separately where available, offline PWA launch/cache refresh, direct runnable versioned links, no root/legacy confusion, origin data migration.

### M8 — Research qualification and release
- [ ] Reconcile 250 historical decisions and D0001–D5000 individually to code, test, explicit supersession/defer reason or open status; no made-up completion percentage. All historical requirements remain pending until evidence or disposition.
- [ ] Record per-milestone commit/source blob, tested target, deployment SHA, named tests and results, limitations, actual physical-device acceptance, known issues and rollback.
- [ ] Demonstrate reproducible held-out search benefit versus baseline at equal compute cost; if no benefit, report negative evidence and revise research strategy. Do not label geometric route prime prediction unless supported.
- [ ] Demonstrate complete research workflow from visual hypothesis to exact candidate, proof, independent reproduction, catalogue/novelty check and reproducible export.
- [ ] Only after acceptance call release ready; record-prime search is an ongoing research goal, not a guaranteed software milestone.

## 6. D0001–D5000 subsystem crosswalk (all 50 ranges preserved)
This is a current active-build mapping by subsystem, not a per-decision completion certification. C/P/R/N defined above. No range is closed. Historical implementation ledger is evidence of earlier work, not proof in core-rebuild.html.

| # / range | Subsystem | Active state | Gate |
|---|---|---|---|
| 01 D0001–0100 | Integer identity | P | M0/M1 |
| 02 D0101–0200 | Ring arithmetic | P | M1 |
| 03 D0201–0300 | Four-face slots | P | M0/M1 |
| 04 D0301–0400 | Origin/transforms | P/R | M1/M2 |
| 05 D0401–0500 | Mersenne values | P | M3 |
| 06 D0501–0600 | Mersenne catalogue | R | M3 |
| 07 D0601–0700 | LL proof | P | M3/M6 |
| 08 D0701–0800 | Primality | P | M1 |
| 09 D0801–0900 | Factor/cofactor | R | M1/M6 |
| 10 D0901–1000 | Sieve/filter | P/R | M1 |
| 11 D1001–1100 | Quadratic tracks | R | M1/M4 |
| 12 D1101–1200 | Residues | R | M1 |
| 13 D1201–1300 | Modular sieve visualization | R | M1/M4 |
| 14 D1301–1400 | Gaps/neighborhoods | R | M1 |
| 15 D1401–1500 | Constellations/alignments | R | M4 |
| 16 D1501–1600 | Hypothesis workbench | R | M4/M5 |
| 17 D1601–1700 | Symbolic computation | P | M1/M3 |
| 18 D1701–1800 | Large notation | P | M1/M3 |
| 19 D1801–1900 | Provenance | R | M6 |
| 20 D1901–2000 | Independent verification | R/N | M6/M8 |
| 21 D2001–2100 | 3D mesh | N (canvas projection exists) | M2 |
| 22 D2101–2200 | Rendering | P | M0/M2 |
| 23 D2201–2300 | Camera/projection | P | M0/M2 |
| 24 D2301–2400 | Picking | P | M0/M2 |
| 25 D2401–2500 | Zoom/pan/rotation | P | M0/M2 |
| 26 D2501–2600 | Mersenne marker/lens | P | M3 |
| 27 D2601–2700 | Inspector | P/R | M1/M3 |
| 28 D2701–2800 | Relationship graph | R | M1 |
| 29 D2801–2900 | Navigation/search | P | M0/M2 |
| 30 D2901–3000 | History/sessions | R | M6 |
| 31 D3001–3100 | Workers | P | M0/M5 |
| 32 D3101–3200 | Scheduler | N | M5 |
| 33 D3201–3300 | Checkpoints/cancel | P | M0/M5 |
| 34 D3301–3400 | Performance/memory | P | M0/M7 |
| 35 D3401–3500 | Cache/incremental | P/R | M7 |
| 36 D3501–3600 | Compatibility | P | M7 |
| 37 D3601–3700 | Offline/storage | P/R | M6/M7 |
| 38 D3701–3800 | Import/export | R | M6 |
| 39 D3801–3900 | Reference data | R | M3/M6 |
| 40 D3901–4000 | Schema/migrations | R/N | M6 |
| 41 D4001–4100 | Accessibility | P/R | M7 |
| 42 D4101–4200 | Keyboard/pointer | P/R | M0/M7 |
| 43 D4201–4300 | Mobile/tablet | P | M0/M7 |
| 44 D4301–4400 | Visual design | P | M2 |
| 45 D4401–4500 | Error recovery | P | M0/M7 |
| 46 D4501–4600 | Preferences | P/R | M2/M6 |
| 47 D4601–4700 | Privacy/security | P | M6/M7 |
| 48 D4701–4800 | Unit/property testing | P | M0/M7 |
| 49 D4801–4900 | E2E | P (red at audited head) | M0/M7 |
| 50 D4901–5000 | Release/governance | P | M8 |

## 7. Development workflow and stop conditions
On Yes to continuation, read handover then this specification, check live main README/source/head/deployment/CI, inspect exact feature and tests, take the first open prerequisite in M0; make coherent batches, test actual code, report evidence, update checklist and handover. Do not restart from legacy or invent new designs merely because a session changed. For each change record ID, requirement, acceptance criteria, code path, test result, commit, deployed target and unresolved blockers. Do not advance if critical tests fail; document deliberate deferment. Keep active source stable during historical porting; preserve rollback. User approval only where required (cost, external account, publication, data exposure or actual new product decision). Direct preview link each usable release.

## 8. Sources
- Main audited source and test: https://github.com/sommnomna-pixel/Prime-pyramid/tree/5ed37275c96ee614b8465cc09a8034db50e6fb71
- Active validation failure: https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48392337430
- Pages deployment: https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48392337581
- Permanent handover, README, docs/100-design-decisions.md, docs/implementation-status.md and docs/decision-register/{README,progress,part-01..05}.md.
- Historical user conversations (Nov 27–Dec 10), Build33 function inventory/streamlining plan, Build37 decisions 001–250 audit, earlier Build19/26/32 artifacts. Historical source status does not certify active code. Full 250 and 5,000 item trace closure remains M8.

### M0.14 device follow-up — high-tier trail reversal

The iPhone report showed nine display tiers and 2^45, consistent with sampled Scale Flight. The browser regression reproduced a backwards jump in model height at 128 → 256. The former lens centered the new row independently of the base geometry. The following lens now compresses all layers together and tracks the frontier continuously. Manual high-tier focus keeps its centered placement. The test checks model height across frames and compares consecutive addresses within the same frame, through 46 doublings at nine tiers and the 45300 → 45301 crossing at 150 tiers. Camera perspective can still move a point vertically on screen as it wraps around a face. Release source blob e6703de720863611362ea7e9c7f3c0990e96d4fb, shell V12. M0.14 and M0.15 remain open for physical retest. Recheck the reported nine-tier flight from 1 before the remaining Safari/Brave acceptance checks.


### M0.14 additional regression evidence

Test-only commit `b4db655863bd2d6a4cf5b1c055379d821605eba3` adds a property sweep using the actual V12 production geometry functions. Independently executed 1,269,248 model-space progression checks across all 148 visible-tier settings and 32 scale-span settings: 256 sampled doublings and 12 sequential seam steps per combination. Zero backwards depth transitions or non-finite heights detected. No product-source change; CI for the added test not yet confirmed. Existing Chromium validation 48531493720 passed. M0.14/M0.15 remain open pending real iPhone Safari/Brave acceptance, including the nine-tier flight retest. This is not a guarantee of screen-space monotonicity under camera perspective.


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


### M0.14 — V16 selected-origin and four-face Scale Flight correction

- User reports Scale Flight does not start from selected integer and appears confined to side A. V15 passed [validation 48579718230](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48579718230) and [deployment 48579718121](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48579718121); physical number selection acceptance is still unconfirmed. Source confirmed startPilot reused existing checkpoint after manual selection; repeated doubling eventually fixes residue 0 mod 4 (canonical face D), so it cannot explore all faces.
- V16: a manual selection made while stopped arms a new Scale Flight origin automatically; Stop and restart with no new selection resumes exact checkpoint. Manual inspection during running flight does not reset or interrupt the job. Step Trail retains previous pause/resume behavior and explicit seed control. The readout shows origin and checkpoint. New sampled rule selects the smallest integer >= 2n on the next canonical face, equivalently 2n+(5-n mod 4) mod 4; sequence from 1: 1A, 2B, 7C, 16D, 33A, 66B, 135C, 272D. It is a navigation sample, not an exhaustive scan or prime search. User did not specify the exact exponential sampling rule; this is the chosen implementation. Canonical addressing, touch handlers and worker logic unchanged. V16 cache revision.
- Executed actual new production geometry/step functions across 148 tiers × 32 spans × 256 steps: 1,212,416 successful checks, no model-depth reversal, wrong face or growth bound violation. Both browser suites now check eight origins across all faces including above 2^53, exact retained sample history, resume, and independent inspection while running. Existing depth/flight and marker tests updated to new explicit rule rather than pure powers of two; independent oracle checks actual samples. Syntax checked; new CI/deployment pending. Physical iPhone acceptance of V16 and prior selection issue still required; M0.14/M0.15 remain open.


### M0.14 — V16 physical Safari acceptance (Scale Flight) and V17 sample primality

- User reports “I ran it on safari and scale flight is fixed. It still isn’t checking primarily” (interpreted as primality). V16 `795a3bfff549bbf2eeefd379052b18511e5c7d1a` passed [CI 48596449027](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48596449027) and [deployment 48596448927](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48596448927). Record Safari Scale Flight movement/selected origin fix as accepted; do not infer full device/selection checklist.
- V17 preserves four-face navigation and touch controls. Every visited Scale Flight value, including origin, is classified before visiting the next sample: 1 neither, deterministic MR below 2^64, divisibility/MR32 above (passing MR32 is probable, not proof). Above 512 bits, expensive MR32 uses independent one-sample worker; fast small-factor composites still classified immediately. No skip on pending test; Stop holds checkpoint, in-flight classification may finish while paused; retry same value after worker failure; reseeding cancels old work. Visible sample counters and colored sample markers; cached result reused when inspecting retained history. Prime/probable samples enter bounded recent findings with explicit method, no automatic external lookup. This is sampled coverage only, not exhaustive scan or record-prime discovery. Existing separate exact/BigInt search remains unchanged. V17 cache revision, bounded result DOM.
- Source-level isolated classifier checked 10,000 consecutive integers against trial division and four large fixtures (127-bit probable, 65-bit composite, 521-bit probable, 521-bit composite). Both browser suites expanded for actual sample identity, origin classification, counts, small and large fixtures, paused worker completion and resume. Syntax checked; CI/deployment and physical primality retest pending. M0.14/M0.15 remain open.


### M0.14 — V17 Safari primality retest and CI acceptance

- User reports: “I tested it on safari and it seems to be working” following V17 primality correction. Record positive physical Safari feedback on the current Scale Flight/primality build, with exact sample counts, duration and worker stress behavior unspecified. Prior V16 four-face and selected-origin movement confirmation stands. No unresolved fault reported in this specific retest; do not infer all touch, selection, offline or Brave checks passed.
- V17 product commit `75bed8aab95a1e49ed8b8986c8de0e8b1206d1e9`, source blob `45d992c8c451dbd78a56bf898e785aa1136110fa`: [CI 48597517595](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48597517595) and [Pages 48597517486](https://github.com/sommnomna-pixel/Prime-pyramid/actions/runs/48597517486) succeeded. All four validation jobs individually confirmed successful, including Chromium and WebKit. No application changes required for this record. M0.14/M0.15 remain open for remaining physical-device checklist; prepare M1 separately until gate is closed. Sample classification is not exhaustive checking of intervening integers; MR32 remains probable only.


### M1 preparation — isolated canonical engine

- V17 remains on main, active HTML blob `45d992c8c451dbd78a56bf898e785aa1136110fa`; no production or service-worker change. M1 development saved to [m1-canonical-preparation](https://github.com/sommnomna-pixel/Prime-pyramid/tree/m1-canonical-preparation) at `0f4e6a4ba8323530bf8038328a7f54bcda902d4e`. The initial attempt to advance main was rejected by the repository connector; the separate branch was created successfully and its module/test blobs confirmed. Keep M1 isolated until M0.14/M0.15 acceptance and integration tests.
- `math/canonical-v1.mjs` implements versioned exact address/inverse, strict decimal serialization and migration by integer only, modular/wheel arithmetic, bounded sieve/segmented sieve, deterministic/probable evidence, two derived canonical quadratic tracks, Mersenne identity and nonvisual inspector. `tests/canonical-v1.test.mjs` is included in the branch's mathematical CI configuration; branch CI not yet run. All nine actual test groups executed successfully in isolated V8, including 45,300 exact positions, 3,072 astronomical round trips plus a 65,536-bit Mersenne value, 10,000 trial comparisons, 20,200 track cases, sieve pi(1,000,000)=78,498 and direct V17 parity. No new prime claim. Next: bounded factorization with exact reconstruction and unresolved cofactors, exact neighboring-prime and constellation API, evidence state, and eventual integration without changing canonical numbering.


### M1 preparation — exact factorization and prime relationships

- Isolated branch `m1-canonical-preparation` advanced to `44c8688cc5933853280990b87135ae2122997951`. New `math/relationships-v1.mjs` (blob `c8da81cb1571f4789214813db12661cc0bc9b08f`) adds deterministic bounded Pollard rho for unsigned 64-bit cofactors, small-prime stripping, square splitting, sorted verified prime factors and exact reconstruction including explicitly unresolved cofactors. Default rho budget 120,000 polynomial evaluations; max 1,000,000. Larger cofactors retained as unresolved, never asserted prime. Strict previous/next prime searches within unsigned 64-bit domain, bounded distance with explicit unsupported/limit states, adjacent gaps for selected primes and containing gap for composites. Twin (0,2), triplet (0,2,6)/(0,4,6), quadruplet (0,2,6,8) exact tuple enumeration and selected membership with canonical addresses. `inspectRelationships` composes the earlier inspector and these results. No speculative primality claims.
- All 15 test groups executed successfully in isolated V8 using the exact authored module and tests (previous nine plus six relationship groups). 10,000 complete factor reconstructions, large semiprime/prime power/square and tampered/incomplete record cases, 5,000 strict neighbor/gap comparisons against independent trial division, four constellation families exhaustively compared through 10,000: 205 twins, 55 triplets (0,2,6), 57 triplets (0,4,6), 12 quadruplets. Actual branch source and test blobs verified after commit. Branch CI has no run for this commit (push workflow filters exclude M1 branch); do not claim GitHub CI passed. Main HTML blob still `45d992c8c451dbd78a56bf898e785aa1136110fa`; service worker unchanged. No production integration or visual inspector yet. Next: evidence serialization/validation and relationship graph, modular track profiles and finite overlays, then integration plan and browser validation. M0.14/M0.15 device gates still open.


### M1 preparation — mathematical graph and residue geometry

- Isolated `m1-canonical-preparation` advanced to `0b5ea75987608ceec378f52f3704edd0dccbd501`; new `math/overlays-v1.mjs` blob `d8bd57be4048453e3c8ff9299ac6e5d91df21349`. Versioned exact relationship graph links verified factors, unresolved cofactors (divisor identity only), neighboring primes, verified constellations, Mersenne exponents, and fixed-slot/right-edge canonical tracks. Nodes have independent evidence status and exact integer addresses; links are relationships, not visited paths. Scene adapter retains exact rational face fractions and delegates projection/compression to renderer. No live rendering integration yet.
- Modular track profiles derive polynomials from canonical coordinates, enumerate forbidden/allowed row residues for distinct prime moduli up to 997, support single values and four constellation patterns, and compute exact CRT periodic survival fraction (not probability of primality). Actual-row assessments handle n=p exceptions and n=1 explicitly. Bounded complete row/face overlays and high-tier track overlays retain exact addresses, not rounded Number identities. Limits: 4,096 track rows and 65,536 residue points at maximum, 32 distinct prime moduli. Default overlay budget 4,096 points, 512 track rows. No predictions or new prime claims.
- All 21 test groups executed successfully in isolated V8 (15 prior + six new). New tests: 8,200 direct polynomial/periodic mask comparisons across five patterns, 40 CRT profiles compared against full 210-residue cycles, 10,000 independent primality/filter checks and all 329 verified constellations through 10,000 preserved; 3,960-point full-tier shadow with 765 survivors, 3,194 excluded composites, 1 neither; 128 exact high-tier track rows starting at row 2^100; relationship graphs audited for 1,000 integers plus 127-bit probable-prime fixture. Branch/test blobs verified; GitHub branch CI not triggered by current push filters. V17 HTML still `45d992c8c451dbd78a56bf898e785aa1136110fa`, service worker unchanged. M1 integration and physical M0.14/M0.15 gate remain open. Next: implement strict evidence/scene serialization and validation, finite relationship overlay preview and integration/packaging tests while preserving production baseline.

### 11 December 2026 — M1 isolated acceptance ledger

The production checklist in section 5 remains open for promotion. The following results apply to the standalone branch build only, based on 0b5ea75. Rebuild with Node 22+ using `node m1/build.mjs`. The builder verifies the V17 template blob before inserting the canonical math, controls and draw hooks. The generated `Prime-Pyramid-M1.html` blob is `aa461b5e37736a3092f45dc1f1837d45031e222a`. The preview intentionally registers no service worker.

- [x] M1.01 Preview renderer, Mersenne placement, inspector, worker arithmetic and inverse use the canonical module. Numeric renderer addresses derive from BigInt. Old locations migrate by exact n. The future Frontier Atlas and additional families still need consumer tests when restored in M3/M5.
- [x] M1.02 Covered wheel exceptions, sieves, modular powers including invalid exponents, deterministic MR64, probable MR32, symbolic Mersenne notation without forced allocation and large-number formatting. The preview selects Mersenne values through exponent 3401 in the inspector. Larger symbolic requests retain the existing selection.
- [x] M1.03 Inspector, exact reconstruction, unresolved factors, prime neighbours, gaps, tuples, polynomial and modular details, relationship picking, copy and JSON replay. The inspector accepts up to 1024 decimal digits. Above the deterministic domain it tries MR32 below 2^512 and otherwise reports untested unless a small divisor is found. Flight tests are separate. No new primality proof or discovery inferred.
- [x] M1.04 Track identity and inverse, row slices and gaps through level 150, all four tuple patterns and the C corridor. With zero-based r and slot 4 the formula is 2r² + 2r + 19. Rows 4 through 20 yield 15 primes in 17 places, with 703 = 19 × 37 and 779 = 19 × 41. This is a chosen interval. It cannot establish predictive power.
- [x] M1.05 Ordinary all/prime views, face visibility, dimming, modular shading and divisor counts, survivor rings, selectable fixed and right-offset tracks and relationship groups. Links use the same lens and camera as ordinary dots. Single-track callouts use side labels to avoid the next marker. Ordinary labels remain centered below dots. Dense and compressed projections may coincide. Exact links are also available as buttons.
- [x] M1.06 Exact locate, centre, pin/compare, three-level local origin view retaining canonical identities, existing tiers, depth, touch, zoom and return controls. Local origin never reseeds a running flight.

Evidence format pp.inspection.v1 stores decimal BigInt fields. Restore accepts exactly the exported canonical JSON with outer whitespace allowed. It regenerates the graph, scene and modular profiles and compares the entire serialization before applying a selection. Reformatting or editing is rejected. This checks mathematical consistency, not authorship. Replay is bounded to 524288 characters, a fixed rho budget and the versioned choice of 16 rows each way below 2^64 or 4 above. WebKit offline worker failure falls back to bounded local inspector calculations. The fallback can briefly occupy the UI thread.

#### Reproduction and limits

Run from the repository root with Playwright and the corresponding browsers available. The existing workflow push filters exclude this branch. Local evidence on 11 December follows.

```sh
node m1/build.mjs
git diff --exit-code -- Prime-Pyramid-M1.html
node --test tests/*.test.*
node tests/core-rebuild-smoke.mjs
node tests/core-rebuild-webkit.mjs
PP_M1=1 node tests/core-rebuild-smoke.mjs
PP_M1=1 node tests/core-rebuild-webkit.mjs
node tests/m1-browser.mjs
ENGINE=webkit ONLINE=1 node tests/m1-browser.mjs
node tests/browser-smoke.mjs
```

54/54 Node groups passed including the 21 original M1 groups, six new groups and 27 legacy groups. Chromium and desktop WebKit passed V17 and preview core suites. M1 Chromium passed 1,269,248 lens checks, 45,505 address/coordinate checks and 315 pause cycles ending at 45563 with 240 history entries. The HTTP harness registers a worker explicitly to exercise shell compatibility. Standalone tests exercised the local file, exact download and tamper rejection, touch targets, overlay coordinates, rapid selection while running, narrow and landscape widths, development controls and offline inspector operation. Chromium opened the file offline. WebKit switched offline after local navigation and also passed a separate connected run. Legacy smoke passed separately. No physical device or new deployment claimed. Do not promote until M0.14/15 acceptance, M1 device retest and a separate production packaging/cache review.

### 11 December — M2 isolated path checkpoint

- [x] Prototype M2 paths in Prime-Pyramid-M2.html, generated via node m2/build.mjs against the pinned M1. Separate cursor, ten modes, viewport pause/resume, adjustable pace, 64-position projected tail, last 12 exact hits, optional following, explicit handling of unresolved values and bounded family size. A new path replaces the saved cursor. Storage availability depends on browser and origin. Imported cursor validates the address and next index only. It does not prove prior work. Counts restart on reload.
- [x] Partial M3 and M6 preview. Catalogue inherited from index.html, https://www.mersenne.org/primes/ accessed separately. Odd p=2k+1 gives q=2^(2k−1)−1, tier 2^k and zero-based slot 2^(k−1)−1 on C. Exact symbolic lookup without allocating record-scale integers. Lucas–Lehmer replay compares division and bit-folding for prime exponents up to 4096. Pratt generation and verification through 1,000,000. FactorDB automatic requests removed from M2.
- [x] Local node --test tests/frontier.test.mjs passed 5 groups covering 2,560 route checkpoints, symbolic addresses, LL through exponent 521, Pratt and range union. node tests/m2-browser.mjs passed in Chromium and WebKit including manual inspection while running, stopping, storage resume, invalid cursor handling, family and proof controls, and viewport widths.
- [ ] Gates remain for physical iPhone acceptance, adaptive region rendering, route scheduling, extended families, M4 corridor census and held-out tests, full Atlas integration, independent verification and deployment. This batch does not validate the complete roadmap or establish predictive benefit.
