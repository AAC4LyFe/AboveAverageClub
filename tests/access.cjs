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
access.mount(a,v=>submitted=v);
const click=id=>$(id).onclick();
function choose(i){let r=$('q-opts').children[i].firstChild;r.checked=true;r.onchange();}
function take(fn){
 click('start-btn');
 a.QUESTIONS.forEach((q,i)=>{
 assert.equal($('q-text').textContent,q.text);
 assert.ok($('meaning').textContent.length&&$('example').textContent.length);
 assert.equal($('q-opts').children.length,6);
 q.options.forEach((v,k)=>assert.equal($('q-opts').children[k].children[1].textContent,a.LETTERS[k]+'.  '+v));
 assert.equal($('q-next').disabled,true);
 click('listen');assert.ok(fs.statSync('.'+playing).size>5000);
 choose(fn(i));click('q-next');assert.equal(playing,null);
 });
 assert.equal($('review-list').children.length,20);assert.equal(submitted,null);
}
take(()=>1);click('edit-19');choose(4);click('q-back');click('calculate');assert.equal(a.score(submitted).harmony,75);
submitted=null;take(i=>i===19?5:1);click('calculate');assert.equal(submitted,null);assert.equal($('partial-rows').children.length,5);
click('return-review');click('edit-19');choose(0);click('q-next');click('calculate');assert.equal(submitted[19],0);
submitted=null;take(()=>5);click('calculate');assert.equal(submitted,null);assert.ok($('partial-rows').children.every(v=>v.textContent.includes('0 of 4')));
click('partial-done');take(i=>i===3?4:5);click('calculate');assert.equal($('partial-care').children.length,1);
for(let i=0;i<20;i++){
 const v=Array(20).fill(1);v[i]=null;
 assert.equal(a.validAnswers(v),false);
 const p=access.partial(a,v);assert.equal(p.rows.filter(r=>r.total===3).length,4);
 assert.equal(p.rows.find(r=>r.key===a.QUESTIONS[i].dim).total,null);
}
console.log('Simulated controls, review, edit, cancel, audio wiring, skips, care and all 20 missing-item positions passed.');
