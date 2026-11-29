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
