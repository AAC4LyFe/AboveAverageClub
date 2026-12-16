// The Heartbeat of Harmony™. The trace and audio read the same list of events.
(function(root){
'use strict';
const stageSeconds=8, ending=6*stageSeconds, rate=44100, tau=2*Math.PI;
const beats=[
  [.22,1.05,1.89,2.73,3.56,4.38,5.21,6.05,6.88,7.71],
  [.58,1.50,2.47,3.52,4.64,5.82,7.07],
  [.22,1.03,1.71,2.31,2.84,3.51,4.02,4.60,5.13,5.75,6.27,6.82,7.42],
  [.19,.70,1.20,1.69,2.17,2.65,3.13,3.62,4.10,4.58,5.06,5.55,6.05,6.59,7.20],
  [.20,1.38,3.70,4.90,7.13],
  [.30,1.36,2.37,3.35,4.31,5.24,6.13,7.02],
  Array.from({length:12},(_,n)=>.20+n*60/72)
];
const levels=[[.86,.92],[.85,.39],[.68,.90],[.68,.42],[.51,.44],[.46,.92],[.97,.97]];
const blocks=beats.map((times,i)=>times.map((at,n)=>{
  const [start,finish]=levels[i], progress=n/(times.length-1);
  const weight=(start+(finish-start)*progress)*(1+.026*Math.sin(n*1.45+i));
  const interval=n+1<times.length?times[n+1]-at:i===6?60/72:8+beats[i+1][0]-at;
  const dub=Math.min(.295,.135+.152*interval)+.004*Math.sin(n*2.17);
  return {at,weight,dub,stage:i,variant:n%3,scale:Math.max(.68,Math.min(1,interval*1.17))};
}));
function events(from,to){
  const out=[];
  for(let k=from<ending?Math.max(0,Math.floor(from/stageSeconds)):6+Math.floor((from-ending)/10);;k++){
    const offset=k<6?k*stageSeconds:ending+(k-6)*10;
    if(offset>=to)break;
    for(const b of blocks[Math.min(k,6)]){
      const at=b.at+offset;
      if(at>=from && at<to)out.push({...b,at});
    }
  }
  return out;
}
// Three subtly different pairs of short, damped resonances. The dry centre
// survives mono playback. Only the quiet early reflections differ by ear.
function sound(second,variant){
  const size=Math.round(rate*.40), dry=new Float32Array(size);
  const tuning=[1,.984,1.012][variant];
  let seed=391+variant*131+(second?614:0), slow=0, fast=0, chest=0, air=0;
  const modes=second?
    [[77,.65,.041,0],[108,.28,.033,.002],[169,.15,.027,.007],[231,.078,.021,.006],[62,.39,.05,.013]]:
    [[58,.83,.052,0],[76,.47,.045,.004],[112,.37,.038,.011],[151,.24,.032,.007],[203,.19,.021,.014],[252,.11,.019,.018]];
  for(let j=0;j<rate*.265;j++){
    const t=j/rate;
    let body=0;
    for(const [hz,amp,decay,offset] of modes){
      const u=t-offset;
      if(u<=0) continue;
      const attack=1-Math.exp(-u/.009);
      const cycles=hz*tuning*(u+.002*(1-Math.exp(-u/.026)));
      body+=amp*attack*attack*Math.exp(-u/decay)*Math.sin(tau*cycles);
    }
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    fast+=.073*(noise-fast);slow+=.018*(noise-slow);
    chest+=.024*(slow-chest);air+=.038*(fast-air);
    body+=(air-chest)*2.4*(1-Math.exp(-t/.012))*Math.exp(-t/.059);
    body+=(fast-slow)*.22*(1-Math.exp(-t/.009))*Math.exp(-t/.043);
    dry[j]=Math.tanh(body*1.42)*Math.min(1,(.265-t)/.045);
  }
  let peak=0;
  for(const v of dry)peak=Math.max(peak,Math.abs(v));
  for(let j=0;j<size;j++)dry[j]*=(second ? .40 : .68)/peak;
  // A clean A5 monitor tone, with raised-cosine edges and a quiet overtone.
  if(!second){
    for(let j=0;j<rate*.116;j++){
      const u=j/rate,x=tau*880*u;
      const env=.5-.5*Math.cos(Math.PI*Math.min(1,u/.01,(.116-u)/.024));
      dry[j+Math.round(.051*rate)]+=.083*env*(Math.sin(x)+.045*Math.sin(2*x));
    }
  }
  return [0,1].map(side=>{
    const channel=dry.slice();
    const reflections=side?[[.023,.072],[.039,-.036],[.067,.038],[.101,.016]]:[[.018,.075],[.046,-.039],[.059,.034],[.118,.014]];
    for(const [delay,level] of reflections){
      const d=Math.round(delay*rate);
      for(let j=d;j<size;j++)channel[j]+=level*dry[j-d];
    }
    return channel;
  });
}
function wave(delta,beat){
  const x=delta/beat.scale;
  if(x<-.2||x>.35)return 0;
  const bump=(center,width)=>Math.exp(-(((x-center)/width)**2));
  return beat.weight*(.145*bump(-.13,.029)-.16*bump(-.025,.010)+
         1.05*bump(0,.012)-.29*bump(.031,.014)+.245*bump(.206,.058));
}
function player(ctx){
  const buffers=[];
  for(let k=0;k<6;k++){
    const stereo=sound(k>=3,k%3),buf=ctx.createBuffer(2,stereo[0].length,rate);
    stereo.forEach((pcm,c)=>buf.getChannelData(c).set(pcm));
    buffers.push(buf);
  }
  let timer=null, bus=null;
  function stop(){
    clearInterval(timer);timer=null;
    if(!bus)return;
    const old=bus,t=ctx.currentTime;
    old.gain.setTargetAtTime(0,t,.006);
    setTimeout(()=>old.disconnect(),55);
    bus=null;
  }
  function start(position){
    stop();
    bus=ctx.createGain();bus.connect(ctx.destination);
    const epoch=ctx.currentTime-position;
    let cursor=position;
    function pump(){
      const now=ctx.currentTime-epoch, limit=now+.18;
      // If the browser stalls, never play a burst of overdue beats.
      for(const beat of events(Math.max(cursor,now),limit)){
        for(let part=0;part<2;part++){
          const src=ctx.createBufferSource(),gain=ctx.createGain();
          src.buffer=buffers[beat.variant+3*part];gain.gain.value=beat.weight;
          src.connect(gain);gain.connect(bus);
          src.onended=()=>{src.disconnect();gain.disconnect();};
          src.start(epoch+beat.at+(part?beat.dub:0));
        }
      }
      cursor=limit;
    }
    pump();timer=setInterval(pump,40);
    return ()=>ctx.currentTime-epoch;
  }
  return {start,stop};
}
const api={events,sound,wave,player,rate,stageSeconds};
if(typeof module!=='undefined')module.exports=api;else root.AACPulse=api;
})(typeof window==='undefined'?null:window);
