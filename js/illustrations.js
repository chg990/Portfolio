'use strict';
// 표지로 바로 들어온 경우에만 인사를 재생합니다.
(function welcome(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduce.matches||!Element.prototype.animate||!['','#start','#hero'].includes(location.hash)||
    performance.getEntriesByType('navigation')[0]?.type==='back_forward')return;

 const words=[
  ['ko','안녕하세요'],['ja','こんにちは'],['fr','Bonjour'],['ru','Привет'],
  ['zh','大家好'],['es','Hola'],['en','Hello']
 ];
 const rise=750,hold=700,fade=350;
 const panel=document.createElement('button');
 panel.id='welcome';
 panel.type='button';
 panel.setAttribute('aria-label','인사말 건너뛰기');
 const label=document.createElement('span');
 label.setAttribute('aria-hidden','true');
 panel.append(label);
 let animation;

 const events=new AbortController();
 const options={passive:true,signal:events.signal};
 const fallback=setTimeout(finish,words.length*(rise+hold+fade)+2500);
 function finish(){
  clearTimeout(fallback);
  events.abort();
  panel.remove();
 }
 // 마지막 인사가 사라지는 동안 표지의 이름과 지구본을 함께 드러냅니다.
 function reveal(skip){
  if(!panel.isConnected||panel.classList.contains('leaving'))return;
  panel.classList.add('leaving');
  if(skip)animation?.pause();
  const duration=skip?165:fade;
  panel.animate([{opacity:1},{opacity:0}],{duration,easing:'ease-out',fill:'forwards'}).onfinish=finish;
  label.animate([{translate:'0 0'},{translate:'0 -.25em',opacity:0}],
   {duration:duration*.8,easing:'ease-in-out',fill:'forwards'});
 }
 const skip=()=>reveal(true);
 panel.addEventListener('click',skip,options);
 for(const event of ['wheel','scroll','keydown'])window.addEventListener(event,skip,options);
 for(const event of ['pagehide','hashchange'])window.addEventListener(event,finish,options);
 reduce.addEventListener('change',finish,options);
 document.body.append(panel);

 // 앞 인사가 완전히 사라진 다음에 같은 자리에서 다음 인사를 시작합니다.
 function show(i){
  if(!panel.isConnected||panel.classList.contains('leaving'))return;
  const [lang,word]=words[i];
  const last=i===words.length-1;
  const duration=rise+hold+(last?0:fade);
  label.lang=lang;
  label.textContent=word;
  const frames=[
   {opacity:0,transform:'translateY(.55em)',easing:'cubic-bezier(.25,.46,.24,1)'},
   {opacity:1,transform:'none',offset:rise/duration},
   {opacity:1,transform:'none',offset:(rise+hold)/duration,easing:'ease-in-out'}
  ];
  if(!last)frames.push({opacity:0,transform:'translateY(-.14em)'});
  animation=label.animate(frames,{duration,fill:'forwards'});
  animation.onfinish=()=>last?reveal(false):show(i+1);
 }

 // 글꼴이 늦게 도착해도 첫 화면을 오래 가리지 않습니다.
 const fonts=Promise.all([document.fonts.load('800 1em MonoSans','안녕하세요'),document.fonts.load('800 1em WelcomeJP','こんにちは')]);
 Promise.race([fonts,new Promise(resolve=>setTimeout(resolve,250))]).catch(()=>{}).then(()=>show(0));
})();

// Original line studies for milestones. Every point is drawn in SVG coordinates.
function lineStudy(key){
 const r=x=>Math.round(x*10)/10;
 const shape=(d,cls='')=>'<path class="'+cls+'" d="'+d+'"/>';
 const circ=(x,y,rad,cls='')=>'<circle class="'+cls+'" cx="'+r(x)+'" cy="'+r(y)+'" r="'+rad+'"/>';
 const path=(points,cls='')=>shape(points.map(([x,y],i)=>(i?'L':'M')+r(x)+' '+r(y)).join(''),cls);
 const multi=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const {sin,cos,PI}=Math;
 function range(fn,n=100){return Array.from({length:n+1},(_,i)=>fn(i/n))}
 let art='';
 if(key==='campus'){
  // A branching series of flights of stairs.
  const step=(x,y,i,a)=>{
   const u=x+6*i*a,v=y-6*i;
   return path([[u,v],[u+77,v+24],[u+77,v+31],[u,v+7],[u,v],[u+6*a,v-2],[u+77+6*a,v+22],[u+77,v+24]],'solid')
  };
  art=circ(262,82,48,'faint')+multi(9,i=>circ(262,82,44-i*4,'soft'));
  art+=multi(3,k=>multi(17,i=>step([121,217,121][k],[328,232,136][k],i,k===1?-1:1)));
  art+=shape('M90 332H375M124 332V87 M390 159H75','fine')
 }
 if(key==='service'){
  art=circ(212,110,5,'white')+multi(13,i=>circ(212,110,15+i*8,'pulse'))+path([[212,110],[212,240]]);
  art+=multi(34,i=>path(range(u=>{
   const x=420*u,hump=(center,w)=>Math.exp(-Math.pow((x-center)/w,2));
   const y=224+i*3.4-46*hump(210+i,53)-37*hump(100-i*1.55,55)+13*sin(x*.04+i*.113)+7*sin(x*.08+i*.07);
   return [x,y]
  })).replace('/>',' fill="#090909"/>'));
 }
 if(key==='classroom'){
  art='<rect x="166" y="136" width="88" height="88" rx="6"/><rect x="178" y="148" width="64" height="64" rx="2"/>';
  const circuits=multi(9,i=>{
   let a=178+i*8,b=103-Math.abs(i-4)*4,dx=(i-4)*15,y=34+((i*19)%29);
   return path([[a,136],[a,b],[a+dx,b-Math.abs(dx)*.68],[a+dx,y]])+circ(a+dx,y,2.7,'white')
  });
  art+=multi(4,k=>'<g transform="rotate('+(90*k)+' 210 180)">'+circuits+'</g>');
  art+=multi(5,i=>multi(5,j=>circ(190+10*i,160+10*j,1.7,(i+j)%3?'soft':'white')))
 }
 if(key==='research'){
  art=multi(3,t=>{
   const ring=multi(14,k=>path(range(u=>[210+(153-k*1.3)*cos(u*PI*2),180+(42+k*3.2)*sin(u*PI*2)]),'orbit'));
   return '<g transform="rotate('+(t*60+17)+' 210 180)">'+ring+circ(363,180,6,'white')+'</g>'
  })+circ(210,180,11,'white')
 }
 if(key==='robot'){
  // A two-link arm. The jaws stay vertical as the elbow and wrist move.
  const bearing=size=>circ(0,0,size,'solid')+circ(0,0,size*.76,'joint')+circ(0,0,size*.31,'white');
  const bar=(length,width)=>path([[0,-width],[length,-width+5],[length,width-5],[0,width],[0,-width]],'solid')+
   path([[15,7],[length-18,5],[length-18,-5],[15,-7],[15,7]])+
   multi(5,i=>shape('M'+(length/2-15+i*6)+' -5l-4 10','soft'));
  const station=x=>circ(x,315,3,'white');
  art=shape('M20 315H404M55 34V318M387 34V318M35 62H396M222 32V300M333 32V300','fine')+
   multi(5,i=>circ(91,263,136+30*i,'soft'))+
   station(204)+station(356)+
   shape('M204 296V206Q204 158 280 158Q356 158 356 206V296','fine')+
   '<g class="landing">'+shape('M-31 -12V0H31V-12M-23 -5H23')+shape('M0 -8V-188','fine')+'</g>'+
   shape('M37 315V298L59 288L68 255H114L123 288L145 298V315ZM56 290H126M37 299H145','solid')+
   '<g class="crate">'+shape('M-23 -21h46v42h-46zM-23 -14h46','solid')+
   shape('M-11 -4Q0 -12 11 -4L0 14ZM-10 -2Q0 -9 10 -2')+circ(-3,0,1.25,'white')+circ(3,2,1.25,'white')+circ(0,7,1,'white')+'</g>'+
   '<g class="upper">'+bar(162,23)+'</g><g class="fore">'+bar(149,20)+'</g>'+
   '<g transform="translate(91 263)">'+bearing(28)+'</g><g class="hinge">'+bearing(26)+'</g>'+
   '<g class="hand">'+shape('M-11 5V25H11V5M-30 25h60v8h-60z','solid')+
   '<g class="leftJaw">'+shape('M-23 33v35h-6V33z','solid')+'</g>'+
   '<g class="rightJaw">'+shape('M23 33v35h6V33z','solid')+'</g>'+bearing(18)+'</g>'
 }
 const guides=multi(4,i=>{let x=i%2?394:26,y=i>=2?338:22;return shape('M'+(x-5)+' '+y+'h10m-5-5v10','guide')});
 return '<svg class="study '+key+'" viewBox="0 0 420 360" fill="none" aria-hidden="true">'+guides+'<g class="drawing">'+art+'</g></svg>'
}
function mapMarkup(){
 return '<div class="noise"><canvas width="'+grid.w+'" height="'+grid.h+'" role="img" aria-label="광주 소음 취약지도. 밝은 곳일수록 소음에 더 취약합니다."></canvas>'+
 grid.sites.map(p=>'<span style="left:'+((p.x+.5)*100/grid.w)+'%;top:'+((p.y+.5)*100/grid.h)+'%">'+p.name+'</span>').join('')+'</div>'
}
let rawGrid;
function paintNoise(map,mode){
 rawGrid??=atob(grid.cells);
 const ctx=map.getContext('2d'),d=ctx.createImageData(grid.w,grid.h);
 const levels=[0,45,66,95,134,180,220,255];
 for(let i=0;i<rawGrid.length;i++){
  let c=levels[(rawGrid.charCodeAt(i)>>(mode*4))&15];
  if(c){const j=4*i;d.data[j]=d.data[j+1]=d.data[j+2]=c;d.data[j+3]=255}
 }
 ctx.putImageData(d,0,0);
}
