# Prime Pyramid — 5,000-decision register

This register expands the original 100-decision design register into **5,000 explicit subsystem decisions**. It is a design and acceptance backlog, not a feature-completion claim. Each item has a stable ID from D0001 to D5000.

## Progress\n\n- [Implementation progress across all 50 subsystems](progress.md)\n\n## Parts

- [Part 1: decisions 1–1000](part-01.md)
- [Part 2: decisions 1001–2000](part-02.md)
- [Part 3: decisions 2001–3000](part-03.md)
- [Part 4: decisions 3001–4000](part-04.md)
- [Part 5: decisions 4001–5000](part-05.md)

## Structure

- 50 subsystems spanning mathematics, geometry, Mersenne proofs, discovery, rendering, interaction, performance, storage, accessibility, testing, and release governance.
- 100 cross-cutting design rules applied independently to each subsystem.
- 5,000 unique, sequentially numbered decision records.
- All entries are requirements or design commitments; none should be treated as implemented without a corresponding code change and passing test.

## Governance

1. Convert a decision into an implementation task only when its dependency and acceptance test are clear.
2. Mark implementation status in issues or code reviews rather than changing the decision's original wording.
3. Where two decisions conflict, mathematical correctness, data integrity, privacy, and accessibility take precedence over convenience or visual effect.
4. When a decision is superseded, preserve its ID and record the replacement rationale.
5. The current Mersenne integration remains a draft pull request until browser-level acceptance is complete.

## Subsystem map

1. Integer identity and canonical values — decisions D0001–D0100
2. Pyramid ring arithmetic — decisions D0101–D0200
3. Four-face slot geometry — decisions D0201–D0300
4. Origin and coordinate transforms — decisions D0301–D0400
5. Mersenne integer representation — decisions D0401–D0500
6. Mersenne exponent catalogue — decisions D0501–D0600
7. Lucas–Lehmer proof engine — decisions D0601–D0700
8. General primality classification — decisions D0701–D0800
9. Composite factorisation and cofactors — decisions D0801–D0900
10. Prime sieve and candidate filters — decisions D0901–D1000
11. Quadratic tracks and polynomial sequences — decisions D1001–D1100
12. Residue classes and modular arithmetic — decisions D1101–D1200
13. Modular sieve visualisation — decisions D1201–D1300
14. Prime gaps and local neighbourhoods — decisions D1301–D1400
15. Constellation and alignment discovery — decisions D1401–D1500
16. Conjecture and hypothesis workbench — decisions D1501–D1600
17. Exact symbolic computation — decisions D1601–D1700
18. Large-number formatting and notation — decisions D1701–D1800
19. Mathematical provenance and citations — decisions D1801–D1900
20. Independent verification and proof audit — decisions D1901–D2000
21. 3D geometry and mesh generation — decisions D2001–D2100
22. Canvas rendering pipeline — decisions D2101–D2200
23. Camera, projection and transforms — decisions D2201–D2300
24. Selection, hit testing and picking — decisions D2301–D2400
25. Zoom, pan and rotation controls — decisions D2401–D2500
26. Mersenne marker and scale lens — decisions D2501–D2600
27. Number detail and inspector panels — decisions D2601–D2700
28. Cross-highlighting and relationship graph — decisions D2701–D2800
29. Navigation, search and address lookup — decisions D2801–D2900
30. Timeline, history and saved explorations — decisions D2901–D3000
31. Web Worker computation runtime — decisions D3001–D3100
32. Long-running task scheduler — decisions D3101–D3200
33. Progress, cancellation and checkpoints — decisions D3201–D3300
34. Performance profiling and memory budgets — decisions D3301–D3400
35. Caching and incremental recomputation — decisions D3401–D3500
36. Browser compatibility and resilience — decisions D3501–D3600
37. Offline-first runtime and local storage — decisions D3601–D3700
38. Import, export and interchange formats — decisions D3701–D3800
39. Reference data and snapshot updates — decisions D3801–D3900
40. Schema evolution and migrations — decisions D3901–D4000
41. Accessibility and assistive technology — decisions D4001–D4100
42. Keyboard and pointer interaction — decisions D4101–D4200
43. Responsive mobile and tablet layout — decisions D4201–D4300
44. Visual design system and information hierarchy — decisions D4301–D4400
45. Error messages and recovery flows — decisions D4401–D4500
46. Settings, preferences and personalisation — decisions D4501–D4600
47. Privacy, security and local data boundaries — decisions D4601–D4700
48. Automated unit and property testing — decisions D4701–D4800
49. Browser integration and end-to-end testing — decisions D4801–D4900
50. Release engineering, documentation and governance — decisions D4901–D5000
