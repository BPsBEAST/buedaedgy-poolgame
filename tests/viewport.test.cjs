const assert=require('node:assert/strict'),V=require('../viewport');
function check(rect,v){const f=V.fit(rect,v,12);assert(f.width>0&&f.height>0);assert(rect.left+f.left>=v.left);assert(rect.top+f.top>=v.top);assert(rect.left+f.left+f.width<=Math.min(v.right,rect.right)-6);assert(rect.top+f.top+f.height<=Math.min(v.bottom,rect.bottom)-12);const scale=Math.min(f.width/1128,f.height/628);assert(scale*628<=f.height);assert(scale*1128<=f.width);return f}
let win={innerWidth:844,innerHeight:390,screen:{width:390,height:844},visualViewport:{width:750,height:342,offsetTop:47,offsetLeft:47,scale:1}};
let doc={documentElement:{clientWidth:844,clientHeight:390}};let v=V.measure(win,doc);assert.equal(v.bottom,389);assert.equal(v.width,750);
check({left:55,top:105,right:640,bottom:435},v); // screenshot-like displaced visible viewport
for(const [w,h] of [[568,280],[667,320],[844,390],[932,430],[1024,500]]){const vv={left:0,top:0,width:w,height:h,right:w,bottom:h};check({left:4,top:42,right:w-140,bottom:h+100},vv)}
v=V.measure({innerWidth:844,innerHeight:480,screen:{width:390,height:844},visualViewport:{width:844,height:480,offsetLeft:0,offsetTop:0,scale:1}},{documentElement:{clientWidth:844,clientHeight:480}});assert.equal(v.height,390);console.log('OK: 5 landscape sizes, screenshot-like offset, viewport cap and complete cabinet fit.');
