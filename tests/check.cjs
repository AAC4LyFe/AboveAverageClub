const assert=require('node:assert/strict'),a=require('../harmony.js'),fs=require('fs');
const before=process.argv[2]?require(require('path').resolve(process.argv[2])):null;
for(const f of ['index','assessment']){
 const html=fs.readFileSync(f+'.html','utf8');
 for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(js);
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 for(const [,id] of html.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(id),id);
}
let count=0,changed=0;
for(let i=0;i<17**5;i++){
 let d={},sum=0,min=16;
 a.DIMS.forEach(({key},k)=>{let n=Math.floor(i/17**k)%17;sum+=n;min=Math.min(min,n);d[key]=n/4});
 const h=a.harmonyFrom(d);
 assert.equal(h,Math.floor((5*(sum+5*min)+4)/8));
 if(before && h!==before.harmonyFrom(d)){assert.equal(h,58);assert.equal(before.harmonyFrom(d),57);changed++;}count++;
}
if(before)assert.equal(changed,4695);
for(let i=0;i<5;i++){
 const r=a.score(Array(20).fill(i),'social');
 assert.equal(r.harmony,100-i*25);assert.equal(r.highs.length,5);assert.equal(r.lowest.key,'social');
}
for(let i=0;i<20;i++){
 let v=Array(20).fill(0);v[i]=4;let r=a.score(v);
 assert.equal(r.lowestFacet,a.QUESTIONS[i].facet);assert.ok(r.action);assert.equal(r.careFlag,[3,4].includes(i));
}
let v=a.QUESTIONS.map(q=>['physical','spiritual'].includes(q.dim)?2:1);
let r=a.score(v,'physical');assert.equal(r.lowest.key,'physical');assert.equal(r.highs.length,3);assert.match(r.explanation,/share/);assert.notEqual(a.score(v,'social').lowest.key,'social');
console.log(count,'profiles passed. Item, tie and syntax checks passed.');
