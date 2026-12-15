const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),AAC=require('../harmony'),Rhythm=require('../course');
const js=fs.readFileSync('week.js','utf8'),html=fs.readFileSync('week.html','utf8');
let saved=null;
function sim(hash=''){
 const els={};
 function el(){return {value:'',items:[],append(n){this.items.push(n)},replaceChildren(){this.items=[]},setAttribute(){},focus(){}}}
 for(const [,id] of html.matchAll(/id="([^"]+)"/g))els[id]=el();
 const ctx={AAC,Rhythm,document:{createElement:el,getElementById(id){assert.ok(els[id],id);return els[id]}},location:{hash},window:{scrollTo(){}},localStorage:{getItem:()=>saved,setItem:(k,v)=>saved=v},history:{replaceState(){}}};
 vm.runInNewContext(js,ctx);return els;
}
for(let i=0;i<20;i++){
 let a=Array(20).fill(0);a[i]=3;let r=AAC.score(a);let el=sim('#r'+Rhythm.plan(AAC,a).ids.join('-'));el.start.onclick();assert.equal(el.action.textContent,r.action);assert.equal(el.days.items[1].disabled,true);assert.equal(saved,null);
}
let el=sim('#r'+Rhythm.plan(AAC,Array(20).fill(1)).ids.join('-'));el.remember.checked=true;el.start.onclick();assert.equal(el.action.textContent,AAC.score(Array(20).fill(1)).action);
let p=JSON.parse(saved);p.start='2026-01-01';saved=JSON.stringify(p);el=sim('#q2');
for(let i=0;i<7;i++){
 el.days.items[i].onclick();for(const k of ['verse','action','quote','chant'])assert.ok(el[k].textContent);
 if(i<6){el.status.value=['Completed','Attempted','Missed'][i%3];el.entry.onsubmit({preventDefault(){}})}
}
assert.equal(el.summary.textContent,'2 of 7 completed · 2 attempted · 2 missed · 1 unrecorded');
assert.equal(sim().summary.textContent,el.summary.textContent);
assert.ok(!fs.readFileSync('api/assessment.js','utf8').includes('b.focus'));
assert.deepEqual(AAC.QUESTIONS,require('../harmony').QUESTIONS);
console.log('20 fixed starts, all seven days, saving and outcome counts passed in simulation');
assert.equal(Rhythm.plan(AAC,Array(20).fill(null)),null);
saved=null;assert.equal(sim().empty.hidden,false);
let seed=624;function random(){seed=seed*16807%2147483647;return seed%5}
for(let k=0;k<10000;k++){
 const v=Array.from({length:20},random),r=AAC.score(v),route=Rhythm.plan(AAC,v),rows=Rhythm.course(AAC,route.ids);
 assert.equal(rows[0][4],r.action);assert.equal(new Set(rows.map(x=>x[8])).size,5);
 const counts=AAC.DIMS.map(d=>rows.filter(row=>row[8]===d.label).length);
 assert.deepEqual(counts.sort(),route.one?[1,1,1,1,3]:[1,1,1,2,2]);
 for(const dim of AAC.DIMS){
 const seen=route.ids.filter(i=>AAC.QUESTIONS[i].dim===dim.key).map(i=>v[i]);
 const all=v.filter((x,i)=>AAC.QUESTIONS[i].dim===dim.key).sort((a,b)=>b-a);
 assert.deepEqual(seen,all.slice(0,seen.length));
 }
}
console.log('10,000 deterministic sample profiles passed priority and coverage checks.');
