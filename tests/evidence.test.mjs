import test from 'node:test';
import assert from 'node:assert/strict';
import {evidence,serializeEvidence,restoreEvidence,trackRow,rowWindow,MAX_RECORD} from '../math/evidence-v1.mjs';
import {sieve,modPowBig} from '../math/canonical-v1.mjs';

test('canonical evidence replay retains exact bigint types and uncertainty',()=>{
  for(const n of [1n,2n,59n,859n,45300n,45301n,2n**64n-1n,2n**127n-1n,2n**521n-1n,10n**1023n]){
    const record=evidence(n);
    assert.deepEqual(restoreEvidence(serializeEvidence(record)),record);
  }
  assert.equal(evidence(2n**127n-1n).graph.inspector.classification.status,'probable');
  assert.equal(evidence(2n**521n-1n).graph.inspector.classification.status,'untested');
});
test('reject mismatched evidence, scene, tracks, schema and oversized inputs',()=>{
  const text=serializeEvidence(evidence(11n));
  for(const change of [
    x=>x.graph.nodes[0].address.slot='9', x=>x.graph.edges.pop(), x=>x.scene.links.reverse(),
    x=>x.graph.inspector.factorization.factors[0].prime='13', x=>x.graph.groups.pop(),
    x=>x.graph.inspector.neighbors.previous.value='3', x=>x.profiles[0].profiles[0].allowed=[],
    x=>x.scene.markers[0].anchor.faceFraction.denominator='5', x=>x.graph.nodes[0].exact=false,
    x=>x.n=11, x=>x.n='011', x=>x.schema='old', x=>x.foo=true]){
    const data=JSON.parse(text);change(data);assert.throws(()=>restoreEvidence(JSON.stringify(data)));
  }
  for(const bad of ['null','{}',' '.repeat(MAX_RECORD+1),text.replace('{','{"n":"11",')])
    assert.throws(()=>restoreEvidence(bad));
  assert.throws(()=>evidence(10n**1024n));
});
test('independent row, inverse, gap checks through 45,300 and high tier window',()=>{
  const flags=sieve(45300);
  let next=1n;
  for(let t=1n;t<=150n;t++){
    const row=rowWindow(t,0n,150);
    assert.ok(row.completeTier && row.exactPrimality);
    const primes=[];
    for(const p of row.points){
      assert.equal(p.n,next++);
      if(flags[Number(p.n)]) primes.push(p.n);
      for(const [kind,offset] of [['fixed-slot',p.slot],['right-edge-offset',t-1n-p.slot]]){
        assert.equal(trackRow(p.n,{kind,offset,face:p.face}),t-1n);
        assert.equal(trackRow(p.n,{kind,offset:offset+1n,face:p.face}),null);
      }
    }
    assert.deepEqual(row.gaps,primes.slice(1).map((to,i)=>({from:primes[i],to,width:to-primes[i]})));
  }
  const t=2n**200n,w=rowWindow(t,t-2n);
  assert.equal(w.points.at(-1).n,2n*t*(t+1n));assert.equal(w.exactPrimality,false);
  assert.throws(()=>rowWindow(t,t));assert.throws(()=>rowWindow(1n,0n,513));
});
test('modular powers normalize negative bases and reject negative powers',()=>{
  assert.equal(modPowBig(-2n,3n,5n),2n);
  assert.equal(modPowBig(1n,0n,1n),0n);
  assert.throws(()=>modPowBig(2n,-1n,3n));
  assert.throws(()=>modPowBig(2n,3n,0n));
});
test('user corridor on C contains 15 primes and two verified exceptions',()=>{
  const {graph}=evidence(59n);
  const fixed=[59,...graph.edges.filter(e=>e.kind==='fixed-slot').map(e=>Number(e.to))];
  assert.equal(fixed.length,17);assert.equal(fixed.at(-1),859);
  const flags=sieve(859);
  assert.deepEqual(fixed.filter(n=>!flags[n]),[703,779]);
  fixed.forEach((n,i)=>assert.equal(n,2*(i+4)*(i+5)+19));
});
test('alternate origins preserve identity and symbolic exponents stay exact',async()=>{
  const {offsetView,mersenneSymbol,address}=await import('../math/canonical-v1.mjs');
  const p=2n**250n+1n;
  assert.equal(mersenneSymbol(p).expression,'2^'+p+' − 1');
  assert.equal(mersenneSymbol(p).face,2);
  assert.equal(mersenneSymbol(1n).face,0);
  for(const start of [1n,59n,p]){
    const entries=offsetView(start,16);
    assert.equal(entries.length,544);
    entries.forEach(({local,canonical},i)=>{
      assert.deepEqual(local,address(BigInt(i+1)));
      assert.deepEqual(canonical,address(start+BigInt(i)));
    });
  }
  assert.throws(()=>offsetView(2n,17));
});
