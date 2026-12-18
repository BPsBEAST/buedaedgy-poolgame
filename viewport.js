(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PoolViewport=api})(globalThis,function(){
'use strict';
const positive=xs=>Math.min(...xs.filter(v=>Number.isFinite(v)&&v>0));
// Dimensions only: the browser owns the position of its visual viewport.
// Never translate the game by visualViewport.offsetTop/Left, or combine a
// fixed-position shell with a second viewport-relative fit of the canvas.
function measure(win,doc){
 const vv=win.visualViewport,unzoomed=vv&&Math.abs(vv.scale-1)<.01,root=doc.documentElement;
 const width=positive([win.innerWidth,root.clientWidth,unzoomed?vv.width:null]);
 const height=positive([win.innerHeight,root.clientHeight,unzoomed?vv.height:null]);
 const shortScreen=width>height&&win.screen?positive([win.screen.width,win.screen.height]):Infinity;
 return {width,height:Math.min(height,shortScreen)};
}
function canvasPoint(clientX,clientY,rect,width,height){
 return {x:(clientX-rect.left)*width/rect.width,y:(clientY-rect.top)*height/rect.height};
}
return {measure,canvasPoint}
});
