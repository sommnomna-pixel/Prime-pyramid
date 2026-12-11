import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { webkit, devices } from 'playwright';

const preview = process.env.PP_M1 === '1';
const build = preview ? 'Prime-Pyramid-M1.html' : 'core-rebuild.html';
// Independent face-cycle oracle: increment from twice n until the next face matches.
function expectedFlight(n){let m=n*2n;while((m-1n)%4n!==n%4n)m++;return m;}
function flightSequence(seed,count){const values=[seed];for(let i=0;i<count;i++)values.push(expectedFlight(values.at(-1)));return values;}

// Desktop-hosted WebKit with phone-sized emulation, not physical Safari.
const files = {
  '/core-rebuild.html':[build,'text/html'],
  '/service-worker.js':['service-worker.js','application/javascript'],
  '/manifest.webmanifest':['manifest.webmanifest','application/manifest+json'],
  '/icons/prime-pyramid.svg':['icons/prime-pyramid.svg','image/svg+xml']
};
const bodies = new Map(await Promise.all(Object.entries(files).map(async ([path,[file,type]]) =>
  [path,{body:await readFile(new URL('../'+file,import.meta.url)),type}])));
const server=createServer((req,res)=>{
  const entry=bodies.get(new URL(req.url,'http://localhost').pathname);
  if(!entry){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'content-type':entry.type});res.end(entry.body);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
  browser=await webkit.launch({headless:true});
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:430,height:932},screen:{width:430,height:932}});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/core-rebuild.html');
  await page.waitForFunction(()=>!!window.ppCoreRebuildTestAPI,null,{timeout:15000});
  const result=await page.evaluate(()=>{
    const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id),cv=$('cv');
    const initial=api.getState();
    api.inspect(1);$('pilotSeed').click();
    for(let i=0;i<180;i++){$('flight').click();$('halt').click();}
    const flight=api.getState();
    // Exercise application handlers using synthetic touch payloads, not OS gestures.
    const r=cv.getBoundingClientRect(),t=(identifier,x,y)=>({identifier,clientX:r.left+x,clientY:r.top+y});
    const fire=(type,touches,changedTouches=touches)=>{
      const event=new Event(type,{bubbles:true,cancelable:true});
      Object.defineProperties(event,{touches:{value:touches},changedTouches:{value:changedTouches}});
      cv.dispatchEvent(event);return event.defaultPrevented;
    };
    const a=t(1,100,140),b=t(1,145,165);
    const start=fire('touchstart',[a]),move=fire('touchmove',[b]),end=fire('touchend',[],[b]);
    const rotated=api.getState();
    const c=t(2,100,180),d=t(3,210,180),e=t(2,70,220),f=t(3,240,220);
    fire('touchstart',[c,d]);fire('touchmove',[e,f]);fire('touchend',[],[e,f]);
    const pinched=api.getState();
    $('frameTrail').click();
    const centered=api.getState();
    const controls=['go','flight','halt','frameTrail'].map(id=>$(id).getBoundingClientRect().toJSON());
    const view=$('view').getBoundingClientRect().toJSON();
    $('go').click();$('halt').click();
    return {initial,flight,rotated,pinched,centered,stepped:api.getState(),controls,view,prevented:start&&move&&end,touchAction:getComputedStyle(cv).touchAction};
  });
  assert.equal(result.initial.labelCount,180);
  assert.equal(result.initial.renderedPointCount,180);
  assert.equal(result.flight.trailBig,String(flightSequence(1n,180).at(-1)));
  assert.equal(result.flight.bigTrailValueCount,181);
  assert.equal(result.flight.baseAggregated,true);
  assert.equal(result.flight.labelCount,0);
  assert.ok(result.flight.flightMarks.length>0&&result.flight.flightMarks.length<=32);
  for(const [i,p] of result.flight.flightMarks.entries()){
    assert.ok(flightSequence(1n,180).map(String).includes(p.n));
    for(const q of result.flight.flightMarks.slice(0,i))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=8);
  }
  assert.equal(result.touchAction,'none');
  assert.equal(result.prevented,true);
  assert.notEqual(result.rotated.yaw,result.flight.yaw);
  assert.notEqual(result.rotated.pitch,result.flight.pitch);
  assert.notEqual(result.pinched.zoom,result.rotated.zoom);
  assert.notEqual(result.pinched.panY,result.rotated.panY);
  assert.equal(result.centered.trailBig,result.flight.trailBig);
  assert.equal(result.centered.bigTrailValueCount,181);
  assert.equal(result.centered.zoom,1);
  assert.equal(result.centered.panX,0);
  assert.equal(result.centered.panY,0);
  assert.equal(result.centered.running,false);
  assert.equal(result.stepped.trailBig,String(flightSequence(1n,180).at(-1)+1n));
  for(const c of result.controls)assert.ok(c.width>0&&c.x>=result.view.x&&c.right<=result.view.right&&c.bottom<=result.view.bottom,'control must fit viewport');
  await page.setViewportSize({width:932,height:430});
  await page.waitForFunction(()=>document.getElementById('view').getBoundingClientRect().width>700);
  const landscape=await page.evaluate(()=>({view:document.getElementById('view').getBoundingClientRect().toJSON(),controls:['go','flight','halt','frameTrail'].map(id=>document.getElementById(id).getBoundingClientRect().toJSON()),trail:window.ppCoreRebuildTestAPI.getState().trailBig}));
  assert.equal(landscape.trail,result.stepped.trailBig);
  for(const c of landscape.controls)assert.ok(c.x>=landscape.view.x&&c.right<=landscape.view.right&&c.bottom<=landscape.view.bottom);
  await page.setViewportSize({width:430,height:932});

  // Dispatch taps at actual rendered ordinary, label, high-tier and summary targets.
  await page.reload();
  await page.waitForFunction(()=>!!window.ppCoreRebuildTestAPI);
  const selectionAudit=await page.evaluate(()=>{
    const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id),cv=$('cv');
    const tap=(p,jitter=0)=>{
      const r=cv.getBoundingClientRect(),point=(x,y)=>({identifier:1,clientX:r.left+x,clientY:r.top+y});
      const a=point(p.x,p.y),b=point(p.x+jitter,p.y+jitter);
      const fire=(type,touches,changedTouches=touches)=>{const e=new Event(type,{bubbles:true,cancelable:true});Object.defineProperties(e,{touches:{value:touches},changedTouches:{value:changedTouches}});cv.dispatchEvent(e)};
      fire('touchstart',[a]);if(jitter)fire('touchmove',[b]);fire('touchend',[],[b]);
      return api.getState().selectedBig;
    };
    const s=api.getState(),dot=s.renderedPoints.find(q=>q.n===37),camera=[s.yaw,s.pitch,s.panX,s.panY];
    const ordinary=tap(dot,3),after=api.getState();
    const label=after.labelRects.find(b=>{const x=b.x+b.w/2,y=b.y+b.h/2;
      return b.n!==37&&x>0&&y>0&&x<cv.clientWidth&&y<cv.clientHeight&&
      after.renderedPoints.every(q=>Math.hypot(q.x-x,q.y-y)>=6)&&
      after.labelRects.filter(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h).length===1});
    const labelled=label?tap({x:label.x+label.w/2,y:label.y+label.h/2}):null;
    api.focusBig('1',false);$('pilotSeed').click();
    for(let i=0;i<180;i++){$('flight').click();$('halt').click()}
    const flight=api.getState(),sample=flight.flightMarks.find(q=>q.n!==flight.trailBig&&Math.hypot(q.x-flight.baseHit.x,q.y-flight.baseHit.y)>24&&!(q.x>=flight.baseHit.rect.x&&q.x<=flight.baseHit.rect.x+flight.baseHit.rect.w&&q.y>=flight.baseHit.rect.y&&q.y<=flight.baseHit.rect.y+flight.baseHit.rect.h)&&flight.overlayHits.every(o=>o.kind==='flight'||Math.hypot(q.x-o.x,q.y-o.y)>6));
    const sampled=sample?tap(sample):null,inspected=api.getState();
    const base=tap(inspected.baseHit),expanded=api.getState();
    return {ordinary,camera,afterCamera:[after.yaw,after.pitch,after.panX,after.panY],label:label?.n??null,labelled,sample:sample?.n??null,sampled,checkpoint:flight.trailBig,inspectedCheckpoint:inspected.trailBig,history:flight.bigTrailValueCount,base,expandedCheckpoint:expanded.trailBig,expandedHistory:expanded.bigTrailValueCount,aggregated:expanded.baseAggregated,baseLabels:expanded.labelCount};
  });
  assert.equal(selectionAudit.ordinary,'37','small finger jitter must still select the exact ordinary dot');
  assert.deepEqual(selectionAudit.afterCamera,selectionAudit.camera,'tap must not move camera');
  assert.notEqual(selectionAudit.label,null,'visible non-overlapping number label exists');
  assert.equal(selectionAudit.labelled,String(selectionAudit.label),'tap a printed number, not just its dot');
  assert.notEqual(selectionAudit.sample,null,'a historical sample is visible');
  assert.equal(selectionAudit.sampled,selectionAudit.sample,'historical exact BigInt sample must be selectable');
  assert.equal(selectionAudit.inspectedCheckpoint,selectionAudit.checkpoint);
  assert.equal(selectionAudit.base,'1','compressed summary opens base integers');
  assert.equal(selectionAudit.aggregated,false);
  assert.equal(selectionAudit.baseLabels,180);
  assert.equal(selectionAudit.expandedCheckpoint,selectionAudit.checkpoint);
  assert.equal(selectionAudit.expandedHistory,selectionAudit.history);


  // Browser-driven input, not dispatchEvent: hit-test the actual composited viewport.
  await page.reload();
  await page.waitForFunction(()=>!!window.ppCoreRebuildTestAPI);
  await page.locator('#cv').scrollIntoViewIfNeeded();
  const targets=await page.evaluate(()=>{
    const api=window.ppCoreRebuildTestAPI,cv=document.getElementById('cv'),r=cv.getBoundingClientRect(),s=api.getState();
    return s.renderedPoints.filter(p=>p.n!==1&&p.x>8&&p.y>8&&p.x<r.width-8&&p.y<r.height-8&&
      r.left+p.x>0&&r.top+p.y>0&&r.left+p.x<innerWidth&&r.top+p.y<innerHeight&&
      document.elementFromPoint(r.left+p.x,r.top+p.y)===cv&&
      s.renderedPoints.every(q=>q.n===p.n||Math.hypot(q.x-p.x,q.y-p.y)>5))
      .map(p=>({n:p.n,x:r.left+p.x,y:r.top+p.y})).slice(0,3);
  });
  assert.ok(targets.length>=2,'at least two actual canvas hit targets');
  for(const p of targets.slice(0,2)){
    await page.touchscreen.tap(p.x,p.y);
    await page.waitForFunction(n=>window.ppCoreRebuildTestAPI.getState().selectedBig===String(n),p.n,{timeout:3000});
    assert.match(await page.locator('#tapStatus').textContent(),preview ? /M1 · Selected/ : /V17 · Selected/);
  }
  // Touch pointer fallback in isolation (no TouchEvent sequence).
  const pointerAudit=await page.evaluate(()=>{
    const api=window.ppCoreRebuildTestAPI,cv=document.getElementById('cv'),r=cv.getBoundingClientRect(),s=api.getState(),p=s.renderedPoints.find(q=>q.n===37);
    for(const type of ['pointerdown','pointerup'])cv.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:91,isPrimary:true,clientX:r.left+p.x,clientY:r.top+p.y,bubbles:true,cancelable:true}));
    return api.getState().selectedBig;
  });
  assert.equal(pointerAudit,'37','pointer-only touch fallback must select an integer');


  // Restart from a newly selected integer on each face, and resume without reseeding.
  await page.reload();
  await page.waitForFunction(()=>!!window.ppCoreRebuildTestAPI);
  const flightAudit=await page.evaluate(()=>{
    const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id),results=[];
    for(const seed of ['37','38','39','40','9007199254740993','9007199254740994','9007199254740995','9007199254740996']){
      api.inspect(seed);
      // Do not click the explicit seed button: Scale Flight itself must adopt this selection.
      $('flight').click();$('halt').click();
      const first=api.getState();
      for(let i=0;i<7;i++){$('flight').click();$('halt').click()}
      const last=api.getState();
      results.push({seed,origin:first.pilotOrigin,history:last.flightHistory,checkpoint:last.trailBig,selected:last.selectedBig});
    }
    // Inspection while running must not reseed or interrupt the pilot.
    $('flight').click();const before=api.getState();api.inspect('17');const inspected=api.getState();$('halt').click();
    $('flight').click();$('halt').click();const resumed=api.getState();
    return {results,before:before.trailBig,inspected:inspected.trailBig,inspection:inspected.selectedBig,resumed:resumed.trailBig};
  });
  for(const item of flightAudit.results){
    const expected=flightSequence(BigInt(item.seed),8).map(String);
    assert.equal(item.origin,item.seed,'Scale Flight begins at selected integer');
    assert.deepEqual(item.history,expected,'actual samples cycle all four canonical faces');
    assert.equal(item.checkpoint,expected.at(-1));
    assert.equal(item.selected,item.checkpoint);
    assert.equal(new Set(item.history.map(n=>String((BigInt(n)-1n)%4n))).size,4);
  }
  assert.equal(flightAudit.inspected,flightAudit.before);
  assert.equal(flightAudit.inspection,'17');
  assert.equal(flightAudit.resumed,String(expectedFlight(BigInt(flightAudit.before))));


  // Sample classification includes the origin and every visited address, never skipped values.
  await page.reload();
  await page.waitForFunction(()=>!!window.ppCoreRebuildTestAPI);
  const primality=await page.evaluate(()=>{
    const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id);
    api.inspect('1');for(let i=0;i<8;i++){$('flight').click();$('halt').click()}
    const small=api.getState();
    api.inspect(String((1n<<127n)-1n));$('flight').click();$('halt').click();const probable=api.getState();
    api.inspect(String((1n<<64n)+1n));$('flight').click();$('halt').click();const composite=api.getState();
    return {small,probable,composite};
  });
  assert.deepEqual(primality.small.flightClassifications.map(x=>x.n),flightSequence(1n,8).map(String));
  const trial=n=>{if(n===1n)return 'neither';for(let d=2n;d*d<=n;d++)if(n%d===0n)return 'composite';return 'prime'};
  for(const x of primality.small.flightClassifications)assert.equal(x.classification,trial(BigInt(x.n)));
  assert.equal(Object.values(primality.small.flightCounts).reduce((a,b)=>a+b,0),9);
  assert.equal(primality.probable.flightClassifications[0].classification,'probable','known 127-bit prime is explicitly only probable under MR32');
  assert.equal(primality.composite.flightClassifications[0].classification,'composite','Fermat number F6-style fixture 2^64+1 is composite');
  // Above the synchronous cutoff, actual worker classification must complete without advancing paused flight.
  const largeSeed=String((1n<<521n)-1n);
  await page.evaluate(n=>{const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id);api.inspect(n);$('flight').click();$('halt').click()},largeSeed);
  await page.waitForFunction(()=>window.ppCoreRebuildTestAPI.getState().flightPending===null,null,{timeout:60000});
  const large=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(large.trailBig,largeSeed);assert.equal(large.running,false);assert.equal(large.flightError,'');
  assert.equal(large.flightClassifications[0].classification,'probable');
  assert.equal(large.bigTrailValueCount,1);
  await page.evaluate(()=>{document.getElementById('flight').click();document.getElementById('halt').click()});
  await page.waitForFunction(()=>window.ppCoreRebuildTestAPI.getState().flightPending===null,null,{timeout:60000});
  const resumedLarge=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(resumedLarge.trailBig,String(expectedFlight(BigInt(largeSeed))));
  assert.equal(resumedLarge.bigTrailValueCount,2);
  assert.ok(resumedLarge.flightClassifications.every(x=>x.classification!=='pending'));

  assert.deepEqual(errors,[]);
  console.log('WebKit compatibility passed: 180 doublings, compressed base, spacing, synthetic gestures, recenter, resume and layout.');
} finally {
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
