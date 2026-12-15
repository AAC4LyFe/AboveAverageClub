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
Element.prototype.reset=function(){};
Element.prototype.querySelector=function(){return new Element()};
Element.prototype.click=function(){this.onclick()};
Element.prototype.addEventListener=function(){};
const AAC=a,AACAccess=access;
eval(html.split('<script>').pop().split('</script>')[0]);
for(let id of [null,'retake']){
if(id)$(id).onclick();
assert.equal($('q-text').textContent,a.QUESTIONS[0].text);
assert.equal($('screen-quiz').hidden,false);
assert.equal($('q-num').textContent,'1 of 20');
assert.equal($('q-next').disabled,true);
let r=$('q-opts').children[1].firstChild;r.checked=true;r.onchange();$('q-next').onclick();assert.equal($('q-num').textContent,'2 of 20');
console.log(id||'direct load','passed')}
