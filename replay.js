(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PoolReplay=api})(globalThis,function(){
'use strict';
// Visual state only. Quaternions are [x,y,z,w] in table coordinates.
const ID=Object.freeze([0,0,0,1]),SINK_TICKS=40,TAIL_MS=550,clamp=x=>Math.max(0,Math.min(1,x));
function roll(q=ID,dx,dy,radius=13){
 const d=Math.hypot(dx,dy);if(d<1e-8)return q;
 const a=d/(2*radius),s=Math.sin(a)/d,x=-dy*s,y=dx*s,w=Math.cos(a);
 const [a0,b,c,e]=q;
 const v=[w*a0+x*e+y*c,w*b+y*e-x*c,w*c+x*b-y*a0,w*e-x*a0-y*b];
 const len=Math.hypot(...v);return v.map(n=>n/len);
}
function matrix(q=ID){const [x,y,z,w]=q;return [
 1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),
 2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),
 2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]}
function create(frames,events,pockets,initialRotations={},radius=13){
 const last=frames.length-1,byBall=new Map();
 const orientations=[frames[0].map(v=>initialRotations[v[0]]||ID)];
 for(let i=1;i<=last;i++)orientations.push(frames[i].map((v,j)=>{
  const old=frames[i-1][j],q=orientations[i-1][j];return old[3]?q:roll(q,v[1]-old[1],v[2]-old[2],radius)
 }));
 for(const event of events){if(event.type!=='pot')continue;
  const tick=event.step/4,index=Math.min(last,Math.ceil(tick)),j=frames[index].findIndex(v=>v[0]===event.n),f=frames[index][j],target=pockets[event.pocket];
  if(f&&target)byBall.set(event.n,{tick,x:f[1],y:f[2],target,rotation:orientations[index][j]})
 }
 const endTick=Math.max(last,...Array.from(byBall.values(),v=>v.tick+SINK_TICKS));
 const finalRotations=Object.fromEntries(frames[last].map((v,i)=>{const sink=byBall.get(v[0]);return [v[0],sink?roll(sink.rotation,sink.target[0]-sink.x,sink.target[1]-sink.y,radius):orientations[last][i]]}));
 function ballsAt(tick){
  const t=Math.max(0,tick),idx=Math.min(last,Math.floor(t)),frac=idx===last?0:t-idx,a=frames[idx],b=frames[Math.min(last,idx+1)];
  return a.map((v,i)=>{
   const dx=(b[i][1]-v[1])*frac,dy=(b[i][2]-v[2])*frac;
   const f={n:v[0],x:v[1]+dx,y:v[2]+dy,potted:!!v[3],rotation:v[3]?orientations[idx][i]:roll(orientations[idx][i],dx,dy,radius)},sink=byBall.get(v[0]);
   if(!sink||t<sink.tick)return f;
   const p=clamp((t-sink.tick)/SINK_TICKS);if(p>=1)return {...f,potted:true,rotation:finalRotations[v[0]]};
   // First roll across the lip, then drop below the rim with accelerating depth.
   const approach=clamp(p/.42),ease=1-(1-approach)**2,fall=clamp((p-.28)/.72),depth=fall**1.25;
   const x=sink.x+(sink.target[0]-sink.x)*ease,y=sink.y+(sink.target[1]-sink.y)*ease;
   return {...f,potted:false,x,y,rotation:roll(sink.rotation,x-sink.x,y-sink.y,radius),
    pocket:sink.target,sinkProgress:p,sinkScale:1-.83*depth,depth,opacity:1-clamp((p-.68)/.32)**1.4};
  })
 }
 return {ballsAt,endTick,finalRotations}
}
return {create,roll,matrix,ID,SINK_TICKS,TAIL_MS}
});
