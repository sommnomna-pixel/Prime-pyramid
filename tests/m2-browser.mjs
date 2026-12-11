import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
for(const engine of [chromium,webkit]){
 const b=await engine.launch();
 try{
  const page=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  await page.goto(new URL('../Prime-Pyramid-M2.html',import.meta.url).href);
  const click=id=>page.locator('#'+id).click();
  const cursor=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('pp.m2.cursor.v1')));
  await page.click('#paths summary');await click('demoPath');
  await page.waitForFunction(()=>document.querySelector('#pathChip').textContent.endsWith('· 2'));
  await page.evaluate(()=>window.ppCoreRebuildTestAPI.inspect(100));
  await page.waitForFunction(()=>document.querySelector('#pathChip').textContent.endsWith('· 4'));
  await click('halt');const paused=await cursor();
  assert.equal(await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().selectedBig),'100');
  await page.waitForTimeout(300);assert.deepEqual(await cursor(),paused);
  await page.reload();await page.click('#paths summary');await click('onePath');
  assert.equal((await cursor()).next,paused.next+1);
  await page.fill('#cursorText','{}');await click('loadCursor');assert.equal((await cursor()).next,paused.next+1);
  await page.selectOption('#pathMode','mersenne');await page.fill('#pathP','127');await click('newPath');await click('onePath');
  assert.equal((await cursor()).last,String((1n<<127n)-1n));
  await page.click('#proofs summary');await click('proveM');await click('verifyProof');
  assert.match(await page.innerText('#pathInfo'),/127.*prime/);
  await page.selectOption('#knownP','136279841');assert.match(await page.innerText('#pathInfo'),/68139920/);
  await page.evaluate(()=>window.ppCoreRebuildTestAPI.inspect(859));
  await click('proveN');await click('verifyProof');assert.match(await page.innerText('#pathInfo'),/859.*verified/);
  for(const [width,height] of [[390,844],[844,390]]){
   await page.setViewportSize({width,height});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  assert.deepEqual(errors,[]);console.log(engine.name(),'M2 passed');
 }finally{await b.close()}
}
