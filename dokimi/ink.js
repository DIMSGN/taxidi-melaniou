// Μελάνι στο νερό: ο επισκέπτης γράφει, το μελάνι κυλά στη βάρκα και ξαναγράφεται στο πανί.
// Δύο στρώματα: η γραμμή του χεριού, που μένει ευανάγνωστη, και ο καπνός της, που είναι προσομοίωση ρευστού (WebGL2).
(()=>{
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const H=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;`;
const FS={
adv:H+`uniform sampler2D q,u;uniform vec2 sz;uniform float dt,k;void main(){o=texture(q,v-dt*texture(u,v).xy/sz)*k;}`,
force:H+`uniform sampler2D q,d;uniform vec2 sz,px,hull;uniform float dt,pull,t;
float w(vec2 x){return texture(q,x+vec2(px.x,0)).y-texture(q,x-vec2(px.x,0)).y-texture(q,x+vec2(0,px.y)).x+texture(q,x-vec2(0,px.y)).x;}
void main(){vec2 u=texture(q,v).xy;float c=w(v);
vec2 g=vec2(abs(w(v+vec2(px.x,0)))-abs(w(v-vec2(px.x,0))),abs(w(v+vec2(0,px.y)))-abs(w(v-vec2(0,px.y))));g/=length(g)+1.;
u+=dt*1.6*vec2(g.y,-g.x)*c;vec3 m=texture(d,v).rgb;float s=min(m.r+m.g+m.b,1.6);u.y+=dt*46.*s*(1.-pull);
vec2 x=v*sz;u+=dt*5.*vec2(sin(x.y*.021+t*.5),cos(x.x*.017-t*.4));
vec2 h=hull-x;float l=length(h);u+=pull*dt*h/(l+30.)*900.;u*=1.-dt*(.55+pull*1.2);
float edge=smoothstep(0.,.03,v.x)*smoothstep(1.,.97,v.x)*smoothstep(1.,.96,v.y);o=vec4(u*edge,0,1);}`,
div:H+`uniform sampler2D q;uniform vec2 px;void main(){o=vec4(.5*(texture(q,v+vec2(px.x,0)).x-texture(q,v-vec2(px.x,0)).x+texture(q,v+vec2(0,px.y)).y-texture(q,v-vec2(0,px.y)).y));}`,
prs:H+`uniform sampler2D q,d;uniform vec2 px;void main(){o=vec4((texture(q,v+vec2(px.x,0)).x+texture(q,v-vec2(px.x,0)).x+texture(q,v+vec2(0,px.y)).x+texture(q,v-vec2(0,px.y)).x-texture(d,v).x)*.25);}`,
grd:H+`uniform sampler2D q,d;uniform vec2 px;void main(){vec2 u=texture(q,v).xy-.5*vec2(texture(d,v+vec2(px.x,0)).x-texture(d,v-vec2(px.x,0)).x,texture(d,v+vec2(0,px.y)).x-texture(d,v-vec2(0,px.y)).x);o=vec4(u,0,1);}`,
sink:H+`uniform sampler2D q,u;uniform vec2 sz,hull;uniform float dt,m,pull,top;void main(){vec2 x=v*sz;float k=m*(1.-pull*exp(-pow(length(x-hull)/26.,2.))*.35)*mix(.6,1.,smoothstep(top-6.,top+4.,x.y));o=texture(q,v-dt*texture(u,v).xy/sz)*k;}`,
out:H+`uniform sampler2D d,c;uniform vec2 sz,cp;uniform float top,t;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y)*2.-1.;}
vec3 pig(vec3 m){float s=m.r+m.g+m.b+1e-4;return(m.r*vec3(.30,.38,.90)+m.g*vec3(.90,.43,.35)+m.b*vec3(.80,.60,.32))/s;}
void main(){vec2 u=vec2(v.x,1.-v.y),e=1.6/sz;
vec3 m=texture(d,u).rgb;float s=m.r+m.g+m.b;
vec2 g=vec2(dot(texture(d,u+vec2(e.x,0)).rgb-texture(d,u-vec2(e.x,0)).rgb,vec3(1)),dot(texture(d,u+vec2(0,e.y)).rgb-texture(d,u-vec2(0,e.y)).rgb,vec3(1)));
vec3 li=normalize(vec3(-.45,-.62,.62));float L=clamp(dot(normalize(vec3(-g*2.2,.8)),li),0.,1.),rim=min(1.,length(g)*2.4);
float a=(1.-exp(-s*2.1))*smoothstep(.004,.07,s);
vec3 col=pig(m)*(.50+.62*L+.30*rim);
// η γραμμή: το περίγραμμά της τρέμει λίγο και μέσα της έχει νήματα, όπως το μελάνι του φιλμ
vec2 x=u*sz;vec2 j=vec2(n2(x*.035+t*.22),n2(x*.035+9.-t*.18))*2.2;vec4 k=texture(c,u+j/sz);float h=k.a;
vec2 y=1.4*cp;vec2 q=vec2(texture(c,u+j/sz+vec2(y.x,0)).a-texture(c,u+j/sz-vec2(y.x,0)).a,texture(c,u+j/sz+vec2(0,y.y)).a-texture(c,u+j/sz-vec2(0,y.y)).a);
float L2=clamp(dot(normalize(vec3(-q*.8,.8)),li),0.,1.),fb=n2(x*.045+vec2(t*.12,-t*.3));
float ca=smoothstep(.0,.75,h)*(.84+.14*fb);vec3 cc=pig(k.rgb)*(.52+.50*L2+.10*fb)*(1.+.16*(1.-smoothstep(.2,.9,h)));
vec3 z=mix(col*a,cc,ca);float A=a+(1.-a)*ca;
float w=smoothstep(top-5.,top+5.,u.y*sz.y);o=vec4(z,A)*w;}`};
const SV=`#version 300 es
in vec2 p;in vec4 A;in vec3 B;uniform vec2 sz;out vec2 x;flat out vec4 a;void main(){x=p*2.6;a=A;gl_Position=vec4((B.xy+x*B.z)/sz*2.-1.,0,1);}`,SF=`#version 300 es
precision highp float;in vec2 x;flat in vec4 a;out vec4 o;void main(){o=a*exp(-dot(x,x));}`;
const CV=`#version 300 es
in vec2 p;in vec4 A,B;in vec2 C;uniform vec2 sz;out vec2 x;flat out vec4 a,b;flat out vec2 c;
void main(){vec2 d=B.xy-A.xy;float l=length(d);d=l>1e-3?d/l:vec2(1,0);float r=max(A.z,B.z)+1.5;vec2 n=vec2(-d.y,d.x);
x=(p.x<0.?A.xy-d*r:B.xy+d*r)+n*p.y*r;a=A;b=B;c=C;gl_Position=vec4(x/sz*2.-1.,0,1);}`;
const CF=`#version 300 es
precision highp float;in vec2 x;flat in vec4 a,b;flat in vec2 c;out vec4 o;
void main(){vec2 d=b.xy-a.xy;float t=clamp(dot(x-a.xy,d)/(dot(d,d)+1e-4),0.,1.),r=max(mix(a.z,b.z,t),.35),q=length(x-a.xy-d*t)/(r+.6);if(q>=1.)discard;
float h=(1.-q*q)*min(1.,r/.9),u=mix(a.w,b.w,t);vec3 m=vec3(1.-smoothstep(.28,.72,u),smoothstep(.28,.72,u),0);m.b=c.x*.6;o=vec4(m*h,h);}`;

window.InkWater=function(cv,geo){
 const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
 if(!gl||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
 const prog=(a,b)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,a));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,b));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
 const P={};let core,spl;try{for(const k in FS)P[k]=prog(VS,FS[k]);core=prog(CV,CF);spl=prog(SV,SF)}catch(e){console.warn(e);return null}
 const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const va=gl.createVertexArray(),vb=gl.createVertexArray(),ib=gl.createBuffer(),vs=gl.createVertexArray(),sb=gl.createBuffer();
 for(const v of[va,vb,vs]){gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
 gl.bindVertexArray(vb); gl.bindBuffer(gl.ARRAY_BUFFER,ib);[['A',4,0],['B',4,16],['C',2,32]].forEach(([n,c,o])=>{const l=gl.getAttribLocation(core.p,n);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,40,o);gl.vertexAttribDivisor(l,1)});
 gl.bindVertexArray(vs);gl.bindBuffer(gl.ARRAY_BUFFER,sb);[['A',4,0],['B',3,16]].forEach(([n,c,o])=>{const l=gl.getAttribLocation(spl.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,28,o);gl.vertexAttribDivisor(l,1)});
 const tex=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
  for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w,h}};
 const pair=(w,h)=>({a:tex(w,h),b:tex(w,h),swap(){const x=this.a;this.a=this.b;this.b=x}});
 let W,Hh,vel,dye,prs,dv,ct,G,Q=1,ft=0,fn=0;
 const free=x=>{if(!x)return;for(const q of x.a?[x.a,x.b]:[x]){gl.deleteTexture(q.t);gl.deleteFramebuffer(q.f)}};
 function size(){
  G=geo();const w=G.w,h=G.h;if(w===W&&h===Hh)return;
  // Όταν αλλάζει το παράθυρο, οι γραμμές μένουν στην ίδια θέση ως προς τη βάρκα.
  if(size.g&&S.length){const o=size.g,k=G.img/o.img;for(const s of S)for(const q of s.p){q.x=G.hx+(q.x-o.hx)*k;q.y=G.hy+(q.y-o.hy)*k}}
  size.g=G;W=w;Hh=h;const d=Math.min(devicePixelRatio||1,2,Math.sqrt(3.6e6/(w*h)))*Q;cv.width=Math.round(w*d);cv.height=Math.round(h*d);
  [vel,dye,prs,dv,ct].forEach(free);const n=Math.sqrt(38000/(w*h)),m=Math.min(1,Math.sqrt(6e5*Q/(w*h)));
  vel=pair(Math.round(w*n),Math.round(h*n));prs=pair(vel.a.w,vel.a.h);dv=tex(vel.a.w,vel.a.h);dye=pair(Math.round(w*m),Math.round(h*m));ct=tex(cv.width,cv.height)}
 function run(k,dst,un){const{p,u}=P[k];gl.useProgram(p);let i=0;for(const n in un){const x=un[n];if(x&&x.t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform1i(u[n],i++)}else if(typeof x==='number')gl.uniform1f(u[n],x);else gl['uniform'+x.length+'fv'](u[n],x)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:cv.width,dst?dst.h:cv.height);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 const Qd=[],Qv=[],splat=(f,x,y,r,a)=>(f===vel?Qv:Qd).push(...a,x,y,r);
 const flush=(f,Q)=>{if(!Q.length)return;gl.useProgram(spl.p);gl.uniform2f(spl.u.sz,W,Hh);gl.bindFramebuffer(gl.FRAMEBUFFER,f.a.f);gl.viewport(0,0,f.a.w,f.a.h);gl.bindVertexArray(vs);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(Q),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,Q.length/7);gl.disable(gl.BLEND);gl.bindVertexArray(va);Q.length=0};
 const S=[];let cur=null,pull=0,leave=null,raf=0,last=0,T=0,dead=false,quiet=0;
 const rad=()=>Math.max(3,Math.min(5.2,G.img*.0031));
 function begin(x,y,demo){cur={p:[],L:0,demo,seed:Math.random()*9,at:T};S.push(cur);add(x,y);return cur}
 function add(x,y,s=cur){if(!s)return;y=Math.max(y,G.top+8);const q=s.p[s.p.length-1];
  if(q){const d=Math.hypot(x-q.x,y-q.y);if(d<2.2)return;
   const n=Math.ceil(d/7);for(let i=1;i<=n;i++){const X=q.x+(x-q.x)*i/n,Y=q.y+(y-q.y)*i/n;s.L+=d/n;s.p.push({x:X,y:Y,s:s.L,t:T,a:Math.atan2(-(y-q.y),x-q.x)})}
   s.push=[(x-q.x)*2.2,(y-q.y)*2.2]}
  else s.p.push({x,y,s:0,t:T,a:1})}
 // Η πένα: λεπτά ανεβάσματα, γεμάτα κατεβάσματα, μυτερές άκρες.
 function shape(s){const p=s.p,n=p.length;if(s.n===n&&s.done===s.wd)return;for(let i=0;i<n;i++){const e=s===cur?1e9:s.L-p[i].s;p[i].w=(.5+.5*Math.abs(Math.sin(p[i].a-.49)))*Math.min(1,(p[i].s+5)/22,(e+3)/34)}
  if(s.L<8)p.forEach(q=>q.w=1.25);
  for(let k=0;k<3;k++){let a=p[0].w;for(let i=1;i<n-1;i++){const b=p[i].w;p[i].w=(a+2*b+p[i+1].w)/4;a=b}}
  s.n=n;s.wd=s.done}
 const hue=(s,l)=>.5+.5*Math.sin(l/95+s.seed);
 const wob=(q,s)=>{const a=q.x*.011+T*.55+s.seed,b=q.y*.013-T*.47;return[Math.sin(a+b*.7)*1.5+Math.sin(q.y*.05+T*.9)*.5,Math.cos(b-a*.6)*1.8]};
 let buf=new Float32Array(40000);
 function lines(){
  let n=0;const R=rad(),put=(x,y,r,u,X,Y,q,U,g)=>{if((n+1)*10>buf.length){const b=new Float32Array(buf.length*2);b.set(buf);buf=b}buf.set([x,y,r,u,X,Y,q,U,g,0],n*10);n++};
  for(const s of S){if(!s.p.length)continue;shape(s);const p=s.p,d=s.d||0,c=s.con;let P0=null;
   for(let i=0;i<p.length;i++){const q=p[i],w=wob(q,s),age=T-q.t;let r=R*q.w*(1+.95*Math.exp(-age*3.2)),x,y;
    if(!d){x=q.x+w[0];y=q.y+w[1]}
    else{let l=q.s-d;if(l>=0){let j=i;while(j>0&&p[j].s>l)j--;const a=p[j],b=p[Math.min(j+1,p.length-1)],k=b.s>a.s?(l-a.s)/(b.s-a.s):0;x=a.x+(b.x-a.x)*k+w[0];y=a.y+(b.y-a.y)*k+w[1]}
     else{const t=-l/c.L;if(t>=1){P0=null;continue}const m=1-t;x=m*m*m*c.x0+3*m*m*t*c.x1+3*m*t*t*c.x2+t*t*t*c.x3+w[0]*m;y=m*m*m*c.y0+3*m*m*t*c.y1+3*m*t*t*c.y2+t*t*t*c.y3+w[1]*m;r*=1-.35*t}}
    const C=[x,y,r,hue(s,q.s)];if(P0)put(...P0,...C,0);else if(p.length===1)put(...C,x+.1,y,r,C[3],0);P0=C}
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,ct.f);gl.viewport(0,0,ct.w,ct.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(n){gl.useProgram(core.p);gl.uniform2f(core.u.sz,W,Hh);gl.bindVertexArray(vb);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,n*10),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.disable(gl.BLEND);gl.bindVertexArray(va)}
 }
 const pigm=(u,a)=>{const k=Math.min(1,Math.max(0,(u-.28)/.44));return[a*(1-k),a*k,a*.05,0]};
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 function connect(s){const a=s.p[0],b=s.p[Math.min(6,s.p.length-1)],hx=G.hx+(s.seed-4.5)*G.img*.0035,dx=hx-a.x,dy=G.hy-a.y,l=Math.hypot(dx,dy);
  s.con={x0:a.x,y0:a.y,x1:a.x+(a.x-b.x)*1.2+dx*.18,y1:a.y+(a.y-b.y)*1.2+Math.min(60,l*.2),x2:hx+dx*-.04,y2:G.hy+l*.42,x3:hx,y3:G.hy,L:l*1.22+20};s.con.y1=Math.max(s.con.y1,G.top+14)}
 function pullStroke(s,delay){connect(s);s.go=T+delay;s.dur=Math.min(3.1,1.7+(s.L+s.con.L)/1400);s.L2=s.L+s.con.L}
 function step(now){
  raf=0;if(dead)return;// Αργή συσκευή: λιγότερα pixel για το μελάνι, ώστε να ακολουθεί το χέρι. Το φιλμ δεν επηρεάζεται.
  if(last&&!cv.manual){ft+=now-last;if(++fn===45){if(ft/fn>27&&Q>.4){Q*=.7;W=0;}ft=fn=0}}
  size();const dt=Math.min(.033,last?(now-last)/1e3:.016);last=now;T+=dt;
  gl.bindVertexArray(va);
  const R=rad();
  if(cur&&cur.push&&cur.p.length){const q=cur.p[cur.p.length-1],w=wob(q,cur),[x,y]=cur.push;const m=Math.min(1,90/Math.hypot(x,y));splat(vel,q.x,q.y,R*4.5,[x*m,y*m+6,0,0]);splat(dye,q.x+w[0],q.y+w[1],R*1.1,pigm(hue(cur,q.s),.16));cur.push=null}
  // Κάθε γραμμή βγάζει αργά λίγο καπνό, όπως το μελάνι κάτω από τη βάρκα.
  // Σταθερά σημεία πάνω στη γραμμή, από όπου κρέμονται λεπτά νήματα.
  for(const s of S)if(!s.d&&s.p.length>2){s.em??=[];while(s.em.length*46<s.L-14)s.em.push({l:s.em.length*46+8+Math.random()*30,f:.5+Math.random(),h:Math.random()*6});
   for(const e of s.em){const q=s.p[Math.min(s.p.length-1,Math.round(e.l/s.L*(s.p.length-1)))],w=wob(q,s),age=T-q.t,on=Math.max(0,Math.sin(T*.55*e.f+e.h)+.35)*Math.min(1,age*2)*(.35+.65*Math.exp(-age*.35));if(on<.05)continue;
    splat(dye,q.x+w[0],q.y+w[1]+R*.35,R*.62,pigm(hue(s,q.s),dt*5.5*on));splat(vel,q.x+w[0],q.y+w[1]+R,R*2.6,[Math.sin(T*.8+e.h)*22*dt*8,dt*80*on,0,0])}}
  let busy=0;
  for(let i=S.length-1;i>=0;i--){const s=S[i];if(s.go==null)continue;const t=(T-s.go)/s.dur;if(t<0){busy=1;continue}
   s.d=ease(Math.min(1,t))*s.L2+.001;if(t<1)busy=1;
   // το νήμα που φεύγει τραβά μαζί του νερό και αφήνει λίγο καπνό
   const l=s.d-Math.random()*s.L;if(t<.97&&l>0){const k=Math.min(1,l/s.con.L),m=1-k,c=s.con,x=m*m*m*c.x0+3*m*m*k*c.x1+3*m*k*k*c.x2+k*k*k*c.x3,y=m*m*m*c.y0+3*m*m*k*c.y1+3*m*k*k*c.y2+k*k*k*c.y3;splat(dye,x,y,R*1.5,pigm(hue(s,Math.random()*s.L),.08));splat(vel,x,y,R*6,[(c.x3-x)*.22,(c.y3-y)*.22,0,0])}
   if(t>=1)S.splice(i,1)}
  if(leave){pull=Math.min(1,pull+dt*(busy?.3:1.4));if(!busy){leave.q=(leave.q||0)+dt;if(leave.q>.15&&!leave.c){leave.c=1;leave.cb()}if(leave.q>2){stop();return}}}
  const px=[1/vel.a.w,1/vel.a.h],sz=[W,Hh],hull=[G.hx,G.hy];
  flush(vel,Qv);flush(dye,Qd);
  run('force',vel.b,{q:vel.a,d:dye.a,sz,px,hull,dt,pull,t:T});vel.swap();
  const cs=[W/vel.a.w];run('div',dv,{q:vel.a,px});for(let i=0;i<14;i++){run('prs',prs.b,{q:prs.a,d:dv,px});prs.swap()}run('grd',vel.b,{q:vel.a,d:prs.a,px});vel.swap();
  run('adv',vel.b,{q:vel.a,u:vel.a,sz,dt,k:1});vel.swap();
  run('sink',dye.b,{q:dye.a,u:vel.a,sz,hull,dt,m:1-dt*(.14+pull*.7),pull,top:G.top});dye.swap();
  lines();run('out',null,{d:dye.a,c:ct,sz,cp:[1/ct.w,1/ct.h],top:G.top,t:T});
  if(!cv.manual)go()}
 const go=()=>{if(!raf&&!dead)raf=requestAnimationFrame(step)};
 function stop(){dead=true;cancelAnimationFrame(raf);cv.hidden=true;[vel,dye,prs,dv,ct].forEach(free);gl.getExtension('WEBGL_lose_context')?.loseContext()}
 size();go();
 return{begin,add,end(){if(cur){cur.done=1;const c=cur;cur=null;return c}},strokes:S,pullStroke,
  get cur(){return cur},geo:()=>G,clear(){S.forEach(s=>{if(s.go==null&&s!==cur)pullStroke(s,0)})},
  leave(cb){leave={cb};const u=S.filter(s=>s.go==null);u.forEach((s,i)=>pullStroke(s,Math.min(i*.22,i*1.6/u.length)))},stop,get leaving(){return!!leave},_step:step};
};

// Το πανί στον φάρο. Συντεταγμένες: κομμάτι 560×420 της εικόνας 4K, σε διπλή κλίμακα (1120×840).
window.InkSail=function(cv,strokes){
 const K=1.5,W=1120,H=840;cv.width=W*K;cv.height=H*K;const g=cv.getContext('2d'),b=document.createElement('canvas');b.width=cv.width;b.height=cv.height;const o=b.getContext('2d');
 const sm=document.createElement('canvas');sm.width=W/8;sm.height=H/8;const m=sm.getContext('2d');
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const s of strokes)for(const q of s){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
 const w=Math.max(x1-x0,30),h=Math.max(y1-y0,30),le=y=>590-(y-60)*.879,ri=y=>640+(y-60)*.706;
 let k=3,by=655;for(;k>.05;k*=.97){const t=by-h*k;if(t>150&&w*k<ri(t)-le(t)-86&&h*k<400)break}
 const ty=by-h*k,cx=(le(ty)+ri(ty))/2,F=650,pts=[];let L=0;
 const lw=Math.max(5.5,Math.min(11,13*k));
 strokes.forEach((s,i)=>{let p=null;const n=s.length,len=s[n-1][2];s.forEach(q=>{let x=cx+(q[0]-(x0+x1)/2)*k,y=by-(y1-q[1])*k;
   const f=.35+.65*Math.max(0,Math.min(1,(y-150)/500));y+=x<F?-(F-x)*.24*f+18:-(x-F)*.10*f+18; // το χαρτί γέρνει προς την τσάκιση
   const c=[x,y,lw*(.45+.55*q[3]),q[4]];if(p){L+=Math.hypot(x-p[0],y-p[1]);pts.push([p,c,L])}else if(n===1)pts.push([c,[x+.5,y,c[2],c[3]],L+=4]);p=c});L+=14});
 const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)),col=(u,d)=>{const t=Math.max(0,Math.min(1,(u-.28)/.44));return'rgb('+mix(d?[24,44,112]:[52,84,176],d?[142,48,42]:[206,92,76],t)+')'};
 return function draw(t){
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);if(t<=0)return;const end=L*t;
  o.setTransform(K,0,0,K,0,0);o.clearRect(0,0,W,H);o.lineCap='round';
  const pass=(d,q)=>{for(const[a,c,l]of pts){if(l>end)break;o.strokeStyle=col(a[3],d);o.lineWidth=(a[2]+c[2])/2*q;o.beginPath();o.moveTo(a[0],a[1]);o.lineTo(c[0],c[1]);o.stroke()}};
  pass(1,1);pass(0,.58);
  m.clearRect(0,0,sm.width,sm.height);m.imageSmoothingQuality='high';m.drawImage(b,0,0,sm.width,sm.height);
  g.imageSmoothingQuality='high';g.globalAlpha=.42;g.drawImage(sm,0,0,cv.width,cv.height);g.globalAlpha=.9;g.drawImage(b,0,0);g.globalAlpha=1}
};
})();
