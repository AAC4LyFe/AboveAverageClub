const test=require('node:assert/strict'), p=require('../heartbeat');
const sequence=p.events(0,56);
test.equal(p.stageSeconds,8);
const close=(a,b)=>test.ok(Math.abs(a-b)<1e-7, a+' vs '+b);
for(let i=0;i<7;i++){
 const block=p.events(8*i,8*i+8);
 test.ok(block.length>=5);
 for(const b of block){
  test.equal(b.stage,i);
  test.ok(b.dub>.19&&b.dub<.31);
  test.ok(p.wave(0,b)>b.weight&&p.wave(.01,b)<b.weight);
 }
}
const end=p.events(48,150);
for(let j=1;j<end.length;j++)close(end[j].at-end[j-1].at,60/72);
const buffers=Array.from({length:6},(_,k)=>p.sound(k>=3,k%3));
for(const stereo of buffers)for(const channel of stereo){
 test.equal(channel[0],0);test.equal(channel.at(-1),0);
 test.ok(channel.every(v=>Number.isFinite(v)&&Math.abs(v)<.85));
}
const starts=[],channels=[];
let tick;
const ctx={currentTime:12,createBuffer:(n,size)=>({getChannelData:()=>new Float32Array(size)}),
 createGain:()=>({connect(){},disconnect(){},gain:{setTargetAtTime(v){channels.push(v);}}}),
 createBufferSource:()=>({connect(){},start(t){starts.push(t);}})};
const orig=[global.setInterval,global.clearInterval];
try{
 global.setInterval=fn=>{tick=fn;return fn};
 global.clearInterval=()=>{tick=null};
 const player=p.player(ctx), clock=player.start(0);
 for(let j=0;j<1400;j++){
  ctx.currentTime=12+.04*j;tick();close(clock(),j*.04);
 }
 test.equal(starts.length,sequence.length*2);
 sequence.forEach((b,k)=>{close(starts[k*2],12+b.at);close(starts[k*2+1],12+b.at+b.dub)});
 player.stop();test.equal(tick,null);test.deepEqual(channels,[0]);
 starts.length=0;
 player.start(0);ctx.currentTime+=6;tick();
 test.ok(starts.length<=2 && starts.every(t=>t>=ctx.currentTime));
 player.stop();
}finally{[global.setInterval,global.clearInterval]=orig;}
console.log('Heartbeat passed. Shared trace timing, levels, steady finish, pause, restart and stalled timers.');
