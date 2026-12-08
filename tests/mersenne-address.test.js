import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';

function sqrtFloor(n) {
  if (n < 0n) throw new RangeError('negative square root');
  if (n < 2n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}
function ceilSqrt(n) {
  const s = sqrtFloor(n);
  return s * s === n ? s : s + 1n;
}
function mersenneAddress(p, origin = 1n) {
  const value = (1n << BigInt(p)) - 1n;
  const index = value - origin + 1n;
  if (index < 1n) return null;
  const ring = ceilSqrt((index + 5n) / 6n);
  const prior = ring - 1n;
  const slot = index - 6n * prior * prior;
  const count = 12n * ring - 6n;
  const startValue = origin + 6n * prior * prior + 1n;
  const face = Number(((value - 1n) % 4n + 4n) % 4n);
  const q = Number(((BigInt(face) - ((startValue - 1n) % 4n) + 4n) % 4n));
  const sideCounts = [0, 1, 2, 3].map(f => {
    const residue = Number((BigInt(f) - ((startValue - 1n) % 4n) + 4n) % 4n);
    return BigInt(residue) < count ? (count - 1n - BigInt(residue)) / 4n + 1n : 0n;
  });
  const offset = (slot - 1n - BigInt(q)) / 4n;
  return { value, ring, slot, count, face, offset, sideCounts };
}
function ordinaryAddress(n, origin = 1) {
  const index = n - origin + 1;
  if (index < 1) return null;
  let r = Math.max(1, Math.ceil(Math.sqrt(index / 6)));
  while (6 * r * r < index) r++;
  while (r > 1 && 6 * (r - 1) * (r - 1) >= index) r--;
  const start = 6 * (r - 1) * (r - 1) + 1;
  return { r, slot: index - start + 1 };
}

test('inline JavaScript in index.html parses cleanly', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(match => match[1]).filter(source => source.trim());
  assert.ok(scripts.length > 0, 'expected inline scripts');
  const dir = mkdtempSync(join(tmpdir(), 'prime-pyramid-syntax-'));
  try {
    scripts.forEach((source, index) => {
      const file = join(dir, `script-${index}.js`);
      writeFileSync(file, source);
      const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
      assert.equal(result.status, 0, `inline script ${index} failed syntax check:\n${result.stderr}`);
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('BigInt Mersenne addresses match the ordinary pyramid for small exponents', () => {
  for (let p = 2; p <= 52; p++) {
    const a = mersenneAddress(p);
    const ordinary = ordinaryAddress(Number(a.value));
    assert.equal(Number(a.ring), ordinary.r, `ring mismatch at p=${p}`);
    assert.equal(Number(a.slot), ordinary.slot, `slot mismatch at p=${p}`);
  }
});

test('ring and slot boundaries are exact for a broad range of exponents', () => {
  for (let p = 2; p <= 2048; p += 3) {
    const a = mersenneAddress(p);
    const first = 6n * (a.ring - 1n) ** 2n + 1n;
    const last = 6n * a.ring ** 2n;
    const index = a.value;
    assert.ok(index >= first && index <= last, `ring boundary at p=${p}`);
    assert.ok(a.slot >= 1n && a.slot <= a.count, `slot bounds at p=${p}`);
    assert.equal(a.count, a.sideCounts.reduce((sum, n) => sum + n, 0n));
  }
});

test('integer face labels cycle A-B-C-D, including balanced ring populations', () => {
  for (let n = 1; n <= 100; n++) assert.equal((n - 1) % 4, ['A','B','C','D'].indexOf(['A','B','C','D'][(n - 1) % 4]));
  for (let ring = 1; ring <= 100; ring++) {
    const start = 6n * BigInt(ring - 1) ** 2n + 1n, count = 12n * BigInt(ring) - 6n, totals = [0,0,0,0];
    for (let k = 0n; k < count; k++) totals[Number((start + k - 1n) % 4n)]++;
    assert.equal(totals.reduce((a,b)=>a+b,0), Number(count));
    assert.ok(Math.max(...totals)-Math.min(...totals)<=1);
  }
  for (let p = 2; p <= 512; p++) {
    const a = mersenneAddress(p);
    assert.equal(a.face, Number((a.value - 1n) % 4n));
    assert.ok(a.offset >= 0n && a.offset < a.sideCounts[a.face]);
  }
});

test('large exponents retain exact BigInt addresses without Number conversion', () => {
  for (const p of [4096, 16384, 65536]) {
    const a = mersenneAddress(p);
    assert.equal(a.value.toString(2).length, p);
    assert.ok(a.ring > 0n && a.slot > 0n && a.slot <= a.count);
  }
});

test('custom origins preserve the same integer-address convention', () => {
  for (const origin of [1n, 2n, 17n, 1000000n]) {
    const p = 20;
    const a = mersenneAddress(p, origin);
    const expectedIndex = a.value - origin + 1n;
    assert.equal(a.ring, ceilSqrt((expectedIndex + 5n) / 6n));
    assert.equal(a.slot, expectedIndex - 6n * (a.ring - 1n) ** 2n);
  }
});


test('isolated Lucas-Lehmer worker classifies known small Mersenne values exactly', async () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script type="text\/prime-pyramid-worker" id="lucasLehmerWorkerSource">([\s\S]*?)<\/script>/);
  assert.ok(match, 'expected embedded worker source for offline single-file operation');
  const source = match[1];
  for (const [exponent, expectedPrime] of [[2, true], [3, true], [5, true], [7, true], [11, false], [13, true], [17, true], [19, true], [23, false], [31, true]]) {
    const messages = [];
    const self = { postMessage: message => messages.push(message), onmessage: null };
    vm.runInNewContext(source, { self, setTimeout, Date, BigInt, Number, String });
    await self.onmessage({ data: { type: 'run', exponent } });
    const result = messages.find(message => message.type === 'result');
    assert.ok(result, `worker returned a result for p=${exponent}`);
    assert.equal(result.prime, expectedPrime, `Lucas-Lehmer classification at p=${exponent}`);
    assert.equal(result.iterations, exponent === 2 ? 0 : exponent - 2);
    assert.equal(result.finalResidue === '0', expectedPrime);
    assert.equal(result.independentFinalResidue, result.finalResidue);
    assert.equal(result.reductionCrossCheck, 'bit-fold');
  }
});

test('Lucas-Lehmer worker rejects unsupported exponents without attempting allocation', async () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script type="text\/prime-pyramid-worker" id="lucasLehmerWorkerSource">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const messages = [];
  const self = { postMessage: message => messages.push(message), onmessage: null };
  vm.runInNewContext(match[1], { self, setTimeout, Date, BigInt, Number, String });
  await self.onmessage({ data: { type: 'run', exponent: 5001 } });
  assert.equal(messages[0].type, 'error');
});


test('production deterministic primality core classifies safe integers exactly', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-classification-core">([\s\S]*?)<\/script>/);
  assert.ok(match, 'expected isolated production primality core');
  const window = {};
  vm.runInNewContext(match[1], { window, Number, BigInt, Object, String });
  const isPrime = n => window.ppPrimeClassificationCore.isPrime(n);
  for (const n of [2, 3, 5, 7, 97, 104729, 9007199254740881]) {
    assert.equal(isPrime(n), true, `prime classification for ${n}`);
  }
  for (const n of [0, 1, -7, 4, 9, 25, 341550071728321, 3215031751, 9007199254740991]) {
    assert.equal(isPrime(n), false, `composite classification for ${n}`);
  }
  assert.equal(isPrime(Number.MAX_SAFE_INTEGER + 1), false, 'unsafe integers are rejected');
  assert.equal(window.ppPrimeClassificationCore.algorithm, 'Deterministic Miller-Rabin');
});


test('production sieve exactly matches the production primality classifier', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const primeMatch = html.match(/<script id="prime-classification-core">([\s\S]*?)<\/script>/);
  const arithmeticMatch = html.match(/<script id="prime-arithmetic-core">([\s\S]*?)<\/script>/);
  assert.ok(primeMatch && arithmeticMatch, 'expected production math cores');
  const window = {};
  vm.runInNewContext(primeMatch[1], { window, Number, BigInt, Object, String });
  vm.runInNewContext(arithmeticMatch[1], { window, Number, BigInt, Object, String });
  const flags = window.ppArithmeticCore.sieve(10000);
  for (let n = 0; n <= 10000; n++) {
    assert.equal(Boolean(flags[n]), window.ppPrimeClassificationCore.isPrime(n), `sieve/classifier mismatch at n=${n}`);
  }
});

test('wheel-30 residues are complete and reject every multiple of 2, 3 or 5', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-arithmetic-core">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const window = {};
  vm.runInNewContext(match[1], { window, Number, BigInt, Object, String });
  const core = window.ppArithmeticCore;
  assert.deepEqual(Array.from(core.wheel30), [1, 7, 11, 13, 17, 19, 23, 29]);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  for (let n = 2; n <= 5000; n++) {
    const expected = n === 2 || n === 3 || n === 5 || gcd(n, 30) === 1;
    assert.equal(core.passesWheel30(n), expected, `wheel-30 filter at n=${n}`);
  }
});

test('quadratic track and residue primitives preserve exact integer arithmetic', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-arithmetic-core">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const window = {};
  vm.runInNewContext(match[1], { window, Number, BigInt, Object, String });
  const core = window.ppArithmeticCore;
  assert.deepEqual([1, 2, 3, 10].map(r => core.quadraticTrackValue(r, 27, 1)), [31, 43, 67, 571]);
  assert.equal(core.quadraticTrackValue(1, 27, 100), 130);
  assert.equal(core.quadraticPolynomialValue(0, 27, 1), 31);
  assert.equal(core.quadraticPolynomialValue(1, 27, 1), 31);
  for (const origin of [1, 7, 100]) {
    for (let number = origin; number < origin + 5000; number++) {
      const address = core.pyramidAddress(number, origin);
      const index = number - origin + 1;
      const expectedRing = Math.ceil(Math.sqrt(index / 6));
      assert.equal(address.r, expectedRing);
      assert.equal(address.slot, index - 6 * (expectedRing - 1) ** 2);
      assert.equal(core.pyramidValueAtSlot(address.r, address.slot, origin), number);
    }
  }
  for (let ring = 1; ring <= 100; ring++) {
    for (let slot = 1; slot <= 12 * ring - 6; slot++) {
      const index = core.pyramidIndexAtSlot(ring, slot);
      const number = core.pyramidValueAtSlot(ring, slot, 19);
      const address = core.pyramidAddress(number, 19);
      assert.equal(index, 6 * (ring - 1) ** 2 + slot);
      assert.equal(address.r, ring);
      assert.equal(address.slot, slot);
    }
  }
  for (let tier = 1; tier <= 100; tier++) {
    for (let column = -(6 * tier - 3); column <= 6 * tier - 4; column++) {
      const value = core.quadraticTrackValue(tier, column, 1);
      const index = value;
      const actualTier = Math.ceil(Math.sqrt(index / 6));
      const actualSlot = index - 6 * (actualTier - 1) ** 2;
      assert.equal(actualTier, tier, `quadratic track ring r=${tier}, c=${column}`);
      assert.equal(actualSlot, 6 * tier - 2 + column, `quadratic track slot r=${tier}, c=${column}`);
    }
  }
  assert.equal(core.mod(-1, 30), 29);
  for (let column = -500; column <= 500; column++) {
    const first = core.columnStart(column);
    assert.ok(core.columnSlot(first, column) !== null, `first valid tier for c=${column}`);
    if (first > 1) assert.equal(core.columnSlot(first - 1, column), null, `prior tier invalid for c=${column}`);
    for (let ring = first; ring <= first + 20; ring++) {
      const slot = core.columnSlot(ring, column);
      assert.ok(slot >= 1 && slot <= 12 * ring - 6);
      const value = core.pyramidValueAtSlot(ring, slot, 1);
      assert.equal(value, core.quadraticTrackValue(ring, column, 1));
    }
  }
  assert.throws(() => core.quadraticTrackValue(100000000, 27, 1), /safe-integer/);

  assert.equal(JSON.stringify(core.residueSignature(31, [6, 30, 210])), JSON.stringify([
    { modulus: 6, residue: 1 },
    { modulus: 30, residue: 1 },
    { modulus: 210, residue: 31 }
  ]));
  assert.throws(() => core.sieve(50000001), /sieve limit/);
  assert.throws(() => core.quadraticTrackValue(0, 27, 1), /quadratic track/);
});


test('production Pratt certificates verify recursively and reject tampering', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="pratt-certificate-core">([\s\S]*?)<\/script>/);
  assert.ok(match, 'expected production Pratt certificate core');
  const window = {};
  vm.runInNewContext(match[1], { window, Number, BigInt, Object, String, Map, Array });
  const core = window.ppPrattCore;
  assert.equal(JSON.stringify(core.factorFully(360n)), JSON.stringify([
    { prime: '2', power: 3 },
    { prime: '3', power: 2 },
    { prime: '5', power: 1 }
  ]));
  for (const prime of [2n, 3n, 5n, 7n, 13n, 97n, 1009n, 65537n]) {
    const certificate = core.buildPrattCertificate(prime);
    assert.equal(certificate.n, prime.toString());
    assert.equal(core.verifyPrattCertificate(certificate), true, `valid Pratt certificate for ${prime}`);
    const altered = JSON.parse(JSON.stringify(certificate));
    if (altered.factors.length) altered.factors[0].power += 1;
    else altered.n = '3';
    assert.equal(core.verifyPrattCertificate(altered), false, `tampered Pratt certificate for ${prime}`);
  }
  assert.throws(() => core.buildPrattCertificate(15n), /witness/);
  assert.equal(core.verifyPrattCertificate({ n: '97', factors: [], witnesses: [] }), false);
});


test('production factor core completely factors and verifies safe-integer composites', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-factor-core">([\s\S]*?)<\/script>/);
  assert.ok(match, 'expected production factor core');
  const window = {};
  vm.runInNewContext(match[1], { window, Number, BigInt, Object, String, Map, Array });
  const core = window.ppFactorCore;
  const cases = [
    [1n, []],
    [2n, [{ prime: '2', power: 1 }]],
    [360n, [{ prime: '2', power: 3 }, { prime: '3', power: 2 }, { prime: '5', power: 1 }]],
    [10007n * 10009n, [{ prime: '10007', power: 1 }, { prime: '10009', power: 1 }]],
    [1000003n * 1000033n, [{ prime: '1000003', power: 1 }, { prime: '1000033', power: 1 }]],
    [9999999967n, [{ prime: '9999999967', power: 1 }]]
  ];
  for (const [n, expected] of cases) {
    const result = core.factor(n);
    assert.equal(result.verified, true, `verified factorisation of ${n}`);
    assert.equal(JSON.stringify(result.factors), JSON.stringify(expected), `factorisation of ${n}`);
    assert.equal(BigInt(result.product), n);
  }
  assert.throws(() => core.factor(1n << 64n), /below 2\^64/);
});


test('discovery evidence schema separates candidates, local results and invalid records', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const primeMatch = html.match(/<script id="prime-classification-core">([\s\S]*?)<\/script>/);
  const prattMatch = html.match(/<script id="pratt-certificate-core">([\s\S]*?)<\/script>/);
  const evidenceMatch = html.match(/<script id="prime-evidence-core">([\s\S]*?)<\/script>/);
  assert.ok(primeMatch && prattMatch && evidenceMatch);
  const window = {};
  const context = { window, Number, BigInt, Object, String, Map, Array };
  vm.runInNewContext(primeMatch[1], context);
  vm.runInNewContext(prattMatch[1], context);
  vm.runInNewContext(evidenceMatch[1], context);
  const normalize = window.ppEvidenceCore.normalize;
  const integer = normalize({ family: 'integer', number: 97, method: 'test' });
  assert.equal(integer.mathematicalStatus, 'prime');
  assert.equal(integer.verificationState, 'deterministic-local-classification');
  assert.equal(normalize({ family: 'integer', number: 91 }), null);
  assert.equal(normalize({ family: 'integer', number: Number.MAX_SAFE_INTEGER + 1 }), null);
  const candidate = normalize({ family: 'Mersenne', exponent: 7 });
  assert.equal(candidate.mathematicalStatus, 'candidate');
  const prime = normalize({ family: 'Mersenne', exponent: 7, lucasLehmer: {
    iterations: 5, finalResidue: '0', independentFinalResidue: '0', reductionCrossCheck: 'bit-fold', modulusExpression: '2^7-1'
  } });
  assert.equal(prime.mathematicalStatus, 'prime');
  assert.equal(prime.verificationState, 'dual-reduction-single-worker-awaiting-independent-reproduction');
  const mismatch = normalize({ family: 'Mersenne', exponent: 7, lucasLehmer: { iterations: 5, finalResidue: '0', independentFinalResidue: '1', reductionCrossCheck: 'bit-fold', modulusExpression: '2^7-1' } });
  assert.equal(mismatch.mathematicalStatus, 'candidate');
  const composite = normalize({ family: 'Mersenne', exponent: 11, lucasLehmer: {
    iterations: 9, finalResidue: '1736', independentFinalResidue: '1736', reductionCrossCheck: 'bit-fold', modulusExpression: '2^11-1'
  } });
  assert.equal(composite.mathematicalStatus, 'composite');
  const malformed = normalize({ family: 'Mersenne', exponent: 7, lucasLehmer: {
    iterations: 5, finalResidue: '999999', independentFinalResidue: '999999', reductionCrossCheck: 'bit-fold', modulusExpression: '2^7-1'
  } });
  assert.equal(malformed.mathematicalStatus, 'candidate');
  assert.equal(normalize({ family: 'Mersenne', exponent: 9 }), null);
  assert.equal(normalize({ family: 'other', number: 97 }), null);
});


test('production geometry maps every ring slot to one face and stable coordinates', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-geometry-core">([\s\S]*?)<\/script>/);
  assert.ok(match, 'expected production four-face geometry core');
  const window = {};
  vm.runInNewContext(match[1], { window, Number, Math, Object, String, Array });
  const core = window.ppGeometryCore;
  const x = new Float64Array(1), y = new Float64Array(1), z = new Float64Array(1);
  for (let ring = 1; ring <= 100; ring++) {
    const count = 12 * ring - 6, start = 6 * (ring - 1) * (ring - 1) + 1;
    for (let slot = 1; slot <= count; slot++) {
      const address = core.slotAddress(ring, slot), value = start + slot - 1;
      const residue = (slot - 1) % 4, offset = Math.floor((slot - 1) / 4);
      const sideCount = Math.floor((count - 1 - residue) / 4) + 1;
      assert.equal(address.face, (value - 1) % 4);
      assert.equal(address.offset, offset);
      assert.equal(address.sideCount, sideCount);
      assert.ok(address.u > 0 && address.u < 1);
      const expected = core.facePoint(address.face, 0.37, address.u);
      core.writeSlotPoint(ring, slot, 0.37, x, y, z, 0);
      assert.ok(Math.abs(x[0] - expected.x) < 1e-12);
      assert.ok(Math.abs(y[0] - expected.y) < 1e-12);
      assert.ok(Math.abs(z[0] - expected.z) < 1e-12);
      const apexPoint = core.facePoint(address.face, 0, address.u);
      assert.deepEqual([apexPoint.x, apexPoint.y, apexPoint.z], [0, -1.25, 0]);
      const basePoint = core.facePoint(address.face, 1, address.u);
      assert.equal(basePoint.y, 1);
    }
  }
  assert.throws(() => core.slotAddress(2, 19), /ring\/slot/);
  assert.throws(() => core.facePoint(4, 0.5, 0.5), /face coordinate/);
  assert.equal(core.slotAddressPacked(3, 1), core.slotAddress(3, 1).face + core.slotAddress(3, 1).u);
  const projected = core.projectPoint(
    { x: 0, y: 0, z: 0 }, { x: 0, y: -1.25, z: 0 }, 0, 0, 1, 0, 1120, 1140
  );
  assert.ok(Math.abs(projected.x - 560) < 1e-12);
  assert.ok(Math.abs(projected.y - (570 + 1.25 * 275 / 1.75)) < 1e-12);
  assert.ok(Number.isFinite(projected.z));
  const sx = new Float32Array([10, 30]), sy = new Float32Array([20, 40]);
  const indices = new Int32Array([0, 5]);
  assert.equal(core.pickNearest(11, 21, sx, sy, indices, 2, 100, 25), 100);
  assert.equal(core.pickNearest(30, 40, sx, sy, indices, 2, 100, 25), 105);
  assert.equal(core.pickNearest(55, 40, sx, sy, indices, 2, 100, 25), null);
  assert.equal(core.pickNearest(0, 0, sx, sy, indices, 0, 100, 25), null);
});


test('production Mersenne address core matches ordinary addresses and exact BigInt boundaries', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-mersenne-address-core">([\s\S]*?)<\/script>/);
  assert.ok(match, 'expected production Mersenne address core');
  const window = {};
  vm.runInNewContext(match[1], { window, Number, BigInt, Math, Object, String });
  const core = window.ppMersenneAddressCore;
  for (let p = 2; p <= 52; p++) {
    const a = core.address(p, 1n);
    const ordinary = ordinaryAddress(Number(a.value));
    assert.equal(Number(a.ring), ordinary.r, `production ring at p=${p}`);
    assert.equal(Number(a.slot), ordinary.slot, `production slot at p=${p}`);
  }
  for (const p of [2, 3, 5, 7, 13, 17, 31, 61, 127, 521, 2048, 4096, 16384, 65536]) {
    const a = core.address(p, 1n);
    assert.equal(a.value.toString(2).length, p);
    const index = a.value;
    const first = 6n * (a.ring - 1n) ** 2n + 1n;
    const last = 6n * a.ring ** 2n;
    assert.ok(index >= first && index <= last, `exact ring boundary p=${p}`);
    assert.ok(a.slot >= 1n && a.slot <= a.count);
    assert.ok(a.face >= 0 && a.face < 4);
    assert.equal(a.face, Number((a.value - 1n) % 4n), 'face is determined by the exact integer');
    assert.ok(a.u >= 0 && a.u <= 1);
  }
  for (const origin of [1n, 2n, 17n, 1000000n]) {
    const a = core.address(20, origin);
    assert.equal(a.index, a.value - origin + 1n);
    assert.equal(a.slot, a.index - 6n * (a.ring - 1n) ** 2n);
  }
  assert.equal(core.address(2, 4n), null);
  assert.equal(core.address(1, 1n), null);
  assert.equal(core.address(150000001, 1n), null);
  for (const n of [1n, 2n, 3n, 7n, 31n, 1024n, (1n << 65536n) - 1n]) {
    const bits = n.toString(2).length;
    assert.equal(core.bitLength(n, Math.max(1, bits - 1)), bits);
    assert.equal(core.bitLength(n, bits + 1), bits);
  }
});


test('all Mersenne views share one sorted 52-entry exponent snapshot', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const catalogueMatch = html.match(/<script id="mersenne-catalogue-core">([\s\S]*?)<\/script>/);
  const primeMatch = html.match(/<script id="prime-classification-core">([\s\S]*?)<\/script>/);
  assert.ok(catalogueMatch && primeMatch);
  const window = {};
  const context = { window, Number, BigInt, Object, String, Set, Array };
  vm.runInNewContext(primeMatch[1], context);
  vm.runInNewContext(catalogueMatch[1], context);
  const catalogue = window.ppMersenneCatalogue;
  assert.equal(catalogue.count, 52);
  assert.equal(catalogue.exponents.length, 52);
  assert.equal(catalogue.exponents[0], 2);
  assert.equal(catalogue.exponents.at(-1), 136279841);
  assert.equal(new Set(catalogue.exponents).size, 52);
  for (let i = 1; i < catalogue.exponents.length; i++) {
    assert.ok(catalogue.exponents[i] > catalogue.exponents[i - 1], 'catalogue is strictly ascending');
  }
  for (const exponent of catalogue.exponents) {
    assert.equal(window.ppPrimeClassificationCore.isPrime(exponent), true, `prime exponent ${exponent}`);
    assert.equal(catalogue.set.has(exponent), true);
  }
  assert.equal(catalogue.set.has(999), false);
  assert.match(catalogue.snapshotNote, /recheck the live register/);
  assert.equal(catalogue.snapshotCheckedOn, '2026-11-30');
  assert.equal(catalogue.lastKnownExponent, 136279841);
  assert.equal(catalogue.lastKnownDecimalDigits, 41024320);
  assert.match(catalogue.rankingNote, /provisional ranking/);
});


test('quadratic residue profiles exactly model single tracks and offset constellations', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-arithmetic-core">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const window = {};
  vm.runInNewContext(match[1], { window, Number, BigInt, Object, String, Set, Math, Array });
  const core = window.ppArithmeticCore;
  const moduli = [2, 3, 5, 7, 11, 13];
  for (let column = -12; column <= 12; column++) {
    const profile = core.quadraticResidueProfile(column, 1, moduli, [0]);
    let product = 1;
    for (const record of profile.records) {
      const expectedRoots = [];
      for (let r = 0; r < record.modulus; r++) {
        const value = 6 * r * (r - 1) + 4 + column;
        if (((value % record.modulus) + record.modulus) % record.modulus === 0) expectedRoots.push(r);
      }
      assert.equal(JSON.stringify(record.roots), JSON.stringify(expectedRoots));
      assert.ok(Math.abs(record.localFactor - (1 - expectedRoots.length / record.modulus) / (1 - 1 / record.modulus)) < 1e-12);
      product *= record.localFactor;
    }
    assert.ok(Math.abs(profile.singularProduct - product) < 1e-12);
  }
  const offsets = [0, 2, 6];
  const constellation = core.quadraticResidueProfile(1, 1, moduli, offsets);
  for (const record of constellation.records) {
    const expected = [];
    for (let r = 0; r < record.modulus; r++) {
      if (offsets.some(d => core.mod(core.quadraticPolynomialValue(r, 1 + d, 1), record.modulus) === 0)) expected.push(r);
    }
    assert.equal(JSON.stringify(record.roots), JSON.stringify(expected));
    assert.equal(record.allowed, record.modulus - expected.length);
  }
  assert.equal(core.quadraticResidueProfile(0, 1, [2], [0]).admissible, false);
  assert.equal(core.quadraticResidueProfile(1, 1, [2], [0]).admissible, true);
  assert.throws(() => core.quadraticResidueProfile(0, 1, [2], [0, 0]), /unique/);
});


test('relationship graph links a selection to its track, prime neighbours, factors and Mersenne form', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = ['mersenne-catalogue-core', 'prime-classification-core', 'prime-arithmetic-core', 'prime-factor-core', 'prime-relationship-core'];
  const window = {};
  const context = { window, Number, BigInt, Math, Object, String, Set, Map, Array };
  for (const id of ids) {
    const match = [...html.matchAll(/<script id="([^"]+)">([\s\S]*?)<\/script>/g)].find(m => m[1] === id);
    assert.ok(match, `expected ${id}`);
    vm.runInNewContext(match[2], context);
  }
  const core = window.ppRelationshipCore;
  const result = core.analyze(31, 1, 2);
  assert.equal(result.selected.prime, true);
  assert.equal(result.column, -9);
  assert.equal(JSON.stringify(result.track.map(x => x.value)), JSON.stringify([7, 31, 67, 115]));
  assert.equal(JSON.stringify(result.primeNeighbors), JSON.stringify({ previous: 29, next: 37, gap: 8 }));
  assert.equal(JSON.stringify(result.factorization.factors), JSON.stringify([{ prime: '31', power: 1 }]));
  assert.equal(JSON.stringify(result.mersenne), JSON.stringify({ exponent: 5, expression: '2^5-1', isKnown: true }));
  assert.ok(result.edges.some(x => x.kind === 'same-quadratic-track'));
  assert.ok(result.edges.some(x => x.kind === 'prime-factor'));
  assert.ok(result.edges.some(x => x.kind === 'previous-prime'));
  assert.ok(result.edges.some(x => x.kind === 'next-prime'));
  const composite = core.analyze(12, 1, 1);
  assert.equal(composite.selected.prime, false);
  assert.equal(JSON.stringify(composite.factorization.factors), JSON.stringify([
    { prime: '2', power: 2 }, { prime: '3', power: 1 }
  ]));
  assert.equal(composite.mersenne, null);
  assert.equal(core.analyze(31, 1, 2, 1).primeNeighbors.next, null);
  assert.equal(core.analyze(99, 100), null);
});


test('pyramid canvas exposes keyboard controls and accessible selection announcements', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const canvas = html.match(/<canvas id="pyramid"[^>]*>/);
  assert.ok(canvas);
  assert.match(canvas[0], /tabindex="0"/);
  assert.match(canvas[0], /role="application"/);
  assert.match(canvas[0], /aria-keyshortcuts=/);
  assert.match(canvas[0], /Alt\+ArrowLeft Alt\+ArrowRight/);
  assert.match(canvas[0], /Page Up and Page Down/);
  assert.match(html, /case 'ArrowLeft'/);
  assert.match(html, /case 'PageUp'/);
  assert.match(html, /case 'PageDown'/);
  assert.match(html, /case 'Home'/);
  assert.match(html, /setAttribute\('aria-live','polite'\)/);
});


test('selection history is bounded, persistent-state friendly and truncates forward branches', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-history-core">([\s\S]*?)<\/script>/);
  assert.ok(match, 'expected selection history core');
  const window = {};
  vm.runInNewContext(match[1], { window, Number, Object, Array, Math });
  const core = window.ppHistoryCore;
  let state = core.empty();
  state = core.append(state, 10);
  state = core.append(state, 20);
  state = core.append(state, 30);
  const back = core.move(state, -1);
  assert.equal(back.value, 20);
  state = core.append(back, 25);
  assert.equal(JSON.stringify(state.items), JSON.stringify([10, 20, 25]));
  assert.equal(core.move(state, 1), null);
  state = core.append(state, 25);
  assert.equal(JSON.stringify(state.items), JSON.stringify([10, 20, 25]));
  state = core.from([1, 2, -1, 3.5, Number.MAX_SAFE_INTEGER + 1, 4], 3);
  assert.equal(JSON.stringify(state.items), JSON.stringify([1, 2, 4]));
  assert.throws(() => core.append(state, 0), /positive safe integer/);
  assert.throws(() => core.append(state, 1.5), /positive safe integer/);
});


test('selection history JSON interchange is versioned, bounded and strictly validated', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-history-core">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const window = {};
  vm.runInNewContext(match[1], { window, Number, Object, Array, Math, JSON, TypeError });
  const core = window.ppHistoryCore;
  const state = { items: [1, 31, 31, 127], index: 3 };
  const exported = JSON.parse(core.serialize(state));
  assert.equal(exported.schema, 'prime-pyramid.selection-history');
  assert.equal(exported.version, 1);
  assert.equal(JSON.stringify(exported.items), JSON.stringify([1, 31, 31, 127]));
  const imported = core.parse(JSON.stringify(exported), 3);
  assert.equal(JSON.stringify(imported.items), JSON.stringify([31, 31, 127]));
  assert.equal(imported.index, 2);
  assert.throws(() => core.parse({ schema: 'other', version: 1, items: [1] }), /unsupported/);
  assert.throws(() => core.parse({ schema: 'prime-pyramid.selection-history', version: 2, items: [1] }), /unsupported/);
  assert.throws(() => core.parse({ schema: 'prime-pyramid.selection-history', version: 1, items: [1, -2] }), /invalid/);
  assert.throws(() => core.parse({ schema: 'prime-pyramid.selection-history', version: 1, items: Array(10001).fill(1) }), /excessive/);
});


test('constellation core enumerates only supplied twin pairs and prime triplet patterns', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-constellation-core">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const window = {};
  vm.runInNewContext(match[1], { window, Number, Object, Array, Set, Math, TypeError });
  const core = window.ppConstellationCore;
  const primes = [3, 5, 7, 11, 13, 17, 19, 23, 31, 5, 7];
  const edges = core.enumerate(primes, 1, 40);
  const pairs = edges.filter(edge => edge.kind === 'twin').map(edge => [edge.a, edge.b]);
  const a = edges.filter(edge => edge.kind === 'tripletA').map(edge => [edge.a, edge.b, edge.c]);
  const b = edges.filter(edge => edge.kind === 'tripletB').map(edge => [edge.a, edge.b, edge.c]);
  assert.equal(JSON.stringify(pairs), JSON.stringify([[3, 5], [5, 7], [11, 13], [17, 19]]));
  assert.equal(JSON.stringify(a), JSON.stringify([[5, 7, 11], [11, 13, 17], [17, 19, 23]]));
  assert.equal(JSON.stringify(b), JSON.stringify([[7, 11, 13], [13, 17, 19]]));
  assert.equal(core.classify([5], primes), 'prime triplet (+2, +6)');
  assert.equal(core.classify([7], primes), 'prime triplet (+4, +6)');
  assert.equal(core.classify([5, 7], primes), 'prime triplets (both patterns)');
  assert.equal(core.classify([3], primes), 'twin-prime pair');
  assert.equal(core.classify([31], primes), null);
  assert.equal(JSON.stringify(core.enumerate([5, 7, 11], 1, 10)), JSON.stringify([{ a: 5, b: 7, kind: 'twin' }]));
  assert.throws(() => core.enumerate([2, 3.5], 1, 20), /positive safe integers/);
});


test('large Mersenne exponents retain exact BigInt address invariants at one million bits', { timeout: 30000 }, () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const match = html.match(/<script id="prime-mersenne-address-core">([\s\S]*?)<\/script>/);
  assert.ok(match);
  const window = {};
  vm.runInNewContext(match[1], { window, Number, BigInt, Math, Object, RangeError });
  const start = performance.now();
  const address = window.ppMersenneAddressCore.address(1000000, 1n);
  const elapsed = performance.now() - start;
  assert.ok(address);
  assert.equal(address.p, 1000000);
  assert.equal(address.exact, false);
  assert.equal(address.index, address.value);
  assert.ok(address.ring > 0n);
  assert.ok(address.slot >= 1n && address.slot <= address.count);
  assert.equal(address.count, 12n * address.ring - 6n);
  assert.ok(elapsed < 15000, `one-million-bit address took ${elapsed.toFixed(0)} ms`);
});




test('continuous exponent trail samples bounded exact-address exponent anchors without primality claims', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const tag = '<script id="ppx-continuous-trail-v1">';
  const from = html.indexOf(tag);
  assert.notEqual(from, -1, 'continuous trail implementation must be present');
  const to = html.indexOf('</script>', from);
  const script = html.slice(from + tag.length, to);
  assert.match(script, /sampled exponent-space path/);
  assert.match(script, /100000/);
  const fnStart = script.indexOf('function sampleExponents');
  const fnEnd = script.indexOf("\n $('ppxTrailBuild')", fnStart);
  assert.ok(fnStart >= 0 && fnEnd > fnStart, 'bounded sampler must be testable');
  const source = script.slice(fnStart, fnEnd).trim();
  const context = { Number, Math, Error };
  vm.runInNewContext(source + '\nthis.sampleExponents=sampleExponents;', context);
  const sample = context.sampleExponents;
  const values = sample(17, 1000, 24);
  assert.equal(values[0], 17);
  assert.equal(values.at(-1), 1000);
  assert.ok(values.length <= 24);
  assert.ok(values.every((p, i) => Number.isSafeInteger(p) && p >= 2 && (!i || p > values[i - 1])));
  const reversed = Array.from(sample(1000, 17, 24)); assert.equal(reversed[0], 17); assert.equal(reversed.at(-1), 1000); assert.equal(reversed.length, values.length);
  assert.throws(() => sample(1, 100, 24), /between 2 and 100,000/);
  assert.throws(() => sample(2, 100001, 24), /between 2 and 100,000/);
});


test('continuous trail renderer binds its own pyramid canvas', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const tag = '<script id="ppx-continuous-trail-v1">';
  const from = html.indexOf(tag);
  assert.notEqual(from, -1);
  const to = html.indexOf('</script>', from);
  const script = html.slice(from + tag.length, to);
  assert.match(script, /canvas=\$\('pyramid'\)/);
  assert.match(script, /canvas\.getContext\('2d'\)/);
});
