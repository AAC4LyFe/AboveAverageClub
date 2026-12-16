// Keyed by stable facet name so help follows the question.
(function(root){
const guide={
  "Practice": [
    "Prayer, reading Scripture, worship, meditation and devotional time can all count. Count each day once. Your best estimate is fine.",
    "If you prayed in the morning and read Scripture that evening, that counts as one day."
  ],
  "Movement": [
    "Add up activity that suits your body, including active work, exercise or sports. Count each day once. Your best estimate is fine.",
    "Two 15-minute walks on Monday add up to 30 minutes that day."
  ],
  "Learning": [
    "Include reading, listening or taking a class to explore an idea that challenged you. Count each day once. Your best estimate is fine.",
    "You listened to a podcast that helped you see a familiar issue from a different angle."
  ],
  "Crisis Trust": [
    "Count only people you trust to respond if you called or texted. You do not need to have had an emergency.",
    "You might have six relatives nearby but count on only two to answer at that hour. Count those two."
  ],
  "Composure": [
    "Stress can show up as tension, impatience or trouble focusing. Include everyday pressure. Think back as far as you need to find four moments. A brief pause to decide what to do counts.",
    "You were running late when someone asked for a favor. Did you decide how to answer first, or did the words come out right away?"
  ],
  "Strength": [
    "Include activities that make your muscles work against resistance, such as lifting weights, using resistance bands or carrying heavy supplies. Count each day once. Your best estimate is fine.",
    "Lifting boxes during one shift counts as one day, even if you made several trips."
  ],
  "Deep Focus": [
    "Think of uninterrupted work, study or thinking time. An assistive device you need for the task is fine. Count each day once. Your best estimate is fine.",
    "Two separate 30-minute sessions add up to an hour, but neither lasted an hour on its own."
  ],
  "Emotional Awareness": [
    "Think back as far as needed. Count the times you could name a specific feeling, even if you kept it to yourself.",
    "When plans changed, you might have recognized relief or disappointment, or just known you felt different."
  ],
  "Purpose": [
    "Think about what gives your life direction beyond your job or daily responsibilities. You can use your own words in any language.",
    "Two people might both work in a school. One sees their purpose as helping children feel safe. The other is still exploring what gives their work meaning."
  ],
  "Conversational Depth": [
    "Count separate conversations, even with the same person. A conversation can be in person, by phone or by message.",
    "A conversation about moving boxes turned into a talk about missing your old neighbors. That counts as one conversation."
  ],
  "Skill Growth": [
    "Include practice at work, at home, in ministry or on your own. Count each day once. Your best estimate is fine.",
    "Trying a new cooking technique twice on Saturday counts as one day of practice."
  ],
  "Gratitude": [
    "You could have said it, written it, thought it or included it in a prayer. Count each day once. Your best estimate is fine.",
    "Writing down three things you appreciated on one evening counts as one day."
  ],
  "Sleep": [
    "Think about how you felt when you woke from your longest sleep, whatever time it ended. Count each day once. Your best estimate is fine.",
    "If you work nights and wake up in the afternoon, use how you felt that afternoon."
  ],
  "Belonging": [
    "Think of groups like a church, team, club or regular gathering. Count each person once. If you have no such group, choose “No one.”",
    "A friend from church who also walks with your group counts as one person."
  ],
  "Values Integrity": [
    "Think back as far as needed. Include choices where living by your values could have cost you time, money, comfort or someone’s approval. Count what you actually did.",
    "You promised to help a friend, then a paid shift opened up. What mattered most to you, and what did you decide?"
  ],
  "Setback Recovery": [
    "Think of setbacks like criticism or a rejected application. Leave out major losses such as the death of a loved one. Count whole days. If you kept your routine or returned that day, count zero.",
    "You received disappointing news on Monday morning and resumed your routine the following Monday morning. That was seven days."
  ],
  "Nutrition": [
    "Include meals at home and away. Count a meal if more than half of it was whole foods. Include foods like lean meat and frozen vegetables. Estimate by looking at the meal as a whole.",
    "A bowl that was mostly beans, brown rice and vegetables counts as one meal. A small side of fruit alone would not make an entire meal count."
  ],
  "Service": [
    "Count separate occasions, including volunteering or mentoring. If you count zero in the last 30 days, think back over the last 12 months to choose between D and E.",
    "Helping a neighbor fill out several pages of a form in one sitting counts once."
  ],
  "Intellectual Humility": [
    "Think back as far as needed. Include small disagreements. Count times you considered the other view even if you kept your opinion.",
    "A friend remembered a conversation differently. Before answering, did you consider whether you had missed something?"
  ],
  "Transcendence": [
    "Think about the connection you felt during prayer, worship, service, time in nature or other moments. Count each day once. Your best estimate is fine.",
    "A walk outside might have felt like an ordinary walk or filled you with awe. Think about what you experienced."
  ]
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
 const player=new Audio((window.aacAudio||[])[step]||'/audio/choices/q'+String(step+1).padStart(2,'0')+'.mp3');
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
