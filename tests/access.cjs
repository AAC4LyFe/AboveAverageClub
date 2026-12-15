const assert=require('node:assert/strict'), a=require('../harmony'), access=require('../access'),fs=require('fs');
const html=fs.readFileSync('assessment.html','utf8'), elements={};
class Element {
 constructor(){this.children=[];this.style={};this.classList={add:k=>this[k]=true,toggle:(k,v)=>this[k]=v,remove:k=>this[k]=false}}
 set id(id){elements[id]=this}
 get firstChild(){return this.children[0]}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(){this.children=[]}
 cloneNode(){return new Element()}
 removeAttribute(){}
 focus(){}
 scrollIntoView(){}
}
for(const [,id] of html.matchAll(/\sid="([^"]+)"/g))new Element().id=id;
const $=id=>{assert.ok(elements[id],id);return elements[id]};
global.window={addEventListener(){},scrollTo(){}};
global.document={getElementById:$,addEventListener(){},createElement(){return new Element()}};
let playing=null;
global.Audio=class{constructor(src){this.src=src}play(){playing=this.src} pause(){playing=null}};
let submitted=null;
let finishes=0;
const start=access.mount(a,v=>{finishes++;submitted=v;});
const click=id=>$(id).onclick();
function choose(i){let r=$('q-opts').children[i].firstChild;r.checked=true;r.onchange();}
function take(fn){
 start();
 a.QUESTIONS.forEach((q,i)=>{
 assert.equal($('q-text').textContent,q.text);
 assert.ok($('meaning').textContent.length&&$('example').textContent.length);
 assert.equal($('q-opts').children.length,5);
 q.options.forEach((v,k)=>assert.equal($('q-opts').children[k].children[1].textContent,a.LETTERS[k]+'.  '+v));
 assert.equal($('q-next').disabled,true);
 click('q-next');assert.equal($('q-text').textContent,q.text);click('calculate');assert.equal(submitted,null);
 click('listen');assert.ok(fs.statSync('.'+playing).size>5000);
 choose(fn(i));click('q-next');assert.equal(playing,null);
 });
 assert.equal($('review-list').children.length,20);assert.equal(submitted,null);
}
take(()=>1);click('edit-19');choose(4);click('q-back');click('calculate');assert.equal(a.score(submitted).harmony,75);
submitted=null;take(()=>1);click('edit-19');choose(0);click('q-next');click('calculate');assert.equal(submitted[19],0);
for(let k=0;k<5;k++){
 submitted=null;take(()=>k);click('calculate');assert.deepEqual(submitted,Array(20).fill(k));
}
for(let i=0;i<20;i++){
 for(const bad of [null,undefined,-1,5,'',false]){
 const v=Array(20).fill(1);v[i]=bad;assert.equal(a.validAnswers(v),false);
 }
 const sparse=Array(20).fill(1);delete sparse[i];assert.equal(a.validAnswers(sparse),false);
}
console.log('A–E only, required responses, review, edit, cancel, audio and invalid responses passed.');

submitted=null;take(()=>1);
const stale=$('edit-16').onclick;
stale();
const oldRadio=$('q-opts').children[4].firstChild;
choose(2); click('q-next');
assert.equal($('review-list').children.length,20);
const oldEdit=$('edit-16').onclick;
const before=finishes;
click('calculate');
const locked=submitted;
assert.ok(Object.isFrozen(locked));
assert.equal(locked[16],2);
assert.throws(()=>locked.push(1),TypeError);
assert.equal($('calculate').disabled,true);
assert.equal($('review-list').children.length,0);
assert.equal($('q-opts').children.length,0);
oldRadio.checked=true;
for(const fire of [oldEdit,stale,oldRadio.onchange,$('q-back').onclick,$('q-next').onclick,$('calculate').onclick])fire();
assert.equal(finishes,before+1);
assert.equal($('screen-review').hidden,true);
assert.equal($('q-opts').children.length,0);
start();oldRadio.onchange();oldEdit();
assert.equal($('q-num').textContent,'1 of 20');
assert.ok($('q-opts').children.every(l=>!l.firstChild.checked));
assert.ok($('q-next').disabled);
submitted=null;take(()=>0);
oldEdit();stale();
assert.equal($('screen-review').hidden,false);
click('calculate');
assert.equal(a.score(submitted).harmony,100);
assert.equal(locked[16],2);
console.log('Final attempts resist double scoring, stale edits and old input events. A retake starts blank.');
