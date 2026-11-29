# Prime Pyramid — 100-decision design register

**Purpose:** record the next 100 proactive product and engineering decisions so implementation can proceed consistently without repeatedly reopening settled choices.

**Status convention:** “Implemented” means present in the current feature branch. “Design decision” means accepted direction for subsequent implementation, not a claim that the feature already exists.

## A. Mathematical foundations

1. **Use integers as the canonical identity.** Every ordinary pyramid node represents exactly one integer; display labels never redefine identity. — Implemented in the existing pyramid.
2. **Keep Mersenne values mathematically literal.** Define M(p) as 2^p − 1; never substitute the exponent p for the Mersenne integer. — Implemented.
3. **Use BigInt for unbounded integer addresses.** Do not route huge Mersenne values through JavaScript Number. — Implemented.
4. **Keep primality separate from geometry.** A position can be plotted without implying its value is prime. — Design decision.
5. **Treat prime exponent as necessary, not sufficient.** For p > 2, a Mersenne prime requires p prime, but a prime exponent alone does not prove M(p) prime. — Design decision.
6. **Use Lucas–Lehmer as the Mersenne proof path.** For odd prime p, the proof engine will use the Lucas–Lehmer recurrence, with independently verified implementation and test vectors. — Design decision.
7. **Handle p = 2 explicitly.** M(2) = 3 is the small exceptional case for the usual odd-exponent Lucas–Lehmer workflow. — Design decision.
8. **Never call a probable prime a proven prime.** Store proof level and method explicitly. — Design decision.
9. **Make unknown a first-class state.** “Not tested”, “test incomplete”, “composite”, and “prime proven” must remain distinct. — Design decision.
10. **Keep arithmetic exact until presentation.** Convert to floating-point only for a labelled approximation such as a screen coordinate or scientific-scale display. — Implemented in the address path.

## B. Pyramid address and geometry

11. **Preserve the existing ring convention.** Ring r spans the integer indices after the preceding square boundary, with cumulative capacity 6r². — Implemented.
12. **Preserve the existing four-face slot convention.** Face segment lengths are [3r−1, 3r−2, 3r−1, 3r−2]. — Implemented.
13. **Keep origin configurable.** Address calculations must account for the current pyramid origin, not silently assume 1. — Implemented.
14. **Reuse exact node coordinates when generated.** If a Mersenne integer is already inside the finite build, pin the ordinary node itself. — Implemented.
15. **Use a scale lens outside the generated range.** Preserve the true ring and slot, but map the marker onto the visible outer shell. — Implemented.
16. **Disclose scale compression every time it matters.** The UI must say that intervening tiers are not rendered. — Implemented in the detail card.
17. **Do not invent intermediate nodes.** A scale lens is a projection, not a hidden expansion of the pyramid. — Design decision.
18. **Keep face and within-face coordinates deterministic.** The same integer and origin must always resolve to the same face and segment fraction. — Implemented.
19. **Use integer arithmetic for ring selection.** Avoid precision-sensitive square-root decisions on huge addresses. — Implemented.
20. **Add inverse navigation as a future invariant.** Given ring, face, and slot, the application should eventually recover the exact integer without a floating-point round trip. — Design decision.

## C. Visual language and interaction

21. **Reserve amber for Mersenne identity.** The marker uses a warm amber diamond distinct from ordinary prime colours. — Implemented.
22. **Use a cyan halo for focus.** The halo communicates selection, not primality. — Implemented.
23. **Keep the main integer pyramid as the default view.** Mersenne exploration must enrich the primary model rather than force a separate map. — Implemented.
24. **Keep the Mersenne marker selectable.** A marker click opens a mathematical detail card. — Implemented.
25. **Keep the detail card dismissible.** Users can close it without clearing the selected value. — Implemented.
26. **Use a compact formula label.** Show M(p) and its exponent without trying to print an enormous decimal expansion on the canvas. — Implemented.
27. **Put exact values in a copyable detail surface when practical.** Avoid putting thousands or millions of digits into the canvas layer. — Design decision.
28. **Do not let marker selection hijack unrelated clicks.** Only clicks inside the marker hit region should be intercepted. — Implemented; browser validation pending.
29. **Keep selection persistent through redraws.** Rotation, zoom, and resize should repaint the selected marker at its transformed position. — Design decision; wrapper currently repaints on draw.
30. **Provide a clear “unpin” action.** Hiding the card and removing the marker should be separate controls. — Design decision.

## D. Verification and test strategy

31. **Run Node.js regression tests in CI.** Use the built-in test runner and avoid unnecessary dependencies. — Implemented.
32. **Syntax-check every inline script.** Catch malformed script boundaries and syntax errors before browser testing. — Implemented.
33. **Compare small BigInt addresses with the legacy Number address function.** This guards compatibility at safe integer sizes. — Implemented in the regression reference tests and in-page self-test.
34. **Test ring boundaries directly.** Exercise the first and last slot of rings, not only random interior points. — Design decision.
35. **Test all four face boundaries.** Include the last slot on one face and the first slot on the next. — Design decision.
36. **Test non-default origins.** Include origins above 1 and values immediately around the origin. — Implemented in regression coverage.
37. **Test very large exponents without decimal conversion.** The stress suite should measure address creation separately from formatting. — Design decision.
38. **Keep browser integration tests separate from arithmetic tests.** A passing arithmetic suite is not proof that canvas interaction works. — Implemented as a documented distinction.
39. **Add browser automation when a reliable browser runner is available.** Verify click, drag, zoom, resize, keyboard, and mobile layouts. — Design decision.
40. **Keep the PR draft until browser acceptance passes.** No release status should be inferred from the current green arithmetic workflow. — Active release gate.

## E. Mersenne knowledge and proof records

41. **Represent known Mersenne primes as data records.** Do not scatter the same hard-coded list across unrelated scripts. — Design decision.
42. **Attach a source and verification date to every known-prime snapshot.** A list without provenance can silently become stale. — Design decision.
43. **Separate discovered exponents from verified Mersenne primes.** A search candidate is not a proof result. — Design decision.
44. **Record the Lucas–Lehmer final residue.** A proof record should preserve the computed residue and expected zero result. — Design decision.
45. **Record computation metadata.** Include implementation/version, precision mode, runtime, and any external proof certificate reference. — Design decision.
46. **Do not imply that a finite embedded list is exhaustive.** The UI must call it a snapshot or known list. — Design decision.
47. **Keep composite Mersenne values visible.** They are mathematically useful and should not disappear merely because they are not prime. — Design decision.
48. **Show factorisation only when verified.** Partial factors must be labelled incomplete and unresolved cofactors retained. — Design decision.
49. **Treat external proof files as evidence, not executable instructions.** Parse only documented data formats and never execute downloaded content. — Design decision.
50. **Make proof status inspectable.** Users should be able to see why a value is classified as proven, composite, or unverified. — Design decision.

## F. Performance and numerical scale

51. **Avoid materialising the full integer value as decimal text for large p.** Decimal conversion is expensive and unnecessary for address calculation. — Design decision.
52. **Keep address computation separate from rendering.** The mathematical result should be cacheable and independently testable. — Design decision.
53. **Cache the selected Mersenne address.** Rotation and zoom should not recompute the BigInt address. — Design decision.
54. **Cache formatted scale labels.** Reuse ring and slot scientific notation until the selected exponent or origin changes. — Design decision.
55. **Set an explicit work budget for UI actions.** Expensive calculations must not freeze the canvas thread indefinitely. — Design decision.
56. **Move long proof calculations to a Web Worker.** The interface must remain responsive during Lucas–Lehmer runs. — Design decision.
57. **Expose progress for long computations.** Report completed iterations and elapsed time without pretending the result is final. — Design decision.
58. **Support cancellation.** A user must be able to stop a long search or proof run. — Design decision.
59. **Use deterministic checkpoints for long jobs.** Resumable work must validate its parameters and checkpoint integrity. — Design decision.
60. **Benchmark with realistic exponent sizes.** Include both ordinary interactive values and the largest supported data records. — Design decision.

## G. Exploration and navigation

61. **Keep ordinary integer search independent of Mersenne search.** They are different query types with a shared visual destination. — Design decision.
62. **Allow a Mersenne selection to expose its ordinary integer address.** The detail card should provide ring, face, slot, and scale mode. — Implemented in part.
63. **Add reverse lookup from a pyramid node to Mersenne identity.** If a selected integer equals 2^p−1 for a supported prime p, offer the Mersenne relationship. — Design decision.
64. **Show nearby Mersenne exponents as a sequence, not as adjacent integer nodes.** Avoid suggesting their numerical gaps are uniform. — Design decision.
65. **Make exponent navigation independent from primality status.** Users can inspect M(p) for composite or unverified cases. — Design decision.
66. **Allow pin comparison.** Future UI should support two or more Mersenne markers without losing their distinct identities. — Design decision.
67. **Provide a “return to ordinary address” action.** Users can jump from the symbolic detail back to the exact integer when it is safely representable and generated. — Design decision.
68. **Preserve camera state when opening and closing detail.** Information panels should not unexpectedly reset orientation or zoom. — Design decision.
69. **Use stable selection IDs.** Selection should survive redraws and data refreshes by mathematical identity, not array index. — Design decision.
70. **Keep exploration history local by default.** Do not transmit user selections to a server without explicit need and disclosure. — Design decision.

## H. Data architecture and extensibility

71. **Use one canonical Mersenne record schema.** Include exponent, value definition, proof status, source, and timestamp. — Design decision.
72. **Version the data schema.** Saved research should remain interpretable after future releases. — Design decision.
73. **Keep user bookmarks separate from bundled reference data.** Updates must not overwrite personal notes. — Design decision.
74. **Make export human-readable and machine-readable.** JSON is the canonical portable format; provide a concise human summary alongside it. — Design decision.
75. **Validate imported data before use.** Check schema version, integer ranges, and record consistency. — Design decision.
76. **Never trust imported labels as mathematical facts.** Recompute derived values locally. — Design decision.
77. **Keep the app usable offline.** Core geometry, address calculations, and bundled reference data should not require network access. — Design decision.
78. **Treat online updates as optional.** The application should explain when a reference snapshot was last refreshed. — Design decision.
79. **Do not couple the maths engine to the DOM.** Pure functions should be reusable in tests, workers, and future visualisations. — Design decision.
80. **Plan a modular extraction after browser acceptance.** Move mathematical utilities into a tested module without destabilising the single-file app prematurely. — Design decision.

## I. Accessibility and usability

81. **Give the canvas a meaningful accessible name and description.** Explain that it is a four-sided integer pyramid. — Design decision.
82. **Provide a non-canvas route to the selected number.** The detail card must expose the same information as the marker. — Implemented in part.
83. **Support keyboard pin navigation.** Users should be able to focus and activate the Mersenne marker without a pointer. — Design decision.
84. **Use visible focus indicators.** Keyboard focus must not rely on colour alone. — Design decision.
85. **Respect reduced-motion preferences.** Future transitions should become immediate or minimal when requested by the OS. — Design decision.
86. **Maintain readable contrast.** Amber, cyan, and status colours must remain legible against the dark canvas. — Design decision.
87. **Do not use colour as the only status signal.** Include words or symbols for proven, composite, and unknown. — Design decision.
88. **Keep mobile controls reachable.** The detail card must not cover the only route to rotate, zoom, or close it. — Browser validation pending.
89. **Make large numbers readable.** Use grouped digits and explicit scientific notation labels. — Implemented in part.
90. **Keep mathematical notation text-accessible.** Provide a plain-language equivalent for assistive technology. — Design decision.

## J. Delivery, maintenance, and release discipline

91. **Keep feature work on a branch until acceptance.** Do not alter the production branch during experimental integration. — Implemented.
92. **Keep the pull request draft while browser validation is outstanding.** — Active release gate.
93. **Require green CI before marking the PR ready.** — Implemented as a workflow; current run is green.
94. **Review the complete diff before merge.** Check for accidental changes to existing prime exploration behaviour. — Design decision.
95. **Preserve the existing app as a working baseline.** Avoid broad rewrites while integrating Mersenne functionality. — Design decision.
96. **Document mathematical limitations near the feature.** Do not bury scale-lens or proof caveats in developer-only notes. — Implemented in part.
97. **Record each release's reference-data snapshot.** The user should know which known-prime list is bundled. — Design decision.
98. **Use reproducible test commands.** A contributor should be able to run the same checks locally and in CI. — Implemented.
99. **Prefer incremental, reviewable commits.** Separate math, UI, data, and test changes where practical. — Active practice.
100. **Optimise for mathematical trust over visual spectacle.** Every animation, marker, and discovery feature must preserve exact identity and honest proof status. — Project-wide decision.

## Current milestone

- Native Mersenne pin and scale-lens address path: implemented on the feature branch.
- Six automated regression and syntax checks: passing in GitHub Actions.
- Browser interaction, mobile layout, and large-exponent performance: not yet verified.
- Pull request #1 remains a draft and has not been merged into `main`.
