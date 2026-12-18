const assert=require('node:assert/strict'),V=require('../viewport');
function viewport(w,h,vw=w,vh=h,left=0,top=0,scale=1,screenHeight=h){
 return V.measure({innerWidth:w,innerHeight:h,screen:{width:screenHeight,height:w},visualViewport:{width:vw,height:vh,offsetTop:top,offsetLeft:left,scale}},{documentElement:{clientWidth:w,clientHeight:h}})
}
// Reported Safari offsets must NOT reposition the normal-flow document.
assert.deepEqual(viewport(844,390,750,342,47,47),{width:750,height:342});
assert.deepEqual(viewport(844,390,750,342,0,0),viewport(844,390,750,342,47,47));
assert.deepEqual(viewport(844,480,844,480,0,0,1,390),{width:844,height:390});
assert.deepEqual(viewport(844,390,422,195,0,0,2),{width:844,height:390});
for(const [w,h] of [[568,280],[667,320],[844,390],[932,430],[1024,500]])assert.deepEqual(viewport(w,h),{width:w,height:h});
// Client coordinates and the actual canvas bounding box share the same space,
// including fractional CSS sizes and high pixel density.
for(const [left,top] of [[0,0],[47,51],[10.5,35.25]]){
 const rect={left,top,width:501.5,height:253.25},width=1003,height=507;
 assert.deepEqual(V.canvasPoint(left,top,rect,width,height),{x:0,y:0});
 assert.deepEqual(V.canvasPoint(left+rect.width/2,top+rect.height/2,rect,width,height),{x:width/2,y:height/2});
 assert.deepEqual(V.canvasPoint(left+rect.width,top+rect.height,rect,width,height),{x:width,y:height});
}
console.log('OK: landscape dimensions, Safari visual offsets ignored, zoom, exact canvas hit coordinates.');
