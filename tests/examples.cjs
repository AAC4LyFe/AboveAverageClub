const a=require('../harmony'),r=require('../course'),assert=require('node:assert/strict');
const examples=[{5:2,8:3,12:1,16:2},{3:0,7:0,11:0,19:0,4:2,10:3,14:2,18:1,5:2,8:2,12:1,16:3}].map(overrides=>{
 const v=a.QUESTIONS.map((q,i)=>overrides[i+1]??1),s=a.score(v),plan=r.plan(a,v);
 assert.equal(s.harmony,60);
 return {dims:s.dims,h:s.harmony,plan,rows:r.course(a,plan.ids)};
});
console.log(JSON.stringify(examples));
