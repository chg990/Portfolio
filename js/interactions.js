'use strict';
// Native page scrolling controls the scenes. No wheel or touch scroll interception.
const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const sections=menuLinks.map(([id])=>$(id));
const navigation=all('#head nav a'),head=$('head');
const plates=all('.plate'),links=all('.tracks a'),events=all('.event'),phases=all('.phase');
const projectPhoto=document.querySelector('.parallax'),wipe=$('wipe'),sheet=$('about'),phasesBox=document.querySelector('.phases');
const labels={start:'TAEHYUN',about:'PROFILE',journey:'JOURNEY',work:'PROJECTS',study:'STUDY',skills:'REVIEW',future:'ROADMAP',reflection:'REFLECT',credits:'CREDITS'};
let lastSection='',lastEvent=-1,covering=false;
const instant=()=>paused||!Element.prototype.animate;
const slide='cubic-bezier(.72,0,.22,1)';
paper.innerHTML=menu;
document.querySelector('.menu').onclick=()=>{
 reader.showModal();
 if(!instant()){
  reader.animate([{transform:'translateX(100%)'},{transform:'translateX(0)'}],{duration:410,easing:slide});
  all('.directory a').forEach((el,i)=>el.animate([{opacity:0,translate:'30px 0'},{opacity:1,translate:'0 0'}],{delay:200+i*48,duration:380,fill:'backwards'}))
 }
};
$('close').onclick=()=>reader.close();
function arrive(id){
 const target=$(id);
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 target.scrollIntoView({block:'start',behavior:'instant'});
 target.setAttribute('tabindex','-1');target.focus({preventScroll:true});
 dirty=true;lastY=scrollY;head.classList.remove('out')
}
async function travel(id){
 if(covering)return;
 if(reader.open)reader.close();
 if(instant()){arrive(id);return}
 covering=true;wipe.style.visibility='visible';
 wipe.classList.toggle('inverted',!!document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('.light'));
 const word=labels[id]||years[Number(id.slice(4))];
 wipe.firstElementChild.innerHTML=Array.from(word,c=>'<span>'+c+'</span>').join('');
 all('span',wipe).forEach((el,i)=>el.animate([{translate:'0 99%'},{translate:'0 0'}],{duration:405,delay:82+i*23,fill:'backwards',easing:'cubic-bezier(.15,.75,.22,1)'}));
 const from=($(id).getBoundingClientRect().top<0)?-1:1;
 const show=wipe.animate([{transform:'translateY('+from*101+'%)'},{transform:'translateY(0)'}],{duration:355,fill:'forwards',easing:slide});
 await show.finished;
 arrive(id);
 const hide=wipe.animate([{transform:'translateY(0)'},{transform:'translateY('+-from*101+'%)'}],{delay:80,duration:455,easing:slide,fill:'both'});
 show.cancel();
 await hide.finished;
 wipe.style.visibility='hidden';hide.cancel();covering=false
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(e.defaultPrevented||!a||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button)return;
 const id=a.hash.slice(1);
 if(!$(id))return;
 e.preventDefault();travel(id)
});
// Use the same scroll positions in both directions. Only the lower edge stages new text.
const entries=all('#story .reveal').map(node=>({node,shift:0,progress:1}));
function revealStory(h){
 const span=Math.min(220,h*.21),distance=Math.min(54,span*.26);
 const focus=document.querySelector(':focus-visible');
 // Measure before writing styles, subtracting the previous frame's translation.
 for(const item of entries)item.top=item.node.getBoundingClientRect().top-item.shift;
 let previous,column=0;
 for(const item of entries){
  const {node,top}=item;
  // Stagger adjacent items only when they share a row in the current layout.
  const sameRow=previous&&previous.node.parentElement===node.parentElement&&Math.abs(previous.top-top)<1;
  column=sameRow?column+1:0;
  previous=item;
  const t=paused||node.contains(focus)?1:limit((h-top)/span-column*.16);
  const shift=distance*(1-t)**2;
  if(t===item.progress&&item.shift===shift)continue;
  item.progress=t;
  item.shift=shift;
  node.style.translate=item.shift?'0 '+item.shift+'px':'';
  node.style.setProperty('--enter',t*t*(3-2*t));
 }
}
document.addEventListener('focusin',()=>dirty=true);
document.addEventListener('focusout',()=>dirty=true);
const activeArt=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)target.classList.toggle('inView',isIntersecting)
},{rootMargin:'120px'});
all('.study').forEach(node=>activeArt.observe(node));
document.documentElement.classList.add('js');
document.addEventListener('pointermove',e=>{if(e.clientY<64&&e.pointerType==='mouse')head.classList.remove('out')},{passive:true});
window.addEventListener('pageshow',()=>dirty=true);
new ResizeObserver(()=>dirty=true).observe($('story'));
function selectEvent(index){
 if(index===lastEvent)return;
 lastEvent=index;
 plates.forEach((node,i)=>{
  node.classList.toggle('current',i===index);
  if(i===index&&node.clientWidth&&node.getBoundingClientRect().bottom>0&&node.getBoundingClientRect().top<innerHeight)playScene(node.firstElementChild);
  if(i===index)links[i].setAttribute('aria-current','step');else links[i].removeAttribute('aria-current');
 });
}
// Lines spread out as the paper crosses the screen, then converge into the next surface.
const seams=['journey','work','study','skills','future','reflection','credits'].map(id=>{
 const section=$(id),isLight=section.classList.contains('light');
 const [from,to]=isLight?['#090909','#f6f6f6']:['#f6f6f6','#090909'];
 section.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" class="seam" viewBox="0 0 1000 120" preserveAspectRatio="none"><rect width="1000" height="120" fill="'+from+'"/><path fill="'+to+'"/>'+Array.from({length:12},(_,i)=>'<path class="wave" stroke="'+(i<6?to:from)+'" opacity="'+(i<6 ? .17+i*.13 : .82-(i-6)*.13)+'"/>').join('')+'</svg>');
 return {section,paths:all('path',section.firstElementChild)}
});
function flow({paths},pos){
 const phi=pos*Math.PI*1.9;
 for(let i=0;i<paths.length;i++){
  const t=i===0?0:(i<=6?i-7:i-6)/6;
  const a=58+Math.sin(phi+t*1.1)*26+t*19,b=62-Math.cos(phi+t*.6)*24+t*17;
  const c=58+42*Math.sin(phi+2.8-t*1.7)+t*36,d=55-40*Math.cos(phi-1-t*1.5)+t*46;
  paths[i].setAttribute('d','M-2 '+a+'C310 '+c+' 650 '+d+' 1002 '+b+(i===0?'V123H-2Z':''))
 }
}
// A decorative waveform follows page progress and pointer position.
const voice=$('voice'),studySection=$('study');
const soundLines=Array.from({length:97},(_,index)=>{
 const line=document.createElementNS('http://www.w3.org/2000/svg','line'),x=4+index*512/96;
 line.setAttribute('x1',x);line.setAttribute('x2',x);voice.append(line);
 return line
});
let listening=null;
voice.addEventListener('pointermove',event=>{
 if(paused)return;
 const r=voice.getBoundingClientRect();
 listening=limit((event.clientX-r.left)/r.width);dirty=true
},{passive:true});
const resetVoice=()=>{listening=null;dirty=true};
voice.addEventListener('pointerleave',resetVoice);
voice.addEventListener('pointercancel',resetVoice);
function soundWave(h){
 const box=studySection.getBoundingClientRect();
 if(box.top>=h||box.bottom<=0)return;
 const center=paused?.48:(listening??limit((h-box.top)/(h+box.height)));
 soundLines.forEach((line,i)=>{
  const x=i/96,d=x-center,peak=Math.exp(-d*d*44);
  const amp=1+Math.sin(Math.PI*x)**.45*(9+52*peak)*(.44+.56*Math.abs(Math.sin(i*13.18)*Math.cos(i*.24)));
  line.setAttribute('y1',64-amp);line.setAttribute('y2',64+amp);
  line.setAttribute('opacity',.25+.75*peak)
 })
}
function updateScroll(y){
 const h=innerHeight;
 scrollRobot(h);soundWave(h);
 const rail=phasesBox.getBoundingClientRect();
 const bounds=seams.map(({section})=>section.getBoundingClientRect().top);
 const visibleSection=sections.filter(el=>el.getBoundingClientRect().top<=35).at(-1);
 const center=h*.49;
 const readings=events.map(el=>el.getBoundingClientRect());
 const photo=projectPhoto.parentElement.getBoundingClientRect();
 const id=sections.filter(el=>el.getBoundingClientRect().top<=h*.32).at(-1)?.id;
 const past=phases.map(el=>el.getBoundingClientRect().top<center+45);
 visibleSky=$('end').getBoundingClientRect().top<h;
 revealStory(h);
 if(id!==lastSection){
  navigation.forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  lastSection=id;
 }
 bounds.forEach((top,i)=>{if(top>=-100&&top<h+100)flow(seams[i],paused ? .45 : limit(1-top/h))});
 const over=y>h*.85&&sheet.getBoundingClientRect().top<=0;
 head.classList.toggle('over',over);
 head.classList.toggle('lightHead',over&&visibleSection?.classList.contains('light'));
 if(y<80||y<lastY||covering)head.classList.remove('out');
 else if(y>lastY)head.classList.add('out');
 if(y<2*h)sheet.style.setProperty('--curve',paused?'0px':limit(1-y/(.76*h))*Math.min(84,innerWidth*.095)+'px');
 selectEvent(readings.reduce((best,r,i)=>Math.abs(r.top+r.height*.5-center)<Math.abs(readings[best].top+readings[best].height*.5-center)?i:best,0));
 $('rail').style.transform='scaleY('+(paused?1:limit((center+45-rail.top)/rail.height))+')';
 phases.forEach((node,i)=>node.classList.toggle('past',past[i]));
 if(photo.top<h&&photo.bottom>0)projectPhoto.style.transform='translateY('+(paused?0:limit((center-photo.top-photo.height/2)/h,-1,1)*8)+'%)'
}

// A point cloud in a tilted spiral plane, with independent foreground stars.
let seed=990123;
function randomUnit(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const sky=$('sky'),ink=sky.getContext('2d',{alpha:false});
const stars=Array.from({length:3250},(_,i)=>{
 const a=randomUnit(),r=randomUnit()**.77;
 return {a:a*Math.PI*2,r,drift:randomUnit(),light:randomUnit(),x:randomUnit(),y:randomUnit(),arm:i%3*2.0944}
});
let visibleSky=false,aimX=0,aimY=0,skyX=0,skyY=0;
sky.addEventListener('pointermove',e=>{
 aimX=e.offsetX/sky.clientWidth-.5;aimY=e.offsetY/sky.clientHeight-.5
},{passive:true});
sky.addEventListener('pointerleave',()=>{aimX=aimY=0});
function drawSky(t,dt){
 const w=sky.clientWidth,h=sky.clientHeight,d=Math.min(1.6,devicePixelRatio);
 if(sky.width!==Math.round(w*d)||sky.height!==Math.round(h*d)){sky.width=Math.round(w*d);sky.height=Math.round(h*d)}
 ink.setTransform(d,0,0,d,0,0);
 skyX+=(aimX-skyX)*dt*3;skyY+=(aimY-skyY)*dt*3;
 const span=Math.max(w,h*.79),cx=w*.5,cy=h*.51;
 ink.globalAlpha=1;ink.fillStyle='#090909';ink.fillRect(0,0,w,h);
 ink.fillStyle='#fff';
 ink.save();ink.translate(cx,cy);ink.rotate(-.46+skyX*.23);ink.scale(1,.38+skyY*.15);
 for(let i=0;i<stars.length;i++){
  const p=stars[i],b=p.light;
  if(i===2440)ink.restore();
  let x,y;
  if(i<2440){
   const a=p.arm+p.r*5.4+t*.052+(p.x-.5)*1.34;
   x=(p.r*.7*Math.cos(a)+(p.y-.5)*.115)*span;
   y=(p.r*.7*Math.sin(a)+(p.drift-.5)*.135)*span;
   ink.globalAlpha=(.08+.47*b)*(.72+.28*Math.sin(p.a+t*1.2));
  }else{
   x=p.x*(w+100)-50+skyX*b*65+Math.cos(p.a+t*.08)*12;
   y=p.y*(h+100)-50+skyY*b*55+Math.sin(p.a+t*.08)*12;
   ink.globalAlpha=(.3+.67*b)*(.75+.25*Math.cos(p.a+t*p.r*3));
  }
  const size=.58+1.32*b*b;
  ink.fillRect(x,y,size,i>=2440?size:size*2.1);
  if(i>2440&&b>.973){ink.fillRect(x-3,y+.38,8,1);ink.fillRect(x+.38,y-3,1,8)}
 }
 ink.globalAlpha=1;
 lightSky(ink,w,h,t)
}
function scrollScene(y,dt){
 if(dirty||lastY!==y)updateScroll(y);
 if(visibleSky&&(!paused||dirty))drawSky(clock,dt);
}
