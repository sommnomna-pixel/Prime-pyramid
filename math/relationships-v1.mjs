// M1 isolated research relationships. Exact evidence only; bounded incomplete work is explicit.
import {address,parsePositiveInteger,deterministicPrime64,UINT64_LIMIT,gcd,isqrtBigInt,inspectInteger} from './canonical-v1.mjs';

function boundedInt(value,min,max,label){if(!Number.isSafeInteger(value)||value<min||value>max)throw new RangeError(label+' outside supported bounds');return value}
const smallPrimes=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n,41n,43n,47n,53n,59n,61n,67n,71n,73n,79n,83n,89n,97n];
// Deterministic bounded Pollard rho, for unsigned 64-bit cofactors only.
// Budget counts polynomial evaluations, not elapsed time. No probabilistic factor claims.
function rho(n,budget){
  if(n%2n===0n)return 2n;
  for(let seed=1n;seed<=24n&&budget.left>=3;seed++){
    let x=2n+seed,y=x,d=1n;
    const f=v=>(v*v+seed)%n;
    while(d===1n&&budget.left>=3){
      x=f(x);y=f(f(y));budget.left-=3;d=gcd(x-y,n);
    }
    if(d>1n&&d<n)return d;
  }
  return null;
}
export function verifyFactorization(record){
  try{
    if(!record||typeof record.n!=='bigint'||record.n<1n||typeof record.unresolved!=='bigint'||record.unresolved<1n||!Array.isArray(record.factors))return false;
    if(record.complete!==(record.unresolved===1n))return false;
    const n=record.n;let product=record.unresolved,last=1n;
    if(product>n||record.factors.length>n.toString(2).length)return false;
    for(const f of record.factors){
      if(typeof f.prime!=='bigint'||f.prime<=last||deterministicPrime64(f.prime)!==true||!Number.isSafeInteger(f.exponent)||f.exponent<1||f.exponent>n.toString(2).length)return false;
      // Multiply in bounded steps, reject oversized or false certificates early.
      for(let i=0;i<f.exponent;i++){product*=f.prime;if(product>n)return false}
      last=f.prime;
    }
    return product===n;
  }catch{return false}
}
export function factorInteger(value,{maxRhoSteps=120000}={}){
  const n=parsePositiveInteger(value),budget={left:boundedInt(maxRhoSteps,0,1000000,'rho budget')};
  const factors=new Map();let unresolved=1n,remaining=n;
  const push=(p,e=1)=>factors.set(p,(factors.get(p)||0)+e);
  for(const p of smallPrimes){
    let exponent=0;
    while(remaining%p===0n){remaining/=p;exponent++}
    if(exponent)push(p,exponent);
    if(remaining===1n)break;
  }
  // Never factor arbitrary-size unresolved values using an unbounded computation.
  const work=remaining===1n?[]:[remaining];
  while(work.length){
    const m=work.pop();
    if(m===1n)continue;
    if(m>=UINT64_LIMIT){unresolved*=m;continue}
    if(deterministicPrime64(m)===true){push(m);continue}
    const s=isqrtBigInt(m);
    if(s*s===m){work.push(s,s);continue}
    const d=rho(m,budget);
    if(d===null){unresolved*=m;continue}
    if(d<=1n||d>=m||m%d!==0n)throw Error('Invalid factor split');
    work.push(d,m/d);
  }
  const record={n,factors:[...factors.entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(([prime,exponent])=>({prime,exponent})),unresolved,complete:unresolved===1n,rhoSteps:maxRhoSteps-budget.left};
  if(!verifyFactorization(record))throw Error('Factor reconstruction failed');
  return record;
}
const noNeighbor=(status,checked=0)=>({status,value:null,address:null,checked});
export function primeNeighbor(value,direction,{maxDistance=10000}={}){
  const n=parsePositiveInteger(value);
  if(direction!==-1&&direction!==1)throw new RangeError('direction must be -1 or 1');
  boundedInt(maxDistance,0,1000000,'distance');
  if(n>=UINT64_LIMIT)return noNeighbor('unsupported-domain');
  let checked=0;
  for(let d=1;d<=maxDistance;d++){
    const candidate=n+BigInt(direction)*BigInt(d);
    if(candidate<2n){return noNeighbor('no-lower-prime',checked)}
    if(candidate>=UINT64_LIMIT){return noNeighbor('unsupported-domain',checked)}
    checked++;
    if(deterministicPrime64(candidate)===true)return {status:'found',value:candidate,address:address(candidate),distance:BigInt(d),checked};
  }
  if(direction===-1&&n-BigInt(maxDistance)<=2n)return noNeighbor('no-lower-prime',checked);
  return noNeighbor('distance-limit',checked);
}
export function primeNeighbors(value,options={}){
  const n=parsePositiveInteger(value),previous=primeNeighbor(n,-1,options),next=primeNeighbor(n,1,options);
  const isPrime=deterministicPrime64(n);
  // If n is itself prime, previous-to-next spans two gaps, not one.
  const leftGap=isPrime===true&&previous.status==='found'?n-previous.value:null;
  const rightGap=isPrime===true&&next.status==='found'?next.value-n:null;
  const containingGap=isPrime===false&&n>1n&&previous.status==='found'&&next.status==='found'?next.value-previous.value:null;
  return {n,previous,next,isPrime,leftGap,rightGap,containingGap};
}
export const CONSTELLATIONS=Object.freeze({
  twin:Object.freeze([0n,2n]),triplet026:Object.freeze([0n,2n,6n]),triplet046:Object.freeze([0n,4n,6n]),quadruplet:Object.freeze([0n,2n,6n,8n])
});
function offsetsFor(kind){if(!Object.hasOwn(CONSTELLATIONS,kind))throw new RangeError('Unknown constellation');return CONSTELLATIONS[kind]}
export function constellationAt(value,kind){
  const start=parsePositiveInteger(value),offsets=offsetsFor(kind),values=offsets.map(d=>start+d);
  const classifications=values.map(n=>deterministicPrime64(n));
  const status=classifications.includes(false)?'absent':classifications.includes(null)?'unsupported-domain':'verified';
  return {kind,start,values,status,addresses:status==='verified'?values.map(address):[]};
}
export function constellationsContaining(value,kinds=Object.keys(CONSTELLATIONS)){
  const n=parsePositiveInteger(value),results=[],unknown=[];
  for(const kind of [...new Set(kinds)])for(const offset of offsetsFor(kind)){
    const start=n-offset;if(start<1n)continue;
    const item=constellationAt(start,kind);
    if(item.status==='verified')results.push(item);
    else if(item.status==='unsupported-domain')unknown.push({kind,start});
  }
  return {n,results,unknown,complete:unknown.length===0};
}
// Enumerate constellations entirely contained in an inclusive bounded interval.
// No partial tuple at its upper/lower boundary is reported.
export function enumerateConstellations(first,last,kind,{maxWidth=100000}={}){
  const start=parsePositiveInteger(first),end=parsePositiveInteger(last),offsets=offsetsFor(kind);
  boundedInt(maxWidth,1,1000000,'interval width');
  if(end<start||end-start+1n>BigInt(maxWidth)||end>=UINT64_LIMIT)throw new RangeError('Unsupported constellation interval');
  const results=[],cache=new Map();
  const prime=n=>{if(!cache.has(n))cache.set(n,deterministicPrime64(n));return cache.get(n)};
  for(let n=start;n+offsets.at(-1)<=end;n++){
    if(offsets.every(d=>prime(n+d)))results.push({kind,start:n,values:offsets.map(d=>n+d),status:'verified',addresses:offsets.map(d=>address(n+d))});
  }
  return results;
}
export function inspectRelationships(value,{factorOptions={},neighborOptions={},classificationOptions={}}={}){
  const basic=inspectInteger(value,classificationOptions),n=basic.address.n;
  return {...basic,factorization:factorInteger(n,factorOptions),neighbors:primeNeighbors(n,neighborOptions),constellations:constellationsContaining(n)};
}
