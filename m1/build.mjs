// Generate an isolated file:// build. Fail closed if the production template changes.
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const read = path => readFileSync(new URL(path, import.meta.url),'utf8');
let html = read('../core-rebuild.html');
const hash = createHash('sha1').update('blob '+Buffer.byteLength(html)+'\0').update(html).digest('hex');
if(hash!=='45d992c8c451dbd78a56bf898e785aa1136110fa') throw Error('Review V17 template before rebuilding');
function replace(key, value) {
  if(!html.includes(key) || html.indexOf(key)!==html.lastIndexOf(key)) throw Error('Bad anchor '+key);
  html=html.replace(key,()=>value);
}
// These local modules use only named declarations and one-line named imports.
// Isolate private names (e.g. offsetsFor) exactly as in the original modules.
let bundle='function makeMath(){const math={};\n';
for(const name of ['canonical','relationships','overlays','evidence']){
  const source=read('../math/'+name+'-v1.mjs');
  const names=[...source.matchAll(/export (?:function|const) (\w+)/g)].map(m=>m[1]);
  const body=source.replace(/^import (\{.*?\}) from '.+?';$/gm,'const $1=math;').replaceAll('export ','');
  bundle+='(()=>{\n'+body+'\nObject.assign(math,{'+names.join(',')+'});})();\n';
}
bundle+='return math;}const math=makeMath();const {evidence,serializeEvidence,restoreEvidence}=math;\n';
const shared=['isqrtBigInt','addressBigInt','integerAtAddress','parsePositiveInteger','deterministicPrime64','probablePrimeBigInt'];
for(const name of shared) replace(html.split('\n').find(l=>l.startsWith('function '+name+'(')),'');
replace('function addr(n)'+html.split('function addr(n)')[1].split('\n')[0],`function addr(n){
  if(!Number.isSafeInteger(n)||n<1)throw RangeError('Positive safe integer required');
  const {face:f,row,slot}=addressBigInt(BigInt(n)),r=Number(row),c=Number(slot);
  return {n,f,r,c,u:r?c/r:0};
}`);
replace(html.slice(html.indexOf('const composite=new'),html.indexOf('function ordinaryKind')), 'const composite=math.sieve(baseLimit).map(x=>1-x);\n');
replace(html.split('\n').find(l=>l.startsWith('function probableMR32(')),
  '${parsePositiveInteger.toString()}\n${probablePrimeBigInt.toString()}\nconst probableMR32=probablePrimeBigInt;');
replace(html.slice(html.indexOf('const exponentSieve='),html.indexOf('if(p>2&&p%2===0)p++')), 'const exponentSieve=(${math.sieve.toString()})(end);');
replace('<script>', '<script>\n'+bundle+'const {'+shared.join(',')+',modPowBig}=math;\n');
replace('<div class="hint">',read('panel.html')+'<div class="hint">');
replace('Geometric prime exploration','M1 preview · Geometric prime exploration');
html=html.replaceAll('V17 ·','M1 ·').replace(/<link rel="(manifest|icon)"[^>]+>/g,'');
replace(html.split('\n').find(l=>l.startsWith("if('serviceWorker'in navigator)")),read('inspector.js'));
replace('renderSelection(n,a);','renderSelection(n,a);refreshInspection(n);');
replace('function draw(){refreshMappedGeometry();','function draw(){trackIds=selectedTrackIds();refreshMappedGeometry();');
replace('candidate=priority||node.candidate,sample=priority||node.sample','candidate=trackIds?trackIds.has(n):priority||node.candidate,sample=priority||node.sample||!!trackIds?.has(n)');
replace("ctx.fillText('EXACT FOCUS',p.x+11,p.y-9)","if(!trackIds)ctx.fillText('EXACT FOCUS',p.x+11,p.y-9)");
replace("ctx.fillText('CANONICAL INTEGER ADDRESS · '+tier+' DISPLAY TIERS',W/2,H-12)","if(W>600)ctx.fillText('CANONICAL INTEGER ADDRESS · '+tier+' DISPLAY TIERS',W/2,H-12)");
replace('if(primeOnly&&kind', 'if(!visibleFace(node.a.f))continue;if(primeOnly&&kind');
replace('n>max&&(!primeOnly', 'n>max&&visibleFace(addr(n).f)&&(!primeOnly');
replace('x:p.x-w/2,y:p.y+7,w,h:labelFontSize+2,n,point,text,priority',
  'x:trackIds?p.x-14-w:p.x-w/2,y:trackIds?p.y-labelFontSize/2:p.y+7,w,h:labelFontSize+2,n,point,text,priority');
replace('pts.push({n,x:p.x,y:p.y});ctx.beginPath();ctx.arc(p.x,p.y,n===selected?5.5', 'pts.push({n,x:p.x,y:p.y});ctx.globalAlpha=dotAlpha(n,p.kind);ctx.beginPath();ctx.arc(p.x,p.y,n===selected?5.5');
replace('renderedPointCount++}', 'ctx.globalAlpha=1;renderedPointCount++}');
replace('ctx.fillText(box.text,box.point.x,box.point.y+7);labelCount++}', 'ctx.globalAlpha=dotAlpha(box.n,box.point.kind);if(trackIds)drawTrackLabel(box);else ctx.fillText(box.text,box.point.x,box.point.y+7);ctx.globalAlpha=1;labelCount++}drawRelations();');
new Script(html.split('<script>')[1].split('</script>')[0]);
writeFileSync(new URL('../Prime-Pyramid-M1.html',import.meta.url),html);
