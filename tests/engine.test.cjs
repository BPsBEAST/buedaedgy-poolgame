const assert=require('node:assert/strict'),P=require('../engine'),R=require('../room-engine.cjs');
function setup(n,g=null){const s=P.start();for(const b of s.balls)b.potted=true;Object.assign(P.cue(s),{x:500,y:250,potted:false});Object.assign(s.balls[n],{x:500,y:90,potted:false});if(n!==8)Object.assign(s.balls[8],{x:800,y:350,potted:false});s.breakShot=false;s.groups=[g,g==='solids'?'stripes':g==='stripes'?'solids':null];return s}
const req={angle:-Math.PI/2,power:.3,pocket:1};
let s=P.start();assert.equal(s.balls.length,16);assert.equal(new Set(s.balls.map(b=>b.n)).size,16);for(let i=0;i<16;i++)for(let j=i+1;j<16;j++)assert(Math.hypot(s.balls[i].x-s.balls[j].x,s.balls[i].y-s.balls[j].y)>=2*P.R);
let a=P.shoot(s,{angle:0,power:.9},true),b=P.shoot(s,{angle:0,power:.9},true);assert.deepEqual(a,b);assert(a.frames.length>10);assert.equal(a.state.last.first,1);assert.equal(a.state.last.foul,null);assert.equal(a.state.breakShot,false);
let hit=P.ray(s,0);assert.equal(hit.hit,1);assert(Math.abs(hit.x-694)<.01);
s=setup(1);a=P.shoot(s,req).state;assert.deepEqual(a.groups,['solids','stripes']);assert.equal(a.turn,0);assert.equal(a.balls[1].potted,true);assert.equal(a.last.foul,null);
s=setup(10,'solids');a=P.shoot(s,req).state;assert.equal(a.turn,1);assert.equal(a.ballInHand,true);assert.equal(a.last.foul,'Primeiro contacto ilegal');assert.throws(()=>P.place(a,0,0));assert.throws(()=>P.place(a,800,350));a=P.place(a,200,200);assert.equal(a.ballInHand,false);assert.equal(P.cue(a).potted,false);
s=setup(8,'solids');assert.throws(()=>P.shoot(s,{angle:req.angle,power:req.power}));a=P.shoot(s,req).state;assert.equal(a.winner,0);assert.equal(a.phase,'end');a=P.shoot(s,{...req,pocket:2}).state;assert.equal(a.winner,1);
s=setup(8);a=P.shoot(s,req).state;assert.equal(a.winner,1);
s=setup(8);s.breakShot=true;a=P.shoot(s,req).state;assert.equal(a.phase,'play');assert.equal(a.balls[8].potted,false);
s=setup(1);a=P.shoot(s,{angle:Math.PI/2,power:.32}).state;assert.equal(a.ballInHand,true);assert.equal(a.last.foul,'Branca encaçapada');
s=setup(1);a=P.shoot(s,{angle:0,power:.05}).state;assert.equal(a.last.foul,'Sem contacto');
s=setup(1);let ai=P.ai(s,3,()=>.5);assert(P.shoot(s,ai).state.balls[1].potted);
let r=R.create({id:'a',name:'A'},'ABCDEF0123');r=R.join(r,{id:'b',name:'B'});assert.throws(()=>R.apply(r,'b','start',{revision:r.revision},0));r=R.apply(r,'a','start',{revision:r.revision},0);assert.throws(()=>R.apply(r,'b','shoot',{angle:0,power:.9,revision:r.revision},0));assert.throws(()=>R.apply(r,'a','shoot',{angle:0,power:.9,revision:0},0));r=R.apply(r,'a','shoot',{angle:0,power:.9,revision:r.revision},0);assert(r.replay);assert.throws(()=>R.apply(r,'a','shoot',{angle:0,power:.9,revision:r.revision},1));assert.equal(R.view(r,'b',10).side,1);assert.throws(()=>R.view(r,'c'));r=R.apply(r,'b','resign',{revision:r.revision},r.settleUntil+1);assert.equal(r.state.winner,0);
s=P.start();let seed=321;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);for(let i=0;i<28&&s.phase==='play';i++){let p=P.ai(s,2,rand);if(p.place){s=P.place(s,p.place.x,p.place.y);continue}s=P.shoot(s,p).state;for(const ball of s.balls)assert(Number.isFinite(ball.x)&&Number.isFinite(ball.y))}
console.log('OK: rack, deterministic physics, ray, pockets, groups, fouls, hand placement, 8-ball, AI and online authorisation/revision/replay.');
