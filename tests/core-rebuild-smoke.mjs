import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const preview = process.env.PP_M1 === '1';
const build = preview ? 'Prime-Pyramid-M1.html' : 'core-rebuild.html';
// Independent face-cycle oracle: increment from twice n until the next face matches.
function expectedFlight(n){let m=n*2n;while((m-1n)%4n!==n%4n)m++;return m;}
function flightSequence(seed,count){const values=[seed];for(let i=0;i<count;i++)values.push(expectedFlight(values.at(-1)));return values;}

const html = await readFile(new URL('../'+build, import.meta.url));
const serviceWorker = await readFile(new URL('../service-worker.js', import.meta.url));
const manifest = await readFile(new URL('../manifest.webmanifest', import.meta.url));
const icon = await readFile(new URL('../icons/prime-pyramid.svg', import.meta.url));
// Source-level property sweep: all tier and span slider combinations, beyond the
// two live-browser traces below. Run the actual production geometry functions,
// not a duplicate formula. This tests model-space depth, not screen projection.
function auditContinuousLens(source) {
  const extract = (start, end) => {
    const a = source.indexOf(start), b = source.indexOf(end, a);
    assert.ok(a >= 0 && b > a, 'geometry source anchors must exist: ' + start);
    return source.slice(a, b);
  };
  const run = new Function(
    extract('const FACE_EDGE_INSET', 'function xyz(a)') + '\n' +
    (preview ? extract('function makeMath()', 'const {evidence,serializeEvidence,restoreEvidence}') +
      'const {addressBigInt}=math;'+extract('function nextScaleFlight','// Off-main-thread integer engine')
      : extract('function isqrtBigInt', '// Off-main-thread integer engine')) + `
    let tier=9,bigScaleActive=false,pilotLens=true,bigScaleAnchor=1n,bigScaleWindow=32;
    let count=0,transitions=0;
    function check(n,previous,previousY){
      const a=addressBigInt(n);
      bigScaleAnchor=a.row||1n;
      bigScaleActive=a.row>=BigInt(tier);
      const point=xyzBigInt(a), prior=xyzBigInt(addressBigInt(previous));
      if(!Number.isFinite(point.y)||point.y>previousY+1e-12||point.y>prior.y+1e-12)
        throw Error('Model-space trail reversed: tier '+tier+', span '+bigScaleWindow+', n '+n);
      count++;
      return point.y;
    }
    for(tier=3;tier<=150;tier++) {
      for(bigScaleWindow=4;bigScaleWindow<=128;bigScaleWindow+=4) {
        let n=1n;bigScaleActive=false;
        let y=xyzBigInt(addressBigInt(n)).y;
        for(let i=0;i<256;i++){const next=nextScaleFlight(n);if((next-1n)%4n!==n%4n)throw Error('Flight face did not advance');y=check(next,n,y);n=next;}
        n=BigInt(2*tier*(tier+1))-3n;bigScaleActive=false;
        y=xyzBigInt(addressBigInt(n)).y;
        for(let i=0;i<12;i++){const next=n+1n;y=check(next,n,y);n=next;transitions++;}
      }
    }
    return {count,transitions};
    `);
  return run();
}
const lensAudit = auditContinuousLens(html.toString('utf8'));
assert.deepEqual(lensAudit,{count:1269248,transitions:56832});
console.log('Continuous tier lens property sweep:', JSON.stringify(lensAudit));

const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if(path==='/service-worker.js'){res.writeHead(200,{'content-type':'application/javascript'});return res.end(serviceWorker)}
  if(path==='/manifest.webmanifest'){res.writeHead(200,{'content-type':'application/manifest+json'});return res.end(manifest)}
  if(path==='/icons/prime-pyramid.svg'){res.writeHead(200,{'content-type':'image/svg+xml'});return res.end(icon)}
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(html);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'load' });
  const pwaManifest=await page.evaluate(()=>fetch('./manifest.webmanifest').then(r=>r.json()));
  assert.equal(pwaManifest.display,'standalone','manifest provides an installable standalone app mode');
  assert.equal(pwaManifest.start_url,'./core-rebuild.html','manifest launches the tested core program');
  await page.evaluate(()=>navigator.serviceWorker.register('./service-worker.js'));
  await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,{timeout:20000});
  const offlineShell=await page.evaluate(()=>caches.open('prime-pyramid-shell-v17-flight-primality').then(async cache=>(await cache.keys()).map(r=>new URL(r.url).pathname)));
  assert.ok(offlineShell.some(path=>path.endsWith('/core-rebuild.html'))&&offlineShell.some(path=>path.endsWith('/manifest.webmanifest')),'service worker caches the app shell and manifest for offline launch');
  await page.waitForFunction(() => !!window.ppCoreRebuildTestAPI,{timeout:30000}).catch(()=>assert.fail('Core API did not initialize; browser errors: '+errors.join(' | ')));
  const result = await page.evaluate(() => {
    const api = window.ppCoreRebuildTestAPI;
    const faces = Array.from({length:8},(_,i)=>api.address(i+1).f);
    const tierSlots = Array.from({length:16},(_,i)=>{const a=api.address(i+1);return [a.r,a.c]});
    return {faces,tierSlots,primes:[2,3,5,7,11,97,104729,9999999967].map(n=>api.isPrime(n)),
      composites:[0,1,4,9,25,100,104730,9999999968].map(n=>api.isPrime(n)),
      state:api.getState(),
      canvas:document.getElementById('cv').getBoundingClientRect().toJSON(),
      view:document.getElementById('view').getBoundingClientRect().toJSON(),
      controls:[document.getElementById('go'),document.getElementById('halt')].map(x=>x.getBoundingClientRect().toJSON())};
  });
  assert.deepEqual(result.faces,[0,1,2,3,0,1,2,3],'face cycle must be A,B,C,D');
  const firstFacePositions=await page.evaluate(()=>Array.from({length:4},(_,i)=>window.ppCoreRebuildTestAPI.xyz(window.ppCoreRebuildTestAPI.address(i+1))));
  assert.deepEqual(firstFacePositions[0],{x:0,y:1,z:0},'integer 1 remains the apex on face A');
  const tierGeometry=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI;document.getElementById('tiers').value='40';document.getElementById('tiers').dispatchEvent(new Event('input',{bubbles:true}));const rows=[1,5,13,25,41,61].map(n=>{const a=api.address(n),p=api.xyz(a);return{n,row:a.r,slot:a.c,radial:Math.hypot(p.x,p.z)}});return rows});
  assert.ok(tierGeometry.slice(1).every((p,i)=>p.radial>tierGeometry[i].radial),'integer row rings must move monotonically outward from apex; no later row may fold inward');
  const faceSlotEnds=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI;const a=api.address(9),p=api.xyz(a),t=.06+.9*(a.r-1)/Math.max(1,40-2),c=[[0,1],[1,0],[0,-1],[-1,0]][a.f],d=[[0,1],[1,0],[0,-1],[-1,0]][(a.f+1)%4];return{a,p,t,c,d}});
  assert.equal(faceSlotEnds.a.u,1,'fixture is the final slot on its face');
  assert.ok(Math.abs(faceSlotEnds.p.x-faceSlotEnds.t*(.18*faceSlotEnds.c[0]+.82*faceSlotEnds.d[0]))<1e-12&&Math.abs(faceSlotEnds.p.z-faceSlotEnds.t*(.18*faceSlotEnds.c[1]+.82*faceSlotEnds.d[1]))<1e-12,'last slot is inset 18% from its outer face edge');

  const insetPair=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI;return [5,9].map(n=>{const a=api.address(n),p=api.xyz(a),t=.06+.9*(a.r-1)/Math.max(1,40-2),c=[[0,1],[1,0],[0,-1],[-1,0]][a.f],d=[[0,1],[1,0],[0,-1],[-1,0]][(a.f+1)%4];return{u:a.u,x:p.x,z:p.z,expectedX:(c[0]*(1-(.18+.64*a.u))+d[0]*(.18+.64*a.u))*t,expectedZ:(c[1]*(1-(.18+.64*a.u))+d[1]*(.18+.64*a.u))*t}})});
  assert.ok(insetPair.every(p=>Math.abs(p.x-p.expectedX)<1e-12&&Math.abs(p.z-p.expectedZ)<1e-12),'first and last row slots are both inset 18% from their respective face edges');
  assert.equal(new Set(firstFacePositions.map(p=>`${p.x},${p.y},${p.z}`)).size,4,'integers 1A, 2B, 3C and 4D must occupy distinct face locations, not overlap at the apex');
  assert.deepEqual(result.tierSlots.slice(0,8),[[0,0],[0,0],[0,0],[0,0],[1,0],[1,0],[1,0],[1,0]]);
  const lowTierLabels=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI;document.getElementById('tiers').value='9';document.getElementById('tiers').dispatchEvent(new Event('input',{bubbles:true}));return api.getState()});
  assert.equal(lowTierLabels.labelCount,180,'all 180 integer labels must be visible at nine tiers, with none suppressed by label collision filtering');
  assert.equal(lowTierLabels.renderedPointCount,180,'all 180 integer markers must be visible at nine tiers');
  assert.deepEqual([...lowTierLabels.renderedPointNumbers].sort((a,b)=>a-b),Array.from({length:180},(_,i)=>i+1),'every exact address 1–180 is drawn, not just an equal marker count');
  const geometryAudit=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI,slider=document.getElementById('tiers');let checked=0;
    const check=(n,compareNumber=true)=>{const a=api.addressBigInt(n);if(api.integerAtAddress(a.row,a.face,a.slot)!==n)return 'inverse '+n;if(compareNumber){const b=api.address(Number(n)),p=api.xyz(b),q=api.xyzBigInt(a);if(b.f!==a.face||BigInt(b.r)!==a.row||BigInt(b.c)!==a.slot)return 'address '+n;if(Object.keys(p).some(k=>p[k]!==q[k]))return 'coordinate '+n;}checked++;return null};
    for(const level of [9,150]){slider.value=String(level);slider.dispatchEvent(new Event('input',{bubbles:true}));const max=2*level*(level+1);for(let n=1;n<=max+4;n++){const error=check(BigInt(n));if(error)return {checked,error}}}
    for(const n of [(1n<<53n)-1n,1n<<53n,(1n<<64n)-1n,1n<<64n,(1n<<1279n)-1n]){const error=check(n,n<=9007199254740991n);if(error)return {checked,error};const p=api.xyzBigInt(api.addressBigInt(n));if(!Object.values(p).every(Number.isFinite))return {checked,error:'nonfinite '+n};}
    const row=1n<<512n;for(const f of [0,1,2,3])for(const slot of [0n,row/2n,row]){const n=api.integerAtAddress(row,f,slot),a=api.addressBigInt(n);if(a.row!==row||a.face!==f||a.slot!==slot)return {checked,error:'huge seam'};checked++}
    slider.value='9';slider.dispatchEvent(new Event('input',{bubbles:true}));return {checked,error:null};});
  assert.equal(geometryAudit.error,null,'exact Number/BigInt placement and canonical inverse: '+geometryAudit.error);
  assert.ok(geometryAudit.checked>=45500,'all rendered addresses, row/face seams, and huge boundaries checked');
  console.log('Canonical address/coordinate checks:',geometryAudit.checked);


  const labelPlacement=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI;document.getElementById('tiers').value='9';document.getElementById('tiers').dispatchEvent(new Event('input',{bubbles:true}));const state=api.getState(),point=state.renderedPoints.find(p=>p.n===5),box=state.labelRects.find(q=>q.n===5),fontAtOne=state.labelFontSize;document.getElementById('zoom').value='3';document.getElementById('zoom').dispatchEvent(new Event('input',{bubbles:true}));return{point,box,fontAtOne,fontAtThree:api.getState().labelFontSize}});
  assert.ok(Math.abs((labelPlacement.box.x+labelPlacement.box.w/2)-labelPlacement.point.x)<2&&labelPlacement.box.y>labelPlacement.point.y,'each number label is centred directly below its corresponding point');
  assert.ok(labelPlacement.fontAtThree<labelPlacement.fontAtOne,'label font reduces as zoom increases');
  const rowCounts=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI;return Array.from({length:6},(_,r)=>Array.from({length:4},(_,f)=>{const start=r*(r+1)/2;return Array.from({length:r+1},(_,slot)=>4*(start+slot)+f+1).map(n=>api.address(n)).filter(a=>a.r===r&&a.f===f).length}))});
  assert.deepEqual(rowCounts,Array.from({length:6},(_,r)=>Array(4).fill(r+1)),'each face must contain exactly 1,2,3,... addresses on successive levels');
  const opacity=await page.evaluate(()=>{const slider=document.getElementById('faceOpacity');slider.value='63';slider.dispatchEvent(new Event('input',{bubbles:true}));return{state:window.ppCoreRebuildTestAPI.getState().faceOpacity,label:document.getElementById('opacityValue').textContent}});
  assert.deepEqual(opacity,{state:63,label:'63%'},'face opacity slider updates the rendered opacity state and readout');
  assert.deepEqual(result.primes,Array(8).fill(true),'deterministic primality positives');
  assert.deepEqual(result.composites,Array(8).fill(false),'deterministic primality negatives');
  const huge = await page.evaluate(() => {
    const api=window.ppCoreRebuildTestAPI;
    return [31,1279,10000].map(p=>{
      const m=(1n<<BigInt(p))-1n,a=api.addressBigInt(m);
      return {p,face:a.face,row:a.row.toString(),slot:a.slot.toString(),tier:a.tier.toString(),nMatches:a.n===m,withinSlot:a.slot<=a.row,compressed:api.compressedTierBigInt(a.row,9),point:api.xyzBigInt(a)};
    });
  });
  assert.deepEqual(huge.map(x=>x.face),[2,2,2],'Mersenne integer face mapping uses exact BigInt modulo');
  assert.ok(huge.every(x=>x.nMatches&&x.withinSlot),'astronomical integer addresses remain exact and inside triangular row');
  assert.ok(BigInt(huge[0].tier)<BigInt(huge[1].tier)&&BigInt(huge[1].tier)<BigInt(huge[2].tier),'Mersenne scale addresses progress monotonically');
  assert.ok(huge.every(x=>Number.isFinite(x.compressed)&&x.compressed>.76&&x.compressed<.99&&Object.values(x.point).every(Number.isFinite)),'compressed display coordinates remain finite without Number-converting the integer');

  assert.ok(result.canvas.width>300&&result.canvas.height>300,'canvas fits phone viewport');
  const mobileGestureState=await page.evaluate(()=>({touchAction:getComputedStyle(document.getElementById('cv')).touchAction,viewTouchAction:getComputedStyle(document.getElementById('view')).touchAction,findDisplay:getComputedStyle(document.getElementById('find').closest('label')).display,locateDisplay:getComputedStyle(document.getElementById('locate')).display,viewOverscroll:getComputedStyle(document.getElementById('view')).overscrollBehavior}));
  assert.equal(mobileGestureState.touchAction,'none','canvas touch gestures must not trigger browser scrolling');
  assert.equal(mobileGestureState.viewTouchAction,'none','the complete model viewport suppresses native page panning on iOS');
  // Exercise the actual non-passive native touch handler used on iOS, not CSS alone.
  const touchGuard=await page.evaluate(()=>{
    const cv=document.getElementById('cv'),api=window.ppCoreRebuildTestAPI,before=api.getState();
    const touch=(x,y)=>new Touch({identifier:77,target:cv,clientX:x,clientY:y,pageX:x,pageY:y});
    const start=new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[touch(130,240)],changedTouches:[touch(130,240)]});
    const startAllowed=cv.dispatchEvent(start);
    const move=new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[touch(210,290)],changedTouches:[touch(210,290)]});
    const moveAllowed=cv.dispatchEvent(move);
    const after=api.getState();
    const end=new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],changedTouches:[touch(210,290)]});
    cv.dispatchEvent(end);
    return {startPrevented:!startAllowed,movePrevented:!moveAllowed,yawChanged:after.yaw!==before.yaw,pitchChanged:after.pitch!==before.pitch};
  });
  assert.ok(touchGuard.startPrevented&&touchGuard.movePrevented,'native touchstart and touchmove must both cancel browser scrolling');
  assert.ok(touchGuard.yawChanged&&touchGuard.pitchChanged,'native single-finger touch events directly rotate the model');
  assert.equal(mobileGestureState.findDisplay,'none','legacy integer finder remains available to code but is hidden from the user');
  assert.equal(mobileGestureState.locateDisplay,'none','legacy locate control remains available to code but is hidden from the user');
  assert.match(mobileGestureState.viewOverscroll,/contain|none/,'canvas viewport contains overscroll while controls remain page-scrollable');
  // Verify a real pointer drag rotates the active canvas without changing the selected integer.
  const beforeOrbit=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  const canvasBox=await page.locator('#cv').boundingBox();
  await page.mouse.move(canvasBox.x+canvasBox.width*.45,canvasBox.y+canvasBox.height*.45);
  await page.mouse.down();
  await page.mouse.move(canvasBox.x+canvasBox.width*.65,canvasBox.y+canvasBox.height*.62,{steps:6});
  await page.mouse.up();
  const afterOrbit=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.notEqual(afterOrbit.yaw,beforeOrbit.yaw,'horizontal canvas drag changes orbit yaw');
  assert.notEqual(afterOrbit.pitch,beforeOrbit.pitch,'vertical canvas drag changes orbit pitch');
  assert.equal(afterOrbit.selected,beforeOrbit.selected,'dragging rotates the view without selecting a number');
  await page.locator('#scanStart').evaluate(e=>{e.value='9007199254740993'});
  const inputAudit=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI;const initial=document.getElementById('kind').textContent,initialStatus=document.getElementById('selectionStatus').textContent;const bad=['','0','-1','1.5','1e3','0x10','1 2','+4',9007199254740992,1.2,NaN,Infinity];let rejected=0;for(const value of bad){try{api.inspect(value)}catch{rejected++}}const unchanged=api.getState().selectedBig;const exact=api.parsePositiveInteger('9007199254740993').toString();const classifications=[1n,2n,9007199254740993n,18446744073709551557n,18446744073709551615n,18446744073709551616n].map(n=>api.deterministicPrime64(n));return{initial,initialStatus,rejected,total:bad.length,unchanged,exact,classifications}});
  assert.equal(inputAudit.initial,'NEITHER');assert.match(inputAudit.initialStatus,/neither/);
  assert.equal(inputAudit.rejected,inputAudit.total);assert.equal(inputAudit.unchanged,'1');assert.equal(inputAudit.exact,'9007199254740993');
  assert.deepEqual(inputAudit.classifications,[false,true,false,true,false,null],'deterministic classification ends before 2^64, including even out-of-domain input');
  const exactScanStart=await page.evaluate(()=>({type:document.getElementById('scanStart').type,value:window.ppCoreRebuildTestAPI.parseScanStart().toString()}));
  assert.equal(exactScanStart.type,'text','scan start must use a text field to avoid IEEE-754 rounding');
  assert.equal(exactScanStart.value,'9007199254740993','scan parser must preserve integers above Number.MAX_SAFE_INTEGER exactly');
  await page.locator('#scanStart').evaluate(e=>{e.value='2'});
  for(const control of result.controls)assert.ok(control.x>=result.view.x&&control.right<=result.view.right&&control.bottom<=result.view.bottom,'pilot controls remain inside viewport');
  await page.locator('#speed').evaluate(e=>{e.value='60';e.dispatchEvent(new Event('input',{bubbles:true}))});
  await page.locator('#go').click();
  await page.waitForFunction(()=>window.ppCoreRebuildTestAPI.getState().trail>=4,{timeout:5000});
  const started=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(started.running,true);
  assert.ok(started.trail>=4,'trail increments integer-by-integer');
  const ordinaryPause=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI,before=api.getState();document.getElementById('halt').click();return {before,after:api.getState()}});
  const stopped=ordinaryPause.after;
  assert.equal(stopped.running,false,'stop pauses without resetting the trail');
  assert.equal(stopped.trail,ordinaryPause.before.trail,'stop preserves current trail integer at the actual stop event');
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().trail),stopped.trail,'ordinary trail stays frozen after stop');
  const seam=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI;api.inspect(180);document.getElementById('pilotSeed').click();const steps=[];for(let i=0;i<4;i++){document.getElementById('go').click();document.getElementById('halt').click();const s=api.getState();steps.push({n:s.trail,face:api.address(s.trail).f,drawn:s.drawnOrdinaryTrail,markers:s.drawnOutsideMarkers,point:s.renderedPoints.find(p=>p.n===s.trail)});}return steps});
  assert.deepEqual(seam.map(x=>x.n),[181,182,183,184],'ordinary pilot crosses the visible-tier seam without skipping B or D');
  assert.deepEqual(seam.map(x=>x.face),[0,1,2,3],'ordinary pilot wraps through all four faces');
  for(const x of seam){assert.ok(x.markers.includes(x.n)&&x.point&&Number.isFinite(x.point.x)&&Number.isFinite(x.point.y),'out-of-tier marker is rendered on every face');assert.deepEqual(x.drawn,Array.from({length:x.n-179},(_,i)=>180+i),'drawn path includes every sequential address, including evens');}

  await page.locator('summary').filter({hasText:'Prime engine & Mersenne overlay'}).click();
  await page.locator('#scanStart').fill('18446744073709551616');
  const boundaryBefore=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().checkedCount);
  await page.locator('#scanGo').click();
  await page.waitForFunction(()=>document.getElementById('engineStatus').textContent.includes('exceeds that limit'),{timeout:5000});
  const boundary=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(boundary.scanNext,'18446744073709551616');assert.equal(boundary.checkedCount,boundaryBefore);assert.equal(boundary.engineRunning,false);
  await page.locator('#scanBatch').fill('1000');
  await page.locator('#scanStart').fill('2');
  await page.locator('#scanGo').click();
  await page.waitForFunction(()=>BigInt(window.ppCoreRebuildTestAPI.getState().scanNext)>=102n,{timeout:15000});
  await page.locator('#scanStop').click();
  const scanState=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  const scanCheckpoint=BigInt(scanState.scanNext);
  assert.equal(scanState.checkedCount,Number(scanCheckpoint-2n),'cumulative checked count must match the exact checkpoint distance, with no duplicate progress totals');
  const scanLimit=Number(scanCheckpoint-1n),sieve=new Uint8Array(scanLimit+1).fill(1);sieve[0]=sieve[1]=0;for(let p=2;p*p<=scanLimit;p++)if(sieve[p])for(let n=p*p;n<=scanLimit;n+=p)sieve[n]=0;const expectedPrimeCount=sieve.reduce((sum,v)=>sum+v,0);
  assert.equal(scanState.primeCount,expectedPrimeCount,'incremental and final prime reports must count each tested prime exactly once');
  assert.ok(BigInt(scanState.scanNext)>=102n,'continuous scan advances to the next integer checkpoint after the first batch');
  assert.equal(scanState.engineRunning,false,'pause stops worker without freezing the page');
  await page.locator('#llExponent').fill('31');
  await page.locator('#llRun').click();
  await page.waitForFunction(()=>document.getElementById('engineStatus').textContent.includes('M(31) is PRIME'),{timeout:15000});
  await page.locator('#mersenneStart').fill('2');
  await page.locator('#mersenneEnd').fill('31');
  await page.locator('#plotMersenne').click();
  const overlayState=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.ok(overlayState.mersenneCount>=1&&overlayState.mersenneCount<=11,'overlay samples prime exponents only');
  const overlayAudit=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI,slider=document.getElementById('tiers');const check=()=>api.getState().mersenneGeometry.every(m=>{const n=(1n<<BigInt(m.p))-1n,q=api.xyzBigInt(api.addressBigInt(n));return Object.keys(q).every(k=>m.point[k]===q[k])});const initial=check();slider.value='16';slider.dispatchEvent(new Event('input',{bubbles:true}));const changed=check();slider.value='9';slider.dispatchEvent(new Event('input',{bubbles:true}));const small=api.getState().mersenneGeometry.find(m=>m.p===2);const ordinary=api.xyz(api.address(3));return {initial,changed,restored:check(),exact:small&&Object.keys(ordinary).every(k=>small.point[k]===ordinary[k])};});
  assert.deepEqual(overlayAudit,{initial:true,changed:true,restored:true,exact:true},'Mersenne overlay is recomputed at tier changes and M(2) sits on integer 3');
  await page.locator('#mexpStart').fill('2');
  await page.locator('#mexpEnd').fill('7');
  await page.locator('#mexpGo').click();
  await page.waitForFunction(()=>document.getElementById('engineStatus').textContent.includes('range complete'),{timeout:15000});
  const msearch=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(msearch.mersenneSearchRunning,false,'finite Mersenne exponent window completes');
  assert.match(await page.locator('#engineStatus').textContent(),/p=2,\s*3,\s*5,\s*7/,'search finds the exact Mersenne primes for exponents 2, 3, 5 and 7 and does not skip p=3');
  await page.locator('#mexpStart').fill('2'); await page.locator('#mexpEnd').fill('31'); await page.locator('#mexpGo').click();
  await page.waitForFunction(()=>document.getElementById('engineStatus').textContent.includes('range complete'),{timeout:30000});
  assert.match(await page.locator('#engineStatus').textContent(),/p=2,\s*3,\s*5,\s*7/,'sieved prime-exponent generation retains every known Mersenne prime exponent through 31');
  const liveMersenneTrail=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().msearchTrailCount);
  assert.equal(liveMersenneTrail,11,'live exact M(p) trail must plot every prime exponent in 2..31, including composite Mersenne values');
  const discoveryState=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().primeResultCount);
  assert.ok(discoveryState>=8,'Lucas–Lehmer confirmed Mersenne primes are retained in the session discoveries panel');
  assert.ok(await page.locator('#primeResults li').count()>=8,'prime discovery panel renders focus and database actions');
  const mersenne127='170141183460469231731687303715884105727';
  const mrChecks=await page.evaluate(n=>({prime:window.ppCoreRebuildTestAPI.probablePrimeBigInt(BigInt(n)),composite:window.ppCoreRebuildTestAPI.probablePrimeBigInt(BigInt(n)*3n)}),mersenne127);
  assert.equal(mrChecks.prime,true,'MR32 recognizes the known 127-bit Mersenne prime as a probable prime');
  assert.equal(mrChecks.composite,false,'MR32 rejects a clear multiple of the 127-bit Mersenne prime');
  await page.locator('#bigSearchStart').fill(mersenne127);
  await page.evaluate(()=>window.ppCoreRebuildTestAPI.focusBig('97',false));
  assert.equal(await page.locator('#bigSearchStart').inputValue(),mersenne127,'focus does not overwrite search input');
  await page.locator('#bigScanBatch').fill('16'); await page.locator('#bigSearchGo').click();
  await page.waitForFunction(()=>BigInt(window.ppCoreRebuildTestAPI.getState().bigSearchChecked)>=16n,{timeout:15000});
  await page.locator('#bigSearchStop').click();
  const bigSearch=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.ok(BigInt(bigSearch.bigSearchChecked)>=16n,'BigInt candidate worker completes at least one batch of odd candidates');
  assert.equal(BigInt(bigSearch.bigSearchNext),BigInt(mersenne127)+2n*BigInt(bigSearch.bigSearchChecked),'BigInt candidate checkpoint advances by exactly two per odd candidate checked');
  assert.ok(bigSearch.bigSearchFoundCount>=1,'BigInt candidate search records the 127-bit probable-prime hit');
  // Pause after the first exponent, resume from its published checkpoint, and ensure p=3 isn't skipped.
  await page.locator('#mexpStart').fill('2'); await page.locator('#mexpEnd').fill('2'); await page.locator('#mexpGo').click();
  await page.waitForFunction(()=>document.getElementById('engineStatus').textContent.includes('range complete'),{timeout:15000});
  const firstCheckpoint=await page.locator('#mexpStart').inputValue(); assert.equal(firstCheckpoint,'3','Mersenne checkpoint after p=2 must resume at p=3');
  const hugeFocus=(1n<<1279n)-1n;
  const focused=await page.evaluate(n=>{const a=window.ppCoreRebuildTestAPI.focusBig(BigInt(n),true);return{state:window.ppCoreRebuildTestAPI.getState(),a:{face:a.face,row:a.row.toString(),slot:a.slot.toString()},value:document.getElementById('val').textContent,kind:document.getElementById('kind').textContent}},hugeFocus.toString());
  assert.equal(focused.state.selectedBig,hugeFocus.toString(),'high-tier selected integer is preserved byte-for-byte as BigInt');
  assert.ok(focused.state.selectedPoint&&Object.values(focused.state.selectedPoint).every(Number.isFinite),'astronomical focus receives finite compressed camera coordinates');
  assert.match(focused.kind,/PRIMALITY NOT TESTED/,'addressing a huge value does not falsely claim a primality result');
  assert.ok(focused.value.length<30,'very large exact values use a compact readout while full decimal remains in focus input');
  const scaleCenter=await page.evaluate(()=>window.ppCoreRebuildTestAPI.compressedTierBigInt(BigInt(window.ppCoreRebuildTestAPI.getState().bigScaleAnchor),32));
  assert.ok(Math.abs(scaleCenter-.52)<1e-12,'focused exact tier is centered in the active multi-scale radial window');
  await page.locator('#bigScaleWindow').evaluate(e=>{e.value='16';e.dispatchEvent(new Event('input',{bubbles:true}))});
  const narrowed=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(narrowed.bigScaleWindow,16,'scale-span slider changes the number of visible binary tier doublings');
  assert.ok(narrowed.selectedPoint&&Object.values(narrowed.selectedPoint).every(Number.isFinite),'rescaling recomputes exact focus coordinates instead of leaving stale points');
  await page.locator('#bigScaleRecenter').click();
  const recentered=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(recentered.bigScaleAnchor,await page.evaluate(n=>window.ppCoreRebuildTestAPI.addressBigInt(BigInt(n)).row.toString(),hugeFocus.toString()),'recenter control derives its anchor from the exact selected BigInt address');
  await page.locator('#speed').evaluate(e=>{e.value='60';e.dispatchEvent(new Event('input',{bubbles:true}))});
  await page.locator('#pilotSeed').click();
  await page.locator('#go').click();
  await page.waitForFunction(n=>BigInt(window.ppCoreRebuildTestAPI.getState().trailBig)>BigInt(n),hugeFocus.toString(),{timeout:5000});
  const bigRun=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(bigRun.selectedBig,bigRun.trailBig,'selection follows pilot until manual inspection');
  assert.ok(bigRun.bigTrailLength>=2,'high-tier autopilot draws a continuous trail segment');
  const bigPause=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI,before=api.getState();document.getElementById('halt').click();return {before,after:api.getState()}});
  const bigStopped=bigPause.after;
  assert.equal(bigStopped.running,false,'high-tier trail pauses without resetting the BigInt checkpoint');
  assert.equal(bigStopped.trailBig,bigPause.before.trailBig,'pause preserves exact high-tier integer at actual stop event');
  await page.waitForTimeout(180);
  assert.equal(await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().trailBig),bigStopped.trailBig,'high-tier checkpoint stays frozen after stop');
  await page.locator('#go').click();
  const inspection=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI,before=api.getState().trailBig;api.inspect(7);return {before,after:api.getState()}});
  const tapCheckpoint=inspection.before,inspectedPilot=inspection.after;
  assert.equal(inspectedPilot.trailBig,tapCheckpoint,'inspecting an ordinary integer must not reset the high-tier pilot checkpoint');
  assert.equal(inspectedPilot.bigFlight,false,'inspection must not switch the current exact step mode');
  await page.waitForFunction(n=>BigInt(window.ppCoreRebuildTestAPI.getState().trailBig)>BigInt(n),tapCheckpoint,{timeout:5000});
  const continuedPilot=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(continuedPilot.selectedBig,'7','manual selection persists while pilot advances');
  assert.ok(continuedPilot.bigTrailValueCount>inspectedPilot.bigTrailValueCount,'high-tier trail continues accumulating while the user inspects another integer');
  await page.locator('#halt').click();
  await page.locator('#flight').click();
  await page.waitForFunction(()=>window.ppCoreRebuildTestAPI.getState().bigTrailValueCount>=2,null,{timeout:60000});
  const flight=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.equal(flight.bigFlight,true,'scale flight is explicitly distinguished from exhaustive sequential stepping');
  assert.ok(flight.bigTrailValueCount>=2&&flight.bigTrailLength>=2,'scale flight stores exact sampled integer addresses and their mapped trail');
  await page.locator('#halt').click();
  const pilotAudit=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id);const pause=api.getState().trailBig;api.inspect('11');$('go').click();$('halt').click();const resume=api.getState();api.focusBig('9007199254740990',false);$('pilotSeed').click();const steps=[];for(let i=0;i<4;i++){$('go').click();$('halt').click();const s=api.getState();steps.push({n:s.trailBig,selected:s.selectedBig,number:s.trail})}return{pause,resume:resume.trailBig,inspection:resume.selectedBig,steps}});
  assert.equal(BigInt(pilotAudit.resume),BigInt(pilotAudit.pause)+1n,'pause then inspect then resume retains checkpoint');
  assert.equal(pilotAudit.inspection,'11');
  assert.deepEqual(pilotAudit.steps.map(s=>s.n),['9007199254740991','9007199254740992','9007199254740993','9007199254740994'],'exact progression across Number safety boundary');
  assert.deepEqual(pilotAudit.steps.map(s=>s.selected),pilotAudit.steps.map(s=>s.n));assert.equal(pilotAudit.steps[1].number,null);
  const liveAudit=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id);api.focusBig('8',false);$('pilotSeed').click();$('go').click();const before=api.getState();api.focusBig('97',true);$('zoom').value='2';$('zoom').dispatchEvent(new Event('input'));$('bigScaleRecenter').click();const after=api.getState();return{before:before.trailBig,after:after.trailBig,selected:after.selectedBig,running:after.running}});
  assert.equal(liveAudit.before,liveAudit.after);assert.equal(liveAudit.selected,'97');assert.equal(liveAudit.running,true);
  await page.waitForFunction(n=>BigInt(window.ppCoreRebuildTestAPI.getState().trailBig)>BigInt(n),liveAudit.after,{timeout:5000});
  assert.equal(await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().selectedBig),'97');
  // Real native touch event handlers must preserve the running exact pilot and its checkpoint.
  const gestureAudit=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id),cv=$('cv');
    $('reset').click();const before=api.getState(),rect=cv.getBoundingClientRect();const pt=(id,x,y)=>new Touch({identifier:id,target:cv,clientX:rect.left+x,clientY:rect.top+y,pageX:rect.left+x+scrollX,pageY:rect.top+y+scrollY});
    const fire=(type,touches,changed)=>!cv.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches,changedTouches:changed}));
    const p=before.renderedPoints.find(q=>q.n===37);const target=pt(70,p.x,p.y);const tapStart=fire('touchstart',[target],[target]),tapEnd=fire('touchend',[],[target]);const tapped=api.getState();
    const a=pt(71,100,180),b=pt(71,145,212);const rotateStart=fire('touchstart',[a],[a]),rotateMove=fire('touchmove',[b],[b]);fire('touchend',[],[b]);const rotated=api.getState();
    const c=pt(72,110,190),d=pt(73,230,190),e=pt(72,80,227),f=pt(73,260,227);const pinchStart=fire('touchstart',[c,d],[c,d]),pinchMove=fire('touchmove',[e,f],[e,f]);fire('touchend',[],[e,f]);const pinched=api.getState();
    return{before:before.trailBig,after:pinched.trailBig,running:pinched.running,selection:tapped.selectedBig,finalSelection:pinched.selectedBig,rotate:rotated.yaw!==tapped.yaw&&rotated.pitch!==tapped.pitch,pinch:pinched.zoom!==rotated.zoom,pan:pinched.panY!==rotated.panY,prevented:tapStart&&tapEnd&&rotateStart&&rotateMove&&pinchStart&&pinchMove};
  });
  assert.equal(gestureAudit.before,gestureAudit.after,'gesture actions cannot mutate pilot checkpoint within the same event turn');
  assert.equal(gestureAudit.running,true);assert.equal(gestureAudit.selection,'37','tap selects a real rendered node during pilot');assert.equal(gestureAudit.finalSelection,'37');
  assert.ok(gestureAudit.rotate&&gestureAudit.pinch&&gestureAudit.pan&&gestureAudit.prevented,'native touch rotation, pinch and pan work while pilot runs');
  await page.waitForFunction(n=>BigInt(window.ppCoreRebuildTestAPI.getState().trailBig)>BigInt(n),gestureAudit.after,{timeout:5000});
  assert.equal(await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().selectedBig),'37','tapped selection persists during continuing pilot');
  // Run an exact scan concurrently with pilot and ensure navigation does not change its input/checkpoint.
  const concurrent=await page.evaluate(()=>{const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id);$('scanStart').value='100';$('scanBatch').value='100';$('scanGo').click();const before=api.getState();api.focusBig('101',false);const after=api.getState();return {scanBefore:before.scanNext,scanAfter:after.scanNext,trailBefore:before.trailBig,trailAfter:after.trailBig,running:after.running,engineRunning:after.engineRunning}});
  assert.equal(concurrent.scanBefore,concurrent.scanAfter);assert.equal(concurrent.trailBefore,concurrent.trailAfter);assert.ok(concurrent.running&&concurrent.engineRunning);
  await page.waitForFunction(n=>{const s=window.ppCoreRebuildTestAPI.getState();return BigInt(s.scanNext)>100n&&BigInt(s.trailBig)>BigInt(n)},concurrent.trailAfter,{timeout:15000});
  await page.locator('#scanStop').click();
  assert.equal(await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().running),true,'pausing scan does not stop navigation');
  await page.locator('#halt').click();
  await page.locator('#reset').click();
  
  await page.locator('#tiers').evaluate(e=>{e.value='32';e.dispatchEvent(new Event('input',{bubbles:true}))});
  await page.locator('#zoom').evaluate(e=>{e.value='1';e.dispatchEvent(new Event('input',{bubbles:true}))});
  const tierLabels=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().labelCount);
  assert.ok(tierLabels>100,'tier 32 remains labelled with adaptive density instead of disappearing into unlabeled dots: '+tierLabels);
  // Independently check the default camera, not only the camera left by high-tier flight.
  await page.locator('#reset').click();
  const tier32Default=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  assert.ok(tier32Default.visibleLabelCount>100,'tier 32 default camera has >100 labels entirely inside the canvas: '+tier32Default.visibleLabelCount);
  for(const box of tier32Default.labelRects){const point=tier32Default.renderedPoints.find(p=>p.n===box.n);assert.ok(point&&Math.abs(box.x+box.w/2-point.x)<1e-9&&box.y===point.y+7,'every packed label is centered below its own rendered point');}
  console.log('Tier 32 labels:',tierLabels,'default visible:',tier32Default.visibleLabelCount);
  const tier150Measure=await page.evaluate(()=>{
    const slider=document.getElementById('tiers'),start=performance.now();
    slider.value='150';slider.dispatchEvent(new Event('input',{bubbles:true}));
    return {elapsed:performance.now()-start,state:window.ppCoreRebuildTestAPI.getState()};
  });
  const tier150=tier150Measure.state;
  assert.equal(tier150.tier,150,'exploration tier control reaches the requested 150-row ceiling');
  assert.ok(tier150.labelCount>100,'150-tier view retains adaptive numeric labels: '+tier150.labelCount);
  assert.ok(tier150.visibleLabelCount>100,'tier 150 default camera retains >100 on-canvas labels: '+tier150.visibleLabelCount);
  console.log('Tier 150 labels:',tier150.labelCount,'visible:',tier150.visibleLabelCount,'markers:',tier150.renderedPointCount,'render ms:',tier150Measure.elapsed.toFixed(1));
  assert.ok(tier150Measure.elapsed<8000,`tier-150 synchronous render completes within 8 seconds (actual ${tier150Measure.elapsed.toFixed(1)}ms)`);
  // Verify non-overlap efficiently with the same coarse spatial partition, rather than O(n²) pair comparisons.
  const occupied=new Map(),cellW=64,cellH=16;
  for(const box of tier150.labelRects){
    for(let gx=Math.floor(box.x/cellW);gx<=Math.floor((box.x+box.w)/cellW);gx++)
      for(let gy=Math.floor(box.y/cellH);gy<=Math.floor((box.y+box.h)/cellH);gy++){
        const key=gx+','+gy,items=occupied.get(key)||[];
        for(const b of items)assert.ok(!(box.x<b.x+b.w&&box.x+box.w>b.x&&box.y<b.y+b.h&&box.y+box.h>b.y),`tier-150 labels ${box.n} and ${b.n} do not overlap`);
        items.push(box);occupied.set(key,items);
      }
  }
  assert.ok(tier150.renderedPointCount<=4000,'150-tier view caps rendered points for mobile performance');
  assert.ok(tier150.labelRects.some(box=>box.n%2===0),'even-numbered B/D positions receive numeric labels');
  assert.ok(tier150.renderedPointNumbers.some(n=>n%2===0),'even-numbered B/D positions receive number dots');
  assert.deepEqual([...new Set(tier150.renderedPointNumbers.map(n=>(n-1)%4))].sort(),[0,1,2,3],'ordinary number markers are rendered across all four faces');
  // Full million-integer coverage: count/checkpoint must stay exact over repeated worker batches.
  const millionBaseline=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  await page.locator('#scanBatch').fill('100000'); await page.locator('#scanStart').fill('2'); await page.locator('#scanGo').click();
  await page.waitForFunction(base=>window.ppCoreRebuildTestAPI.getState().checkedCount-base>=1000000,millionBaseline.checkedCount,{timeout:120000});
  await page.locator('#scanStop').click();
  const millionState=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState());
  const millionChecked=millionState.checkedCount-millionBaseline.checkedCount, millionNext=BigInt(millionState.scanNext);
  assert.ok(millionChecked>=1000000,'scan must finish at least one million consecutive integer checks');
  assert.equal(millionChecked,Number(millionNext-2n),'million-scan count must equal the exact next-integer checkpoint distance');
  const millionLimit=Number(millionNext-1n),millionSieve=new Uint8Array(millionLimit+1).fill(1);millionSieve[0]=millionSieve[1]=0;
  for(let p=2;p*p<=millionLimit;p++)if(millionSieve[p])for(let n=p*p;n<=millionLimit;n+=p)millionSieve[n]=0;
  assert.equal(millionState.primeCount-millionBaseline.primeCount,millionSieve.reduce((sum,v)=>sum+v,0),'million-scan prime total must agree with an independent sieve');
  // The world-depth of the head and the trail itself must never fold toward the apex at a lens transition.
  for(const trace of [{tiers:9,seed:1,steps:46,flight:true},{tiers:150,seed:45298,steps:6,flight:false}]){
    await page.reload();
    const failure=await page.evaluate(({tiers,seed,steps,flight})=>{
      const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id);
      $('tiers').value=String(tiers);$('tiers').dispatchEvent(new Event('input'));
      api.inspect(seed);$('pilotSeed').click();
      let n=BigInt(seed),lastY=api.xyzBigInt(api.addressBigInt(n)).y;
      for(let i=0;i<steps;i++){
        $(flight?'flight':'go').click();$('halt').click();
        const head=BigInt(api.getState().trailBig),point=api.xyzBigInt(api.addressBigInt(head));
        if(head!==(flight?api.nextScaleFlight(n):n+1n)||point.y>lastY+1e-12||point.y>api.xyzBigInt(api.addressBigInt(n)).y+1e-12)
          return 'Display reversed at '+head+' from y='+lastY+' to '+point.y;
        n=head;lastY=point.y;
      }
      return null;
    },trace);
    assert.equal(failure,null);
  }
  // High-tier visual LOD keeps sampled history without drawing connecting chords.
  await page.reload();
  const flightPresentation=await page.evaluate(()=>{
    const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id);
    api.inspect(1);$('pilotSeed').click();
    for(let i=0;i<180;i++){$('flight').click();$('halt').click()}
    const before=api.getState();
    $('zoom').value='3.5';$('zoom').dispatchEvent(new Event('input'));
    $('frameTrail').click();
    const after=api.getState();
    return {before,after,returnVisible:!$('frameTrail').hidden};
  });
  assert.equal(flightPresentation.before.trailBig,String(flightSequence(1n,180).at(-1)));
  assert.equal(flightPresentation.before.bigTrailValueCount,181);
  assert.equal(flightPresentation.before.baseAggregated,true);
  assert.equal(flightPresentation.before.labelCount,0);
  assert.ok(flightPresentation.before.flightMarks.length>0&&flightPresentation.before.flightMarks.length<=32);
  for(const [i,p] of flightPresentation.before.flightMarks.entries()){
    assert.ok(flightSequence(1n,180).map(String).includes(p.n),'each visible mark represents an actual face-cycling sample');
    for(const q of flightPresentation.before.flightMarks.slice(0,i))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>=8,'flight marks must not pile up');
  }
  assert.equal(flightPresentation.after.trailBig,flightPresentation.before.trailBig);
  assert.equal(flightPresentation.after.bigTrailValueCount,flightPresentation.before.bigTrailValueCount);
  assert.equal(flightPresentation.after.zoom,1);
  assert.equal(flightPresentation.after.panX,0);assert.equal(flightPresentation.after.panY,0);
  assert.ok(flightPresentation.returnVisible);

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

  // Measure the real renderer while the pilot crosses seams and trims its bounded history.
  await page.reload();
  const endurance=await page.evaluate(()=>{
    const api=window.ppCoreRebuildTestAPI,$=id=>document.getElementById(id);
    $('tiers').value='150';$('tiers').dispatchEvent(new Event('input'));
    const samples=[];
    function run(seed,count,flight=false){
      api.inspect(seed);$('pilotSeed').click();
      let expected=BigInt(seed);
      for(let step=0;step<count;step++){
        const start=performance.now();
        $(flight?'flight':'go').click();$('halt').click();
        samples.push(performance.now()-start);
        expected=flight?api.nextScaleFlight(expected):expected+1n;
        const state=api.getState(),a=api.addressBigInt(expected);
        if(state.trailBig!==String(expected)||Math.abs(state.activeRingRadius-(1-api.xyzBigInt(a).y)/2)>1e-12)
          throw Error('Checkpoint or ring diverged at '+expected);
        if(flight&&state.drawnOrdinaryTrail.length)throw Error('Sampled flight fabricated intermediate visits');
      }
      return api.getState();
    }
    for(let level=146;level<150;level++)run(2*level*(level+1)-2,5);
    const beyond=run(45298,265),flight=run(45301,30,true);
    samples.sort((a,b)=>a-b);
    return {last:beyond.trailBig,length:beyond.bigTrailLength,flightAnchor:flight.bigScaleAnchor,
      median:samples[Math.floor(samples.length*.5)],p95:samples[Math.floor(samples.length*.95)]};
  });
  assert.equal(endurance.last,'45563');assert.equal(endurance.length,240);
  assert.ok(BigInt(endurance.flightAnchor)>1000n);
  console.log('Tier 150, 315 step/pause cycles (ms):',JSON.stringify(endurance));
  await page.reload();
  await page.locator('#numberLayer').selectOption('prime');
  const primeDots=await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().renderedPointNumbers);
  const primes=Array.from({length:179},(_,i)=>i+2).filter(n=>{
    for(let d=2;d*d<=n;d++)if(n%d===0)return false;
    return true;
  });
  assert.deepEqual(primeDots.sort((a,b)=>a-b),primes);
  await page.locator('#numberLayer').selectOption('all');
  for(const opacity of [0,100]){
    const state=await page.locator('#faceOpacity').evaluate((e,v)=>{
      e.value=v;e.dispatchEvent(new Event('input'));return window.ppCoreRebuildTestAPI.getState();
    },String(opacity));
    assert.equal(state.faceOpacity,opacity);assert.equal(state.labelCount,180);
  }
  const gestures=await page.evaluate(()=>{
    const cv=document.getElementById('cv'),api=window.ppCoreRebuildTestAPI;
    const send=(type,points)=>cv.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,
      touches:points.map(([identifier,clientX,clientY])=>new Touch({identifier,clientX,clientY,target:cv}))}));
    send('touchstart',[[1,120,150]]);
    send('touchstart',[[1,120,150],[2,170,150]]);
    send('touchmove',[[1,140,180],[2,190,180]]);
    const pan=api.getState();
    send('touchend',[[1,140,180]]);send('touchmove',[[1,169,200]]);
    const orbit=api.getState();
    send('touchcancel',[]);send('touchmove',[[1,205,230]]);
    return {dx:pan.panX,dy:pan.panY,orbit:orbit.yaw!==pan.yaw,cancel:api.getState().yaw===orbit.yaw,
      selected:api.getState().selected};
  });
  assert.deepEqual(gestures,{dx:5,dy:30,orbit:true,cancel:true,selected:1});
  await page.setViewportSize({width:844,height:390});
  assert.ok((await page.locator('#view').boundingBox()).height<390);
  const outsideScroll=await page.evaluate(()=>{window.scrollTo(0,0);return document.documentElement.scrollHeight>innerHeight});
  assert.ok(outsideScroll);await page.mouse.move(4,380);await page.mouse.wheel(0,300);
  await page.waitForFunction(()=>scrollY>0);
  const owner=await page.evaluate(()=>{
    const $=id=>document.getElementById(id),api=window.ppCoreRebuildTestAPI;
    $('scanGo').click();$('bigSearchStop').click();$('mexpGo').click();
    const active=api.getState();$('scanStop').click();
    return [active.workerOwner,active.engineRunning,api.getState().workerOwner];
  });
  assert.deepEqual(owner,['exact scan',true,null]);
  await page.locator('#bigSearchGo').evaluate(b=>b.click());
  await page.waitForFunction(()=>BigInt(window.ppCoreRebuildTestAPI.getState().bigSearchChecked)>0n);
  const paused=await page.evaluate(()=>{document.getElementById('bigSearchStop').click();return window.ppCoreRebuildTestAPI.getState()});
  await page.locator('#bigSearchGo').evaluate(b=>b.click());
  await page.waitForFunction(n=>BigInt(window.ppCoreRebuildTestAPI.getState().bigSearchNext)>BigInt(n),paused.bigSearchNext);
  const resumed=await page.evaluate(()=>{document.getElementById('bigSearchStop').click();return window.ppCoreRebuildTestAPI.getState()});
  assert.equal(BigInt(resumed.bigSearchChecked)-BigInt(paused.bigSearchChecked),(BigInt(resumed.bigSearchNext)-BigInt(paused.bigSearchNext))/2n);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  await page.goto(new URL('/core-rebuild.html',page.url()).href);
  assert.equal(await page.locator('#kind').textContent(),'NEITHER');
  assert.equal(await page.evaluate(()=>window.ppCoreRebuildTestAPI.getState().renderedPointCount),180);
  await page.context().setOffline(false);
  // The previous shell must be removed on upgrade without clearing another app's cache.
  const upgrade=await browser.newContext();
  await upgrade.addInitScript(()=>{window.Worker=class extends Worker{
    constructor(url,options){super(url,options);window.lastCreatedWorker=this}
  }});
  const fresh=await upgrade.newPage();
  await fresh.route('**/seed-cache',route=>route.fulfill({contentType:'text/html',body:'<title>Cache fixture</title>'}));
  await fresh.goto(new URL('/seed-cache',page.url()).href);
  await fresh.evaluate(async()=>{
    await caches.open('prime-pyramid-shell-v10-exact-independent-pilot');
    await caches.open('other-project-cache');
  });
  await fresh.goto(new URL('/core-rebuild.html',page.url()).href);
  if(preview) await fresh.evaluate(()=>navigator.serviceWorker.register('./service-worker.js'));
  await fresh.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const keys=await fresh.evaluate(()=>caches.keys());
  assert.ok(!keys.includes('prime-pyramid-shell-v10-exact-independent-pilot'));
  assert.ok(keys.includes('other-project-cache'));
  const recovered=await fresh.evaluate(()=>{
    const $=id=>document.getElementById(id),api=window.ppCoreRebuildTestAPI;
    $('scanGo').click();window.lastCreatedWorker.dispatchEvent(new Event('error'));
    const stopped=api.getState(),status=$('engineStatus').textContent;
    $('scanGo').click();const retry=api.getState();$('scanStop').click();
    return [stopped.engineRunning,status,retry.workerOwner,retry.scanNext===stopped.scanNext];
  });
  assert.equal(recovered[0],false);assert.match(recovered[1],/interrupted/);
  assert.deepEqual(recovered.slice(2),['exact scan',true]);
  await upgrade.close();
  assert.deepEqual(errors,[],'core preview has no runtime errors');
  process.stdout.write('Core rebuild smoke passed: exact face/tier/slot mapping, primality, mobile layout, sequential trail and pause/resume state.\\n');
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
