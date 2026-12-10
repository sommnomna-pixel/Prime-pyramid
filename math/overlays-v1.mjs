// M1 mathematical overlay contract. No renderer dependencies; exact addresses remain primary.
import {address,parsePositiveInteger,deterministicPrime64,mod,trackValue,trackIdentity,tierBounds,classify} from './canonical-v1.mjs';
import {inspectRelationships,CONSTELLATIONS} from './relationships-v1.mjs';
export const OVERLAY_SCHEMA='pp.overlay.v1';
const bounded=(v,lo,hi,name)=>{if(!Number.isSafeInteger(v)||v<lo||v>hi)throw new RangeError(name+' outside supported bounds');return v};
function primeModuli(values){
  if(!Array.isArray(values)||values.length<1||values.length>32)throw new RangeError('1..32 distinct prime moduli required');
  const primes=values.map(x=>parsePositiveInteger(x,2n));
  if(new Set(primes).size!==primes.length||primes.some(p=>p>997n||deterministicPrime64(p)!==true))throw new RangeError('Distinct prime moduli <=997 required');
  return primes;
}
function normalizeTrack(track){
  if(!track||!['fixed-slot','right-edge-offset'].includes(track.kind)||!Number.isInteger(track.face)||track.face<0||track.face>3||typeof track.offset!=='bigint'||track.offset<0n)throw new RangeError('Invalid canonical track');
  return {kind:track.kind,face:track.face,offset:track.offset};
}
function offsetsFor(pattern){
  if(pattern==='single')return [0n];
  if(!Object.hasOwn(CONSTELLATIONS,pattern))throw new RangeError('Unknown pattern');
  return CONSTELLATIONS[pattern];
}
export function trackPolynomial(track){
  const t=normalizeTrack(track);
  return {a:2n,b:t.kind==='fixed-slot'?2n:6n,c:(t.kind==='fixed-slot'?4n:-4n)*t.offset+BigInt(t.face)+1n,minRow:t.offset};
}
function evaluatePolynomial(p,r){return (p.a*r+p.b)*r+p.c}
// These are periodic divisibility profiles, not proof that all values in a residue class are composite.
// Actual equality n=p is handled when assessing a real row, not in the periodic mask.
export function modularTrackProfile(track,{moduli=[2n,3n,5n,7n,11n,13n],pattern='single'}={}){
  const t=normalizeTrack(track),p=trackPolynomial(t),offsets=offsetsFor(pattern);
  const profiles=primeModuli(moduli).map(prime=>{
    const blocked=[],allowed=[];
    for(let r=0n;r<prime;r++){
      const base=evaluatePolynomial(p,r);
      const divisibleOffsets=offsets.filter(d=>mod(base+d,prime)===0n);
      if(divisibleOffsets.length)blocked.push({residue:r,divisibleOffsets:[...divisibleOffsets]});else allowed.push(r);
    }
    return {prime,period:prime,blocked,allowed,allowedCount:allowed.length,blockedCount:blocked.length};
  });
  // Exact rational fraction of row residues surviving all divisibility masks by CRT.
  // This does not account for the finite prime-equality exceptions.
  const numerator=profiles.reduce((v,x)=>v*BigInt(x.allowedCount),1n),denominator=profiles.reduce((v,x)=>v*x.period,1n);
  return {schema:OVERLAY_SCHEMA,track:t,polynomial:p,pattern,offsets:[...offsets],profiles,periodicSurvival:{numerator,denominator},meaning:'periodic-divisibility-only; prime equality exceptions excluded'};
}
export function residueAssessment(value,{moduli=[2n,3n,5n,7n,11n,13n],pattern='single'}={}){
  const n=parsePositiveInteger(value),ps=primeModuli(moduli),offsets=offsetsFor(pattern);
  const members=offsets.map(offset=>{
    const v=n+offset,divisors=ps.filter(p=>v!==p&&v%p===0n),exceptions=ps.filter(p=>v===p);
    return {n:v,offset,divisors,primeEqualityExceptions:exceptions,status:v===1n?'neither':divisors.length?'excluded-composite':'survivor'};
  });
  return {n,pattern,members,status:members.every(x=>x.status==='survivor')?'survivor':'excluded',meaning:'survival is not primality evidence'};
}
export function trackOverlay(track,{firstRow,lastRow,moduli=[2n,3n,5n,7n,11n,13n],pattern='single',maxRows=512}={}){
  const t=normalizeTrack(track),p=trackPolynomial(t);
  if(typeof firstRow!=='bigint'||typeof lastRow!=='bigint'||firstRow<p.minRow||lastRow<firstRow)throw new RangeError('Invalid track interval');
  bounded(maxRows,1,4096,'row limit');if(lastRow-firstRow+1n>BigInt(maxRows))throw new RangeError('Track overlay too wide');
  const profile=modularTrackProfile(t,{moduli,pattern}),points=[];
  for(let row=firstRow;row<=lastRow;row++){
    const n=trackValue(row,t.face,t.offset,t.kind),assessment=residueAssessment(n,{moduli,pattern});
    points.push({address:address(n),assessment});
  }
  return {schema:OVERLAY_SCHEMA,kind:'track-residue',profile,firstRow,lastRow,points,coverage:'every row in interval; constellation offsets can lie outside selected track'};
}
// A bounded row/face window. No fake intermediate coordinates, no inferred prime states.
export function residueOverlay({firstTier,lastTier,faces=[0,1,2,3],moduli=[2n,3n,5n,7n,11n,13n],maxPoints=4096}={}){
  const first=parsePositiveInteger(firstTier),last=parsePositiveInteger(lastTier);
  bounded(maxPoints,1,65536,'point limit');
  if(last<first||!Array.isArray(faces)||!faces.length||new Set(faces).size!==faces.length||faces.some(f=>!Number.isInteger(f)||f<0||f>3))throw new RangeError('Invalid overlay window');
  const ps=primeModuli(moduli),count=BigInt(faces.length)*(last-first+1n)*(first+last)/2n;
  if(count>BigInt(maxPoints))throw new RangeError('Overlay window too large; narrow tiers/faces');
  const points=[],counts={survivor:0,excluded:0,neither:0};
  for(let tier=first;tier<=last;tier++)for(let slot=0n;slot<tier;slot++)for(const face of faces){
    const n=trackValue(tier-1n,face,slot),assessment=residueAssessment(n,{moduli:ps});
    const status=n===1n?'neither':assessment.status;counts[status]++;
    points.push({address:address(n),status,divisors:assessment.members[0].divisors,primeEqualityExceptions:assessment.members[0].primeEqualityExceptions});
  }
  return {schema:OVERLAY_SCHEMA,kind:'residue-shadow',firstTier:first,lastTier:last,faces:[...faces],moduli:ps,points,counts,coverage:'complete bounded window'};
}
export function relationshipGraph(value,{trackRadius=2,factorOptions={},neighborOptions={},classificationOptions={}}={}){
  bounded(trackRadius,0,16,'track radius');
  const info=inspectRelationships(value,{factorOptions,neighborOptions,classificationOptions}),n=info.address.n;
  const nodes=new Map(),edges=[],groups=[],edgeKeys=new Set();
  const node=v=>{
    const id=String(v);
    if(!nodes.has(id)){
      const evidence=v===n?info.classification:classify(v);
      nodes.set(id,{id,address:address(v),classification:evidence.status,exact:evidence.exact,method:evidence.method});
    }
    return id;
  };
  const link=(v,kind,evidence,detail={})=>{
    const from=node(n),to=node(v);if(from===to)return;
    const key=from+'|'+to+'|'+kind;
    if(!edgeKeys.has(key)){edgeKeys.add(key);edges.push({from,to,kind,evidence,...detail})}
  };
  node(n);
  for(const f of info.factorization.factors)link(f.prime,'prime-factor','verified',{exponent:f.exponent});
  if(info.factorization.unresolved>1n&&info.factorization.unresolved!==n)link(info.factorization.unresolved,'unresolved-cofactor','exact-divisor; primality not established');
  for(const [kind,x] of [['previous-prime',info.neighbors.previous],['next-prime',info.neighbors.next]])if(x.status==='found')link(x.value,kind,'verified',{distance:x.distance});
  if(info.mersenneExponent!==null)link(info.mersenneExponent,'mersenne-exponent','exact identity; exponent not necessarily prime');
  for(const tuple of info.constellations.results){
    const ids=tuple.values.map(node);
    groups.push({id:tuple.kind+':'+tuple.start,kind:tuple.kind,members:ids,evidence:'verified primes'});
    for(const v of tuple.values)link(v,tuple.kind,'verified primes');
  }
  const id=trackIdentity(n);
  for(const [kind,offset] of [['fixed-slot',id.fixedSlot],['right-edge-offset',id.rightEdgeOffset]]){
    for(let delta=-trackRadius;delta<=trackRadius;delta++){
      const row=id.row+BigInt(delta);if(!delta||row<offset)continue;
      link(trackValue(row,id.face,offset,kind),kind,'exact geometric identity',{rowDelta:delta});
    }
  }
  return {schema:OVERLAY_SCHEMA,kind:'relationship-graph',selected:String(n),nodes:[...nodes.values()],edges,groups,limits:{factorizationComplete:info.factorization.complete,unresolved:info.factorization.unresolved,previous:info.neighbors.previous.status,next:info.neighbors.next.status,constellationsComplete:info.constellations.complete},inspector:info};
}
// Scene adapter preserves exact address; only the displayed normalized face fraction is approximate.
// The existing V17 renderer must supply its own radial compression and camera projection.
export function overlayAnchor(value){
  const a=address(value),denominator=a.row===0n?1n:a.row;
  return {schema:OVERLAY_SCHEMA,address:a,face:a.face,faceFraction:{numerator:a.slot,denominator},firstRow:a.row===0n};
}
export function sceneData(graph){
  if(graph?.schema!==OVERLAY_SCHEMA||graph.kind!=='relationship-graph')throw new TypeError('Relationship graph required');
  return {schema:OVERLAY_SCHEMA,kind:'scene-data',selected:graph.selected,markers:graph.nodes.map(n=>({id:n.id,anchor:overlayAnchor(n.address.n),classification:n.classification,exact:n.exact})),links:graph.edges.map(e=>({...e,geometry:'relationship-link; not a traversed integer path'})),groups:graph.groups};
}
