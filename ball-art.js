(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PoolBallArt=api})(globalThis,function(){
'use strict';
// A small orthographic sphere texture. The paint/number rotates in 3D;
// highlights and shading remain fixed in table space.
const SIZE=48,STAMP=48;
function create(color,matrix,doc=document){
 const pixels=[],entries=new Map(),center=SIZE/2;
 function canvas(size){const c=doc.createElement('canvas');c.width=c.height=size;return c}
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
  const nx=(x+.5-center)/center,ny=(y+.5-center)/center,rr=nx*nx+ny*ny;
  if(rr>1.045)continue;
  const nz=Math.sqrt(Math.max(0,1-rr)),alpha=Math.max(0,Math.min(1,(1-Math.sqrt(rr))*center+.5));
  const lambert=Math.max(0,-.40*nx-.50*ny+.77*nz),light=.40+.64*lambert;
  const spec= Math.pow(Math.max(0,-.27*nx-.34*ny+.90*nz),34)*.78;
  pixels.push({i:(y*SIZE+x)*4,nx,ny,nz,alpha,light,spec});
 }
 function entry(n){
  let e=entries.get(n);if(e)return e;
  const c=canvas(SIZE),ctx=c.getContext('2d'),image=ctx.createImageData(SIZE,SIZE),hex=color(n),rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  let stamp=null;
  if(n){const s=canvas(STAMP),g=s.getContext('2d');g.fillStyle='#f9f6ec';g.fillRect(0,0,STAMP,STAMP);g.font='bold '+(n>9?28:34)+'px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#14191b';g.fillText(String(n),STAMP/2,STAMP/2+1);stamp=g.getImageData(0,0,STAMP,STAMP).data}
  e={c,ctx,image,rgb,stamp,key:null};entries.set(n,e);return e;
 }
 function sprite(n,q){
  const e=entry(n),key=q?q.map(x=>Math.round(x*1000)).join(','):'0,0,0,1000';if(e.key===key)return e.c;e.key=key;
  const m=matrix(q),d=e.image.data,white=[245,241,232],red=[164,46,43],ink=e.rgb;
  for(const p of pixels){
   const {i,nx,ny,nz,alpha,light,spec}=p;
   // Inverse rotation: world normal -> local paint coordinates.
   const lx=m[0]*nx+m[3]*ny+m[6]*nz,ly=m[1]*nx+m[4]*ny+m[7]*nz,lz=m[2]*nx+m[5]*ny+m[8]*nz;
   let r,g,b;
   const base=n>8&&Math.abs(ly)>.53?white:ink;r=base[0];g=base[1];b=base[2];
   if(n&&Math.abs(lz)>.87&&lx*lx+ly*ly<.49*.49){
    const u=Math.max(0,Math.min(STAMP-1,Math.floor(((lz<0?-lx:lx)/.98+.5)*STAMP)));
    const v=Math.max(0,Math.min(STAMP-1,Math.floor((ly/.98+.5)*STAMP))),j=(v*STAMP+u)*4;
    r=e.stamp[j];g=e.stamp[j+1];b=e.stamp[j+2];
   }else if(!n&&((lz>0&&((lx-.21)**2+(ly+.18)**2<.10**2))||(lz<0&&((lx+.21)**2+(ly-.18)**2<.10**2)))){
    [r,g,b]=red;
   }
   d[i]= r*light+(255-r*light)*spec;d[i+1]=g*light+(255-g*light)*spec;d[i+2]=b*light+(255-b*light)*spec;d[i+3]=255*alpha;
  }
  e.ctx.putImageData(e.image,0,0);return e.c;
 }
 return {sprite}
}
return {create}
});
