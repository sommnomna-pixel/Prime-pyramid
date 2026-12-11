import {address,trackIdentity,trackValue,parsePositiveInteger,integerAtAddress,deterministicPrime64,classify,sieve,ADDRESS_SCHEMA,modPowBig,gcd} from './canonical-v1.mjs';
export const REGISTER = Object.freeze({source:'https://www.mersenne.org/primes/',snapshot:'2026-11-30',
  exponents:Object.freeze([2,3,5,7,13,17,19,31,61,89,107,127,521,607,1279,2203,2281,3217,4253,4423,9689,9941,11213,19937,21701,23209,44497,86243,110503,132049,216091,756839,859433,1257787,1398269,2976221,3021377,6972593,13466917,20996011,24036583,25964951,30402457,32582657,37156667,42643801,43112609,57885161,74207281,77232917,82589933,136279841])});
const bound=(v,lo,hi)=>{if(!Number.isSafeInteger(v)||v<lo||v>hi)throw RangeError('Expected integer in '+lo+'–'+hi);return v};
export function nextExponent(p){
  bound(p,1,999999900);
  do{p++}while(!deterministicPrime64(BigInt(p)));
  return p;
}
// For odd p=2k+1, q=2^(2k-1)-1. Subtract T_(2^k-1) to get slot.
export function mersenneLocation(p){
  bound(p,2,1000000000);
  const prime=deterministicPrime64(BigInt(p));
  const k=(p-1)/2;
  const symbolic=p===2?{tier:'1',row:'0',slot:'0'}:p%2?
    {tier:'2^'+k,row:'2^'+k+' - 1',slot:'2^'+(k-1)+' - 1'}:null;
  if(!symbolic && p>4096)throw RangeError('Use a prime exponent for large symbolic addresses');
  const exact=p<=4096?address((1n<<BigInt(p))-1n):null;
  // Interval enclosing log10(2) with outward rounding. Refuse ambiguous digit counts.
  const scale=10n**30n,low=301029995663981195213738894724n;
  const d=BigInt(p)*low/scale;
  return {p,primeExponent:prime,expression:'2^'+p+' − 1',schema:ADDRESS_SCHEMA,face:'C',
    digits:d===BigInt(p)*(low+1n)/scale?Number(d)+1:null,symbolic,exact,
    status:REGISTER.exponents.includes(p)?'catalogued prime':prime?'unverified':'composite exponent, composite value'};
}
export function llEvidence(p){
  bound(p,2,4096);
  if(!deterministicPrime64(BigInt(p)))throw RangeError('Prime exponent required');
  const bits=BigInt(p),m=(1n<<bits)-1n;
  let r=p===2?0n:4n,fold=r;
  for(let i=0;i<p-2;i++){
    r=(r*r-2n+m)%m;
    let x=fold*fold+m-2n;
    while(x>m)x=(x&m)+(x>>bits);
    fold=x===m?0n:x;
    if(r!==fold)throw Error('LL reduction mismatch');
  }
  return {schema:'pp.ll.v1',p,steps:p-2,residue:String(r),status:r===0n?'prime':'composite',reductions:['remainder','binary fold']};
}
export function verifyLL(text){
  if(typeof text!=='string'||text.length>4096)throw RangeError('Invalid LL record');
  const actual=llEvidence(JSON.parse(text).p);
  if(JSON.stringify(actual)!==text.trim())throw Error('LL replay mismatch');
  return actual;
}
export const MODES=Object.freeze(['fixed','right','wrap','zigzag','prime','twin','026','046','mersenne','plus']);
export function routePoint(origin,mode,index){
  bound(index,0,1000000000);
  if(!MODES.includes(mode))throw RangeError('Unknown path');
  const start=parsePositiveInteger(origin),a=address(start),j=BigInt(index),row=a.row+j;
  if(mode==='mersenne'||mode==='plus'){
    const p=bound(Number(start)+index,2,4096);
    return (1n<<BigInt(p))+(mode==='plus'?1n:-1n);
  }
  if(mode==='prime')return start+j;
  if(mode==='wrap')return integerAtAddress(row,(a.face+index)%4,a.slot);
  if(mode==='zigzag')return integerAtAddress(row,a.face,a.slot+j%2n);
  return mode==='right'?trackValue(row,a.face,a.row-a.slot,'right-edge-offset'):trackValue(row,a.face,a.slot);
}
export function stepRoute(origin,mode,index){
  const n=routePoint(origin,mode,index);
  const offsets=({twin:[0n,2n],'026':[0n,2n,6n],'046':[0n,4n,6n]})[mode]||[0n];
  const members=offsets.map(d=>classify(n+d,{allowProbable:n+d<1n<<512n}));
  return {index,n,members,hit:members.every(x=>x.status==='prime'),address:address(n)};
}
export function tileFor(value,shift=8){
  bound(shift,0,4096);
  const a=address(value),size=1n<<BigInt(shift),id=(a.n-1n)/size;
  return {schema:ADDRESS_SCHEMA,key:ADDRESS_SCHEMA+'/'+shift+'/'+id,first:id*size+1n,last:(id+1n)*size};
}
export function coverage(ranges){
  if(!Array.isArray(ranges)||ranges.length>10000)throw RangeError('Range budget');
  const list=ranges.map(([a,b])=>{
    const l=parsePositiveInteger(a),r=parsePositiveInteger(b);
    if(r<l)throw RangeError('Reversed range');return [l,r];
  }).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
  const merged=[];
  for(const [l,r] of list){
    const prev=merged.at(-1);
    if(!prev||l>prev[1]+1n)merged.push([l,r]);
    else if(r>prev[1])prev[1]=r;
  }
  return {merged,count:merged.reduce((s,[a,b])=>s+b-a+1n,0n)};
}
// Small self-contained Pratt certificates, deliberately independent of MR in verification.
export function pratt(value){
  const n=bound(value,2,1000000);
  if(n===2)return {n:2};
  if(!deterministicPrime64(BigInt(n)))throw Error('Prime required');
  let x=n-1;
  const factors=[];
  for(let q=2;q<=x;q++)if(x%q===0){
    let e=0;while(x%q===0){e++;x/=q}
    factors.push({e,proof:pratt(q)});
  }
  for(let a=2;a<n;a++)if(factors.every(f=>modPowBig(BigInt(a),BigInt((n-1)/f.proof.n),BigInt(n))!==1n))
    return {n,a,factors};
  throw Error('No witness');
}
export function verifyPratt(proof,expected){
  let budget=128;
  function visit(p){
    if(--budget<0)return false;
    const n=bound(p.n,2,1000000);
    if(n===2)return Object.keys(p).length===1;
    if(!Array.isArray(p.factors)||p.factors.length>8||Object.keys(p).length!==3)return false;
    const a=BigInt(bound(p.a,2,n-1)),N=BigInt(n);
    let remaining=n-1,last=1;
    for(const f of p.factors){
      const q=bound(f.proof.n,last+1,n-1);last=q;
      if(Object.keys(f).length!==2||!visit(f.proof))return false;
      for(let i=0;i<bound(f.e,1,20);i++){if(remaining%q)return false;remaining/=q}
      if(gcd(modPowBig(a,(N-1n)/BigInt(q),N)-1n,N)!==1n)return false;
    }
    return remaining===1&&modPowBig(a,N-1n,N)===1n;
  }
  try{return proof.n===expected&&visit(proof)}catch{return false}
}

// Only the cursor persists. Do not import test counts or prime claims from storage.
export function routeCursor(origin,mode,next=0){
  const start=parsePositiveInteger(origin);
  if(start.toString().length>1024)throw RangeError('Path origin limited to 1024 digits');
  bound(next,0,1000000000);
  const last=next?routePoint(start,mode,next-1):null;
  if(!next)routePoint(start,mode,0);
  return {schema:'pp.route.v1',mapping:ADDRESS_SCHEMA,origin:String(start),mode,next,last:last===null?null:String(last)};
}
export function restoreRoute(text){
  if(typeof text!=='string'||text.length>4096)throw RangeError('Invalid checkpoint size');
  const {origin,mode,next}=JSON.parse(text);
  const cursor=routeCursor(origin,mode,next);
  if(JSON.stringify(cursor)!==text)throw Error('Checkpoint mismatch');
  return cursor;
}
