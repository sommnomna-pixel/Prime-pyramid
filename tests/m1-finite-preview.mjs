// Run from repo root: node tests/m1-finite-preview.mjs
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const base=readFileSync('core-rebuild.html','utf8');
const html=readFileSync('Prime-Pyramid-M1-Finite.html','utf8');
function verify(base,html){
let checks=0;const check=(b,m)=>{if(!b)throw Error(m);checks++};
const hook=html.slice(html.indexOf('/* M1 finite preview'),html.indexOf('\nfunction draw(){'));
const panelStart=html.indexOf('<section aria-label="M1 finite overlay preview"'),panelEnd=html.indexOf('</section>',panelStart)+10;
const sw=base.split('\n').find(l=>l.startsWith("if('serviceWorker'in navigator)")),buttons=html.split('\n').find(l=>l.startsWith("$('finiteM1Relations').onclick"));
const restored=html.replace('\n'+hook+'\n','').replace(html.slice(panelStart,panelEnd),'').replace('drawFiniteM1();ctx.fillStyle=', 'ctx.fillStyle=').replace(buttons,sw).replace('<title>Prime Pyramid · V17 + M1 finite preview</title>','<title>Prime Pyramid · Geometric Prime Explorer</title>').replace('V17 + M1 finite preview · Tap a number to inspect','V17 · Tap a number to inspect');
check(restored===base.replace(/<link rel="(?:manifest|icon)"[^>]+>/g,''),'V17 preservation');
const lines=base.split('\n'),fn=name=>lines.find(l=>l.startsWith('function '+name+'(')),start=lines.findIndex(l=>l.startsWith('function exactTierRadius('));
const geometry=[lines.find(l=>l.startsWith('const FACE_EDGE_INSET')), ...lines.slice(start,start+4), ...['addr','facePoint','xyz','isqrtBigInt','addressBigInt','xyzBigInt','proj'].map(fn)].join('\n');
const calls=[];const ctx=new Proxy({},{get:(o,k)=>o[k]??((...args)=>calls.push([k,...args])),set:(o,k,v)=>(o[k]=v,true)});
const run=new Function('ctx',geometry+'\n'+hook+'\n'+'let tier=9,W=1000,H=1000,zoom=1,yaw=.2,pitch=-.15,panX=0,panY=0,bigScaleActive=false,pilotLens=false,running=false,baseAggregated=false;return {make:finiteM1Make,draw:drawFiniteM1,set:s=>{finiteM1Snapshot=s;},camera:(t,y,p)=>{tier=t;yaw=y;pitch=p;},ordinary:n=>proj(xyz(addr(n))),exact:n=>proj(xyzBigInt(addressBigInt(BigInt(n))))};')(ctx);
const residue=run.make('residue',1n);check(residue.points.length===180,'point cap');
const prime=n=>{if(n<2n)return false;for(let d=2n;d*d<=n;d++)if(n%d===0n)return false;return true};
for(const m of residue.points){const n=m.address.n,div=[2n,3n,5n,7n,11n,13n].filter(p=>p!==n&&n%p===0n);check(m.status===(n===1n?'neither':div.length?'excluded':'survivor'),'status '+n);check(String(m.divisors)===String(div),'divisor '+n);check(!prime(n)||m.status==='survivor','prime exception '+n);}
for(const t of [9,32,150])for(const y of [-1.5,.2,2.4]){run.camera(t,y,-.15);run.set(residue);calls.length=0;run.draw();const arcs=calls.filter(c=>c[0]==='arc');check(arcs.length===180,'all visible markers');for(let i=0;i<180;i++){const n=Number(residue.points[i].address.n),p=run.ordinary(n),q=run.exact(n);check(p.x===q.x&&p.y===q.y,'ordinary/exact projection '+n);check(arcs[i][1]===p.x&&arcs[i][2]===p.y,'actual overlay projection '+n);}}
for(let n=1n;n<=180n;n++){const g=run.make('relationship',n);check(g.markers.every(m=>m.anchor.address.n>=1n&&m.anchor.address.n<=180n),'bounded markers');for(const e of g.links){const v=BigInt(e.to);check(e.from===String(n),'origin');if(e.kind==='prime-factor')check(prime(v)&&n%v===0n,'factor');if(e.kind==='previous-prime'||e.kind==='next-prime'){check(prime(v),'neighbor');const d=v>n?1n:-1n;for(let i=n+d;i!==v;i+=d)check(!prime(i),'strict neighbor');}}}
return {checks,counts:residue.counts};
}
new Script(html.split('<script>')[1].split('</script>')[0]);
console.log(verify(base,html));
