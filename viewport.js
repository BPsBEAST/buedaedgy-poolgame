(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PoolViewport=api})(globalThis,function(){
'use strict';
const positive=xs=>Math.min(...xs.filter(v=>Number.isFinite(v)&&v>0));
function measure(win,doc){
 const vv=win.visualViewport,unzoomed=vv&&Math.abs(vv.scale-1)<.01,root=doc.documentElement;
 const ww=positive([win.innerWidth,root.clientWidth,unzoomed?vv.width:null]),hh=positive([win.innerHeight,root.clientHeight,unzoomed?vv.height:null]);
 const landscape=ww>hh,shortScreen=landscape&&win.screen?positive([win.screen.width,win.screen.height]):Infinity;
 const width=ww,height=Math.min(hh,shortScreen),left=unzoomed?Math.max(0,vv.offsetLeft||0):0,top=unzoomed?Math.max(0,vv.offsetTop||0):0;
 return {left,top,width,height,right:left+width,bottom:top+height};
}
function fit(rect,v,margin=8){
 const left=Math.max(rect.left,v.left)+margin/2,top=Math.max(rect.top,v.top)+margin/2;
 const right=Math.min(rect.right,v.right)-margin/2,bottom=Math.min(rect.bottom,v.bottom)-margin;
 return {left:Math.max(0,left-rect.left),top:Math.max(0,top-rect.top),width:Math.max(1,Math.floor(right-left)),height:Math.max(1,Math.floor(bottom-top))};
}
return {measure,fit}
});
