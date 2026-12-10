import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as c from '../math/canonical-v1.mjs';
const ok=(v,m='assertion failed')=>{if(!v)throw Error(m)};
const eq=(a,b)=>ok(a===b,String(a)+' != '+String(b));
const rejects=fn=>{let threw=false;try{fn()}catch{threw=true}ok(threw,'expected rejection')};
const trial=n=>{if(n<2n)return false;for(let d=2n;d*d<=n;d++)if(n%d===0n)return false;return true};
test('45,300 canonical positions and inverse',()=>{let n=1n;for(let t=1n;t<=150n;t++){const b=c.tierBounds(t);eq(n,b.first);for(let s=0n;s<t;s++)for(let f=0;f<4;f++){const a=c.address(n);eq(a.tier,t);eq(a.row,t-1n);eq(a.slot,s);eq(a.face,f);eq(c.integerAtAddress(a.row,f,s),n);n++}eq(n-1n,b.last)}eq(n-1n,45300n)});
test('3,072 astronomical positions and a 65,536-bit value',()=>{let rng=123456789n;for(let i=0;i<256;i++){rng=(rng*6364136223846793005n+1442695040888963407n)&((1n<<64n)-1n);const r=(1n<<BigInt(16+i*16))+rng;for(const s of [0n,r/2n,r])for(let f=0;f<4;f++){const n=c.integerAtAddress(r,f,s),a=c.address(n);eq(a.row,r);eq(a.slot,s);eq(a.face,f)}}const n=c.mersenneValue(65536n),a=c.address(n);eq(c.integerAtAddress(a.row,a.face,a.slot),n)});
test('strict migration and serialization',()=>{for(const n of [1n,2n,7n,45301n,(1n<<127n)-1n]){const r=c.serializeAddress(n);eq(c.restoreAddress(JSON.parse(JSON.stringify(r))).n,n);eq(c.migrateLegacyInteger(String(n)).n,String(n));rejects(()=>c.restoreAddress({...r,face:(r.face+1)%4}));for(const k of ['row','slot','tier'])rejects(()=>c.restoreAddress({...r,[k]:String(BigInt(r[k])+1n)}));rejects(()=>c.restoreAddress({...r,schema:'legacy-ring'}))}for(const n of [0,-1,1.5,Number.MAX_SAFE_INTEGER+1,'1e4','-1','',{},null])rejects(()=>c.address(n));rejects(()=>c.migrateLegacyInteger({ring:10,slot:2}));rejects(()=>c.integerAtAddress(1n,4,0n));rejects(()=>c.integerAtAddress(1n,0,2n))});
test('modular signatures and wheel exceptions',()=>{eq(c.mod(-7n,4n),1n);eq(c.gcd(-42n,30n),6n);rejects(()=>c.mod(1n,0n));rejects(()=>c.wheelCandidate(7n,7));for(let n=1n;n<=10000n;n++){for(const w of [6,30]){if(trial(n))ok(c.wheelCandidate(n,w));if(n>5n&&n%2n===0n)ok(!c.wheelCandidate(n,w))}for(const x of c.modularSignature(n))eq(x.residue,n%x.modulus)}ok(!c.wheelCandidate(1n));for(const n of [2n,3n,5n])ok(c.wheelCandidate(n))});
test('10,000 classifications and exact/probable boundary',()=>{for(let n=1n;n<=10000n;n++)eq(c.classify(n).status,n===1n?'neither':trial(n)?'prime':'composite');eq(c.classify(18446744073709551557n).status,'prime');eq(c.classify(341550071728321n).status,'composite');eq(c.classify(1n<<64n).status,'composite');const m=(1n<<127n)-1n;eq(c.classify(m).status,'untested');const p=c.classify(m,{allowProbable:true});eq(p.status,'probable');eq(p.exact,false);eq(c.classify((1n<<64n)+1n,{allowProbable:true}).status,'composite')});
test('20,200 canonical quadratic track positions',()=>{for(let r=0n;r<100n;r++)for(let s=0n;s<=r;s++)for(let f=0;f<4;f++){const n=c.trackValue(r,f,s),id=c.trackIdentity(n);eq(n,2n*r*(r+1n)+4n*s+BigInt(f)+1n);eq(id.fixedSlot,s);eq(id.rightEdgeOffset,r-s);eq(c.trackValue(r,f,id.rightEdgeOffset,'right-edge-offset'),n);eq(c.trackValue(r+1n,f,s)-n,4n*(r+1n));eq(c.trackValue(r+1n,f,id.rightEdgeOffset,'right-edge-offset')-n,4n*(r+2n))}rejects(()=>c.trackValue(3n,0,4n));rejects(()=>c.trackValue(3n,0,1n,'unknown'))});
test('million-limit sieve and segmented sieve',()=>{const flags=c.sieve(1000000);eq(flags.reduce((a,b)=>a+b,0),78498);for(let n=0;n<10000;n++)eq(Boolean(flags[n]),trial(BigInt(n)));eq(c.segmentedPrimes(999000,1000000).join(','),Array.from({length:1001},(_,i)=>999000+i).filter(n=>flags[n]).join(','));eq(c.segmentedPrimes(0,10).join(','),'2,3,5,7');eq(c.segmentedPrimes(2,2).join(','),'2');eq(c.segmentedPrimes(4,4).length,0);eq(c.segmentedPrimes(1000000000,1000000100).join(','),Array.from({length:101},(_,i)=>1000000000+i).filter(n=>trial(BigInt(n))).join(','));rejects(()=>c.sieve(10000001));rejects(()=>c.segmentedPrimes(0,1000000))});
test('Mersenne identity and basic inspector',()=>{for(const p of [1n,2n,3n,31n,127n,1279n]){const n=c.mersenneValue(p);eq(c.mersenneExponent(n),p);eq(c.address(n).face,Number((n-1n)%4n))}eq(c.mersenneExponent(10n),null);rejects(()=>c.mersenneValue(1000001n));const n=(1n<<1279n)-1n;eq(c.compactInteger(n,24).length,24);eq(c.serializeAddress(n).n,String(n));const i=c.inspectInteger(31);eq(i.classification.status,'prime');eq(i.mersenneExponent,5n)});
test('V17 production parity',()=>{const html=readFileSync(new URL('../core-rebuild.html',import.meta.url),'utf8');const get=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+a.length);ok(i>=0&&j>i);return html.slice(i,j)};const old=new Function(get('function isqrtBigInt','// Smallest integer')+get('function integerAtAddress','function ')+get('function deterministicPrime64','const MAX_SAFE_BIG')+get('function probablePrimeBigInt','function parseExactScanStart')+get('function parsePositiveInteger','function exactPrime')+';return {addressBigInt,deterministicPrime64}')();const check=n=>{const a=c.address(n),b=old.addressBigInt(n);for(const k of ['n','face','row','slot','tier'])eq(a[k],b[k]);eq(c.deterministicPrime64(n),old.deterministicPrime64(n))};for(let n=1n;n<=45300n;n++)check(n);for(const n of [(1n<<64n)-1n,1n<<64n,(1n<<1279n)-1n])check(n)});

import * as rel from '../math/relationships-v1.mjs';
test('factor reconstruction: every integer through 10,000',()=>{
  for(let n=1n;n<=10000n;n++){
    const r=rel.factorInteger(n);ok(r.complete);ok(rel.verifyFactorization(r));eq(r.unresolved,1n);
    for(const f of r.factors)ok(trial(f.prime));
  }
});
test('large semiprimes, squares, prime powers and bounded incomplete factors',()=>{
  for(const [n,expected] of [
    [1000003n*1000033n,'1000003^1,1000033^1'],
    [1000000007n*1000000009n,'1000000007^1,1000000009^1'],
    [4294967291n**2n,'4294967291^2'],
    [101n**9n,'101^9'],
    [18446744073709551557n,'18446744073709551557^1']
  ]){
    const r=rel.factorInteger(n,{maxRhoSteps:1000000});
    ok(r.complete);eq(r.factors.map(f=>f.prime+'^'+f.exponent).join(','),expected);ok(rel.verifyFactorization(r));
  }
  const partial=rel.factorInteger(1000003n*1000033n,{maxRhoSteps:0});ok(!partial.complete);ok(rel.verifyFactorization(partial));
  const huge=rel.factorInteger(12n*((1n<<127n)-1n));ok(!huge.complete);eq(huge.unresolved,(1n<<127n)-1n);ok(rel.verifyFactorization(huge));eq(huge.factors.map(f=>f.prime+'^'+f.exponent).join(','),'2^2,3^1');
  const base=rel.factorInteger(360);
  ok(!rel.verifyFactorization({...base,complete:false}));
  ok(!rel.verifyFactorization({...base,unresolved:2n}));
  ok(!rel.verifyFactorization({...base,factors:[{prime:360n,exponent:1}]}));
  ok(!rel.verifyFactorization({...base,factors:[...base.factors,{prime:5n,exponent:1}]}));
  rejects(()=>rel.factorInteger(0));rejects(()=>rel.factorInteger(20,{maxRhoSteps:-1}));
});
test('exact strict neighbors and gap semantics across 5,000 integers',()=>{
  const primes=[];for(let n=2n;n<=5100n;n++)if(trial(n))primes.push(n);
  let idx=0;
  for(let n=1n;n<=5000n;n++){
    while(idx<primes.length&&primes[idx]<n)idx++;
    const prev=idx?primes[idx-1]:null,prime=primes[idx]===n,next=primes[idx+(prime?1:0)];
    const r=rel.primeNeighbors(n);
    eq(r.previous.value,prev);eq(r.next.value,next);eq(r.isPrime,prime);
    eq(r.leftGap,prime&&prev!==null?n-prev:null);eq(r.rightGap,prime?next-n:null);
    eq(r.containingGap,!prime&&prev!==null?next-prev:null);
    if(prev)eq(r.previous.address.n,prev);eq(r.next.address.n,next);
  }
  const g=rel.primeNeighbors(114n);eq(g.previous.value,113n);eq(g.next.value,127n);eq(g.containingGap,14n);
  const p=rel.primeNeighbors(127n);eq(p.leftGap,14n);eq(p.rightGap,4n);eq(p.containingGap,null);
});
test('neighbor boundaries and incomplete searches',()=>{
  eq(rel.primeNeighbor(2n,-1).status,'no-lower-prime');
  eq(rel.primeNeighbor(114n,1,{maxDistance:12}).status,'distance-limit');
  eq(rel.primeNeighbor(114n,1,{maxDistance:13}).value,127n);
  eq(rel.primeNeighbor((1n<<64n)-1n,1).status,'unsupported-domain');
  eq(rel.primeNeighbor(1n<<64n,-1).status,'unsupported-domain');
  eq(rel.primeNeighbor(5n,1,{maxDistance:0}).status,'distance-limit');
  rejects(()=>rel.primeNeighbor(5n,0));rejects(()=>rel.primeNeighbor(5n,1,{maxDistance:1000001}));
});
test('constellation exhaustive interval comparison, all four families',()=>{
  for(const [kind,offsets] of Object.entries(rel.CONSTELLATIONS)){
    const expected=[];for(let n=1n;n+offsets.at(-1)<=10000n;n++)if(offsets.every(d=>trial(n+d)))expected.push(n);
    const actual=rel.enumerateConstellations(1,10000,kind);
    eq(actual.map(x=>x.start).join(','),expected.join(','));
    for(const item of actual){eq(item.status,'verified');eq(item.addresses.map(a=>a.n).join(','),item.values.join(','))}
    for(const n of [3n,5n,7n,11n,13n,17n,19n,101n,9973n]){
      const membership=rel.constellationsContaining(n,[kind]);
      eq(membership.results.map(x=>x.start).sort((a,b)=>a<b?-1:1).join(','),offsets.map(d=>n-d).filter(s=>s>=1n&&offsets.every(d=>trial(s+d))).sort((a,b)=>a<b?-1:1).join(','));
      ok(membership.complete);
    }
  }
  eq(rel.enumerateConstellations(3,4,'twin').length,0);
  eq(rel.enumerateConstellations(3,5,'twin').length,1);
  eq(rel.constellationAt(5,'quadruplet').status,'verified');
  eq(rel.constellationAt(7,'quadruplet').status,'absent');
  eq(rel.constellationAt(1n<<64n,'twin').status,'unsupported-domain');
  ok(!rel.constellationsContaining((1n<<127n)-1n).complete);
  rejects(()=>rel.enumerateConstellations(1,1000001,'twin'));rejects(()=>rel.constellationAt(5,'invalid'));
});
test('combined relationship inspector preserves exact addresses and verified evidence',()=>{
  const i=rel.inspectRelationships(31);
  eq(i.address.n,31n);eq(i.classification.status,'prime');eq(i.mersenneExponent,5n);ok(i.factorization.complete);
  eq(i.neighbors.previous.value,29n);eq(i.neighbors.next.value,37n);
  ok(i.constellations.results.some(x=>x.kind==='twin'&&x.start===29n));
  const j=rel.inspectRelationships(360);eq(j.classification.status,'composite');ok(rel.verifyFactorization(j.factorization));eq(j.neighbors.containingGap,8n);
});
