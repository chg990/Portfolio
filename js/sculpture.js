'use strict';
// A swept closed curve. Its transported profile twists under the studio lights.
function sculpture(canvas,software=false){
 const sin=Math.sin,cos=Math.cos,pi=Math.PI,tau=pi*2;
 const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=p=>{let k=1/(Math.hypot(...p)||1);return p.map(v=>v*k)};
 const curve=t=>[2.08*sin(2*t)+1.12*sin(t),2.08*cos(2*t)-1.12*cos(t),1.12*sin(3*t+.18)];
 const gl=!software&&canvas.getContext('webgl',{antialias:true,alpha:true,depth:true,powerPreference:'low-power'});
 const U=gl?352:160,V=gl?112:52;
 const coords=[],normals=[],shadows=[],idx=[],bands=[];
 const axis=(i,j)=>((i+U)%U)*V+(j+V)%V;
 const spine=Array.from({length:U},(_,i)=>curve(tau*i/U));
 for(let i=0;i<U;i++){
  let t=tau*i/U,p=spine[i],T=unit(sub(curve(t+.001),curve(t-.001)));
  const A=unit(cross(T,[0,0,1])),B=cross(T,A);
  const spin=t*1.5+.58*sin(3*t+.6),rx=.76+.12*sin(3*t+1.2)+.055*cos(t),ry=.57+.10*cos(3*t+.65);
  for(let j=0;j<V;j++){
   let a=tau*j/V,theta=a-spin;
   let bulge=1+.078*cos(4*theta+.9*sin(3*t))+.043*sin(3*a-5*t);
   let x=rx*bulge*cos(theta),y=ry*bulge*sin(theta);
   let u=x*cos(spin)-y*sin(spin),v=x*sin(spin)+y*cos(spin);
   coords.push(p.map((s,k)=>s+u*A[k]+v*B[k]));
   const a0=axis(i,j),b=axis(i+1,j),d=axis(i,j+1),c=axis(i+1,j+1);
   idx.push(a0,b,d,d,b,c);if(!gl)bands.push([a0,b,c,d])
  }
 }
 for(let k=0;k<coords.length;k++){
  let i=Math.floor(k/V),j=k%V;
  const along=sub(coords[axis(i+1,j)],coords[axis(i-1,j)]);
  const around=sub(coords[axis(i,j+1)],coords[axis(i,j-1)]);
  const n=unit(cross(around,along));normals.push(n);
  let shade=0;
  for(let m=0;m<U;m+=8){
   let p=spine[m],q=coords[k],a=p[0]-q[0],b=p[1]-q[1],c=p[2]-q[2],dd=a*a+b*b+c*c;
   shade+=Math.max(0,(a*n[0]+b*n[1]+c*n[2]+.36))/(dd*dd+.08)
  }
  shadows.push(Math.max(.11,Math.exp(-shade*11/U*8)))
 }
 function basis(x,y,z){
  const a=sin(x),b=cos(x),d=sin(y),e=cos(y),g=sin(z),h=cos(z);
  return [e*h,e*g,-d, a*d*h-b*g,a*d*g+b*h,a*e, b*d*h+a*g,b*d*g-a*h,b*e]
 }
 function angles(t,dx,dy,s){
  return basis(.3+.18*sin(t*.39)+dy+s*1.4,-.26+.32*sin(t*.30+.6)+dx+s*1.7,.5+t*.107+.08*sin(t*.7)+s*1.5)
 }
 if(!gl){
  // Canvas fallback keeps the same 3D surface and pointer rotation without GPU access.
  const ctx=canvas.getContext('2d');
  return function(t,x,y,s){
   const w=canvas.width,r=angles(t,x,y,s);
   const rot=p=>[0,1,2].map(i=>r[i]*p[0]+r[i+3]*p[1]+r[i+6]*p[2]);
   const pts=coords.map(p=>rot(p));
   ctx.clearRect(0,0,w,w);
   bands.sort((a,b)=>pts[a[0]][2]-pts[b[0]][2]);
   for(let band of bands){
    let [u,v,q]=rot(normals[band[0]]);if(q<-.06)continue;
    let l=Math.abs(v+.3*u+.2*sin(6*u)+.25*q);
    let val=Math.min(255,Math.round(13+shadows[band[0]]*(40+160*l+150*Math.exp(-90*(l-.53)**2)+160*Math.exp(-170*(q-.26)**2))));
    ctx.fillStyle=ctx.strokeStyle='rgb('+val+','+val+','+val+')';ctx.beginPath();
    for(let k of band){const [xx,yy,zz]=pts[k],scale=w*.118/(1-zz*.05);ctx.lineTo(w*.5+xx*scale,w*.5-yy*scale)}
    ctx.closePath();ctx.fill();ctx.stroke()
   }
  }
 }
 const prog=gl.createProgram();
 function shader(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(prog,sh)
 }
 shader(gl.VERTEX_SHADER,`
  attribute vec3 p,n;
  attribute float shade;
  uniform mat3 rot;
  uniform float time;
  varying vec3 normal,world;
  varying float ao;
  void main(){
   vec3 q=p+n*.024*sin(2.2*p.x+time)*cos(p.y*2.3-time*.55);
   world=rot*q; normal=rot*n; ao=shade;
   float w=1.-world.z*.043;
   gl_Position=vec4(world.xy*.242,-world.z*.12,w);
  }`);
 shader(gl.FRAGMENT_SHADER,`
  precision highp float;
  varying vec3 normal,world;
  varying float ao;
  uniform float time;
  float strip(float x,float halfwidth,float blur){return 1.-smoothstep(halfwidth,halfwidth+blur,abs(x));}
  float shine(float x,float width){return exp(-abs(x)/width);}
  void main(){
   vec3 eye=normalize(vec3(0.,0.,23.)-world);
   vec3 N=normalize(normal);
   vec3 R=reflect(-eye,N);
   float rim=1.-max(0.,dot(N,eye));
   float a=R.y+.29*R.x+.09*R.z+.043*world.y+.055*sin(3.*R.x+.4*world.x+time*.45);
   float b=.84*R.x-.31*R.y+.35*R.z+.024*world.x;
   float e=R.z+.16*R.x+.1*world.z;
   float light=.023+.11*pow(.5+.5*R.y,3.);
   light+=.76*smoothstep(.12,.62,a)*(.56+.44*(1.-smoothstep(-.4,1.,b)));
   light+=.45*shine(a-.62,.21)+.45*strip(a-.65,.051,.022);
   light+=.84*strip(a-.12,.024,.014)*smoothstep(-.76,.15,e);
   light+=.31*shine(a-.1,.12)*smoothstep(-.65,.2,e);
   light+=.78*strip(a+.60,.125,.12)*smoothstep(.66,-.68,b);
   light+=.28*shine(a+.82,.21);
   light+=.95*strip(b-.77,.043,.045)*smoothstep(-.8,.7,e);
   light+=.66*shine(b+.79,.105)*smoothstep(.5,-.4,e);
   light*=1.-.87*strip(b+.15,.20,.39)*smoothstep(-.42,.22,a);
   light+=.82*strip(e+.69,.018,.028)*smoothstep(-.4,.4,b);
   light+=.39*shine(e+.83,.065);
   light=mix(light,light*.14+.02,strip(a+.205,.09,.12)*smoothstep(-.75,-.02,e));
   light+=.39*pow(rim,5.)+.55*pow(rim,26.);
   light*=pow(ao,1.23);
   float grain=fract(sin(dot(mod(gl_FragCoord.xy,vec2(351.,233.)),vec2(12.9898,78.233)))*43758.5453)-.5;
   light=pow(max(.001,light),.83)+grain*.043;
   gl_FragColor=vec4(vec3(light),1.);
  }`.replace('smoothstep(.66,-.68,b)','(1.-smoothstep(-.68,.66,b))').replace('smoothstep(.5,-.4,e)','(1.-smoothstep(-.4,.5,e))'));
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 for(const [name,points,count] of [['p',coords.flat(),3],['n',normals.flat(),3],['shade',shadows,1]]){
  let a=gl.getAttribLocation(prog,name);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,count,gl.FLOAT,false,0,0)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
 gl.enable(gl.DEPTH_TEST);
 const rot=gl.getUniformLocation(prog,'rot'),time=gl.getUniformLocation(prog,'time');
 return function(t,x,y,s){
  gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix3fv(rot,false,angles(t,x,y,s));gl.uniform1f(time,t);
  gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)
 }
}
