(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PoolReplay=api})(globalThis,function(){
'use strict';
// Visual-only: physics, results and server state do not change.
const SINK_TICKS=18,clamp=x=>Math.max(0,Math.min(1,x));
function create(frames,events,pockets){
 const last=frames.length-1,byBall=new Map();
 for(const event of events){if(event.type!=='pot')continue;const tick=event.step/4,index=Math.min(last,Math.ceil(tick)),f=frames[index].find(v=>v[0]===event.n),target=pockets[event.pocket];if(f&&target)byBall.set(event.n,{tick,x:f[1],y:f[2],target})}
 const endTick=Math.max(last,...Array.from(byBall.values(),v=>v.tick+SINK_TICKS));
 function ballsAt(tick){const t=Math.max(0,tick),idx=Math.min(last,Math.floor(t)),frac=idx===last?0:t-idx,a=frames[idx],b=frames[Math.min(last,idx+1)];return a.map((v,i)=>{
 const f={n:v[0],x:v[1]+(b[i][1]-v[1])*frac,y:v[2]+(b[i][2]-v[2])*frac,potted:!!v[3]},sink=byBall.get(v[0]);if(!sink||t<sink.tick)return f;
 const p=clamp((t-sink.tick)/SINK_TICKS);if(p>=1)return {...f,potted:true};const ease=1-Math.pow(1-p,2);return {...f,potted:false,x:sink.x+(sink.target[0]-sink.x)*ease,y:sink.y+(sink.target[1]-sink.y)*ease,sinkScale:1-.88*p,opacity:1-clamp((p-.25)/.75)}
 })}
 return {ballsAt,endTick}
}
return {create,SINK_TICKS}
});
