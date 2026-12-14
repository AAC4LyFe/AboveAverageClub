(function(root){
'use strict';
// One editorial record per assessed facet. Actions are shared with the assessment report.
const library=[
['Make room for stillness','Mark 1:35','he went out, and departed into a solitary place, and there prayed.','Jesus made time for prayer before the demands of the day. What usually claims your first quiet moments?','A quiet place begins with a decision about what can wait.','I make time to be still and listen.','What did you notice in the quiet?'],
['Take the first step','Mark 5:27','When she had heard of Jesus, came in the press behind, and touched his garment.','Read Mark 5:25–34. She acted on what she heard about Jesus. Her healing was His gift. Your movement today is an act of stewardship.','The first step is the moment a plan becomes movement.','I put my intention into motion today.','When did you move, and for how long?'],
['Stay teachable','Proverbs 18:15','the ear of the wise seeketh knowledge.','Notice the active search for understanding. Begin with a question you cannot yet answer.','Learning begins where a familiar answer stops satisfying you.','I seek understanding and make time to learn.','What can you explain now that you could not explain this morning?'],
['Build trust before a crisis','Ecclesiastes 4:10','For if they fall, the one will lift up his fellow','Who could be a safe first point of contact? Trust grows through ordinary exchanges.','Trust has a history of small moments when somebody showed up.','I take the initiative to build trustworthy relationships.','What contact did you make? Leave names out of your notes.'],
['Choose your response','James 1:19','let every man be swift to hear, slow to speak, slow to wrath','Notice what comes before speaking. Make room to hear the other person.','A pause gives your values time to catch up with your feelings.','I slow down, listen and choose my words.','What was your first impulse? How did you respond?'],
['Practice strength','1 Corinthians 9:25','And every man that striveth for the mastery is temperate in all things.','Paul uses an athlete to illustrate disciplined effort. Consider how restraint belongs in training.','Discipline includes knowing when to stop.','I practice with patience and respect my limits.','What practice did you complete within your limits?'],
['Protect your attention','Proverbs 4:25','Let thine eyes look right on, and let thine eyelids look straight before thee.','What deserves your undivided attention today? Name the distraction most likely to interrupt you.','Every interruption asks you to decide again what matters.','I give one important task my full attention.','What did you finish or advance during the focused block?'],
['Name what you feel','Psalm 42:5','Why art thou cast down, O my soul? and why art thou disquieted in me?','The psalmist asks an honest question about inner turmoil. Give a precise name to your own experience.','A feeling you can name is easier to discuss honestly.','I can tell the truth about what I feel.','Which feeling was hardest to name?'],
['Live with purpose','Ephesians 2:10','For we are his workmanship, created in Christ Jesus unto good works','Consider one way your work or care for others can express what you believe you are here to do.','Purpose becomes visible in the work you make time to do.','I bring my purpose into ordinary decisions.','What sentence did you write, and which decision could it guide?'],
['Listen past the first answer','Proverbs 18:13','He that answereth a matter before he heareth it, it is folly and shame unto him.','Give someone time to finish a thought before you offer an answer.','A second question can open the door a first answer left closed.','I listen long enough to understand.','What did you learn by waiting for a fuller answer?'],
['Practice a skill','Proverbs 22:29','Seest thou a man diligent in his business?','Diligence shows up in repeated work. Identify the part of a skill that still needs attention.','Practice the part you usually hurry past.','I give patient effort to the work I am learning.','What could you do more accurately by the end?'],
['Notice what you received','1 Thessalonians 5:18','In every thing give thanks','Consider a specific kindness you might have overlooked. You can acknowledge difficulty and still give thanks.','Gratitude remembers the details.','I notice what I receive and give thanks.','Which of the three things might you ordinarily overlook?'],
['Protect your rest','Mark 6:31','Come ye yourselves apart into a desert place, and rest a while','Jesus recognized the demands on His disciples. Decide which optional demand can wait until tomorrow.','Rest sometimes begins with leaving one more thing unfinished.','I make room for rest in the life I already have.','What did you set aside before sleep?'],
['Show up','Romans 12:5','So we, being many, are one body in Christ, and every one members one of another.','Paul describes belonging as a relationship of mutual responsibility. Where could someone come to know you by name?','Familiar faces become relationships when somebody takes the first step.','I show up and help someone feel welcome.','What step did you take toward belonging?'],
['Act on your values','James 1:22','But be ye doers of the word, and not hearers only, deceiving your own selves.','Consider the distance between the values you name and the decisions you make.','A value becomes visible when honoring it costs something.','I practice what I say matters to me.','Which decision reflected your value, and what did it cost?'],
['Return after a setback','Proverbs 24:16','For a just man falleth seven times, and riseth up again','Consider what returning to a responsibility could look like after disappointment.','Returning to the work is a decision you can make before confidence returns.','I face the setback and take the next honest step.','What step did you identify? Did you take it?'],
['Give a meal attention','1 Corinthians 10:31','Whether therefore ye eat, or drink, or whatsoever ye do, do all to the glory of God.','Consider the care you bring to an ordinary meal within the resources available to you.','A meal is one ordinary place to practice stewardship.','I give thought to how I nourish my body.','What did you put together, and what affected your choices?'],
['Serve quietly','Matthew 6:4','That thine alms may be in secret','Jesus addresses the motive behind giving. Look for a need that can be met without recognition.','Some of the most useful work leaves no signature.','I serve even when nobody applauds.','What need did you address? Protect the other person’s privacy.'],
['Examine your assumptions','Proverbs 18:17','He that is first in his own cause seemeth just; but his neighbour cometh and searcheth him.','Consider what you have learned from only one side of an issue.','A conviction worth holding can withstand an honest question.','I welcome correction and weigh what I hear.','What was the strongest point against your view?'],
['Look beyond yourself','Psalm 19:1','The heavens declare the glory of God; and the firmament sheweth his handywork.','Consider what draws your attention beyond your own concerns.','Wonder begins when you pause long enough to notice.','I make time to notice what is greater than me.','What drew your attention beyond your own concerns?']
];
function plan(a,answers){
 if(!a.validAnswers(answers))return null;
 const r=a.score(answers);
 const rank=a.DIMS.map((d,k)=>({k,label:d.label,value:r.dims[d.key],items:a.QUESTIONS.map((q,i)=>i).filter(i=>a.QUESTIONS[i].dim===d.key).sort((i,j)=>answers[j]-answers[i]||i-j)}))
 .sort((x,y)=>x.value-y.value||answers[y.items[0]]-answers[x.items[0]]||x.k-y.k);
 const gap=rank[1].value-rank[0].value;
 const even=rank[4].value===rank[0].value;
 const one=gap>=0.5;
 // If all dimensions tie, avoid giving repeated priority to the first two by default.
 const order=even?[0,1,2,3,4,0,1]:[0,1,2,0,3,4,one?0:1];
 const ids=order.map(i=>rank[i].items.shift());
 const reason=even?'All five dimensions are level. Each gets a day before we revisit two practices. Equal scores alone do not show a weakness.':one?rank[0].label+' receives three days because it trails the next dimension by at least half a point. Each other dimension receives one.':rank[0].label+' and '+rank[1].label+' receive two days each. Each other dimension receives one.';
 return {ids,reason,even,one};
}
function course(a,ids){
 if(!Array.isArray(ids)||ids.length!==7||new Set(ids).size!==7||!ids.every(i=>Number.isInteger(i)&&i>=0&&i<20))throw Error('Incomplete route');
 return ids.map(i=>{
 const q=a.QUESTIONS[i], [title,ref,v,t,quote,chant,prompt]=library[i];
 const d=a.DIMS.find(x=>x.key===q.dim).label;
 return [title,ref,v,t,a.FACET_ACTIONS[q.facet],quote,chant,prompt,d,q.facet];
 });
}
function sheet(c){return c.map(([title,ref,verse,thought,act,quote,chant,prompt,d],i)=>[
 'DAY '+(i+1)+'   '+d+' / '+title,'6 AM    GROUND    '+ref+' (KJV excerpt)','“'+verse+'”',thought,'9 AM    DO    '+act,'1 PM    SEE    “'+quote+'”','7 PM    BECOME    '+chant,prompt,'What did this cost another area of life?','Completed / Attempted / Missed','My notes ______________________________________'
].join('\n')).join('\n\n')}
const api={plan,course,sheet};if(typeof module!=='undefined')module.exports=api;else root.Rhythm=api;
})(globalThis);
