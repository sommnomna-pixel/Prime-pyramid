import {parsePositiveInteger, address, trackValue, integerAtAddress, deterministicPrime64, UINT64_LIMIT} from './canonical-v1.mjs';
import {relationshipGraph, sceneData, modularTrackProfile} from './overlays-v1.mjs';

// Frozen replay policy. Change schema when output, limits or methods change.
export const EVIDENCE_SCHEMA = 'pp.inspection.v1';
export const MAX_RECORD = 524288;
export function evidence(value) {
  const n = parsePositiveInteger(value);
  if (n.toString().length > 1024) throw RangeError('Inspector supports up to 1024 digits');
  const graph = relationshipGraph(n, {
    trackRadius: n < UINT64_LIMIT ? 16 : 4, classificationOptions: {allowProbable: n < (1n << 512n)}
  });
  const {face, fixedSlot, rightEdgeOffset} = graph.inspector.tracks;
  const profiles = [
    modularTrackProfile({face, kind:'fixed-slot', offset:fixedSlot}),
    modularTrackProfile({face, kind:'right-edge-offset', offset:rightEdgeOffset})
  ];
  return {schema:EVIDENCE_SCHEMA, n:String(n), graph, scene:sceneData(graph), profiles};
}
export function serializeEvidence(record) {
  const text = JSON.stringify(record, (_, v) => typeof v === 'bigint' ? String(v) : v);
  if (text.length > MAX_RECORD) throw RangeError('Evidence size limit');
  return text;
}
// Require canonical JSON, including key order. Duplicate keys, extra fields,
// rounded numbers and any invented claims fail the same full replay check.
export function restoreEvidence(text) {
  if (typeof text !== 'string' || text.length > MAX_RECORD) throw RangeError('Invalid evidence size');
  const input = JSON.parse(text);
  if (input?.schema !== EVIDENCE_SCHEMA || typeof input.n !== 'string' ||
      !/^[1-9][0-9]{0,1023}$/.test(input.n)) throw TypeError('Invalid evidence header');
  const fresh = evidence(input.n);
  if (serializeEvidence(fresh) !== text.trim()) throw Error('Evidence differs from canonical replay');
  return fresh;
}
export function trackRow(value, track) {
  const a = address(value);
  if (track.face !== a.face || track.offset > a.row) return null;
  return trackValue(a.row, track.face, track.offset, track.kind) === a.n ? a.row : null;
}
// A row window may start at an arbitrarily high slot. Gaps span consecutive
// primes in the integer interval only, never consecutive dots on one face.
export function rowWindow(level, firstSlot=0n, count=16) {
  const tier = parsePositiveInteger(level);
  if (typeof firstSlot !== 'bigint' || firstSlot < 0n || firstSlot >= tier ||
      !Number.isSafeInteger(count) || count < 1 || count > 512) throw RangeError('Invalid row window');
  const points=[], gaps=[];
  let previous=null;
  for (let slot=firstSlot; slot<tier && slot<firstSlot+BigInt(count); slot++) {
    for(let face=0; face<4; face++){
      const n=integerAtAddress(tier-1n, face, slot), prime=deterministicPrime64(n);
      points.push({n, face, slot, prime});
      if(prime){
        if(previous!==null) gaps.push({from:previous,to:n,width:n-previous});
        previous=n;
      }
    }
  }
  return {points, gaps, completeTier:firstSlot===0n && BigInt(count)>=tier,
    exactPrimality:points.at(-1).n<UINT64_LIMIT};
}
