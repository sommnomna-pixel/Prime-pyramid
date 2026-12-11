// M1 preparation: pure canonical arithmetic; not imported by V17.
export const ADDRESS_SCHEMA='pp.canonical.triangular.v1';
export const FACE_NAMES=Object.freeze(['A','B','C','D']);
export const UINT64_LIMIT=1n<<64n;
export const WHEEL30=Object.freeze([1,7,11,13,17,19,23,29]);
export function parsePositiveInteger(value,min=1n){let n;if(typeof value==='bigint')n=value;else if(typeof value==='number'){if(!Number.isSafeInteger(value))throw new RangeError('Use exact decimal text for integers outside the safe Number range');n=BigInt(value)}else if(typeof value==='string'&&/^[0-9]+$/.test(value.trim()))n=BigInt(value.trim());else throw new RangeError('Enter a positive integer using decimal digits only');if(n<min)throw new RangeError('Integer must be at least '+min);return n}
export function isqrtBigInt(n){if(n<0n)throw new RangeError('negative square root');if(n<2n)return n;let x=1n<<BigInt((n.toString(2).length+1)>>1);for(;;){let y=(x+n/x)>>1n;if(y>=x)return x;x=y}}
export function addressBigInt(n){if(typeof n!=='bigint'||n<1n)throw new RangeError('address requires a positive BigInt');const z=n-1n,f=z%4n,q=z/4n;let r=(isqrtBigInt(8n*q+1n)-1n)>>1n,start=r*(r+1n)/2n;while(q<start){r--;start=r*(r+1n)/2n}while(q>=start+r+1n){r++;start=r*(r+1n)/2n}return{n,face:Number(f),row:r,slot:q-start,tier:r+1n}}
export function integerAtAddress(row,faceIndex,slot){if(typeof row!=='bigint'||typeof slot!=='bigint'||row<0n||slot<0n||slot>row||!Number.isInteger(faceIndex)||faceIndex<0||faceIndex>3)throw new RangeError('invalid canonical row/face/slot');return 4n*(row*(row+1n)/2n+slot)+BigInt(faceIndex)+1n}
// One increasing radial scale for base rows, visited history and family overlays.
let lensCache;
export function deterministicPrime64(n){if(typeof n!=='bigint')throw new TypeError('Expected BigInt');if(n<2n)return false;if(n>18446744073709551615n)return null;for(let p of [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]){if(n===p)return true;if(n%p===0n)return false}let d=n-1n,s=0;while((d&1n)===0n){d>>=1n;s++}for(let a of [2n,325n,9375n,28178n,450775n,9780504n,1795265022n]){a%=n;if(a===0n)continue;let x=modPowBig(a,d,n);if(x===1n||x===n-1n)continue;let pass=false;for(let j=1;j<s;j++){x=x*x%n;if(x===n-1n){pass=true;break}}if(!pass)return false}return true}
export function probablePrimeBigInt(n){n=parsePositiveInteger(n);if(n<2n)return false;const small=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n];for(const p of small){if(n===p)return true;if(n%p===0n)return false}let d=n-1n,s=0;while((d&1n)===0n){d>>=1n;s++}const bases=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n,41n,43n,47n,53n,59n,61n,67n,71n,73n,79n,83n,89n,97n,101n,103n,107n,109n,113n,127n,131n];for(let a of bases){a%=n;if(a===0n)continue;let x=modPowBig(a,d,n);if(x===1n||x===n-1n)continue;let pass=false;for(let r=1;r<s;r++){x=x*x%n;if(x===n-1n){pass=true;break}}if(!pass)return false}return true}export function modPowBig(a,e,m){if(typeof a!=="bigint"||typeof e!=="bigint"||typeof m!=="bigint"||m<1n||e<0n)throw RangeError("Invalid modular power");let z=1n%m;a=(a%m+m)%m;while(e){if(e&1n)z=z*a%m;a=a*a%m;e>>=1n}return z}
export function address(value){const a=addressBigInt(parsePositiveInteger(value));return Object.freeze({...a,schema:ADDRESS_SCHEMA,faceName:FACE_NAMES[a.face]})}
export function tierBounds(tier){const t=parsePositiveInteger(tier);return {tier:t,first:2n*(t-1n)*t+1n,last:2n*t*(t+1n),count:4n*t}}
export function serializeAddress(value){const a=address(value);return {schema:a.schema,n:String(a.n),face:a.face,row:String(a.row),slot:String(a.slot),tier:String(a.tier)}}
export function restoreAddress(r){if(!r||r.schema!==ADDRESS_SCHEMA||typeof r.n!=='string'||!(/^[1-9][0-9]*$/).test(r.n))throw new TypeError('Canonical record with exact decimal n required');const expected=serializeAddress(r.n);for(const k of ['face','row','slot','tier'])if(r[k]!==expected[k])throw new RangeError('Inconsistent canonical '+k);return address(r.n)}
// Legacy geometry is incompatible. Migrate by exact integer only.
export function migrateLegacyInteger(value){return serializeAddress(value)}
export function mod(n,m){if(typeof n!=='bigint'||typeof m!=='bigint'||m<1n)throw new RangeError('BigInt arguments and positive modulus required');return ((n%m)+m)%m}
export function gcd(a,b){if(typeof a!=='bigint'||typeof b!=='bigint')throw new TypeError('BigInt required');a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a}
export function wheelCandidate(value,wheel=30){const n=parsePositiveInteger(value);if(wheel!==6&&wheel!==30)throw new RangeError('Supported wheels: 6, 30');return (wheel===6?[2n,3n]:[2n,3n,5n]).includes(n)||(n>1n&&gcd(n,BigInt(wheel))===1n)}
export function modularSignature(value,moduli=[2n,3n,4n,5n,6n,7n,11n,30n]){const n=parsePositiveInteger(value);return moduli.map(m=>({modulus:m,residue:mod(n,m)}))}
export function classify(value,{allowProbable=false}={}){const n=parsePositiveInteger(value);if(n===1n)return {n,status:'neither',method:'definition',exact:true};const result=deterministicPrime64(n);if(result!==null)return {n,status:result?'prime':'composite',method:'deterministic MR64',exact:true};for(const factor of [2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n])if(n%factor===0n)return {n,status:'composite',method:'small divisor',factor,exact:true};if(!allowProbable)return {n,status:'untested',method:'none',exact:false};const pass=probablePrimeBigInt(n);return {n,status:pass?'probable':'composite',method:'MR32',exact:!pass}}
export function trackValue(row,face,offset,kind='fixed-slot'){if(typeof row!=='bigint'||typeof offset!=='bigint'||offset<0n)throw new RangeError('BigInt row/offset required');if(kind!=='fixed-slot'&&kind!=='right-edge-offset')throw new RangeError('Unsupported track');return integerAtAddress(row,face,kind==='fixed-slot'?offset:row-offset)}
export function trackIdentity(value){const a=address(value);return {row:a.row,face:a.face,fixedSlot:a.slot,rightEdgeOffset:a.row-a.slot}}
export function mersenneExponent(value){const n=parsePositiveInteger(value),m=n+1n;return (m&(m-1n))===0n?BigInt(m.toString(2).length-1):null}
export function mersenneValue(exponent,{maxExponent=1000000}={}){const p=parsePositiveInteger(exponent);if(!Number.isSafeInteger(maxExponent)||maxExponent<1||maxExponent>1000000||p>BigInt(maxExponent))throw new RangeError('Mersenne materialization limit');return (1n<<p)-1n}
export function compactInteger(value,maxDigits=24){const s=String(parsePositiveInteger(value));if(!Number.isSafeInteger(maxDigits)||maxDigits<8)throw new RangeError('maxDigits >= 8 required');if(s.length<=maxDigits)return s;const left=Math.ceil((maxDigits-1)/2),right=maxDigits-1-left;return s.slice(0,left)+'…'+s.slice(-right)}
export function sieve(limit){if(!Number.isSafeInteger(limit)||limit<0||limit>10000000)throw new RangeError('sieve limit 0..10,000,000');const flags=new Uint8Array(limit+1);flags.fill(1,2);for(let p=2;p*p<=limit;p++)if(flags[p])for(let n=p*p;n<=limit;n+=p)flags[n]=0;return flags}
export function segmentedPrimes(start,end){if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||end>1e12||end-start+1>1000000)throw new RangeError('segment bounds: 0..10^12, max width 1,000,000');const flags=new Uint8Array(end-start+1);flags.fill(1);const root=Math.floor(Math.sqrt(end)),base=sieve(root);for(let p=2;p<=root;p++)if(base[p])for(let n=Math.max(p*p,Math.ceil(start/p)*p);n<=end;n+=p)flags[n-start]=0;const primes=[];for(let n=Math.max(2,start);n<=end;n++)if(flags[n-start])primes.push(n);return primes}
export function inspectInteger(value,options={}){const a=address(value);return {address:a,classification:classify(a.n,options),modularSignature:modularSignature(a.n),wheel6:wheelCandidate(a.n,6),wheel30:wheelCandidate(a.n,30),tracks:trackIdentity(a.n),mersenneExponent:mersenneExponent(a.n)}}

// Exact notation survives even when materializing the integer is impractical.
export function mersenneSymbol(exponent){
  const p=parsePositiveInteger(exponent);
  return {kind:'mersenne',exponent:p,expression:'2^'+p+' − 1',bits:p,face:p===1n?0:2};
}

// An alternate audience-facing origin is a view transform only. Never serialize
// the local slots as canonical coordinates or substitute them in a proof.
export function offsetView(origin,tiers=3){
  const start=parsePositiveInteger(origin);
  if(!Number.isSafeInteger(tiers)||tiers<1||tiers>16)throw RangeError('Expected 1 to 16 local tiers');
  const result=[];
  for(let k=1n;k<=2n*BigInt(tiers*(tiers+1));k++)
    result.push({local:address(k),canonical:address(start+k-1n)});
  return result;
}
