import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const html = await readFile(new URL('../index.html', import.meta.url));
const server = createServer((request, response) => {
  if (request.url === '/' || request.url === '/index.html') {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(html);
  } else {
    response.writeHead(404);
    response.end('Not found');
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(`http://127.0.0.1:${address.port}/`, { waitUntil: 'load' });
  const boot = await page.evaluate(() => ({
    pyramidApi: !!window.ppPyramidAPI,
    nativeSelfTest: typeof window.ppMersenneNativeSelfTest,
    nativeAddress: typeof window.ppMersenneNativeAddress
  }));
  assert.equal(boot.pyramidApi, true, `pyramid API unavailable: ${JSON.stringify(boot)}; page errors: ${pageErrors.join(' | ')}`);
  assert.equal(boot.nativeSelfTest, 'function', `native Mersenne layer unavailable: ${JSON.stringify(boot)}; page errors: ${pageErrors.join(' | ')}`);
  const native = await page.evaluate(() => window.ppMersenneNativeSelfTest());
  assert.equal(native.passed, native.total, 'native Mersenne address self-test');
  assert.equal(native.total, 12);
  const markerAddress = await page.evaluate(() => window.ppMersenneNativeAddress(31));
  assert.equal(markerAddress.face, 3);
  await page.evaluate(() => {
    document.querySelectorAll('details').forEach(element => { element.open = true; });
    document.getElementById('symbolicMersenneExponent').value = '5';
    document.getElementById('symbolicMersenneVisual').click();
  });
  await page.locator('#nativeMersenneCard').waitFor({ state: 'visible' });
  assert.match(await page.locator('#nativeMersenneCard').textContent(), /MERSENNE/);
  assert.match(await page.locator('#nativeMersenneCard').textContent(), /Exact ordinary-integer node/);
  await page.evaluate(() => {
    document.getElementById('symbolicMersenneExponent').value = '13';
    document.getElementById('symbolicMersenneVisual').click();
  });
  await page.waitForFunction(
    () => document.getElementById('nativeMersenneCard').textContent.includes('Scale-lens placement')
  );
  const cache = await page.evaluate(() => {
    const before = window.ppMersenneNativeCacheInfo().builds;
    for (let i = 0; i < 10; i++) window.ppPyramidAPI.draw();
    return { before, after: window.ppMersenneNativeCacheInfo().builds, info: window.ppMersenneNativeCacheInfo() };
  });
  assert.equal(cache.after, cache.before, 'repeated redraws must reuse the exact Mersenne BigInt anchor');

  const location = await page.evaluate(() => window.ppLocateIntegerWindow(31));
  assert.equal(location.ok, true, 'ordinary integer locator');
  const pointer = await page.evaluate(() => {
    window.ppMersenneVisual = null;
    const card = document.getElementById('nativeMersenneCard');
    if (card) card.hidden = true;
    window.ppPyramidAPI.setZoom(6);
    window.ppPyramidAPI.selectInteger(32);
    const canvas = document.getElementById('pyramid');
    const rect = canvas.getBoundingClientRect();
    for (let value = window.ppPyramidAPI.origin; value < window.ppPyramidAPI.maxN; value++) {
      if (value === 32) continue;
      const point = window.ppPyramidAPI.getScreenPoint(value);
      if (!point || window.ppPyramidAPI.getHitMargin(value) < 4 || point.x < 0 || point.y < 0 || point.x > canvas.width || point.y > canvas.height) continue;
      const x = rect.left + point.x * rect.width / canvas.width;
      const y = rect.top + point.y * rect.height / canvas.height;
      const target = document.elementFromPoint(x, y);
      if (target === canvas && window.ppPyramidAPI.pickNearestCanvas(point.x, point.y) === value) {
        return { value, x, y, point, margin: window.ppPyramidAPI.getHitMargin(value), selected: window.ppPyramidAPI.selected, targetTag: target.tagName };
      }
    }
    throw new Error('No unobstructed rendered integer position was available for pointer testing');
  });
  assert.equal(pointer.selected, 32);
  assert.equal(pointer.targetTag, 'CANVAS');
  await page.mouse.click(pointer.x, pointer.y);
  await page.waitForTimeout(100);
  const clickDebug = await page.evaluate(() => ({ selected: window.ppPyramidAPI.selected, last: window.ppPyramidAPI.lastCanvasClick }));
  assert.equal(clickDebug.selected, pointer.value, `canvas click did not select the intended integer: ${JSON.stringify({ pointer, clickDebug })}`);
  const graph = await page.evaluate(() => window.ppPyramidAPI.selectionRelationships);
  assert.equal(graph.selected.value, pointer.value);
  assert.ok(graph.edges.some(edge => edge.kind === 'same-quadratic-track'));
  await page.locator('#pyramid').focus();
  await page.keyboard.press('PageDown');
  await page.waitForFunction(value => document.getElementById('selectedCornerValue').textContent.replace(/,/g, '').trim() === String(value), pointer.value + 1);
  await page.keyboard.press('Alt+ArrowLeft');
  await page.waitForFunction(value => document.getElementById('selectedCornerValue').textContent.replace(/,/g, '').trim() === String(value), pointer.value);
  const history = await page.evaluate(() => JSON.parse(localStorage.getItem('primePyramidSelectionHistory') || '[]'));
  assert.ok(history.includes(pointer.value), 'selection history persisted locally');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#exportSelectionHistory').click();
  const download = await downloadPromise;
  assert.equal(download.suggestedFilename(), 'prime-pyramid-history.json');
  const exportedHistory = JSON.parse(await readFile(await download.path(), 'utf8'));
  assert.equal(exportedHistory.schema, 'prime-pyramid.selection-history');
  assert.ok(exportedHistory.items.includes(pointer.value));

  const importedFixture = { schema: 'prime-pyramid.selection-history', version: 1, items: [7, 31, 127] };
  await page.locator('#importSelectionHistory').setInputFiles({
    name: 'exploration-history.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(importedFixture))
  });
  await page.waitForFunction(() => document.getElementById('selectionHistoryStatus').textContent.includes('Imported 3 history entries'));
  const importedHistory = await page.evaluate(() => JSON.parse(window.ppPyramidAPI.exportSelectionHistory()).items);
  assert.equal(JSON.stringify(importedHistory), JSON.stringify([7, 31, 127]));

  await page.locator('#importSelectionHistory').setInputFiles({
    name: 'invalid-history.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ schema: 'prime-pyramid.selection-history', version: 99, items: [1] }))
  });
  await page.waitForFunction(() => document.getElementById('selectionHistoryStatus').textContent.includes('Import failed'));
  const afterInvalidImport = await page.evaluate(() => JSON.parse(window.ppPyramidAPI.exportSelectionHistory()).items);
  assert.equal(JSON.stringify(afterInvalidImport), JSON.stringify([7, 31, 127]), 'invalid import must not overwrite history');

  await page.locator('#recordPrimeRun').evaluate(element => {
    const details = element.closest('details');
    if (details) details.open = true;
  });
  await page.locator('#recordPrimeExponent').fill('31');
  await page.locator('#recordPrimeRun').click();
  await page.waitForFunction(
    () => document.getElementById('recordPrimeStatus').textContent.includes('Lucas–Lehmer test passed'),
    null,
    { timeout: 15000 }
  );
  const workerStatus = await page.locator('#recordPrimeStatus').textContent();
  assert.match(workerStatus, /residue: 0/);

  // Stop is dispatched in the same task as starting, before the worker can finish.
  const stopStatus = await page.evaluate(() => {
    document.getElementById('recordPrimeExponent').value = '5000';
    document.getElementById('recordPrimeRun').click();
    document.getElementById('recordPrimeStop').click();
    return document.getElementById('recordPrimeStatus').textContent;
  });
  assert.match(stopStatus, /worker stopped/i);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileCanvas = await page.locator('#pyramid').evaluate(element => {
    const rect = element.getBoundingClientRect();
    return { width: rect.width, height: rect.height, visible: rect.width > 0 && rect.height > 0 };
  });
  assert.equal(mobileCanvas.visible, true, 'canvas remains visible at mobile viewport');
  assert.ok(mobileCanvas.width > 200, 'mobile canvas retains useful width');

  await page.setViewportSize({ width: 1280, height: 900 }); // Keep atlas controls inside the visible viewport during their interaction test.
  const atlasBoot = await page.evaluate(() => ({
    available: typeof window.ppPyramidXAtlasSelfTest === 'function',
    button: !!document.getElementById('ppxAtlasToggle'),
    panel: !!document.getElementById('ppxAtlas')
  }));
  assert.equal(atlasBoot.available, true, 'Prime Pyramid X atlas self-test exposed');
  assert.equal(atlasBoot.button, true, 'multiscale atlas control rendered');
  assert.equal(atlasBoot.panel, true, 'multiscale atlas panel rendered');
  const atlasTest = await page.evaluate(() => window.ppPyramidXAtlasSelfTest());
  assert.equal(atlasTest.passed, atlasTest.total, 'exact BigInt atlas addresses stay inside ring and face bounds');
  await page.evaluate(() => document.getElementById('ppxAtlasToggle').click());
  assert.equal(await page.evaluate(() => document.getElementById('ppxAtlas').hidden), false, 'atlas opens');
  await page.evaluate(() => document.getElementById('ppxAtlasToggle').click());
  assert.equal(await page.evaluate(() => document.getElementById('ppxAtlas').hidden), true, 'atlas closes cleanly');

  // Exercise the actual continuous-trail control and draw hook (not just script boot).
  await page.evaluate(() => {
    document.getElementById('ppxAtlasToggle').click();
    document.getElementById('ppxTrailStart').value = '1279';
    document.getElementById('ppxTrailEnd').value = '10000';
    document.getElementById('ppxTrailCount').value = '24';
    document.getElementById('ppxTrailBuild').click();
    window.ppPyramidAPI.draw();
  });
  const trail = await page.evaluate(() => ({
    selfTest: window.ppPyramidXContinuousTrailSelfTest(),
    built: window.ppPyramidXContinuousTrail,
    status: document.getElementById('ppxTrailStatus').textContent,
    canvasContext: !!document.getElementById('pyramid').getContext('2d')
  }));
  assert.equal(trail.selfTest.passed, true, 'bounded continuous-trail self-test');
  assert.equal(trail.built.addresses.length, 24, 'trail UI builds exact address samples');
  assert.equal(trail.built.addresses[0].p, 1279);
  assert.equal(trail.built.addresses.at(-1).p, 10000);
  assert.match(trail.status, /Built 24 exact BigInt addresses/);
  assert.equal(trail.canvasContext, true, 'trail draw hook can access the pyramid canvas');

  assert.deepEqual(pageErrors, [], 'browser runtime has no uncaught page errors');
  process.stdout.write('Browser smoke passed: startup, Mersenne address/scale lens, pointer hit-testing, selection graph, keyboard history export/import validation, Lucas-Lehmer worker, cancellation and mobile canvas.\n');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
