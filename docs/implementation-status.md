# Implementation status ledger

This file tracks evidence-backed implementation progress against the 5,000-decision register. A subsystem is not marked complete merely because its requirements are documented.

## Current verified milestones

| Area | Status | Evidence / remaining work |
|---|---|---|
| Mersenne exponent catalogue (D0501–D0600) | Partial implementation | All Mersenne views now consume one sorted, duplicate-free 52-exponent snapshot with a source note and explicit live-register verification caveat. Tests validate ordering and primality of every exponent. Automated snapshot refresh and live GIMPS comparison remain outstanding. |\n| Mersenne integer addressing (D0401–D0500) | Partial | BigInt integer/ring/slot/face addressing is integrated as a separately testable production core. Regression tests compare it with ordinary addresses, cover exact ring boundaries, large values through p=65,536, bit-length estimates, and custom origins. Full-scale p=136,279,841 memory/performance and browser marker placement remain unverified. |
| Lucas–Lehmer engine (D0601–D0700) | Partial implementation | Exact BigInt recurrence runs in an isolated, cancellable Web Worker for p ≤ 5,000. It computes the final residue through modular remainder and independently repeats the recurrence using Mersenne bit-fold reduction; agreement is required before reporting a result. Progress, cancellation, validation, and explicit single-device proof caveats are implemented. Independent specialist reproduction and large-exponent handoff remain separate requirements. |
| Exact primality classification (D0701–D0800) | Partial implementation | Deterministic BigInt-backed Miller–Rabin is isolated from the page renderer for JavaScript safe integers; generated-range sieve remains the fast path. Tests cover large safe primes, strong pseudoprime composites, and unsafe input rejection. General arbitrary-precision primality remains out of scope. |\n| Ordinary-integer proof certificates (D1901–D2000) | Partial implementation | Pratt certificate generation and recursive verification are now a shared core. The verifier checks complete n−1 factorisation, recursively certified distinct factors, modular witnesses, and malformed/tampered records. The UI retains its 10-billion limit; independent implementation/hardware proof audit and broader certificate-format interoperability remain outstanding. |\n| Mathematical provenance and evidence (D1801–D1900) | Partial implementation | A versioned discovery-evidence normalizer distinguishes candidates, exact ordinary-integer classifications, local Lucas–Lehmer results, and certificate-verified records. Invalid exponents, malformed residues, incomplete iteration counts, and invalid attached certificates are rejected or kept as untested candidates. Independent Mersenne reproduction and external provenance ingestion remain outstanding. |\n| Composite factorisation and cofactors (D0801–D0900) | Partial implementation | Selected safe integers use deterministic 64-bit primality checks and bounded Pollard-rho splitting. Every complete result is reconstructed and every factor rechecked as prime; bounded failures remain explicitly unresolved. Tests cover prime powers, small composites, semiprimes above 10^8 and 10^12, and a large prime. Arbitrary-precision factorisation remains unsupported. |\n| Four-face geometry and slot mapping (D0201–D0300; D2001–D2100) | Partial implementation | A shared geometry core maps canonical ring/slot addresses to face and within-face coordinates, with a typed-array write path that avoids per-node object allocation. Tests compare every slot through ring 100 and verify all face boundaries. The canvas remains a projected 3D representation; projection and nearest-node picking now share tested core functions. WebGL mesh, real-browser pointer validation and full camera interaction acceptance remain outstanding. |\n| Modular arithmetic and sieve (D1101–D1300) | Partial implementation | Shared production core owns normalized modular reduction, wheel-30 filtering, bounded Eratosthenes sieve, residue signatures, canonical integer/ring/slot addressing, slot/value conversion, and positive-tier/residue-polynomial track arithmetic. Research scans and the residue-lab tool now call the shared formulas. Regression tests compare the sieve with the exact classifier through 10,000, exhaustively check wheel filtering through 5,000, round-trip every slot through ring 100, and verify multiple origins. Quadratic column start/slot arithmetic is now shared by the trail and deep-column research paths; tests sweep columns −500 through 500 and check the first valid tier and subsequent ring slots. A shared quadratic residue-profile engine now handles both single tracks and finite offset constellations, and the deep-column and residue-lab views use it. Tests compare roots and local factors against direct enumeration across multiple columns, moduli and offset sets. Broader overlay and conjecture-validation checks remain. |\n| Automated mathematical tests (D4701–D4800) | Partial | Node test suite covers address arithmetic, inline-script syntax, worker result cases, and the production primality core. Property-based expansion, browser integration, accessibility automation, and cross-browser testing remain outstanding. |
| Release governance (D4901–D5000) | Partial | Work remains on a feature branch and PR #1 remains draft. No merge to `main` has been performed. |

## Important limits

- A Lucas–Lehmer result from one browser worker is not an independent proof audit.
- A candidate absent from the embedded known-exponent snapshot is not thereby new, untested, or prime.
- The scale lens preserves an exact integer address but does not render every intervening pyramid tier.
- Syntax and arithmetic tests do not prove that the canvas marker, pointer hit-testing, mobile layout, or worker lifecycle behaves correctly in a real browser.
- The 150,000,000 exponent ceiling is a guardrail, not a claim that constructing a BigInt of that size is feasible on ordinary devices.

## Next implementation sequence

1. Run the expanded regression suite in GitHub Actions and fix any failures.
2. Add browser-level checks for worker progress, cancellation, error handling, Mersenne marker rendering, and mobile pointer interactions.
3. Complete the Mersenne proof/result evidence model before expanding the local exponent limit.
4. Implement the remaining mathematical subsystems in dependency order: exact primality classification, modular arithmetic/sieve contracts, quadratic track validation, factor/cofactor representation, and provenance.
5. Once the core acceptance gates are stable, execute a separate interface overhaul with its own decision record, information architecture, interaction specifications, accessibility requirements, and visual acceptance tests.

## Status vocabulary

- **Implemented:** code exists and its stated acceptance checks pass.
- **Partial:** some requirements are implemented; one or more material acceptance checks remain.
- **Designed:** requirements or architecture are documented but not implemented.
- **Blocked:** a dependency or external constraint prevents progress.
- **Deferred:** intentionally postponed with a recorded reason.

The 5,000 decision register remains an active backlog. This ledger deliberately avoids treating the existence of the register as completion of its requirements.
