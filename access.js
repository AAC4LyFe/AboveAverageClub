// Keyed by stable facet name so help follows the question.
(function(root){
const guide={
'Practice':['Count the days you intentionally made time for a spiritual practice.','Two periods of prayer on Tuesday count as one day.'],
'Movement':['Think about days with 30 minutes or more of activity suited to you. If there were none, choose E.','Moving around as part of your job can count, even without a workout.'],
'Learning':['Think of times you explored an idea that made you think in a new way.','You might listen to someone explain how a local decision affects your neighborhood.'],
'Crisis Trust':['Count people you feel sure would help right away in an emergency at night.','A person you might try calling is different from someone you feel sure would respond.'],
'Composure':['Stress is how your mind and body respond to pressure. Even on an ordinary day, you might feel tense, lose patience or have trouble focusing. Think back over the past 30 days. When you felt pressure, how often could you choose how to respond?','You’re running late when someone asks for one more thing. What did you notice in your body or thoughts? What did you say or do next?'],
'Strength':['Count days you used your muscles against weight or resistance.','Carrying heavy supplies at work can count. Several lifts in one shift still count as one day.'],
'Deep Focus':['Count times you focused for a full hour without a break or phone interruptions.','Two separate 30-minute periods add up to an hour, but they are not one hour in a row.'],
'Emotional Awareness':['Think about how often you can tell which feeling you are having. Use the words you normally use.','After plans change, you might feel disappointed, relieved or unsure how you feel.'],
'Purpose':['Think about how clearly you know what gives your life direction.','Two people doing the same job may describe very different reasons for doing it.'],
'Conversational Depth':['Think about conversations in which you talked about something personally important.','Talking about moving day might turn into a conversation about missing your old neighborhood.'],
'Skill Growth':['Think about time spent practicing something you wanted to learn or improve.','Practicing a new way to prepare a meal is one example of working on a skill.'],
'Gratitude':['Count days you intentionally named something you appreciated.','Writing down three things on one evening counts as one day.'],
'Sleep':['Think about how rested you felt after your longest usual sleep, whenever it happened.','If you work nights, your main sleep may end in the afternoon.'],
'Belonging':['Think of people in your groups who would notice your absence and check on you.','A neighbor in a regular walking group might call if you missed a meeting. Count each person once.'],
'Values Integrity':['Think about how often your decisions matched what matters most to you, including difficult choices.','You promised to help a friend, then a paid shift opened up. Think about the values behind your choice.'],
'Setback Recovery':['Think about the time you usually need to feel like yourself and return to your routine after a setback.','A project falls through. Think about when both your outlook and your usual activities returned.'],
'Nutrition':['Think about the share of meals made mostly from basic foods. A mixed dish counts as one meal.','A bowl of rice, vegetables and beans is one meal. Consider the main ingredients together.'],
'Service':['Think of help you gave outside your household without expecting a favor back.','Helping a neighbor fill out a form is one occasion, even if you helped with several pages.'],
'Intellectual Humility':['Think about whether you consider another view before responding. You can still disagree.','A coworker remembers an event differently. Think about what went through your mind before you replied.'],
'Transcendence':['Think of days you felt connected to God or something larger than yourself. This asks about the experience.','A walk outdoors might feel like an ordinary walk or a moment of awe. Think about what you felt.']
};
function mount(a,finish){
 const $=id=>document.getElementById(id), q=a.QUESTIONS, n=q.length;
 let answers, step, editing, initial, audio;
 // An old event handler must never be able to change a later attempt.
 let phase='idle', view=0;
 function stop(){
 if(audio){audio.onended=audio.onerror=null;audio.pause();audio=null;}
 $('listen').textContent='Read it to me';$('sound-msg').textContent='';
 }
 function screen(id,focus){
 stop();
 ['quiz','review','results'].forEach(k=>$('screen-'+k).classList.toggle('hidden',id!==k));
 window.scrollTo(0,0);$(focus).focus({preventScroll:true});
 }
 function start(){
   answers=Array(n).fill(undefined);
   phase='answer';
   $('calculate').disabled=true;
   $('review-list').replaceChildren();
   edit(0,false);
 }
 function edit(i,fromReview){
 if(phase==='final')return;
 const current=++view;
 phase='answer';
 $('calculate').disabled=true;
 $('q-back').disabled=false;
 step=i;editing=fromReview;initial=answers[i];
 const item=q[i], tips=guide[item.facet];
 $('q-num').textContent=(i+1)+' of '+n;
 $('q-prog').style.width=(100*(i+1)/n)+'%';
 $('q-dim').textContent=a.DIMS.find(d=>d.key===item.dim).label;
 $('q-text').textContent=item.text;
 $('meaning').textContent=tips[0];$('example').textContent=tips[1];
 $('help-box').open=$('example-box').open=false;
 $('q-back').hidden=!editing&&i===0;
 $('q-back').textContent=editing?'Cancel':'← Back';
 $('q-next').textContent=editing?'Save & review':i===n-1?'Review my answers':'Continue →';
 $('q-next').disabled=initial===undefined;
 $('q-opts').replaceChildren();
 item.options.forEach((t,k)=>{
 const label=document.createElement('label'), input=document.createElement('input'), text=document.createElement('span');
 label.className='opt';input.type='radio';input.name='answer';input.required=true;input.value=String(k);input.checked=initial===k;
 text.textContent=a.LETTERS[k]+'.  '+t;
 label.append(input,text);$('q-opts').append(label);
 input.onchange=()=>{
 if(phase!=='answer'||view!==current||!input.checked)return;
 answers[i]=k;$('q-next').disabled=false;paint();};
 });
 function paint(){
 Array.from($('q-opts').children).forEach(l=>l.classList.toggle('selected',l.firstChild.checked));
 }
 paint();screen('quiz','q-text');
 }
 $('listen').onclick=()=>{
 if(phase!=='answer')return;
 if(audio){stop();return;}
 const player=new Audio((window.aacAudio||[])[step]||'/audio/q'+String(step+1).padStart(2,'0')+'.mp3');
 audio=player;$('listen').textContent='Stop reading';
 const fail=()=>{if(audio===player){stop();$('sound-msg').textContent='Audio unavailable. Try again or continue with the text.';}};
 player.onended=()=>{if(audio===player)stop();};player.onerror=fail;
 const pending=player.play();if(pending)pending.catch(fail);
 };
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 $('q-back').onclick=()=>{if(phase!=='answer')return;if(editing){answers[step]=initial;review(step);}else if(step>0)edit(step-1,false);};
 $('q-next').onclick=()=>{if(phase!=='answer')return;if(answers[step]===undefined)return;if(editing||step===n-1)review(editing?step:null);else edit(step+1,false);};
 function review(focus){
 if(phase!=='answer'||!a.validAnswers(answers))return;
 const current=++view;
 phase='review';
 $('calculate').disabled=false;
 $('review-summary').textContent=n+' of '+n+' answered. You can still change your answers here.';
 const list=$('review-list');list.replaceChildren();
 q.forEach((item,i)=>{
 const b=document.createElement('button'), question=document.createElement('span'), choice=document.createElement('strong'), change=document.createElement('span');
 b.type='button';b.id='edit-'+i;question.textContent=(i+1)+'. '+item.text;
 choice.textContent=a.LETTERS[answers[i]]+'. '+item.options[answers[i]];
 change.textContent='Edit';b.append(question,choice,change);list.append(b);b.onclick=()=>{if(phase==='review'&&current===view)edit(i,true);};
 });

 screen('review','review-title');
 if(Number.isInteger(focus)){const b=$('edit-'+focus);b.focus();b.scrollIntoView({block:'center'});}
 }
 $('calculate').onclick=()=>{
 if(phase!=='review'||!a.validAnswers(answers))return;
 phase='final';
 ++view;
 const finalAnswers=Object.freeze(answers.slice());
 answers=null;
 stop();
 $('calculate').disabled=$('q-next').disabled=$('q-back').disabled=true;
 $('review-list').replaceChildren();
 $('q-opts').replaceChildren();
 $('screen-review').classList.add('hidden');
 finish(finalAnswers);
 $('r-h').focus({preventScroll:true});
 };
 return start;
}
const api={guide,mount};
if(typeof module!=='undefined')module.exports=api;else root.AACAccess=api;
})(typeof window!=='undefined'?window:this);
