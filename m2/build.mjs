import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
let html=read('../Prime-Pyramid-M1.html');
if(createHash('sha1').update('blob '+Buffer.byteLength(html)+'\0').update(html).digest('hex')!=='aa461b5e37736a3092f45dc1f1837d45031e222a')throw Error('Unexpected M1');
function swap(key,value){
  if(html.split(key).length!==2)throw Error(key);
  html=html.replace(key,()=>value);
}
const module=read('../math/frontier-v1.mjs');
const names=[...module.matchAll(/export (?:function|const) (\w+)/g)].map(m=>m[1]);
const code=module.replace(/^import (\{.*?\}) from '.+?';/,'const $1=math;').replaceAll('export ','');
swap('return math;}const math=', '(()=>{'+code+'\nObject.assign(math,{'+names.join(',')+'});})();return math;}const math=');
swap('<details id="m1">',read('panel.html')+'<details id="m1">');
swap('<div class="pilot">','<button id="routeToggle" class="run">▶ PATH</button><div class="pilot">');
swap('window.ppCoreRebuildTestAPI=',read('route.js')+'\nwindow.ppCoreRebuildTestAPI=');
swap('function startPilot(flight){','function startPilot(flight){pausePath();');
swap("$('halt').onclick=()=>{","$('halt').onclick=()=>{pausePath();");
swap('if(manual){followPilot=false;', 'if(manual){trackCamera=false;followPilot=false;');
swap('drawRelations();','drawRelations();drawPath();');
swap('if(autoCheck&&primeDbChecks<3){primeDbChecks++;lookupPrimeDatabase(n,status)}','');
swap("lookup.textContent='CHECK DB'","lookup.textContent='SEND TO FACTORDB'");
html=html.replaceAll('M1 ·','M2 ·').replaceAll('M1 preview','M2 preview').replace('Isolated inspector preview','Path explorer preview').replace('Continue M1 validation','Continue M2 validation');
new Script(html.split('<script>')[1].split('</script>')[0]);
writeFileSync(new URL('../Prime-Pyramid-M2.html',import.meta.url),html);
