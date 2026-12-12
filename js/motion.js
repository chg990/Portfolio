'use strict';
const $=id=>document.getElementById(id), limit=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const pref=matchMedia('(prefers-reduced-motion:reduce)');
let paused=pref.matches,clock=0,spinTime=0,dirty=true,prevTime=0,lastY=0;
let object=$('object'),render;
const globe=$('globe'),headline=document.querySelector('.titleBlock');
try{render=createGlobe(object)}
catch(err){
 // If a browser advertises WebGL but cannot compile the shader, use the software renderer.
 const fallback=object.cloneNode(false);object.replaceWith(fallback);object=fallback;
 render=createGlobe(object,true)
}
const globeDescription=object.getAttribute('aria-label');
let pulseStart=-Infinity;
function sendSignal(){
 if(!paused){pulseStart=clock;dirty=true}
}
let press=null,angle=0,lift=0,turn=0,tilt=0,mpX=0,mpY=0,moveSpeed=0;
function sizeArt(){
 const px=Math.round(Math.min(1320,object.clientWidth*Math.min(2,devicePixelRatio)));
 if(object.width!==px)object.width=object.height=px;
 dirty=true
}
function pauseChange(state){
 paused=state;moveSpeed=0;document.body.classList.toggle('paused',paused);
 $('motion').setAttribute('aria-label',$('motion').title=paused?'애니메이션 켜기':'애니메이션 멈추기');
 object.setAttribute('aria-label',paused?'세계 도시를 잇는 지구본. 드래그하거나 방향키로 돌릴 수 있습니다.':globeDescription);
 object.setAttribute('role',paused?'img':'button');
 dirty=true;
}
$('motion').onclick=()=>pauseChange(!paused);
pref.addEventListener('change',e=>pauseChange(e.matches));
// Use touch events in WebViews, and pointer capture for mouse, pen and pointer-only browsers.
function bindDrag(target,{start,move,finish,vertical=false}){
 let drag=null;
 function begin(point,touch,id){
  drag={x:point.clientX,y:point.clientY,touch,id,dragged:false};
  start(drag)
 }
 function end(cancelled){
  if(!drag)return;
  finish(drag,cancelled);drag=null
 }
 function slide(point){
  if(!drag)return false;
  const x=point.clientX,y=point.clientY;
  const dx=Math.abs(x-drag.x),dy=Math.abs(y-drag.y);
  if(!drag.dragged){
   if(Math.max(dx,dy)<6)return false;
   if((drag.touch||!vertical)&&dy>dx){end(true);return false}
   drag.dragged=true
  }
  if(dx||dy)move(drag,x,y);
  drag.x=x;drag.y=y;
  return true
 }
 const useTouch='ontouchstart' in window||typeof TouchEvent==='function';
 if(useTouch){
  target.addEventListener('touchstart',e=>{
   if(e.touches.length!==1){end(true);return}
   const point=e.touches[0];
   begin(point,true,point.identifier)
  },{passive:true});
  target.addEventListener('touchmove',e=>{
   if(!drag?.touch)return;
   if(e.touches.length!==1||e.touches[0].identifier!==drag.id){end(true);return}
   if(slide(e.touches[0])&&e.cancelable)e.preventDefault()
  },{passive:false});
  target.addEventListener('touchend',e=>{
   if(!drag?.touch)return;
   if(e.touches.length||e.changedTouches[0].identifier!==drag.id){end(true);return}
   slide(e.changedTouches[0]);end(false)
  });
  target.addEventListener('touchcancel',()=>end(true))
 }
 target.addEventListener('pointerdown',e=>{
  const touch=e.pointerType==='touch';
  if((touch&&useTouch)||drag||!e.isPrimary||e.button!==0)return;
  target.setPointerCapture(e.pointerId);
  begin(e,touch,e.pointerId)
 });
 const matches=e=>drag&&drag.id===e.pointerId&&!(useTouch&&e.pointerType==='touch');
 target.addEventListener('pointermove',e=>{if(matches(e))slide(e)});
 target.addEventListener('pointerup',e=>{if(matches(e)){slide(e);end(false)}});
 const abort=e=>{if(matches(e))end(true)};
 target.addEventListener('pointercancel',abort);
 target.addEventListener('lostpointercapture',abort)
}
bindDrag(object,{
 vertical:true,
 start(g){
  press=g;moveSpeed=0;
  if(g.touch){
   // Grab the visible orientation, including any residual motion from a previous flick.
   angle=turn;lift=tilt;mpX=mpY=0;
   g.scale=3.5/object.getBoundingClientRect().width;
   g.lastMove=performance.now()
  }
 },
 move(g,x,y){
  const dx=x-g.x;
  if(g.touch){
   const now=performance.now(),delta=dx*g.scale;
   angle+=delta;
   moveSpeed=limit(delta*16.67/Math.max(8,now-g.lastMove),-.035,.035);
   g.lastMove=now
  }else{
   angle+=dx*.009;lift+=(y-g.y)*.009;moveSpeed=limit(dx*.006,-.14,.14)
  }
  dirty=true
 },
 finish(g,cancelled){
  if(cancelled||paused||(g.touch&&performance.now()-g.lastMove>80))moveSpeed=0;
  if(!cancelled&&!g.dragged)sendSignal();
  press=null
 }
});
object.onclick=e=>{if(e.detail===0)sendSignal()};
object.onkeydown=e=>{
 if((e.key==='Enter'||e.key===' ')&&!paused){
  e.preventDefault();if(!e.repeat)sendSignal();return
 }
 const d={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[e.key];
 if(d){e.preventDefault();angle+=d[0];lift+=d[1];dirty=true}
};
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'){mpX=(e.clientX/innerWidth-.5)*.35;mpY=(e.clientY/innerHeight-.5)*.28}
},{passive:true});
function frame(ms){
 requestAnimationFrame(frame);
 const intro=$('welcome');
 if(document.hidden||$('reader').open||(!dirty&&intro&&!intro.classList.contains('leaving')))return;
 const dt=Math.min(.05,(ms-prevTime)/1000);
 if(!dirty && (dt<.015 || paused || (lastY>innerHeight*1.1&&!visibleSky)))return;
 prevTime=ms;
 if(!paused){clock+=dt;if(!press)spinTime+=dt}
 const h=$('hero').offsetHeight, y=window.scrollY, scroll=paused?0:limit(y/h);
 if(y<h && (dirty||!paused)){
  if(!press&&!paused){angle+=moveSpeed*dt*60;moveSpeed*=Math.exp(-dt*4)}
  const ease=paused||press?.touch?1:1-Math.exp(-dt*7);
  turn+=(angle+(paused?0:mpX)-turn)*ease;tilt+=(lift+(paused?0:mpY)-tilt)*ease;
  const age=clock-pulseStart;
  render(clock,turn,tilt,scroll,age<2.25?age:-1,spinTime);
  globe.style.transform='translate(-50%,-50%) scale('+(1+scroll*1.15)+')';
  const shift=matchMedia('(max-aspect-ratio:1/1)').matches?0:-49;
  headline.style.transform='translateY('+(shift-scroll*44)+'%)';
  headline.style.opacity=1-limit(scroll*2.15);
  $('hero').style.opacity=1-limit(scroll*.93);
 }
 if(typeof scrollScene==='function')scrollScene(y,dt);
 dirty=false;lastY=y;
}
window.addEventListener('resize',sizeArt);
window.addEventListener('scroll',()=>dirty=true,{passive:true});
pauseChange(paused);sizeArt();
document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(frame),{once:true});
