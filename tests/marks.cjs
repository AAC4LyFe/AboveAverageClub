const fs=require('node:fs'),assert=require('node:assert/strict');
const labels=new Set();
for(const p of fs.readdirSync('.').filter(p=>p.endsWith('.html'))){
 const html=fs.readFileSync(p,'utf8');
 assert.doesNotMatch(html,/™™/);
 if(html.includes('class="harmony-mark"'))assert.ok(html.includes('/harmony-marks.css'));
 const copy=html.replace(/<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/gi,'');
 for(const [,name] of copy.matchAll(/<span class="harmony-mark">([^<]+)™<\/span>/g))labels.add(name);
 const unmarked=copy.replace(/<span class="harmony-mark">[^<]+™<\/span>/g,'').replace(/<[^>]*>/g,'');
 assert.doesNotMatch(unmarked,/Harmony (Score|Index|Report|Profile|Radar|Principle)|Harmonized Standard/i,p);
}
for(const n of ['Harmony Score','Harmony Report','Harmony Profile','The Harmony Principle','Harmony Radar','Harmony Index','Harmonized Standard'])assert.ok(labels.has(n),n);
const L=require('../api/_lib'),W=require('../api/_witness');
L.unsubUrl=()=> 'https://example.invalid';
const msg=W.render({send_on:'2026-12-21',issue_no:1,title:'Test',scripture_text:'Test',become_text:'Test',tip_title:'Test'},{email:'reader@example.invalid'});
assert.match(msg.html,/Harmony Tip™<\/span>/);
assert.match(msg.text,/HARMONY TIP™/);
console.log('Brand labels and newsletter preview passed.');
