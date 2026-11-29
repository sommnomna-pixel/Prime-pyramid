# Decision implementation tracker

This tracker maps every one of the 50 subsystems in the D0001–D5000 register to its current evidence-backed status. A status applies to the subsystem as a whole: **Partial** means useful code exists but one or more of its 100 decisions or acceptance gates remain; **Designed** means requirements are recorded but implementation is not yet materially started; **Deferred** means intentionally postponed until prerequisite work is stable.

| # | Subsystem / decision IDs | Status | Current evidence and next acceptance gate |
|---:|---|---|---|
| 1 | Integer identity and canonical values · D0001–D0100 | Partial | Safe-integer primality, address conversion and exact-value checks exist; complete boundary/property coverage and unified integer identity across all panels remain. |
| 2 | Pyramid ring arithmetic · D0101–D0200 | Partial | Canonical ring/index arithmetic is shared and tested; exhaustive boundary/property testing over large ranges remains. |
| 3 | Four-face slot geometry · D0201–D0300 | Partial | Four-face slot mapping and boundary tests through ring 100 pass; mesh and camera acceptance remain. |
| 4 | Origin and coordinate transforms · D0301–D0400 | Partial | Custom-origin address tests and shared projection exist; full origin migration and UI-state consistency remain. |
| 5 | Mersenne integer representation · D0401–D0500 | Partial | BigInt addressing, exact nodes and scale lens are implemented; maximum-exponent memory/performance is unbenchmarked. |
| 6 | Mersenne exponent catalogue · D0501–D0600 | Partial | Shared 52-entry snapshot checked against GIMPS on 2026-11-30; automated refresh and provenance history remain. |
| 7 | Lucas–Lehmer proof engine · D0601–D0700 | Partial | Cancellable worker through p=5,000 with dual reduction agreement; independent specialist reproduction and large-exponent handoff remain. |
| 8 | General primality classification · D0701–D0800 | Partial | Deterministic classification for safe integers and sieve fast path; arbitrary-precision proof strategy remains. |
| 9 | Composite factorisation and cofactors · D0801–D0900 | Partial | Bounded Pollard-rho with exact reconstruction and primality checks; arbitrary-precision factorisation remains unsupported. |
| 10 | Prime sieve and candidate filters · D0901–D1000 | Partial | Bounded sieve and wheel-30 filters are shared and regression-tested; broader candidate-filter correctness and profiling remain. |
| 11 | Quadratic tracks and polynomial sequences · D1001–D1100 | Partial | Shared polynomial and column-slot arithmetic plus direct tests exist; larger sequence and alignment validation remains. |
| 12 | Residue classes and modular arithmetic · D1101–D1200 | Partial | Normalized modular core and exact residue signatures are shared; complete residue-class catalogue and proofs remain. |
| 13 | Modular sieve visualisation · D1201–D1300 | Partial | Shared residue-profile engine drives track/constellation local factors; visual overlay correctness and interpretation tests remain. |
| 14 | Prime gaps and local neighbourhoods · D1301–D1400 | Partial | Selection graph computes previous/next primes and gaps; larger neighbourhood analysis and visual exploration remain. |
| 15 | Constellation and alignment discovery · D1401–D1500 | Partial | Offset-constellation residue profiles and an exact finite twin-prime/triplet enumerator now share tested cores; discovery catalogue, richer alignments, false-positive controls and independent validation remain. |
| 16 | Conjecture and hypothesis workbench · D1501–D1600 | Partial | Existing research panels and finite scans remain; formal hypothesis lifecycle, reproducibility and evidence gates need work. |
| 17 | Exact symbolic computation · D1601–D1700 | Partial | Symbolic Mersenne addressing and exact BigInt operations exist; wider symbolic expression engine remains. |
| 18 | Large-number formatting and notation · D1701–D1800 | Partial | BigInt labels, digit estimates and scale-lens disclosures exist; exact/approximate notation and accessibility audits remain. |
| 19 | Mathematical provenance and citations · D1801–D1900 | Partial | Versioned discovery evidence distinguishes candidate and verified states; source ingestion and provenance audit remain. |
| 20 | Independent verification and proof audit · D1901–D2000 | Partial | Pratt certificates are generated and recursively verified; independent implementations and specialist Mersenne proof audit remain. |
| 21 | 3D geometry and mesh generation · D2001–D2100 | Designed | Existing projected geometry remains; WebGL mesh architecture and geometry acceptance tests are deferred to the interface/3D phase. |
| 22 | Canvas rendering pipeline · D2101–D2200 | Partial | Typed-array geometry, draw hooks and Chromium smoke tests exist; render profiling, occlusion and visual regression remain. |
| 23 | Camera, projection and transforms · D2201–D2300 | Partial | Shared projection and keyboard camera controls exist; full transform model, touch gestures and cross-browser checks remain. |
| 24 | Selection, hit testing and picking · D2301–D2400 | Partial | Nearest-node picking is shared and validated with real Chromium pointer input; rotated-camera and dense-node edge cases remain. |
| 25 | Zoom, pan and rotation controls · D2401–D2500 | Partial | Zoom and keyboard rotation/reset work; pointer/touch gesture model and motion preferences remain. |
| 26 | Mersenne marker and scale lens · D2501–D2600 | Partial | Native marker, exact-node/scale-lens distinction, BigInt anchor cache and browser checks exist; maximum-exponent resource tests remain. |
| 27 | Number detail and inspector panels · D2601–D2700 | Partial | Existing inspector and Mersenne detail card show core facts; unified relationship inspector and accessibility audit remain. |
| 28 | Cross-highlighting and relationship graph · D2701–D2800 | Partial | Typed graph and 2D canvas highlights for track peers, factors, prime neighbours and Mersenne exponents; full graph UI and WebGL highlighting remain. |
| 29 | Navigation, search and address lookup · D2801–D2900 | Partial | Integer locator, search and symbolic address flows exist; full address grammar and navigation edge-case tests remain. |
| 30 | Timeline, history and saved explorations · D2901–D3000 | Partial | Local 500-entry history, keyboard back/forward and versioned JSON interchange pass browser tests; named sessions and multi-exploration timeline remain. |
| 31 | Web Worker computation runtime · D3001–D3100 | Partial | Lucas–Lehmer runs in a cancellable worker; worker pool, generic task protocol and broader worker isolation remain. |
| 32 | Long-running task scheduler · D3101–D3200 | Designed | No general scheduler yet; deferred until multiple independent background tasks exist. |
| 33 | Progress, cancellation and checkpoints · D3201–D3300 | Partial | Worker progress and cancellation are tested; resumable checkpoints and persistent job state remain. |
| 34 | Performance profiling and memory budgets · D3301–D3400 | Partial | Mersenne anchor caching avoids repeated large-BigInt allocations; measured device budgets and large-exponent benchmarks remain. |
| 35 | Caching and incremental recomputation · D3401–D3500 | Partial | Anchor cache and existing local caches exist; cache invalidation matrix and profiling remain. |
| 36 | Browser compatibility and resilience · D3501–D3600 | Partial | Chromium smoke suite passes; Firefox, WebKit, iOS Safari and reduced-capability testing remain. |
| 37 | Offline-first runtime and local storage · D3601–D3700 | Partial | Local selection history persists without server upload; offline asset audit, quota recovery and storage migration remain. |
| 38 | Import, export and interchange formats · D3701–D3800 | Partial | Versioned history JSON import/export is validated; discovery records, graph data and broader interchange schemas remain. |
| 39 | Reference data and snapshot updates · D3801–D3900 | Partial | GIMPS snapshot has source, checked date and provisional-rank caveat; automated refresh/diff and update review remain. |
| 40 | Schema evolution and migrations · D3901–D4000 | Partial | History interchange starts at schema v1; migration policy and compatibility tests for future schemas remain. |
| 41 | Accessibility and assistive technology · D4001–D4100 | Partial | Canvas labels, live regions and keyboard entry exist; screen-reader, contrast, focus and reduced-motion audits remain. |
| 42 | Keyboard and pointer interaction · D4101–D4200 | Partial | Keyboard controls, history shortcuts and Chromium pointer picking work; full keyboard traversal and touch/pen testing remain. |
| 43 | Responsive mobile and tablet layout · D4201–D4300 | Partial | Mobile-width Chromium canvas smoke test passes; real iOS/Android, tablet and orientation tests remain. |
| 44 | Visual design system and information hierarchy · D4301–D4400 | Deferred | Current UI is functional but not yet overhauled. A separate redesign decision record will follow completion of the mathematical and interaction acceptance gates. |
| 45 | Error messages and recovery flows · D4401–D4500 | Partial | Worker errors and invalid JSON imports report failures without corrupting history; consistent recovery patterns and fault-injection tests remain. |
| 46 | Settings, preferences and personalisation · D4501–D4600 | Partial | Existing local preferences and controls remain; unified settings schema and accessible preference management remain. |
| 47 | Privacy, security and local data boundaries · D4601–D4700 | Partial | Selection history stays local and JSON import is data-only; comprehensive storage, export and threat-model audit remains. |
| 48 | Automated unit and property testing · D4701–D4800 | Partial | Mathematical Node regression suite and Chromium smoke job pass; property-based generators, fuzzing and broader edge-case coverage remain. |
| 49 | Browser integration and end-to-end testing · D4801–D4900 | Partial | Playwright Chromium covers startup, Mersenne marker/scale lens, pointer selection, history interchange, worker lifecycle and mobile viewport; cross-browser and visual regression remain. |
| 50 | Release engineering, documentation and governance · D4901–D5000 | Partial | Evidence ledger, docs and draft PR #1 are maintained; release checklist, review and explicit merge approval remain. |

## Completion rule

No subsystem is complete until all 100 of its decisions have been traced to code, tests or an explicit justified deferral, and its acceptance criteria pass. The 5,000-item register is not considered complete merely because this tracker exists. Interface overhaul remains a later, separately specified phase.
