(function(){
const $=id=>document.getElementById(id),key='aac.rhythm.2',statuses=['Completed','Attempted','Missed'];
const local=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function date(i){let d=new Date(state.start+'T12:00:00');d.setDate(d.getDate()+i);return local(d)}
function today(){return Math.max(0,days.filter((_,i)=>date(i)<=local(new Date())).length-1)}
let state=null,remember=false,day=0;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved&&saved.logs?.length===7&&saved.days?.length===7){state=saved;remember=true}}catch{}
let incoming=null;
const hash=location.hash;
if(/^#r\d{1,2}(-\d{1,2}){6}$/.test(hash)){
 try{incoming=Rhythm.course(AAC,hash.slice(2).split('-').map(Number))}catch{}
}
let days=state?state.days:incoming;
if(!days){$('empty').hidden=false;$('ready').hidden=true;$('paper').hidden=true;return}
function outline(){
 const counts={};$('outline').replaceChildren();
 days.forEach(r=>{counts[r[8]]=(counts[r[8]]||0)+1;const li=document.createElement('li');li.textContent=r[8]+' · '+r[0];$('outline').append(li)});
 const weighted=Object.keys(counts).filter(k=>counts[k]>1);
 $('allocation').textContent='This week includes all five dimensions. Extra practice: '+weighted.map(k=>k+' ('+counts[k]+' days)').join(' and ')+'.';
}
outline();
$('replace').onclick=()=>{
 if(!incoming||!confirm('Replace this saved week and its entries with the new assignments?'))return;
 try{localStorage.removeItem(key)}catch{$('notice').textContent='Could not replace the saved week.';return}
 state=null;days=incoming;remember=false;outline();$('existing').hidden=true;$('setup').hidden=false;$('log').hidden=true;window.scrollTo(0,0);
};
if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{}
function save(){
 if(!remember)return 'This visit only. Download your record before leaving.';
 try{localStorage.setItem(key,JSON.stringify(state));return 'Saved on this device.'}catch{return 'Storage unavailable. Download your record before leaving.'}
}
function counts(){
 return [...statuses.map(s=>state.logs.filter(l=>l?.status===s).length),state.logs.filter(l=>!l).length];
}
function summary(){
 const [a,b,c,d]=counts();return a+' of 7 completed · '+b+' attempted · '+c+' missed · '+d+' unrecorded';
}
function reflection(){
 const logs=state.logs.filter(Boolean);
 if(!logs.length)return '';
 const times=n=>n===1?'1 day':n+' days';
 const gain=logs.filter(e=>e.gain?.startsWith('Greater ')).length;
 const cost=logs.filter(e=>e.cost&&!['None noticed','Unsure'].includes(e.cost));
 const last=logs[logs.length-1];
 const next=cost.length?'Before your next assignment, name one thing you will protect and set aside time for it.':
 last.gain==='Something got harder'?'Name what got harder and one person you can ask for help.':
 last.status!=='Completed'?'Name the obstacle and set a time for your next assignment.':
 gain?'Name one moment when your action made a difference. What will you repeat?':
 'What happened after your last action? Look for one specific example.';
 return [gain?'You reported a gain on '+times(gain)+'.':'',
 cost.length?'You reported losing ground on '+times(cost.length)+'.':'',
 next].filter(Boolean).join(' ');
}
function report(){
 $('summary').textContent=summary();$('record').replaceChildren();
 if(reflection()){const prompt=document.createElement('p');prompt.textContent=reflection();$('record').append(prompt)}
 days.forEach((row,i)=>{
 const entry=state.logs[i],p=document.createElement('p');
 p.textContent='Day '+(i+1)+' · '+row[0]+' — '+(entry?[entry.status,entry.gain,entry.note,entry.cost?'Cost: '+entry.cost:''].filter(Boolean).join(' / '):'Unrecorded');$('record').append(p)
 });
}
function display(i){
 day=i;const row=days[i],entry=state.logs[i];
 $('title').textContent=row[0];$('day').textContent='Day '+(i+1)+' of 7   /   '+date(i);
 ['ref','verse','thought','action','quote','chant','prompt'].forEach((id,k)=>$(id).textContent=row[k+1]);
 $('cost').value=entry?.cost||'';
 const concern=state.logs.slice(0,i).reverse().find(e=>e?.cost&&e.cost!=='None noticed'&&e.cost!=='Unsure');
 $('guard').textContent=concern?'You previously reported a cost ('+concern.cost+'). What did you protect while doing today’s work?':'Look across all five dimensions. What did today’s effort make room for, and what did it displace?';
 $('status').value=entry?.status||'';$('note').value=entry?.note||'';$('gain').value=entry?.gain||'';
 $('days').replaceChildren();
 days.forEach((_,j)=>{const b=document.createElement('button');b.type='button';b.textContent=String(j+1);b.disabled=j>today();if(j===i)b.setAttribute('aria-current','date');b.setAttribute('aria-label','Day '+(j+1)+' '+(state.logs[j]?.status||'unrecorded'));b.onclick=()=>{if(dirty()&&!confirm('Leave without recording these changes?'))return;display(j);window.scrollTo(0,0);$('title').focus({preventScroll:true})};$('days').append(b)});
 $('notice').textContent='';$('log').hidden=false;$('setup').hidden=true;report();
}
function dirty(){const e=state.logs[day];return ['status','note','gain','cost'].some(k=>$(k).value!==(e?.[k]||''))}
$('start').onclick=()=>{
 remember=$('remember').checked;state={start:local(new Date()),days,logs:Array(7).fill(null)};
 display(0);$('notice').textContent=save();window.scrollTo(0,0);
};
$('entry').onsubmit=e=>{
 e.preventDefault();if(day>today()||!statuses.includes($('status').value))return;
 const status=$('status').value;
 state.logs[day]={status,note:$('note').value,gain:$('gain').value,cost:$('cost').value};
 report();$('notice').textContent=({Completed:'Completed. What difference did the action make?',Attempted:'Your effort counts. The assignment remains unfinished. Name what got in the way.',Missed:'Recorded honestly. The next assignment still stands.'})[status]+' '+save();
};
function download(text,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('paper').onclick=()=>download(Rhythm.sheet(days),'AAC-Seven-Days.txt');
$('download').onclick=()=>download(['Above Average Club · Week of '+state.start,summary(),reflection(),...days.map((r,i)=>{const l=state.logs[i];return ['Day '+(i+1)+' · '+r[0],r[4],l?[l.status,l.gain,l.note,l.cost?'Cost: '+l.cost:''].filter(Boolean).join(' / '):'Unrecorded'].join('\n')}),'Self-reported activity. No change to your Harmony Score.'].join('\n\n'),'AAC-My-Record.txt');
$('erase').onclick=()=>{if(!confirm('Erase this week on this device? Download your record first if you need it.'))return;try{if(remember)localStorage.removeItem(key)}catch{$('notice').textContent='Unable to erase. Check your browser settings.';return}location.reload()};
if(state){display(today());if(incoming&&JSON.stringify(incoming)!==JSON.stringify(days))$('existing').hidden=false}
})();
