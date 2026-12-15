const assert=require('node:assert/strict'), a=require('../harmony'),fs=require('node:fs');
const guide=require('../access').guide;
assert.equal(a.QUESTIONS.length,20);
assert.deepEqual(a.POINTS,[1,.75,.5,.25,0]);
for (const {key} of a.DIMS) assert.equal(a.QUESTIONS.filter(q=>q.dim===key).length,4);
function matches(label,n){
 if(label==='No one')return n===0;
 const [lo,hi]=label.match(/\d+/g).map(Number);
 if(label.includes('or more'))return n>=lo;
 return n>=lo && n<=(hi??lo);
}
a.QUESTIONS.forEach(({text,options,facet},i)=>{
 const id=i+1;
 assert.equal(options.length,5);
 assert.equal(new Set(options).size,5);
 assert.ok(guide[facet].every(t=>t.length));
 assert.doesNotMatch(options.join('|'),/usually|almost|rarely|nearly all|\bmost\b|could try|very few|about half|skip/i);
 if([9,18].includes(id))return;
 const max=[4,10,14,16].includes(id)?365:[5,8,15,19].includes(id)?4:id===17?10:30;
 let last=4;
 for(let n=0;n<=max;n++){
  const keys=options.map((o,k)=>matches(o,n)?k:-1).filter(k=>k>=0);
  assert.equal(keys.length,1,'Q'+id+' count '+n);
  if(id===16) assert.ok(keys[0]>=(n?last:0));else assert.ok(keys[0]<=last);
  last=keys[0];
 }
});
assert.deepEqual(a.QUESTIONS[17].options,['4 or more times','2 or 3 times','1 time','0 times, but I helped earlier in the past year','0 times in the past year']);
for(const i of [3,4]){
 const v=Array(20).fill(0);v[i]=3;assert.equal(a.score(v).careFlag,false);
 v[i]=4;assert.equal(a.score(v).careFlag,true);
 assert.doesNotMatch(a.score(v).careReasons.join(' '),/overwhelmed/i);
}
console.log('Count boundaries, ordering, help, versioned choices and care checks passed.');
