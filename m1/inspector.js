// Inspector tasks have a separate worker and never acquire the scan or flight worker.
let localOnly=false, trackIds=null;
let current=null, pinned=null, request=0, inspectorWorker=null;
const note = text => $('mStatus').textContent=text;
const small = n => math.compactInteger(n,18);
function visibleFace(f) {
  const filter=$('faces').value;
  return filter==='*' || filter===face[f];
}
const survives = n => n>1 && [2,3,5,7,11,13].every(p=>n===p||n%p!==0);
function selectedTrackIds(){
  const mode=$('layer').value;
  if(!current||selectedBig>MAX_SAFE_BIG||!['fixed-slot','right-edge-offset'].includes(mode))return null;
  return new Set([Number(current.n),...current.graph.edges.filter(e=>e.kind===mode).map(e=>Number(e.to))].filter(Number.isSafeInteger));
}
function dotAlpha(n,kind) {
  if(n===selected||n===trail)return 1;
  if(trackIds&&!trackIds.has(n))return survives(n)?.28:.10;
  if($('shadow').value && !survives(n))return .16;
  return $('dim').value && kind==='prime' ? .28 : 1;
}
function drawTrackLabel(box){
  const {x,y,w,h,point,text}=box;
  ctx.save();
  ctx.fillStyle='#04131bec';ctx.fillRect(x-2,y-1,w+4,h+1);
  ctx.fillStyle=point.kind==='prime'?'#ffd166':'#d2fff9';
  ctx.fillText(text,x+w/2,y);
  ctx.strokeStyle='#87c4c9';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(x+w+2,point.y);ctx.lineTo(point.x-7,point.y);ctx.stroke();
  ctx.restore();
}
function drawRelations() {
  const mode=$('layer').value;
  ctx.save();
  if($('shadow').value){
    if($('shadow').value==='heat'){
      for(const p of pts){
        const count=[2,3,5,7,11,13].filter(q=>p.n!==q&&p.n%q===0).length;
        if(!count)continue;
        ctx.strokeStyle='rgba(255,125,88,'+Math.min(1,.18*count)+')';
        ctx.lineWidth=1+count/2;
        ctx.beginPath();ctx.arc(p.x,p.y,4,0,2*Math.PI);ctx.stroke();
      }
    }
    ctx.strokeStyle='#73ffcb88';ctx.lineWidth=1.4;
    ctx.beginPath();
    for(const p of pts)if(survives(p.n)&&(!trackIds||trackIds.has(p.n))){
      ctx.moveTo(p.x+5,p.y);ctx.arc(p.x,p.y,5,0,2*Math.PI);
    }
    ctx.stroke();
  }
  if(mode && current?.n===String(selectedBig)){
    const origin=proj(xyzBigInt(current.graph.inspector.address));
    const points=new Map(current.scene.markers.map(m=>[m.id,proj(xyzBigInt(m.anchor.address))]));
    const used=new Set();
    for(const link of current.scene.links){
      const kind=link.kind;
      const group=['fixed-slot','right-edge-offset'].includes(kind)?'track':
        ['prime-factor','unresolved-cofactor','mersenne-exponent'].includes(kind)?'factor':'prime';
      if(mode!=='all' && mode!==group && mode!==kind)continue;
      const p=points.get(link.to);
      ctx.strokeStyle=group==='prime'?'#ffd166':group==='factor'?'#ff9878':
        kind==='fixed-slot'?'#58f4ed':'#c5a8ff';
      let start=origin;
      if(group==='track' && Math.abs(link.rowDelta)>1){
        const prior=current.scene.links.find(x=>x.kind===kind && x.rowDelta===link.rowDelta-Math.sign(link.rowDelta));
        start=points.get(prior.to);
      }
      ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(p.x,p.y);
      ctx.globalAlpha=.62;ctx.lineWidth=1.4;ctx.stroke();
      ctx.globalAlpha=1;ctx.beginPath();ctx.arc(p.x,p.y,6,0,2*Math.PI);ctx.stroke();
      if(!used.has(link.to))overlayHits.push({x:p.x,y:p.y,n:link.to,kind:'relationship'});
      used.add(link.to);
    }
  }
  ctx.restore();
}
function comparison(){
  if(!pinned || !current){$('compare').textContent='';return}
  const a=pinned.graph.inspector,b=current.graph.inspector;
  const common=a.modularSignature.filter((v,i)=>v.residue===b.modularSignature[i].residue);
  const match=current.profiles.filter(p=>math.trackRow(a.address.n,p.track)!==null);
  $('compare').textContent='Pinned '+small(a.address.n)+' '+a.address.faceName+' · '+a.classification.status+
    '   Δn '+(b.address.n-a.address.n)+'   Δrow '+(b.address.row-a.address.row)+
    '\nShared residues mod '+(common.map(x=>x.modulus).join(', ')||'none')+
    ' · Shared tracks '+(match.map(p=>p.track.kind).join(', ')||'none');
}
function showRecord(data){
  current=data;
  const {address:a,classification:c,factorization:f,neighbors:g,constellations:t,
    modularSignature:s,mersenneExponent:p,wheel6,wheel30}=data.graph.inspector;
  const factors=f.factors.map(x=>x.prime+(x.exponent===1?'':'^'+x.exponent));
  if(!f.complete)factors.push(f.unresolved+' (unresolved)');
  const lines=[
    a.n+' · '+a.faceName+' · tier '+a.tier+' · slot '+(a.slot+1n),
    c.status.toUpperCase()+' · '+c.method+(c.exact?'':' · unproven'),
    'Factors  '+(factors.join(' × ')||'unit'),
    'Previous  '+(g.previous.value??g.previous.status)+'   Next  '+(g.next.value??g.next.status),
    g.containingGap!==null?'Containing gap  '+g.containingGap:'Left / right gaps  '+(g.leftGap??'—')+' / '+(g.rightGap??'—'),
    'Tuples  '+(t.results.map(x=>x.kind+' ('+x.values.join(', ')+')').join(' · ')||(t.complete?'none':'outside exact range')),
    'Residues  '+s.map(x=>x.residue+' mod '+x.modulus).join(' · '),
    'Wheels  6 '+(wheel6?'pass':'out')+' · 30 '+(wheel30?'pass':'out'),
    'Mersenne exponent  '+(p??'none'),
    'Tracks through row r = '+a.row+' (zero-based)'
  ];
  for(const {track,polynomial:q,periodicSurvival:k} of data.profiles){
    const ids=new Set([data.n,...data.graph.edges.filter(e=>e.kind===track.kind).map(e=>e.to)]);
    const path=data.graph.nodes.filter(x=>ids.has(x.id)).sort((x,y)=>x.address.row<y.address.row?-1:1);
    const primes=path.filter(x=>x.classification==='prime').length;
    const unknown=path.filter(x=>!x.exact).length;
    lines.push(track.kind+' '+track.offset+' · 2r² + '+q.b+'r '+(q.c<0n?'− '+(-q.c):'+ '+q.c)+
      ' · r ≥ '+q.minRow+' · '+k.numerator+'/'+k.denominator+' residues survive');
    lines.push(small(path[0].id)+' → '+small(path.at(-1).id)+' · '+primes+'/'+path.length+' verified primes · '+unknown+' unconfirmed');
  }
  lines.push('Periodic masks ignore prime equality exceptions. Survival does not prove primality.');
  $('facts').textContent=lines.join('\n');
  $('links').replaceChildren();
  for(const {kind,to} of data.graph.edges){
    const b=document.createElement('button');
    b.textContent=kind+' · '+small(to);b.title=to;b.onclick=()=>focusBig(to,true);
    $('links').append(b);
  }
  comparison();draw();
}
function localInspection(n){
  localOnly=true;
  const id=++request;
  note('Worker unavailable · local inspection');
  setTimeout(()=>{
    if(id!==request||n!==selectedBig)return;
    try{showRecord(evidence(n))}catch(e){$('facts').textContent=e.message}
  },0);
}
function task(payload){
  if(localOnly)return localInspection(payload.n);
  if(!inspectorWorker){
    const source=makeMath.toString()+';const api=makeMath();onmessage=({data:d})=>{try{postMessage({id:d.id,result:d.text!==undefined?api.restoreEvidence(d.text):api.evidence(d.n)})}catch(e){postMessage({id:d.id,error:e.message})}}';
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    try{inspectorWorker=new Worker(url)}finally{URL.revokeObjectURL(url)}
    inspectorWorker.onerror=event=>{
      event.preventDefault();
      inspectorWorker.terminate();inspectorWorker=null;
      if(selectedBig.toString().length<=1024)localInspection(selectedBig);
    };
    inspectorWorker.onmessage=({data})=>{
      if(data.id!==request)return;
      if(data.error){note(data.error);return}
      if(data.result.n!==String(selectedBig))return;
      showRecord(data.result);
    };
  }
  inspectorWorker.postMessage({id:++request,...payload});
}
function refreshInspection(n){
  ++request;current=null;
  $('chip').textContent=small(n);$('links').replaceChildren();
  $('facts').textContent='';comparison();
  if(!$('m1').open && !$('layer').value)return;
  if(n.toString().length>1024){$('facts').textContent='Inspector limited to 1024 digits. Exact focus remains available.';return}
  $('facts').textContent='Checking '+small(n)+'…';
  try{task({n})}catch{localInspection(n)}
}
$('m1').ontoggle=()=>{if($('m1').open&&!current)refreshInspection(selectedBig)};
for(const id of ['faces','dim','layer','shadow'])$(id).onchange=()=>{
  if($('layer').value&&!current)refreshInspection(selectedBig);
  draw();
};
$('jump').onclick=()=>{try{focusBig($('target').value,true);note('')}catch(e){note(e.message)}};
$('target').onkeydown=e=>{if(e.key==='Enter')$('jump').click()};
$('returnN').onclick=()=>{$('reset').click();focusBig(selectedBig,true)};
$('pin').onclick=()=>{
  if(!pinned&&!current)return note('Wait for inspection.');
  pinned=pinned?null:current;$('pin').textContent=pinned?'Unpin':'Pin for comparison';comparison();
};
$('copyN').onclick=async()=>{
  if(!current)return note('Wait for inspection.');
  const text=$('facts').textContent;
  try{await navigator.clipboard.writeText(text);note('Details copied.')}
  catch{$('record').value=text;$('record').select();note('Select Copy to copy the highlighted details.')}
};
function exportRecord(save){
  if(!current)return note('Wait for inspection.');
  const text=serializeEvidence(current);
  $('record').value=text;$('record').select();note('Canonical JSON prepared for '+small(current.n));
  if(save){
    const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='prime-pyramid-evidence.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
}
$('exportN').onclick=()=>exportRecord(false);
$('downloadN').onclick=()=>exportRecord(true);
$('restoreN').onclick=()=>{
  try{
    const record=restoreEvidence($('record').value);
    focusBig(record.n,true);note('Replayed and verified '+small(record.n));
  }catch(e){note('Rejected · '+e.message)}
};
const dev=text=>$('devState').textContent=text;
$('continueDev').onclick=()=>dev('Next checkpoint · Test selection, running flight, offline reload and both orientations on iPhone Safari and Brave. Send “Continue M1 validation” in chat to resume development.');
$('viewBuild').onclick=()=>view.scrollIntoView();
$('auditDev').onclick=()=>dev('M1 preview · V17 production separate · selected '+small(selectedBig)+' · checkpoint '+small(trailBig)+' · '+(running?'running':'paused')+' · '+overlayHits.length+' overlay targets');
$('faultDev').onclick=()=>dev('Copy into chat with what happened and what you expected. M1 · '+W+'×'+H+' · tier '+tier+' · selected '+selectedBig+' · trail '+trailBig+' · layer '+($('layer').value||'off'));
$('testDev').onclick=()=>{
  try{
    const a=addressBigInt(selectedBig);
    if(integerAtAddress(a.row,a.face,a.slot)!==selectedBig)throw Error('Address mismatch');
    restoreEvidence(serializeEvidence(evidence(59n)));
    draw();dev('Address and 59 replay passed. Canvas redrawn. Report any remaining fault in chat.');
  }catch(e){dev(e.message)}
};
$('researchDev').onclick=()=>{
  $('m1').open=true;$('dim').value='';$('layer').value='fixed-slot';$('shadow').value='on';
  $('faces').value='C';$('tiers').value=21;$('tiers').oninput();
  $('numberLayer').value='all';$('numberLayer').onchange();
  $('reset').click();yaw=Math.PI/4;pitch=.05;zoom=1.08;$('zoom').value=zoom;
  focusBig(59n,false);view.scrollIntoView();
  dev('Face C · 59 to 859 · fixed slot 5 · 15 of 17 prime. Composite exceptions 703 and 779.');
};
$('designDev').onclick=()=>{const d=$('faceOpacity').closest('details');d.open=true;d.scrollIntoView()};

$('corridor').onclick=()=>$('researchDev').click();
$('clearLayers').onclick=()=>{
  for(const id of ['dim','shadow','layer'])$(id).value='';
  $('faces').value='*';$('numberLayer').value='all';$('numberLayer').onchange();
  $('reset').click();
};
$('originView').onclick=()=>{
  const grid=$('originGrid');grid.replaceChildren();
  const start=selectedBig;
  $('originNote').textContent='Local origin '+small(start)+' · 3 levels. Each column is a local face. Letters on buttons give canonical faces.';
  for(const text of ['Local A','Local B','Local C','Local D']){
    const label=document.createElement('span');label.textContent=text;grid.append(label);
  }
  for(const {local,canonical:a} of math.offsetView(start)){
    const b=document.createElement('button');
    b.textContent=small(a.n)+a.faceName;
    b.title='Local level '+local.tier+' slot '+(local.slot+1n)+' · exact n '+a.n;
    if(local.slot===0n)b.style.borderTopColor='#71dfb1';
    b.onclick=()=>focusBig(a.n,true);grid.append(b);
  }
};
$('closeOrigin').onclick=()=>{$('originNote').textContent='';$('originGrid').replaceChildren()};
$('symbol').onclick=()=>{
  try{
    const m=math.mersenneSymbol($('power').value);
    $('symbolText').textContent=m.expression+' · '+m.bits+' bits · face '+face[m.face]+
      (m.exponent<=3401n?' · exact value selected':' · symbolic only, selection unchanged');
    if(m.exponent<=3401n)focusBig(math.mersenneValue(m.exponent),true);
  }catch(e){$('symbolText').textContent=e.message}
};
