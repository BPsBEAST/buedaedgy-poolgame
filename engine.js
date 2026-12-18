(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Pool=api})(globalThis,function(){
'use strict';
const W=1000,H=500,R=13,TAU=Math.PI*2,POCKETS=[[0,0],[W/2,0],[W,0],[0,H],[W/2,H],[W,H]],COLORS=['#f5f1e8','#e7ba32','#2c66be','#d84843','#9054bd','#e5852f','#2b925b','#9c3547','#22252b'];
const DT=1/240,MAX_STEPS=4800,RESTITUTION=.94,RAIL=.79,FRICTION=58,STOP=5,MAX_SPEED=1850;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), group=n=>n===0||n===8?null:n<8?'solids':'stripes', other=i=>1-i, clone=x=>JSON.parse(JSON.stringify(x));
const ballColor=n=>COLORS[n>8?n-8:n],normAngle=a=>((a%TAU)+TAU)%TAU;
function rack(){let balls=[{n:0,x:250,y:250,potted:false}];const rows=[[1],[10,2],[4,8,12],[13,5,11,3],[7,14,6,9,15]];rows.forEach((row,i)=>row.forEach((n,j)=>balls.push({n,x:720+i*(Math.sqrt(3)*R+.21),y:250+(j-i/2)*(2*R+.25),potted:false})));return balls.sort((a,b)=>a.n-b.n)}
function start(){return {balls:rack(),turn:0,groups:[null,null],breakShot:true,ballInHand:false,phase:'play',winner:null,reason:null,shotNo:0,last:null,history:[]}}
function cue(s){return s.balls.find(b=>b.n===0)}
function onEight(s,i=s.turn){return !!s.groups[i]&&!s.balls.some(b=>!b.potted&&group(b.n)===s.groups[i])}
function legalTarget(s,n,i=s.turn){if(n===0)return false;return n===8?onEight(s,i):!s.groups[i]||group(n)===s.groups[i]}
function positionOK(s,x,y,breakOnly=false){return Number.isFinite(x)&&Number.isFinite(y)&&x>=R+1&&x<=W-R-1&&y>=R+1&&y<=H-R-1&&(!breakOnly||x<=250)&&!POCKETS.some(([a,b])=>Math.hypot(x-a,y-b)<36)&&!s.balls.some(b=>b.n!==0&&!b.potted&&Math.hypot(x-b.x,y-b.y)<2*R+.5)}
function place(s,x,y){if(s.phase!=='play'||!s.ballInHand||!positionOK(s,x,y))throw Error('Coloca a branca numa zona livre da mesa.');const n=clone(s),b=cue(n);b.x=x;b.y=y;b.potted=false;n.ballInHand=false;return n}
function pocketAt(x,y){for(let i=0;i<POCKETS.length;i++){const [a,b]=POCKETS[i],rad=i===1||i===4?30:30;if(Math.hypot(x-a,y-b)<rad)return i}return -1}
function frame(balls){return balls.map(b=>[b.n,+b.x.toFixed(3),+b.y.toFixed(3),b.potted?1:0])}
function run(s,angle,power,record=false){if(!Number.isFinite(angle)||!Number.isFinite(power)||power<.05||power>1||cue(s).potted)throw Error('Tacada inválida.');
 const balls=s.balls.map(b=>({...b,vx:0,vy:0})),white=balls.find(b=>b.n===0),speed=120+MAX_SPEED*power*power;
 white.vx=Math.cos(angle)*speed;white.vy=Math.sin(angle)*speed;let first=null,railAfter=false,rails=new Set(),potted=[],frames=record?[frame(balls)]:[],events=[],step=0,still=0;
 function event(type,n,extra){if(record&&(type==='pot'||events.length<160))events.push({type,n,step,...extra})}
 function sink(b,i){b.potted=true;b.vx=b.vy=0;potted.push({n:b.n,pocket:i});event('pot',b.n,{pocket:i})}
 function bounce(b){if(first!==null)railAfter=true;rails.add(b.n);event('rail',b.n)}
 for(step=1;step<=MAX_STEPS;step++){
  let moving=false;
  for(const b of balls){if(b.potted)continue;const v=Math.hypot(b.vx,b.vy);if(v<STOP){b.vx=b.vy=0;continue}moving=true;b.x+=b.vx*DT;b.y+=b.vy*DT;const p=pocketAt(b.x,b.y);if(p>=0){sink(b,p);continue}
   if(b.x<R){b.x=R;if(b.vx<0){b.vx=-b.vx*RAIL;bounce(b)}}else if(b.x>W-R){b.x=W-R;if(b.vx>0){b.vx=-b.vx*RAIL;bounce(b)}}
   if(b.y<R){b.y=R;if(b.vy<0){b.vy=-b.vy*RAIL;bounce(b)}}else if(b.y>H-R){b.y=H-R;if(b.vy>0){b.vy=-b.vy*RAIL;bounce(b)}}
   const ns=Math.max(0,Math.hypot(b.vx,b.vy)-FRICTION*DT),ratio=ns/(Math.hypot(b.vx,b.vy)||1);b.vx*=ratio;b.vy*=ratio;
  }
  for(let iter=0;iter<2;iter++)for(let i=0;i<balls.length;i++){const a=balls[i];if(a.potted)continue;for(let j=i+1;j<balls.length;j++){const b=balls[j];if(b.potted)continue;let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=2*R)continue;if(d<.0001){dx=1;dy=0;d=1}const nx=dx/d,ny=dy/d,overlap=2*R-d+.001;a.x-=nx*overlap/2;a.y-=ny*overlap/2;b.x+=nx*overlap/2;b.y+=ny*overlap/2;const rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rel>0){if(first===null&&(a.n===0||b.n===0))first=a.n===0?b.n:a.n;const impulse=(1+RESTITUTION)*rel*.5;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;if(rel>30)event('hit',a.n,{speed:rel});moving=true}}}
  for(const b of balls)if(!b.potted){const p=pocketAt(b.x,b.y);if(p>=0)sink(b,p);else{b.x=clamp(b.x,R,W-R);b.y=clamp(b.y,R,H-R)}}
  if(record&&step%4===0)frames.push(frame(balls));if(!moving){if(++still>=4)break}else still=0;
 }
 for(const b of balls){delete b.vx;delete b.vy;b.x=+b.x.toFixed(4);b.y=+b.y.toFixed(4)}
 if(record)frames.push(frame(balls));
 return {balls,first,potted,rails:[...rails],railAfter,frames,events,steps:Math.min(step,MAX_STEPS)}
}
function respotEight(s){let b=s.balls.find(b=>b.n===8);for(let i=0;i<35;i++){let x=720+(i%2?-1:1)*Math.ceil(i/2)*(2*R+.6),y=250;if(x<R||x>W-R)continue;if(!s.balls.some(a=>a.n!==8&&!a.potted&&Math.hypot(x-a.x,y-a.y)<2*R+.5)){b.x=x;b.y=y;b.potted=false;return}}for(let x=R+2;x<W-R;x+=28)for(let y=R+2;y<H-R;y+=28)if(!s.balls.some(a=>a.n!==8&&!a.potted&&Math.hypot(x-a.x,y-a.y)<2*R+.5)&&pocketAt(x,y)<0){b.x=x;b.y=y;b.potted=false;return}}
function shoot(s,req,record=false){if(s.phase!=='play'||s.ballInHand)throw Error('A partida não está pronta para a tacada.');const angle=Number(req.angle),power=Number(req.power);
 if(!Number.isFinite(angle)||!Number.isFinite(power)||power<.05||power>1)throw Error('Força ou direção inválida.');
 const called=Number.isInteger(req.pocket)&&req.pocket>=0&&req.pocket<6?req.pocket:null,eligible=onEight(s);
 if(eligible&&called===null)throw Error('Escolhe o buraco para a bola 8.');
 const f=run(s,normAngle(angle),power,record),n=clone(s);n.balls=f.balls;n.shotNo++;const player=s.turn,objects=f.potted.filter(x=>x.n!==0),eight=objects.find(x=>x.n===8),scratch=f.potted.some(x=>x.n===0);
 let foul=null;if(scratch)foul='Branca embolsada';else if(f.first===null)foul='Sem contacto';else if(s.breakShot){if(!objects.length&&f.rails.filter(x=>x!==0).length<4)foul='Abertura insuficiente'}else if(!legalTarget(s,f.first))foul='Primeiro contacto ilegal';else if(!objects.length&&!f.railAfter)foul='Sem tabela após contacto';
 if(eight&&!s.breakShot){n.phase='end';n.winner=eligible&&!foul&&called===eight.pocket?player:other(player);n.reason=n.winner===player?'Bola 8 no buraco escolhido':foul?'Bola 8 com falta':!eligible?'Bola 8 antes do tempo':'Buraco errado';}
 if(eight&&s.breakShot)respotEight(n);
 if(!foul&&!s.breakShot&&!s.groups[player]&&n.phase!=='end'){const firstGroup=objects.find(x=>group(x.n));if(firstGroup){n.groups[player]=group(firstGroup.n);n.groups[other(player)]=n.groups[player]==='solids'?'stripes':'solids'}}
 const kept=!foul&&objects.some(x=>x.n!==8&&(s.breakShot||!n.groups[player]||group(x.n)===n.groups[player]));
 if(n.phase!=='end'){n.turn=kept?player:other(player);n.ballInHand=!!foul;if(foul){const b=cue(n);b.potted=true}}
 n.breakShot=false;n.last={player,angle:normAngle(angle),power,pocket:called,first:f.first,potted:f.potted,foul,kept,breakShot:s.breakShot,reason:n.reason};n.history=s.history.concat({player,potted:f.potted.map(x=>x.n),foul}).slice(-80);
 return {state:n,frames:f.frames,events:f.events,steps:f.steps}
}
function ray(s,angle){const c=cue(s);if(c.potted)return null;const dx=Math.cos(angle),dy=Math.sin(angle);let t=Infinity,hit=null;
 const tx=dx>0?(W-R-c.x)/dx:dx<0?(R-c.x)/dx:Infinity,ty=dy>0?(H-R-c.y)/dy:dy<0?(R-c.y)/dy:Infinity;t=Math.min(tx,ty);
 for(const b of s.balls){if(b.n===0||b.potted)continue;const x=b.x-c.x,y=b.y-c.y,proj=x*dx+y*dy,perp2=x*x+y*y-proj*proj;if(proj<0||perp2>(2*R)**2)continue;const d=proj-Math.sqrt(Math.max(0,(2*R)**2-perp2));if(d>=0&&d<t){t=d;hit=b}}
 const x=c.x+dx*t,y=c.y+dy*t;return {x,y,hit:hit?.n??null,object:hit?{x:hit.x,y:hit.y,dx:(hit.x-x)/(2*R),dy:(hit.y-y)/(2*R)}:null}}
function lineClear(s,a,b,ignore){const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;if(len2<.001)return false;for(const p of s.balls){if(p.potted||ignore.includes(p.n))continue;const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/len2,0,1);if(Math.hypot(p.x-(a.x+t*dx),p.y-(a.y+t*dy))<2*R+.3)return false}return true}
function ai(s,level=2,random=Math.random){if(s.ballInHand){let best=null;for(let i=0;i<100;i++){let x=R+10+random()*(W-2*R-20),y=R+10+random()*(H-2*R-20);if(positionOK(s,x,y)){best={x,y};break}}if(!best)for(let x=30;x<W-20&&!best;x+=29)for(let y=30;y<H-20;y+=29)if(positionOK(s,x,y)){best={x,y};break}return {place:best}}
 if(s.breakShot){const c=cue(s),target=s.balls.find(b=>b.n===1);return {angle:Math.atan2(target.y-c.y,target.x-c.x),power:.9,pocket:null}}
 const c=cue(s),candidates=[];for(const b of s.balls){if(b.potted||!legalTarget(s,b.n))continue;for(let i=0;i<6;i++){const [x,y]=POCKETS[i],dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy);if(d<.01)continue;const ghost={x:b.x-dx/d*2*R,y:b.y-dy/d*2*R};if(ghost.x<R||ghost.x>W-R||ghost.y<R||ghost.y>H-R)continue;
 if(!lineClear(s,c,ghost,[0,b.n])||!lineClear(s,b,{x,y},[0,b.n]))continue;const vx=ghost.x-c.x,vy=ghost.y-c.y,len=Math.hypot(vx,vy),cut=(vx*dx+vy*dy)/(len*d);if(cut<.19)continue;
 const speed=Math.sqrt(2*FRICTION*(len+d/(cut*cut)))*1.25, power=clamp(Math.sqrt(Math.max(0,speed-120)/MAX_SPEED),.22,.92);candidates.push({angle:Math.atan2(vy,vx),power,pocket:onEight(s)?i:null,score:cut*2-d/850-len/1100})}}
 candidates.sort((a,b)=>b.score-a.score);let pick=candidates[0];if(!pick){let targets=s.balls.filter(b=>!b.potted&&legalTarget(s,b.n)).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y));let b=targets[0]||s.balls.find(b=>b.n!==0&&!b.potted)||{x:W/2,y:H/2};let angle=Math.atan2(b.y-c.y,b.x-c.x);let bestPocket=POCKETS.reduce((a,p,i)=>Math.hypot(p[0]-b.x,p[1]-b.y)<Math.hypot(POCKETS[a][0]-b.x,POCKETS[a][1]-b.y)?i:a,0);pick={angle,power:.55,pocket:onEight(s)?bestPocket:null}}
 if(level===3&&candidates.length){let best=-Infinity;for(const c2 of candidates.slice(0,6)){for(const factor of [1,.82]){const shot={...c2,power:clamp(c2.power*factor,.05,1)},f=shoot(s,shot).state;const own=f.last.potted.filter(x=>x.n!==0&&x.n!==8&&(!s.groups[s.turn]||group(x.n)===s.groups[s.turn])).length;const score=(f.phase==='end'?(f.winner===s.turn?1000:-1000):0)+(f.last.foul?-30:0)+own*15+(f.turn===s.turn?3:0)+c2.score;if(score>best){best=score;pick=shot}}}}else if(level===1&&candidates.length>1)pick=candidates[Math.floor(random()*Math.min(3,candidates.length))];const error=level===1?.035:level===2?.013:.0025;return {angle:pick.angle+(random()-.5)*error,power:clamp(pick.power*(.97+random()*.06),.05,1),pocket:pick.pocket}}
return {W,H,R,POCKETS,COLORS,ballColor,group,start,cue,onEight,legalTarget,positionOK,place,run,shoot,ray,ai,frame};
});
