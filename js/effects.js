'use strict';
// Geometry is a function of scroll progress, so reversing scroll retraces the path.
const scrollRobot=(()=>{
 const art=document.querySelector('.robotDemo'),panel=art.parentElement,story=art.closest('.caseBody');
 const part=name=>art.querySelector('.'+name);
 const upper=part('upper'),fore=part('fore'),hinge=part('hinge'),hand=part('hand');
 const crate=part('crate'),left=part('leftJaw'),right=part('rightJaw');
 const pose=(node,x,y,angle=0)=>node.setAttribute('transform','translate('+x+' '+y+') rotate('+angle*180/Math.PI+')');
 const ease=x=>{const t=limit(x);return t*t*(3-2*t)};
 const landing=part('landing');
 let last=-1;
 return h=>{
  const view=panel.getBoundingClientRect();
  if((view.top>h||view.bottom<0)&&last>=0)return;
  // Desktop keeps the illustration beside the notes. Mobile moves it with the page.
  const pinned=getComputedStyle(panel).position==='sticky';
  const track=pinned?story.getBoundingClientRect():view;
  const margin=h*.08;
  const start=h-view.height+margin;
  const finish=-margin-(track.height-view.height);
  const p=paused ? .5 : limit((start-track.top)/Math.max(1,start-finish));
  if(p===last)return;
  last=p;
  const stage=(a,b)=>ease((p-a)/(b-a));
  const grip=stage(.14,.21)-stage(.79,.86),across=stage(.29,.71);
  const x=356-152*across;
  const y=148+86*(stage(0,.14)-stage(.21,.415)+stage(.585,.79)-stage(.86,1))-48*Math.sin(across*Math.PI);
  // Solve both joints for the wrist position. The box moves only when both jaws are closed.
  const dx=x-91,dy=y-263,d=Math.hypot(dx,dy);
  const shoulder=Math.atan2(dy,dx)-Math.acos(limit((162*162+d*d-149*149)/(324*d),-1,1));
  const ex=91+162*Math.cos(shoulder),ey=263+162*Math.sin(shoulder);
  pose(upper,91,263,shoulder);pose(fore,ex,ey,Math.atan2(y-ey,x-ex));
  pose(hinge,ex,ey);pose(hand,x,y);pose(left,-6*(1-grip),0);pose(right,6*(1-grip),0);
  pose(crate,x,p>=.21&&p<=.79?y+60:294);pose(landing,x,315);
  landing.setAttribute('opacity',grip);
 }
})();

// Each year builds from the pieces of its illustration. Only animate visible work.
const sceneRuns=new WeakMap();
function playScene(svg){
 if(!svg||instant())return;
 const prior=sceneRuns.get(svg)||[];
 prior.forEach(a=>a.cancel());
 const group=[];
 sceneRuns.set(svg,group);
 function enter(nodes,frames,duration,stagger,base=0){
  nodes.forEach((node,i)=>{
   const from=frames(i,nodes.length);
   group.push(node.animate([{opacity:0,...from},{opacity:1,transform:'none'}],{
    duration,delay:base+stagger*i,fill:'backwards',easing:'cubic-bezier(.15,.76,.18,1)'
   }))
  })
 }
 const pieces=sel=>all('.drawing > '+sel,svg);
 if(svg.classList.contains('campus')){
  enter(pieces('.solid'),i=>({transform:'translate('+(Math.floor(i/17)%2?120:-120)+'px,95px) rotateX(86deg)'}),630,17);
  enter(pieces('circle'),()=>({transform:'scale(.01)'}),660,40,460)
 }else if(svg.classList.contains('service')){
  enter(pieces('.pulse'),()=>({transform:'scale(.08)'}),1020,54);
  enter(pieces('path').reverse(),i=>({transform:'translateY('+(125+i*2)+'px) scaleY(.1)'}),820,16)
 }else if(svg.classList.contains('classroom')){
  enter(pieces('rect'),()=>({transform:'scale(1.6) rotate(45deg)'}),680,75);
  enter(pieces('circle'),i=>({transform:'translateY('+((i%5-2)*42)+'px) scale(.1)'}),640,21);
  // Keep the four parent rotations intact.
  for(const edge of pieces('g'))enter(all('path,circle',edge),()=>({transform:'translateY(68px) scaleY(.08)'}),650,32,170)
 }else{
  for(const rings of pieces('g'))enter(all('.orbit',rings),i=>({transform:'rotate('+(120-i*4)+'deg) scale(.07,.3)'}),1160,37);
  enter(pieces('circle'),()=>({transform:'scale(3)'}),860,0)
 }
}
const visibleDrawing=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  playScene(target.querySelector('.current .study, .mobileArt .study'))
 }
},{threshold:.32});
all('#plates,.mobileArt').forEach(box=>{
 visibleDrawing.observe(box);
 const art=()=>box.querySelector('.current .study, .mobileArt .study');
 // No gesture capture here. Scrolling still belongs to the browser.
 box.addEventListener('click',()=>playScene(art()));
 box.addEventListener('pointermove',e=>{
  if(paused||e.pointerType!=='mouse')return;
  const b=box.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
  box.style.setProperty('--tilt-x',(-y*32)+'deg');box.style.setProperty('--tilt-y',(x*36)+'deg')
 },{passive:true});
 box.addEventListener('pointerleave',()=>{
  box.style.removeProperty('--tilt-x');box.style.removeProperty('--tilt-y')
 })
});
// Flip the project heading on demand.
const titleStrip=document.createElement('span'),projectTitle=$('workTitle');
titleStrip.className='kinetic';
const titleWord=projectTitle.firstChild.textContent;
projectTitle.setAttribute('aria-label',titleWord);
titleStrip.setAttribute('aria-hidden','true');
titleStrip.innerHTML=join([...titleWord],c=>'<span>'+c+'</span>');
projectTitle.firstChild.replaceWith(titleStrip);
let lastFlip=-Infinity;
titleStrip.addEventListener('click',()=>{
 if(instant()||performance.now()-lastFlip<1050)return;
 lastFlip=performance.now();
 all('span',titleStrip).forEach((node,i)=>node.animate([
  {transform:'none'},{transform:'translateY(-.1em) rotateX(90deg)',offset:.36},
  {transform:'translateY(.1em) rotateX(270deg)',offset:.64},{transform:'rotateX(360deg)'}
 ],{duration:630,delay:i*48,easing:'ease-in-out'}))
});
new MutationObserver(()=>{
 if(paused)for(const a of $('story').getAnimations({subtree:true}))if(a.effect?.getTiming().iterations!==Infinity)a.finish()
}).observe(document.body,{attributes:true,attributeFilter:['class']});

// Draw both predictions in the same coordinates. Moving the divider only clips the upper layer.
function setupComparison(){
 const panel=document.querySelector('.experiment'),box=panel.querySelector('.noise');
 const day=box.querySelector('canvas'),night=day.cloneNode(false);
 night.className='night';night.setAttribute('aria-hidden','true');night.removeAttribute('aria-label');
 day.after(night);paintNoise(day,0);paintNoise(night,1);
 box.insertAdjacentHTML('beforeend',`
  <div class="divider" aria-hidden="true"><i><svg viewBox="0 0 24 24"><path d="m9 7-5 5 5 5m6-10 5 5-5 5"/></svg></i></div>
  <div class="times" aria-hidden="true"><span>낮</span><span>밤</span></div>
  <input type="range" class="split" min="0" max="100" value="100" aria-label="낮과 밤 지도 경계선">`);
 const slider=box.querySelector('.split'),message=panel.querySelector('.compare');
 const buttons=all('[data-time]',panel),pins=all('.noise > span',panel);
 let position=100,selected='',motion=0;
 function setMode(mode){
  if(mode===selected)return;
  selected=mode;
  const split=mode==='split';
  box.classList.toggle('comparing',split);
  const focus=split?null:grid.sites.reduce((a,b)=>a.rank[mode]<b.rank[mode]?a:b);
  pins.forEach((pin,i)=>pin.classList.toggle('highlight',grid.sites[i]===focus));
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.time)));
  message.textContent=split?'낮에는 학교 주변, 밤에는 주택가가 더 취약합니다.':
   mode==='1'?'밤에는 주택가가 더 취약합니다.':'낮에는 학교 주변이 더 취약합니다.'
 }
 function draw(p){
  position=p;
  box.style.setProperty('--cut',p+'%');
  slider.value=Math.round(p);
  slider.setAttribute('aria-valuetext',p===100?'낮 전체':p===0?'밤 전체':'왼쪽 낮 '+Math.round(p)+'%, 오른쪽 밤 '+Math.round(100-p)+'%')
 }
 function stop(){cancelAnimationFrame(motion);motion=0}
 function move(mode){
  stop();setMode(mode);
  const from=position,to=mode==='split'?50:mode==='0'?100:0;
  if(instant()||from===to){draw(to);return}
  const start=performance.now();
  function step(now){
   const p=paused?1:limit((now-start)/640);
   draw(from+(to-from)*(.5-.5*Math.cos(Math.PI*p)));
   if(p<1)motion=requestAnimationFrame(step)
  }
  motion=requestAnimationFrame(step)
 }
 buttons.forEach(b=>b.addEventListener('click',()=>move(b.dataset.time)));
 slider.addEventListener('input',()=>{
  stop();
  const val=Number(slider.value);
  setMode(val===100?'0':val===0?'1':'split');draw(val)
 });
 slider.addEventListener('change',()=>{
  if(position<4)move('1');else if(position>96)move('0')
 });
 setMode('0');draw(100)
}
setupComparison();

// The existing night sky is also a drawing surface. Each stroke fades independently.
const pathsInSky=[];
let pen=null;
function addStar(path,x,y,t){
 const last=path.at(-1);
 if(last&&Math.hypot((x-last.x)*sky.clientWidth,(y-last.y)*sky.clientHeight)<32)return;
 path.push({x,y,t});
 if(path.length>32)path.shift()
}
function newPath(){
 const path=[];
 if(pathsInSky.length===5)pathsInSky.shift();
 pathsInSky.push(path);return path
}
sky.addEventListener('pointerdown',e=>{
 if(paused||e.button||!e.isPrimary)return;
 const path=newPath();
 pen={path,id:e.pointerId};sky.setPointerCapture(e.pointerId);
 addStar(path,e.offsetX/sky.clientWidth,e.offsetY/sky.clientHeight,clock)
});
sky.addEventListener('pointermove',e=>{
 if(paused||pen?.id!==e.pointerId)return;
 addStar(pen.path,e.offsetX/sky.clientWidth,e.offsetY/sky.clientHeight,clock)
});
sky.addEventListener('lostpointercapture',()=>{pen=null});
sky.addEventListener('pointerup',e=>{
 if(paused||pen?.id!==e.pointerId||pen.path.length!==1)return;
 const path=pen.path,{x,y}=path[0];
 const radius=Math.min(100,sky.clientWidth*.18);
 for(let i=0;i<5;i++){
  const a=i*1.31+x*5,r=radius*(i%2?.6:1);
  addStar(path,x+r*Math.cos(a)/sky.clientWidth,y+r*Math.sin(a)/sky.clientHeight,clock+.085*(i+1))
 }
});
function lightSky(ctx,w,h,t){
 if(paused){pathsInSky.length=0;return}
 ctx.save();ctx.strokeStyle='#fff';ctx.fillStyle='#fff';ctx.lineWidth=1;
 for(const path of pathsInSky){
  let prev;
  for(const p of path){
   const age=t-p.t;
   if(age<0||age>5.5)continue;
   const x=p.x*w,y=p.y*h,fade=limit((5.5-age)/2.3),light=Math.exp(-age*4);
   if(prev){
    const length=limit(age*10);
    ctx.globalAlpha=fade*(.42+.5*light);
    ctx.beginPath();ctx.moveTo(prev.x,prev.y);ctx.lineTo(prev.x+(x-prev.x)*length,prev.y+(y-prev.y)*length);ctx.stroke()
   }
   const size=4+13*light;
   ctx.globalAlpha=fade;
   ctx.beginPath();ctx.moveTo(x,y-size);ctx.lineTo(x+1.65,y-1.65);ctx.lineTo(x+size,y);
   ctx.lineTo(x+1.65,y+1.65);ctx.lineTo(x,y+size);ctx.lineTo(x-1.65,y+1.65);
   ctx.lineTo(x-size,y);ctx.lineTo(x-1.65,y-1.65);ctx.fill();
   if(age<1){
    ctx.globalAlpha=light*.85;ctx.beginPath();ctx.arc(x,y,7+45*(1-light),0,Math.PI*2);ctx.stroke()
   }
   prev={x,y}
  }
 }
 ctx.restore()
}
