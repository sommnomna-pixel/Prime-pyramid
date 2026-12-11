let path=null,pathRunning=false,trackCamera=true,pathTimer,historyDots=[],hits=0,unknown=0,steps=0;
const pathKey='pp.m2.cursor.v1',notePath=t=>$('pathMessage').textContent=t;
const family=mode=>['mersenne','plus'].includes(mode);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function renderPath(){
  const state=pathRunning?'Pause':path?'Resume':'Start';
  $('routeToggle').textContent=state+' path'+(path?' · '+path.next:'');
  $('runPath').disabled=$('onePath').disabled=pathRunning;
  if(!path)return;
  const label=[...$('pathMode').options].find(o=>o.value===path.mode).textContent;
  $('pathChip').textContent=label+' · '+path.next;
  const last=historyDots.at(-1);
  const lines=[label+' from '+small(path.origin)+' · next index '+path.next,
    'This run · '+steps+' positions · '+hits+' exact hits · '+unknown+' unresolved'];
  if(last){
    const a=last.address,t=math.tileFor(a.n);
    lines.push('Face '+a.faceName+' · tier '+small(a.tier)+' · slot '+small(a.slot+1n)+(a.tier>BigInt(tier)?' · compressed':''));
    lines.push(last.members.map(m=>small(m.n)+' '+m.status+' ('+m.method+')').join(' / '));
    lines.push('256-value region '+small(t.first)+' – '+small(t.last));
  }else if(path.last)lines.push('Restored after '+small(path.last));
  $('pathRead').textContent=lines.join('\n');
}
function savePath(){
  if(!path)return;
  try{localStorage.setItem(pathKey,JSON.stringify(path))}
  catch{notePath('Local save unavailable. Copy the checkpoint before closing.')}
}
function pausePath(){
  if(!pathRunning)return;
  pathRunning=false;clearTimeout(pathTimer);savePath();renderPath();
}
function installPath(cursor){
  pausePath();path=cursor;trackCamera=true;historyDots=[];hits=steps=unknown=0;
  $('pathHits').replaceChildren();$('pathMode').value=path.mode;
  if(family(path.mode))$('pathP').value=path.origin;
  notePath('Paused · cursor saved locally where supported.');savePath();renderPath();draw();
}
function newPath(){
  const mode=$('pathMode').value;
  installPath(math.routeCursor(family(mode)?$('pathP').value:selectedBig,mode));
}
function followAddress(a){
  pilotLens=true;bigScaleAnchor=a.row||1n;bigScaleActive=a.row>=BigInt(tier);
}
function advancePath(){
  try{
    const point=math.stepRoute(path.origin,path.mode,path.next);
    const cursor=math.routeCursor(path.origin,path.mode,path.next+1);
    const excluded=point.members.some(m=>['composite','neither'].includes(m.status));
    point.color=point.hit?'#ffd166':excluded?'#52e1cd':'#cfabff';
    path=cursor;steps++;if(!point.hit&&!excluded)unknown++;
    if(point.hit){
      hits++;
      const b=document.createElement('button');b.textContent=point.members.map(m=>small(m.n)).join(' · ');
      b.onclick=()=>focusBig(point.n,true);$('pathHits').prepend(b);
      if($('pathHits').children.length>12)$('pathHits').lastChild.remove();
    }
    historyDots.push(point);if(historyDots.length>64)historyDots.shift();
    if(trackCamera)followAddress(point.address);
    savePath();renderPath();draw();
    if(family(path.mode)&&BigInt(path.origin)+BigInt(path.next)>4096n){
      pausePath();notePath('Exponent 4096 reached. Choose a new path.');return;
    }
    if(pathRunning)pathTimer=setTimeout(advancePath,Number($('pathDelay').value));
  }catch(e){pausePath();notePath(e.message)}
}
function launchPath(continuous){
  if(pathRunning)return;
  try{
    if(!path)newPath();
    if(running)$('halt').click();
    pathRunning=continuous;notePath('');advancePath();
  }catch(e){notePath(e.message)}
}
function drawPath(){
  if(!historyDots.length)return;
  ctx.save();
  let previous;
  for(const [i,d] of historyDots.entries()){
    const p=proj(xyzBigInt(d.address)),tip=i===historyDots.length-1;
    ctx.globalAlpha=tip?1:.16+.64*(i+1)/historyDots.length;
    ctx.strokeStyle=d.color;ctx.fillStyle=d.color;ctx.lineWidth=1.6;
    if(previous&&!family(path.mode)){
      ctx.beginPath();ctx.moveTo(previous.x,previous.y);ctx.lineTo(p.x,p.y);ctx.stroke();
    }
    if(tip){
      ctx.shadowBlur=motion.matches?0:16;ctx.shadowColor=d.color;
      ctx.beginPath();ctx.arc(p.x,p.y,9,0,2*Math.PI);ctx.stroke();
    }
    ctx.beginPath();ctx.arc(p.x,p.y,tip?5:3,0,2*Math.PI);ctx.fill();
    overlayHits.unshift({x:p.x,y:p.y,n:String(d.n),kind:'path'});previous=p;
  }
  ctx.restore();
}
$('routeToggle').onclick=()=>pathRunning?pausePath():launchPath(true);
$('runPath').onclick=()=>launchPath(true);
$('onePath').onclick=()=>launchPath(false);
$('stopPath').onclick=pausePath;
$('newPath').onclick=()=>{try{newPath()}catch(e){notePath(e.message)}};
$('demoPath').onclick=()=>{
  if(running)$('halt').click();
  pausePath();$('researchDev').click();$('layer').value='';$('m1').open=false;
  installPath(math.routeCursor(59,'fixed'));launchPath(true);
};
$('centerPath').onclick=()=>{
  if(!path?.last)return notePath('Step once first.');
  if(running)$('halt').click();
  trackCamera=true;$('reset').click();followAddress(math.address(path.last));draw();view.scrollIntoView();
};
$('pathDelay').oninput=()=>$('delayText').textContent=$('pathDelay').value+' ms';
$('saveCursor').onclick=async()=>{
  if(!path)return notePath('Choose a path first.');
  const text=JSON.stringify(path);$('cursorText').value=text;$('cursorText').select();
  try{await navigator.clipboard.writeText(text);notePath('Checkpoint copied.')}catch{notePath('Copy the selected checkpoint text.')}
};
$('loadCursor').onclick=()=>{try{installPath(math.restoreRoute($('cursorText').value))}catch(e){notePath(e.message)}};
addEventListener('pagehide',pausePath);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausePath()});
try{
  const saved=localStorage.getItem(pathKey);
  if(saved){path=math.restoreRoute(saved);$('pathMode').value=path.mode;if(family(path.mode))$('pathP').value=path.origin;renderPath()}
}catch{notePath('Could not restore a local checkpoint.')}
for(const p of math.REGISTER.exponents)$('knownP').add(new Option('M('+p+')',p));
$('knownP').value='127';
const proofNote=t=>$('pathInfo').textContent=t;
const proofAction=fn=>()=>{try{fn()}catch(e){proofNote(e.message)}};
const exponent=()=>Number(math.parsePositiveInteger($('proofP').value,2n));
function inspectM(){
  const m=math.mersenneLocation(exponent());
  const tierText=m.symbolic?.tier??m.exact.tier;
  const slotText=m.symbolic?.slot??m.exact.slot;
  proofNote(m.expression+' · '+m.status+' · '+m.digits+' digits\nC · tier '+tierText+' · zero-based slot '+slotText+(m.exact?'':' · symbolic only'));
  if(m.exact)focusBig(m.exact.n,true);
}
$('knownP').onchange=proofAction(()=>{$('proofP').value=$('knownP').value;inspectM()});
$('showM').onclick=proofAction(inspectM);
$('nextM').onclick=proofAction(()=>{$('proofP').value=math.nextExponent(exponent());inspectM()});
$('proveM').onclick=proofAction(()=>{
  const record=math.llEvidence(exponent());$('proofText').value=JSON.stringify(record);
  proofNote('M('+record.p+') · '+record.status+' · both reductions agree');
});
$('proveN').onclick=proofAction(()=>{
  const n=Number(selectedBig),proof=math.pratt(n);
  if(!math.verifyPratt(proof,n))throw Error('Certificate failed');
  $('proofText').value=JSON.stringify({schema:'pp.pratt.v1',n,proof});
  proofNote(n+' · verified prime by Pratt certificate');
});
$('verifyProof').onclick=proofAction(()=>{
  const text=$('proofText').value,record=JSON.parse(text);
  if(record.schema==='pp.ll.v1'){
    const ll=math.verifyLL(text);proofNote('Replayed M('+ll.p+') · '+ll.status);
  }else if(record.schema==='pp.pratt.v1'&&math.verifyPratt(record.proof,record.n))proofNote(record.n+' · verified prime by Pratt certificate');
  else throw Error('Invalid proof');
});
