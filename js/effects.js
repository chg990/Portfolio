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
 function setCut(val){
  stop();
  setMode(val===100?'0':val===0?'1':'split');draw(val)
 }
 function snap(){
  if(position<4)move('1');else if(position>96)move('0')
 }
 // Keep the native range for keyboard and assistive technology. The map is the drag surface.
 slider.addEventListener('input',()=>setCut(slider.valueAsNumber));
 slider.addEventListener('change',snap);
 const knob=box.querySelector('.divider i');
 function cutAt(g,x){
  setCut(Math.round(limit((x-g.left-g.offset)/g.width)*100))
 }
 bindDrag(box,{
  start(g){
   if(!g.touch)slider.focus({preventScroll:true});
   const rect=box.getBoundingClientRect(),handle=knob.getBoundingClientRect();
   const dx=g.x-handle.left-handle.width/2,dy=g.y-handle.top-handle.height/2;
   g.grabbed=Math.abs(dx)<=24&&Math.abs(dy)<=24;
   g.left=rect.left;g.width=rect.width;g.offset=g.grabbed?dx:0
  },
  move(g,x){
   box.classList.add('dragging');
   cutAt(g,x)
  },
  finish(g,cancelled){
   box.classList.remove('dragging');
   if(cancelled||(!g.dragged&&g.grabbed))return;
   if(!g.dragged)cutAt(g,g.x);
   snap()
  }
 });
 setMode('0');draw(100)
}
setupComparison();

// [x, y, apparent magnitude] from an orthographic projection of the main stars.
// Positions: https://en.wikipedia.org/wiki/Lists_of_stars_by_constellation
// Line reference: https://github.com/Stellarium/stellarium/tree/master/skycultures/modern
const skyPatterns=[
 // 카시오페이아자리
 {id:'Cas',points:[[-50,-16,3.4],[-20,4,2.7],[4,-7,2.5],[31,16,2.2],[50,-16,2.3]],
  paths:[[0,1,2,3,4]]},
 // 백조자리
 {id:'Cyg',points:[[45,-44,3.8],[39,-37,3.8],[34,-14,2.9],[11,4,2.2],[-1,-14,1.3],[-6,25,2.5],[-27,36,3.2],[-50,36,4.7],[29,21,3.9],[50,44,3.1]],
  paths:[[0,1,2,3,4],[3,5,6,7],[3,8,9]]},
 // 거문고자리
 {id:'Lyr',points:[[36,-50,0],[12,-30,4.3],[-6,39,3.5],[-36,50,3.3],[-20,-19,4.2]],
  paths:[[0,1,2,3,4,1]]},
 // 북쪽왕관자리
 {id:'CrB',points:[[41,-32,4.1],[50,3,3.7],[22,32,2.2],[-5,32,3.8],[-27,30,4.6],[-49,13,4.1],[-50,-32,5]],
  paths:[[0,1,2,3,4,5,6]]},
 // 작은곰자리
 {id:'UMi',points:[[-50,-23,2],[-34,-7,4.4],[-12,7,4.2],[16,8,4.3],[20,23,5],[50,13,3],[41,-3,2.1]],
  paths:[[0,1,2,3,4,5,6,3]]},
 // 세페우스자리
 {id:'Cep',points:[[-17,50,3.4],[-21,6,3.5],[21,-2,3.2],[19,37,2.5],[-4,-50,3.2]],
  paths:[[0,1,2,3,0],[1,4,2]]},
 // 돌고래자리
 {id:'Del',points:[[34,50,4],[12,-18,3.6],[1,-45,3.8],[-34,-50,4.3],[-18,-28,4.4]],
  paths:[[0,1,2,3,4,1]]},
 // 오리온자리
 {id:'Ori',points:[[-26,-37,0.4],[-8,11,1.9],[-16,50,2.1],[26,43,0.2],[4,2,2.2],[12,-32,1.6],[0,-50,3.5],[-2,7,1.7]],
  paths:[[0,1,2,3,4,5,6,0],[1,7,4]]}
].map(({id,points,paths})=>{
 // Trace only the specified edges, without connecting separate strokes.
 const edges=[],arrival=Array(points.length).fill(Infinity);
 let length=0;
 for(const path of paths){
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],from=points[a],to=points[b];
   const distance=Math.hypot(to[0]-from[0],to[1]-from[1]);
   arrival[a]=Math.min(arrival[a],length);
   edges.push({from,to,start:length,distance});
   length+=distance;
   arrival[b]=Math.min(arrival[b],length)
  }
 }
 const extent=axis=>Math.max(...points.map(p=>Math.abs(p[axis])));
 return {id,points,edges,arrival,length,rx:extent(0),ry:extent(1)}
});

const skyDeck=[],skySketches=[];
const skyLifetime=5.5,skyFade=2.3,traceTime=.85;
let lastPattern;
sky.addEventListener('click',e=>{
 if(paused||e.button)return;
 // On a fresh deck, set aside the previous pattern for the first draw.
 const reserved=skyDeck.length?null:lastPattern;
 if(!skyDeck.length)skyDeck.push(...skyPatterns.filter(p=>p!==reserved));
 const index=Math.floor(Math.random()*skyDeck.length);
 if(reserved)skyDeck.push(reserved);
 lastPattern=skyDeck.splice(index,1)[0];
 skySketches.push({pattern:lastPattern,x:e.offsetX/sky.clientWidth,y:e.offsetY/sky.clientHeight,t:clock})
});

function lightSky(ctx,w,h,t){
 if(paused){skySketches.length=0;return}
 while(skySketches.length&&t-skySketches[0].t>=skyLifetime)skySketches.shift();
 if(!skySketches.length)return;
 const scale=Math.min(225,w*.44,h*.34)/100;
 ctx.save();ctx.fillStyle=ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.lineCap='round';
 for(const {pattern,x,y,t:born} of skySketches){
  const age=t-born,fade=limit((skyLifetime-age)/skyFade);
  const marginX=pattern.rx*scale+14,marginY=pattern.ry*scale+14;
  const travel=pattern.length*limit(age/traceTime);
  ctx.save();
  ctx.translate(limit(x*w,marginX,w-marginX),limit(y*h,marginY+h*.11,h-marginY));
  ctx.globalAlpha=fade*.65;
  ctx.beginPath();
  for(const {from,to,start,distance} of pattern.edges){
   if(travel<=start)break;
   const progress=limit((travel-start)/distance);
   ctx.moveTo(from[0]*scale,from[1]*scale);
   ctx.lineTo((from[0]+(to[0]-from[0])*progress)*scale,(from[1]+(to[1]-from[1])*progress)*scale)
  }
  ctx.stroke();
  ctx.globalAlpha=fade;
  ctx.shadowColor='rgba(255,255,255,.7)';ctx.shadowBlur=7;
  pattern.points.forEach(([px,py,mag],i)=>{
   const elapsed=age-traceTime*pattern.arrival[i]/pattern.length;
   if(elapsed<0)return;
   const cx=px*scale,cy=py*scale;
   const size=7.5-mag*.85+6*Math.exp(-elapsed*7),core=size*.26;
   ctx.beginPath();ctx.moveTo(cx,cy-size);
   ctx.lineTo(cx+core,cy-core);ctx.lineTo(cx+size,cy);
   ctx.lineTo(cx+core,cy+core);ctx.lineTo(cx,cy+size);
   ctx.lineTo(cx-core,cy+core);ctx.lineTo(cx-size,cy);
   ctx.lineTo(cx-core,cy-core);ctx.fill()
  });
  ctx.restore()
 }
 ctx.restore()
}
