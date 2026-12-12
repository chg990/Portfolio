'use strict';
const $=id=>document.getElementById(id), limit=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const pref=matchMedia('(prefers-reduced-motion:reduce)');
let paused=pref.matches,clock=0,dirty=true,prevTime=0,lastY=0;
let object=$('object'),render;
const metal=$('metal'),headline=document.querySelector('.titleBlock');
try{render=sculpture(object)}
catch(err){
 // If a browser advertises WebGL but cannot compile the shader, use the software renderer.
 const fallback=object.cloneNode(false);object.replaceWith(fallback);object=fallback;
 render=sculpture(object,true)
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
 dirty=true;
}
$('motion').onclick=()=>pauseChange(!paused);
pref.addEventListener('change',e=>pauseChange(e.matches));
object.onpointerdown=e=>{
 if(e.button||press)return;
 press={x:e.clientX,y:e.clientY,id:e.pointerId};moveSpeed=0;object.setPointerCapture(e.pointerId)
};
object.onpointermove=e=>{
 if(!press||e.pointerId!==press.id)return;
 const dx=e.clientX-press.x,dy=e.clientY-press.y;
 angle+=dx*.009;lift+=dy*.009;moveSpeed=limit(dx*.006,-.14,.14);press.x=e.clientX;press.y=e.clientY;dirty=true
};
object.onlostpointercapture=()=>{press=null};
object.onkeydown=e=>{
 const d={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[e.key];
 if(d){e.preventDefault();angle+=d[0];lift+=d[1];dirty=true}
};
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'){mpX=(e.clientX/innerWidth-.5)*.35;mpY=(e.clientY/innerHeight-.5)*.28}
},{passive:true});
function frame(ms){
 requestAnimationFrame(frame);
 if(document.hidden||$('reader').open)return;
 const dt=Math.min(.05,(ms-prevTime)/1000);
 if(!dirty && (dt<.015 || paused || (lastY>innerHeight*1.1&&!visibleSky)))return;
 prevTime=ms;
 if(!paused)clock+=dt;
 const h=$('hero').offsetHeight, y=window.scrollY, scroll=paused?0:limit(y/h);
 if(y<h && (dirty||!paused)){
  if(!press&&!paused){angle+=moveSpeed*dt*60;moveSpeed*=Math.exp(-dt*4)}
  const ease=paused?1:1-Math.exp(-dt*7);
  turn+=(angle+(paused?0:mpX)-turn)*ease;tilt+=(lift+(paused?0:mpY)-tilt)*ease;
  render(clock,turn,tilt,scroll);
  metal.style.transform='translate(-50%,-50%) scale('+(1+scroll*1.15)+')';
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
