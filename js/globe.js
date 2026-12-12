'use strict';
// A point globe with raised great-circle arcs. All positions share the same rotation.
function createGlobe(canvas,software=false){
 const {sin,cos,PI:pi,abs,min,max,hypot}=Math,rad=pi/180,TAU=2*pi;
 const add=(u,v)=>u.map((k,i)=>k+v[i]),sub=(u,v)=>u.map((k,i)=>k-v[i]);
 const mult=(u,s)=>u.map(x=>x*s),unit=u=>mult(u,1/(hypot(...u)||1));
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 const mix=(u,v,t)=>add(mult(u,1-t),mult(v,t));
 function matrix(a,b,c){
  const A=sin(a),B=cos(a),D=sin(b),E=cos(b),G=sin(c),H=cos(c);
  return [H*E-G*A*D,G*E+H*A*D,-B*D,-G*B,H*B,A,H*D+G*A*E,G*D-H*A*E,B*E]
 }
 const gl=!software&&canvas.getContext('webgl',{antialias:true,alpha:true,depth:true,powerPreference:'low-power'});
 const geo=(lat,lon,r=1)=>[r*cos(lat*rad)*sin(lon*rad),r*sin(lat*rad),r*cos(lat*rad)*cos(lon*rad)];
 const radius=.731,hubRadius=radius+.008,segments=54;
 const dots=[];
 for(const [lat,n,...runs] of globeLand){
  for(let k=0;k<runs.length;k+=2)for(let lon=runs[k];lon<runs[k+1];lon++)dots.push(geo(lat,360*(lon+.5)/n-180,radius+.001))
 }
 // Illustrative routes. The first vertex is Seoul.
 const hubs=[[37.57,126.98],[35.68,139.69],[1.29,103.85],[22.28,114.16],[31.23,121.47],[13.76,100.5],[14.6,120.98],
 [-33.87,151.21],[19.08,72.88],[25.2,55.27],[50.11,8.68],[51.5,-.12],[60.17,24.94],
 [37.77,-122.42],[47.6,-122.33],[40.71,-74.01],[21.3,-157.86],[-36.85,174.76],[34.06,-118.24],
 [-23.55,-46.63],[-33.92,18.42],[-1.29,36.82],[41.01,28.98],[43.24,76.94],[47.92,106.92],
 [64.15,-21.94],[-6.2,106.85],[28.61,77.21],[-31.95,115.86],[55.75,37.62]].map(([a,b])=>geo(a,b,hubRadius));
 const links=[[0,1],[0,2],[0,7],[0,12],[0,13],[0,23],[0,4],[1,14],[1,6],[1,16],[2,3],[2,5],[2,7],[2,8],[2,26],[2,28],[3,4],[4,24],[5,27],[6,17],[7,17],[7,28],[8,9],[8,27],[9,10],[9,21],[10,11],[10,12],[10,22],[11,15],[11,25],[12,29],[13,14],[13,18],[13,15],[13,16],[14,15],[15,19],[15,25],[16,17],[18,19],[19,20],[20,21],[21,22],[22,29],[22,23],[23,24],[24,29],[27,23]];
 const routes=links.map(([i,j],k)=>{
  const from=hubs[i],to=hubs[j],angle=Math.acos(limit(from.reduce((n,x,a)=>n+x*to[a],0)/(hubRadius*hubRadius),-1,1));
  const high=min(.213,.018+angle*(.123+.032*cos(k*33)));
  return Array.from({length:segments+1},(_,i)=>{
   const p=i/segments;
   return mult(unit(add(mult(from,sin((1-p)*angle)),mult(to,sin(p*angle)))),hubRadius+sin(pi*p)*high)
  })
 });

 // The points and their bright trails use the same timing on both renderers.
 function progress(i,time,pulse){
  const phase=(i*.619%1)*.92;
  if(pulse>=0&&pulse<1.5)return pulse*(.9+.24*phase)-.19*phase;
  return ((time*(.205+.145*(.33*i%1))+phase)%1)*1.75-.33
 }
 function position(line,u){
  const q=u*segments,j=Math.floor(q);
  return mix(line[j],line[j+1],q-j)
 }
 function program(){
  // Vertices hold a position and three parameters: layer, size or progress, route index.
  const indices=[],vertices=[];
  function grid(U,V,fn){
   const base=vertices.length/6;
   for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){
    fn(i/U,j/V,i,j);
    if(i===U||j===V)continue;
    const a=base+i*(V+1)+j,b=a+V+1;
    indices.push(a,b,a+1,b,b+1,a+1)
   }
  }
  grid(112,70,(u,v)=>vertices.push(...geo(v*180-90,u*360,radius),0,0,0));
  const sphereCount=indices.length;
  routes.forEach((line,k)=>{
   const width=k<7?.00235:.00155;
   let axis,second;
   grid(segments,6,(u,a,i,j)=>{
    if(!j){
     const tangent=unit(sub(line[min(i+1,segments)],line[max(i-1,0)]));
     const ref=axis?cross(axis,tangent):(abs(tangent[1])<.9?[0,1,0]:[1,0,0]);
     axis=unit(cross(tangent,ref));
     second=cross(tangent,axis)
    }
    const normal=add(mult(axis,cos(TAU*a)),mult(second,sin(TAU*a)));
    vertices.push(...add(line[i],mult(normal,width)),3,u,k)
   })
  });
  const landStart=vertices.length/6;
  for(const p of dots)vertices.push(...p,1,0,0);
  hubs.forEach((p,i)=>vertices.push(...p,2,i===0?1:.58+.13*cos(i*36),0));
  const gpu=gl.createProgram();
  function shader(type,src){
   const s=gl.createShader(type);
   gl.shaderSource(s,src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(gpu,s);gl.deleteShader(s)
  }

  shader(gl.VERTEX_SHADER,`
   attribute vec3 p,info;
   uniform mat3 rot;
   uniform float screen;
   varying vec3 world,surface,props;
   void main(){
    world=rot*p;surface=p;props=info;
    float zoom=1.-.166*world.z;
    gl_Position=vec4(world.xy,-world.z*.61,zoom);
    float size=info.x==1.?(.00385+.0006*world.z/.732):.060*info.y;
    gl_PointSize=max(1.,size*screen/zoom);
    if((info.x==1.||info.x==2.)&&world.z<.09)gl_Position.xy=vec2(5.);
   }`);
  shader(gl.FRAGMENT_SHADER,`
   precision highp float;
   varying vec3 world,surface,props;
   uniform float tm,signal;
   const float PI=3.14159265359;
   float band(float v,float a,float b){return 1.-smoothstep(a,b,abs(v));}
   float streak(float v,float width){return exp(-abs(v)/width);}
   void main(){
    vec3 eye=normalize(vec3(0.,0.,6.02)-world);
    vec3 N=normalize(world);
    float facing=dot(N,eye);
    float rim=1.-max(0.,abs(facing));
    float m=props.x,u=props.y,v=props.z;
    float k=0.,alpha=1.;
    if(m>3.5){
     float d=length(gl_PointCoord-.5);
     k=1.;
     alpha=band(d,.068,.13)+.88*streak(d,.14)*(1.-smoothstep(.3,.5,d));
    }else if(m<.5){
     vec3 P=normalize(surface);
     float lon=atan(P.x,P.z),lat=asin(clamp(P.y,-1.,1.));
     vec2 line=abs(fract(vec2(lon,lat)*12./PI+.5)-.5);
     float mesh=band(min(line.x,line.y),.0001,.012);
     k=.026+.053*(1.+N.y)+.25*pow(rim,2.)+.52*pow(rim,18.)+.088*mesh*(1.-rim);
     k+=.09*pow(max(0.,dot(N,normalize(vec3(-.7,.64,.3)))),3.);
     if(signal>=0.)k+=.53*band(distance(P,normalize(vec3(.63,.61,-.48)))-signal*1.27,.005,.076);
    }else if(m<1.5){
     float d=length(gl_PointCoord-.5);
     k=.68+.23*N.y+.32*N.z;
     alpha=band(d,.225,.5)*smoothstep(-.05,.24,facing);
    }else if(m<2.5){
     float d=length(gl_PointCoord-.5);
     k=1.;
     alpha=band(d,.16,.205)+.58*streak(d,.24)+.46*band(d-.36,.008,.033);
    }else if(m<3.5){
     float off=fract(v*.619)*.92;
     float sweep=fract(tm*(.205+.145*fract(.33*v))+off)*1.75-.33;
     if(signal>=0.&&signal<1.5)sweep=signal*(.9+.24*off)-.19*off;
     float glow=band(sweep-u,.004,.024)+.8*streak(sweep-u,.085)*step(u,sweep);
     k=.84+.17*glow;
     alpha=(.39+.34*max(0.,world.z)+glow)*(.85+.3*step(v,6.5));
    }
    float grain=fract(sin(dot(mod(gl_FragCoord.xy,vec2(351.,233.)),vec2(12.9898,78.233)))*43758.5453)-.5;
    k=pow(max(k,.001),.88)+grain*.034;
    gl_FragColor=vec4(vec3(k),clamp(alpha,0.,1.));
   }`);
  gl.linkProgram(gpu);
  if(!gl.getProgramParameter(gpu,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(gpu));
  gl.useProgram(gpu);
  const attrs=['p','info'].map(name=>gl.getAttribLocation(gpu,name));
  const [rot,tm,screen,signal]=['rot','tm','screen','signal'].map(k=>gl.getUniformLocation(gpu,k));
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const fixed=gl.createBuffer(),moving=gl.createBuffer();
  const particles=new Float32Array(routes.length*6);
  const pathCount=indices.length-sphereCount;
  gl.bindBuffer(gl.ARRAY_BUFFER,fixed);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,moving);
  gl.bufferData(gl.ARRAY_BUFFER,particles.byteLength,gl.DYNAMIC_DRAW);
  attrs.forEach(a=>gl.enableVertexAttribArray(a));
  function bind(buffer){
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   attrs.forEach((a,i)=>gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12))
  }
  return (rotation,time,pulse)=>{
   gl.viewport(0,0,canvas.width,canvas.height);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniformMatrix3fv(rot,false,rotation);gl.uniform1f(tm,time);
   gl.uniform1f(screen,canvas.width);gl.uniform1f(signal,pulse);
   bind(fixed);
   gl.drawElements(gl.TRIANGLES,sphereCount,gl.UNSIGNED_SHORT,0);
   gl.depthMask(false);
   gl.drawArrays(gl.POINTS,landStart,dots.length);
   gl.depthMask(true);
   gl.drawElements(gl.TRIANGLES,pathCount,gl.UNSIGNED_SHORT,sphereCount*2);
   gl.depthMask(false);
   gl.drawArrays(gl.POINTS,landStart+dots.length,hubs.length);
   let offset=0;
   for(let i=0;i<routes.length;i++){
    const u=progress(i,time,pulse);
    if(u<0||u>=1)continue;
    particles.set(position(routes[i],u),offset);
    particles[offset+3]=4;
    particles[offset+4]=pulse>=0&&pulse<1.5?.94:.58;
    offset+=6
   }
   bind(moving);
   gl.bufferSubData(gl.ARRAY_BUFFER,0,particles);
   gl.drawArrays(gl.POINTS,0,offset/6);
   gl.depthMask(true)
  }
 }

 // Canvas fallback for devices with WebGL disabled. Occlude routes behind the sphere.
 function basic(){
  const c=canvas.getContext('2d');
  const disk=(x,y,r,color)=>{
   c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()
  };
  return (r,time,pulse)=>{
   const scale=canvas.width/2;
   c.setTransform(scale,0,0,-scale,scale,scale);c.clearRect(-1,-1,2,2);
   const grad=c.createRadialGradient(0,0,.02,0,0,.737);
   grad.addColorStop(0,'#171717');grad.addColorStop(.88,'#232323');grad.addColorStop(1,'#9f9f9f');
   disk(0,0,.737,grad);
   let x,y;
   function visible(p){
    const z=r[2]*p[0]+r[5]*p[1]+r[8]*p[2],k=1/(1-.166*z);
    x=(r[0]*p[0]+r[3]*p[1]+r[6]*p[2])*k;
    y=(r[1]*p[0]+r[4]*p[1]+r[7]*p[2])*k;
    return z>.09||x*x+y*y>.737*.737
   }
   c.fillStyle='#ddd';
   for(const p of dots)if(visible(p))c.fillRect(x-.003,y-.003,.006,.006);
   routes.forEach((line,i)=>{
    c.beginPath();let join=false;
    for(const p of line){
     if(!visible(p)){join=false;continue}
     if(join)c.lineTo(x,y);else c.moveTo(x,y);
     join=true
    }
    c.lineWidth=i<7?.005:.003;c.strokeStyle='#bbbbbb99';c.stroke();
    const u=progress(i,time,pulse);
    if(u>=0&&u<1&&visible(position(line,u)))disk(x,y,pulse>=0?.014:.009,'white')
   });
   for(const p of hubs)if(visible(p)){
    disk(x,y,.026,'#ffffff55');disk(x,y,.013,'white')
   }
  }
 }
 const draw=gl?program():basic();
 return (time,turn,tilt,scroll,pulse,spinTime=time)=>{
  const pitch=tilt+1.1*scroll+.4+.042*cos(spinTime*.23);
  const yaw=turn+1.92*scroll-1.855+.7*sin(.131*spinTime);
  draw(matrix(pitch,yaw,-.17+scroll*.92),time,pulse)
 }
}
