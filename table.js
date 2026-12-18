'use strict';
window.PoolTable=function(canvas,handlers={}){
const P=window.Pool,ctx=canvas.getContext('2d'),W=P.W,H=P.H,R=P.R,OUT=64,BW=W+OUT*2,BH=H+OUT*2;
const art=window.PoolBallArt.create(P.ballColor,window.PoolReplay.matrix);
let state=null,balls=[],angle=0,power=.55,called=null,enabled=false,placing=false,preview=null,anim=false,vertical=false,scale=1,cx=0,cy=0,dirty=true,raf=0,background=null,dpr=1;
function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function grad(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([p,color])=>g.addColorStop(p,color));return g}
function drawBackground(){const c=document.createElement('canvas');c.width=BW*2;c.height=BH*2;const g=c.getContext('2d');g.scale(2,2);g.translate(OUT,OUT);
 // Outer cabinet: satin walnut, steel trim and bevel.
 g.shadowColor='#03070b';g.shadowBlur=15;g.shadowOffsetY=6;roundRect(g,-62,-62,W+124,H+124,34);g.fillStyle='#101722';g.fill();g.shadowBlur=0;g.shadowOffsetY=0;
 roundRect(g,-57,-57,W+114,H+114,30);g.fillStyle=grad(g,-48,-48,42,110,[[0,'#2c333d'],[.23,'#87694b'],[.48,'#493526'],[.76,'#2e2522'],[1,'#65503d']]);g.fill();g.strokeStyle='#9e89684d';g.lineWidth=1.5;g.stroke();
 g.save();roundRect(g,-55,-55,W+110,H+110,29);g.clip();let seed=17;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let i=0;i<170;i++){const y=-55+rand()*(H+110);g.beginPath();g.moveTo(-55,y);g.bezierCurveTo(W*.24,y+(rand()-.5)*8,W*.71,y+(rand()-.5)*6,W+56,y+(rand()-.5)*3);g.strokeStyle=rand()>.5?'#b8a4860b':'#100d0b12';g.lineWidth=.5+rand();g.stroke()}g.restore();
 roundRect(g,-36,-36,W+72,H+72,23);g.fillStyle='#11191c';g.fill();g.strokeStyle='#c2baa82b';g.stroke();
 // Felt: a calm deep emerald tone, vignette and fine grain.
 roundRect(g,-15,-15,W+30,H+30,17);const felt=g.createRadialGradient(W*.42,H*.35,0,W*.5,H*.5,650);felt.addColorStop(0,'#235b4c');felt.addColorStop(.7,'#19483e');felt.addColorStop(1,'#12352f');g.fillStyle=felt;g.fill();
 g.save();roundRect(g,-14,-14,W+28,H+28,16);g.clip();for(let i=0;i<18000;i++){let x=rand()*W,y=rand()*H;g.fillStyle=rand()>.5?'#ffffff06':'#00000009';g.fillRect(x,y,1+rand()*1.5,.7+rand()*.7)}g.restore();
 // Cushion rails with openings around all six pockets.
 function rail(poly,colors){g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=colors;g.fill();g.strokeStyle='#0a2724';g.lineWidth=1.4;g.stroke()}
 const top=grad(g,0,-29,0,1,[[0,'#365f51'],[.32,'#214e43'],[1,'#12382f']]),bot=grad(g,0,H,0,H+29,[[0,'#102d28'],[.7,'#285649'],[1,'#416c5c']]),left=grad(g,-29,0,0,0,[[0,'#416b59'],[1,'#143c34']]),right=grad(g,W,0,W+29,0,[[0,'#102e29'],[1,'#3b6253']]);
 for(const [a,b] of [[32,468],[532,968]]){rail([[a-13,-28],[b+13,-28],[b,0],[a,0]],top);rail([[a,H],[b,H],[b+13,H+28],[a-13,H+28]],bot)}
 rail([[-28,18],[0,32],[0,H-32],[-28,H-18]],left);rail([[W,32],[W+28,18],[W+28,H-18],[W,H-32]],right);
 // Table sights and break-line markings.
 g.save();g.fillStyle='#e6dcc0';g.strokeStyle='#917a4c';g.lineWidth=.7;for(let i=1;i<8;i++){if(i===4)continue;for(let y of [-43,H+43]){g.beginPath();g.moveTo(W*i/8,y-4);g.lineTo(W*i/8+4,y);g.lineTo(W*i/8,y+4);g.lineTo(W*i/8-4,y);g.closePath();g.fill();g.stroke()}}for(let x of [-43,W+43])for(let i=1;i<4;i++){let y=H*i/4;g.beginPath();g.moveTo(x,y-4);g.lineTo(x+4,y);g.lineTo(x,y+4);g.lineTo(x-4,y);g.closePath();g.fill();g.stroke()}g.restore();
 g.strokeStyle='#d5ead61b';g.lineWidth=1;g.beginPath();g.moveTo(250,0);g.lineTo(250,H);g.stroke();g.beginPath();g.arc(250,H/2,80,Math.PI/2,3*Math.PI/2);g.stroke();for(const x of [250,750]){g.beginPath();g.arc(x,H/2,2.4,0,Math.PI*2);g.fillStyle='#e7e7d586';g.fill()}
 // Leather pockets, recessed black interior with a graphite ring.
 P.POCKETS.forEach(([x,y],i)=>{const mid=i===1||i===4,r=mid?30:31;g.save();g.translate(x,y);const ring=g.createRadialGradient(-4,-5,2,0,0,r+8);ring.addColorStop(0,'#05080b');ring.addColorStop(.68,'#050709');ring.addColorStop(.81,'#141a20');ring.addColorStop(.92,'#654f38');ring.addColorStop(1,'#26201b');g.beginPath();g.arc(0,0,r+6,0,Math.PI*2);g.fillStyle=ring;g.fill();g.beginPath();g.arc(0,0,r-4,0,Math.PI*2);g.fillStyle='#060b0d';g.fill();g.strokeStyle='#000';g.lineWidth=2;g.stroke();g.beginPath();g.arc(0,0,r+2,.2,Math.PI*1.55);g.strokeStyle='#b8aa8840';g.lineWidth=2;g.stroke();g.restore()});return c}
function shadeBall(b){if(b.potted)return;const {x,y,n}=b,depth=b.depth??0;ctx.save();
 // Once under the leather lip, only the opening can reveal the descending ball.
 if(b.pocket&&b.sinkProgress>=.28){const [px,py]=b.pocket;ctx.beginPath();ctx.arc(px,py,27,0,Math.PI*2);ctx.clip()}
 ctx.translate(x,y);const sinkScale=b.sinkScale??1;ctx.scale(sinkScale,sinkScale);ctx.globalAlpha*=b.opacity??1;
 ctx.shadowColor='#0009';ctx.shadowBlur=5*(1-depth);ctx.shadowOffsetX=2*(1-depth);ctx.shadowOffsetY=4*(1-depth);
 ctx.drawImage(art.sprite(n,b.rotation),-R,-R,R*2,R*2);ctx.shadowBlur=0;ctx.shadowOffsetX=ctx.shadowOffsetY=0;
 if(depth>0){ctx.beginPath();ctx.arc(0,0,R,0,Math.PI*2);ctx.fillStyle='rgba(0,0,0,'+(.78*depth)+')';ctx.fill()}
 ctx.restore()}
function render(){dirty=false;const w=canvas.width,h=canvas.height;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.translate(cx,cy);ctx.scale(scale,scale);if(vertical)ctx.rotate(Math.PI/2);ctx.translate(-W/2,-H/2);ctx.drawImage(background,-OUT,-OUT,BW,BH);
 if(state&&!anim&&called!==null){let [x,y]=P.POCKETS[called];ctx.beginPath();ctx.arc(x,y,35,0,Math.PI*2);ctx.lineWidth=3;ctx.strokeStyle='#f5cb6b';ctx.stroke()}
 if(state&&!anim&&enabled&&!placing){const c=P.cue(state),ray=P.ray(state,angle);if(ray){ctx.save();ctx.lineWidth=1.7;ctx.strokeStyle='#f4efe4b8';ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(c.x+Math.cos(angle)*R,c.y+Math.sin(angle)*R);ctx.lineTo(ray.x,ray.y);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(ray.x,ray.y,R,0,Math.PI*2);ctx.strokeStyle='#ededc6b0';ctx.stroke();if(ray.object){const o=ray.object;ctx.beginPath();ctx.moveTo(o.x+o.dx*R,o.y+o.dy*R);ctx.lineTo(o.x+o.dx*92,o.y+o.dy*92);ctx.strokeStyle=P.legalTarget(state,ray.hit)?'#f2efe9b6':'#ff9191bc';ctx.stroke();ctx.beginPath();ctx.moveTo(ray.x,ray.y);ctx.lineTo(ray.x+(-o.dy)*45,ray.y+o.dx*45);ctx.strokeStyle='#e8f4e946';ctx.stroke()}ctx.restore();
 ctx.save();ctx.translate(c.x,c.y);ctx.rotate(angle);const gap=R+15+power*24,length=310;ctx.shadowColor='#0008';ctx.shadowBlur=5;ctx.shadowOffsetY=3;ctx.beginPath();ctx.moveTo(-gap,-2);ctx.lineTo(-gap-length,-6);ctx.lineTo(-gap-length,6);ctx.lineTo(-gap,2);ctx.closePath();ctx.fillStyle=grad(ctx,0,-6,0,6,[[0,'#65432e'],[.25,'#d7b17d'],[.52,'#efd2a0'],[1,'#6d4b31']]);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle='#20262b';ctx.fillRect(-gap-length,-5.6,95,11.2);ctx.fillStyle='#9c865d';ctx.fillRect(-gap-length+92,-5.4,4,10.8);ctx.fillStyle='#e4e6d9';ctx.fillRect(-gap-9,-2.8,9,5.6);ctx.fillStyle='#70a7c7';ctx.fillRect(-gap,-2.1,3,4.2);ctx.restore()}}
 balls.filter(b=>!b.pocket).forEach(shadeBall);
 balls.filter(b=>b.pocket).forEach(shadeBall);
 if(placing&&enabled){const p=preview||{x:250,y:250};if(!p){}else{ctx.save();ctx.globalAlpha=.72;shadeBall({n:0,x:p.x,y:p.y,potted:false});ctx.globalAlpha=1;ctx.beginPath();ctx.arc(p.x,p.y,R+6,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle=P.positionOK(state,p.x,p.y)?'#a6e2b9':'#f38989';ctx.stroke();ctx.restore()}}
 if(state&&!anim&&enabled&&P.onEight(state)&&called===null){P.POCKETS.forEach(([x,y],i)=>{ctx.beginPath();ctx.arc(x,y,35,0,Math.PI*2);ctx.strokeStyle='#f5cb6b9c';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);ctx.save();ctx.translate(x,y);if(vertical)ctx.rotate(-Math.PI/2);ctx.fillStyle='#f5cb6b';ctx.font='700 17px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),0,0);ctx.restore()})}
}
function invalidate(){if(!dirty)dirty=true;if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(dirty)render()})}
const landscapeQuery=matchMedia('(orientation:landscape) and (max-height:560px) and (max-width:1200px)');
function resize(){const area=canvas.parentElement;if(!area)return;
 if(landscapeQuery.matches){const v=window.PoolViewport.measure(window,document),rect=area.getBoundingClientRect();const f=window.PoolViewport.fit(rect,v,12);canvas.style.left=f.left+'px';canvas.style.top=f.top+'px';canvas.style.width=f.width+'px';canvas.style.height=f.height+'px'}
 else{for(const key of ['left','top','width','height'])canvas.style.removeProperty(key)}
 const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;dpr=Math.min(2,devicePixelRatio||1);const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;cx=canvas.width/2;cy=canvas.height/2;vertical=canvas.height>canvas.width*1.1;scale=Math.max(.001,Math.min((canvas.width-6*dpr)/(vertical?BH:BW),(canvas.height-6*dpr)/(vertical?BW:BH)));invalidate()}
background=drawBackground();const ro=new ResizeObserver(resize);ro.observe(canvas.parentElement);const layout=canvas.closest('.poolMatch');layout?.addEventListener('animationend',resize);window.addEventListener('resize',resize,{passive:true});window.visualViewport?.addEventListener('resize',resize,{passive:true});window.visualViewport?.addEventListener('scroll',resize,{passive:true});landscapeQuery.addEventListener?.('change',resize);resize();
function world(e){const r=canvas.getBoundingClientRect(),x=((e.clientX-r.left)*dpr-cx)/scale,y=((e.clientY-r.top)*dpr-cy)/scale;return vertical?{x:y+W/2,y:-x+H/2}:{x:x+W/2,y:y+H/2}}
function aimAt(p){if(!state||!enabled||anim)return;if(placing){preview=p;invalidate();return}const c=P.cue(state);if(Math.hypot(p.x-c.x,p.y-c.y)>R+3)handlers.aim?.(Math.atan2(p.y-c.y,p.x-c.x))}
let pointer=null;canvas.addEventListener('pointerdown',e=>{if(!enabled||anim||e.button!==0)return;e.preventDefault();const p=world(e);if(placing){preview=p;invalidate();if(P.positionOK(state,p.x,p.y))handlers.place?.(p);return}if(P.onEight(state)){let k=P.POCKETS.findIndex(([x,y])=>Math.hypot(p.x-x,p.y-y)<48);if(k>=0){handlers.pocket?.(k);return}}pointer=e.pointerId;canvas.setPointerCapture(pointer);aimAt(p)});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===pointer||e.pointerType==='mouse'&&placing)aimAt(world(e))});const release=e=>{if(pointer===e.pointerId)pointer=null};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
 return {update(s,opts={}){state=s;balls=opts.balls||s.balls;angle=opts.angle??angle;power=opts.power??power;called=opts.called??null;enabled=!!opts.enabled;placing=s.ballInHand;anim=!!opts.anim;canvas.classList.toggle('aimable',enabled&&!anim);invalidate()},dispose(){ro.disconnect();layout?.removeEventListener('animationend',resize);window.removeEventListener('resize',resize);window.visualViewport?.removeEventListener('resize',resize);window.visualViewport?.removeEventListener('scroll',resize);landscapeQuery.removeEventListener?.('change',resize);cancelAnimationFrame(raf)}};
};

