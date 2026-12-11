import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {readFileSync} from 'node:fs';
import {restoreEvidence} from '../math/evidence-v1.mjs';

const url=new URL('../Prime-Pyramid-M1.html',import.meta.url);
const source=readFileSync(url,'utf8');
assert.doesNotMatch(source,/serviceWorker\.register|<script src|rel="manifest"/);
for(const engine of [chromium,webkit]){
  if(process.env.ENGINE && process.env.ENGINE!==engine.name())continue;
  const browser=await engine.launch();
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(6000);
    const state=()=>page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
    const facts=async n=>page.waitForFunction(n=>document.querySelector('#facts').textContent.startsWith(n+' · '),String(n));
    const click=id=>page.locator('#'+id).click();
    const locate=async n=>{
      await page.fill('#target',String(n));await click('jump');await facts(n);
    };
    if(engine===chromium)await page.context().setOffline(true);
    await page.goto(url.href);
    if(engine===webkit&&!process.env.ONLINE)await page.context().setOffline(true);
    await page.click('#dev summary');
    for(const id of ['continueDev','testDev','faultDev','auditDev','designDev','viewBuild','researchDev'])await click(id);
    await facts(59);
    assert.match(await page.innerText('#facts'),/59 → 859 · 15\/17/);
    const s=await state();
    assert.ok(s.renderedPointNumbers.every(n=>n%4===3));
    assert.equal(s.renderedPointCount,231);
    const links=s.overlayHits.filter(x=>x.kind==='relationship');
    assert.equal(links.length,16);
    assert.equal(links.at(-1).n,'859');
    for(const hit of links){
      const dot=s.renderedPoints.find(p=>String(p.n)===hit.n);
      assert.ok(Math.hypot(dot.x-hit.x,dot.y-hit.y)<.001);
    }
    if(process.env.SHOTS)await page.screenshot({path:'/tmp/'+engine.name()+'.png'});
    const box=await page.locator('#cv').boundingBox();
    const point=links[6];
    await page.touchscreen.tap(box.x+point.x,box.y+point.y);await facts(point.n);
    await locate(59);await click('originView');
    assert.equal(await page.locator('#originGrid button').count(),24);
    assert.equal(await page.locator('#originGrid button').first().innerText(),'59C');
    await page.locator('#originGrid button').nth(1).click();await facts(60);
    await click('closeOrigin');await click('clearLayers');
    await page.selectOption('#shadow','heat');
    await page.fill('#power','127');await click('symbol');await facts((1n<<127n)-1n);
    await page.fill('#power','10000000000');await click('symbol');
    assert.match(await page.innerText('#symbolText'),/symbolic only/);
    await click('corridor');await facts(59);
    await locate(59);await click('pin');await locate(859);
    assert.match(await page.innerText('#compare'),/Δn 800.*Δrow 16/);
    assert.match(await page.innerText('#compare'),/Shared tracks fixed-slot/);
    await locate(703);assert.match(await page.innerText('#facts'),/19 × 37/);
    await page.selectOption('#layer','factor');
    assert.deepEqual((await state()).overlayHits.filter(x=>x.kind==='relationship').map(x=>x.n),['19','37']);
    await click('exportN');
    const json=await page.inputValue('#record');
    assert.equal(restoreEvidence(json).n,'703');
    const download=page.waitForEvent('download');await click('downloadN');
    assert.equal(readFileSync(await (await download).path(),'utf8'),json);
    await locate(11);await page.fill('#record',json.replace('"703"','"707"'));
    await click('restoreN');assert.match(await page.innerText('#mStatus'),/Rejected/);
    assert.equal((await state()).selectedBig,'11');
    await page.fill('#record',json);await click('restoreN');await facts(703);
    await page.selectOption('#faces','*');await page.selectOption('#layer','all');
    await page.selectOption('#dim','on');await page.selectOption('#numberLayer','prime');
    assert.ok((await state()).renderedPointNumbers.every(n=>n>1&&n!==703));
    await locate((1n<<127n)-1n);assert.match(await page.innerText('#facts'),/PROBABLE · MR32 · unproven/);
    await locate((1n<<521n)-1n);assert.match(await page.innerText('#facts'),/UNTESTED/);
    await locate(10n**1023n);await click('exportN');restoreEvidence(await page.inputValue('#record'));
    for(const [width,height] of [[390,844],[844,390]]){
      await page.setViewportSize({width,height});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no page overflow');
    }
    await locate(59);await click('flight');
    await page.evaluate(()=>{for(const n of [1,9,29,31,703])window.ppCoreRebuildTestAPI.inspect(n)});
    await facts(703);
    const active=await state();
    await page.waitForFunction(n=>window.ppCoreRebuildTestAPI.getState().trailBig!==n,active.trailBig);
    await click('halt');
    const stopped=await state();
    assert.equal(stopped.selectedBig,'703');assert.equal(stopped.running,false);
    assert.equal(stopped.pilotOrigin,'59');assert.equal(stopped.followPilot,false);
    assert.deepEqual(errors,[]);
    console.log(engine.name(),process.env.ONLINE?'online':'offline',' M1 browser tests passed');
  }finally{await browser.close()}
}
