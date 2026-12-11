import test from 'node:test';
import assert from 'node:assert/strict';
import * as f from '../math/frontier-v1.mjs';
import {address,sieve,integerAtAddress} from '../math/canonical-v1.mjs';
test('ten routes, inverse, resume and tamper detection',()=>{
 for(const mode of f.MODES){
  let prev=0n;
  for(let i=0;i<256;i++){
   const c=f.routeCursor(59,mode,i+1),a=address(c.last);
   assert.deepEqual(f.restoreRoute(JSON.stringify(c)),c);
   assert.ok(a.n>prev);prev=a.n;
   assert.equal(integerAtAddress(a.row,a.face,a.slot),prev);
   if(mode==='wrap')assert.equal(a.face,(2+i)%4);
   if(mode==='right')assert.equal(a.slot,a.row);
   assert.throws(()=>f.restoreRoute(JSON.stringify({...c,next:i+2})));
  }
 }
 const line=Array.from({length:17},(_,i)=>f.stepRoute(59,'fixed',i));
 assert.equal(line.at(-1).n,859n);assert.equal(line.filter(x=>x.hit).length,15);
 assert.equal(f.stepRoute(11,'026',0).hit,true);
 assert.equal(f.stepRoute(7,'046',0).hit,true);
 assert.throws(()=>f.stepRoute(4096,'plus',1));
});
test('symbolic addresses match materialization, including nonprime exponents',()=>{
 for(let p=3;p<512;p+=2){
  const m=f.mersenneLocation(p),k=BigInt((p-1)/2);
  assert.equal(m.exact.tier,1n<<k);assert.equal(m.exact.slot,(1n<<(k-1n))-1n);
  assert.equal(m.digits,String(m.exact.n).length);
 }
 const m=f.mersenneLocation(136279841);assert.equal(m.exact,null);assert.equal(m.digits,41024320);
 assert.equal(m.symbolic.tier,'2^68139920');assert.equal(f.nextExponent(127),131);
});
test('LL reductions compared with catalogue and malformed replay',()=>{
 const flags=sieve(521);
 for(let p=2;p<=521;p++)if(flags[p]){
  const r=f.llEvidence(p);assert.equal(r.status==='prime',f.REGISTER.exponents.includes(p));
  assert.deepEqual(f.verifyLL(JSON.stringify(r)),r);
  assert.throws(()=>f.verifyLL(JSON.stringify({...r,residue:'-1'})));
 }
 assert.throws(()=>f.llEvidence(15));
});
test('Pratt proofs and independent sieve',()=>{
 const flags=sieve(1000000);
 for(const n of [...Array.from({length:1000},(_,i)=>i+2),999983]){
  if(!flags[n]){assert.throws(()=>f.pratt(n));continue}
  const p=f.pratt(n);assert.ok(f.verifyPratt(p,n));
  assert.ok(!f.verifyPratt({...p,a:1},n));
  if(n>2){p.factors[0].e++;assert.ok(!f.verifyPratt(p,n))}
 }
});
test('tile edges and exact overlap union',()=>{
 assert.equal(f.tileFor(256).last,256n);assert.equal(f.tileFor(257).first,257n);
 assert.equal(f.coverage([[3,8],[1,3],[10,11],[2,4]]).count,10n);
});
