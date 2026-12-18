(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PoolControls=api})(globalThis,function(){
'use strict';
function percentAt(x,rect,min=5,max=100,thumb=23){
 const inset=Math.min(thumb/2,rect.width/4),span=Math.max(1,rect.width-2*inset);
 const fraction=Math.max(0,Math.min(1,(x-rect.left-inset)/span));
 return Math.round(min+(max-min)*fraction);
}
// Keep the native accessible slider (including keyboard arrows) but do not
// depend on WebKit's native range drag inside a fixed, touch-only game layout.
function bindRange(input,onValue){
 let pointer=null,touch=null;
 const notify=()=>{const v=Number(input.value);input.style.setProperty('--power',((v-Number(input.min))/(Number(input.max)-Number(input.min))*100)+'%');onValue(v)};
 const set=x=>{if(input.disabled)return;const next=percentAt(x,input.getBoundingClientRect(),Number(input.min),Number(input.max));if(Number(input.value)!==next){input.value=String(next);notify()}};
 input.addEventListener('input',notify);
 input.addEventListener('change',notify);
 input.addEventListener('pointerdown',e=>{
  if(input.disabled||e.button!==0||pointer!==null)return;
  pointer=e.pointerId;e.preventDefault();if(e.pointerType==='mouse')input.focus({preventScroll:true});
  try{input.setPointerCapture(pointer)}catch{}set(e.clientX);
 });
 input.addEventListener('pointermove',e=>{if(e.pointerId===pointer){e.preventDefault();set(e.clientX)}});
 const end=e=>{if(e.pointerId===pointer){if(e.type==='pointerup')set(e.clientX);pointer=null}};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])input.addEventListener(type,end);
 // Fallback for older iOS / embedded WKWebView: explicitly consume touch gestures.
 input.addEventListener('touchstart',e=>{
  if(input.disabled||touch!==null)return;const t=e.changedTouches[0];if(!t)return;
  touch=t.identifier;e.preventDefault();set(t.clientX);
 },{passive:false});
 input.addEventListener('touchmove',e=>{
  const t=Array.from(e.changedTouches).find(t=>t.identifier===touch);if(!t)return;
  e.preventDefault();set(t.clientX);
 },{passive:false});
 for(const type of ['touchend','touchcancel'])input.addEventListener(type,e=>{
  const t=Array.from(e.changedTouches).find(t=>t.identifier===touch);if(!t)return;
  e.preventDefault();if(type==='touchend')set(t.clientX);touch=null;pointer=null;
 },{passive:false});
 notify();
}
return {percentAt,bindRange}
});
