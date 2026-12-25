// Μελάνι σαν καπνός: προσομοίωση ρευστού στην κάρτα γραφικών (WebGL2).
// Το χέρι αφήνει πολλές λεπτές κλωστές χρώματος μέσα στο νερό, και το ίδιο το νερό τις τραβά, τις διπλώνει και τις ανοίγει σε πέπλα.
// Το χρώμα ζωγραφίζεται στην πλήρη ανάλυση της οθόνης (έως 4K). Το νερό υπολογίζεται σε αραιότερο πλέγμα.
(()=>{
const H=`#version 300 es
precision highp float;precision highp sampler2D;`;
const VS=H+`in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const NB=`vec2 l=v-vec2(tx.x,0),r=v+vec2(tx.x,0),b=v-vec2(0,tx.y),t=v+vec2(0,tx.y);`;
const F={
adv:`in vec2 v;uniform sampler2D u,s,k;uniform vec2 tx,sz;uniform vec4 kb;uniform float dt,ds,top,fd,fm;out vec4 o;void main(){vec2 c=v-dt*texture(u,v).xy*tx;o=ds*texture(s,c);o*=smoothstep(top,top-.012,v.y);
if(fd>0.){vec2 q=(vec2(v.x,1.-v.y)*sz-kb.xy)/kb.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec4 t=texture(k,q);t.rgb*=t.a;o+=min(1.,fd)*max(vec4(0.),t-o)*mix(smoothstep(.42,.08,q.y),1.,fm);}}}`,
curl:`in vec2 v;uniform sampler2D u;uniform vec2 tx;out vec4 o;void main(){${NB}o=vec4(.5*(texture(u,r).y-texture(u,l).y-texture(u,t).x+texture(u,b).x),0,0,1);}`,
// δίνες, βάρος του μελανιού (βυθίζεται αργά) και μια πολύ αργή ανάσα του νερού
vort:`in vec2 v;uniform sampler2D u,c,d;uniform vec2 tx;uniform float cu,dt,g,tm,asp,im;out vec4 o;void main(){${NB}float L=texture(c,l).x,R=texture(c,r).x,B=texture(c,b).x,T=texture(c,t).x,C=texture(c,v).x;
vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=cu*C;f.y*=-1.;vec2 w=texture(u,v).xy+f*dt;vec4 q=texture(d,v);w.y-=g*dt*(im>.5?q.a:min(q.r+q.g+q.b,2.5));
vec2 x=vec2(v.x*asp,v.y);w+=dt*.9*vec2(-sin(x.x*5.3+tm*.21)*sin(x.y*6.1-tm*.17)-.6*cos(x.y*11.+tm*.13),-cos(x.x*5.3+tm*.21)*cos(x.y*6.1-tm*.17)*.87+.6*sin(x.x*9.-tm*.11));
o=vec4(clamp(w,-900.,900.),0,1);}`,
div:`in vec2 v;uniform sampler2D u;uniform vec2 tx;out vec4 o;void main(){${NB}float L=texture(u,l).x,R=texture(u,r).x,B=texture(u,b).y,T=texture(u,t).y;vec2 C=texture(u,v).xy;if(l.x<0.)L=-C.x;if(r.x>1.)R=-C.x;if(t.y>1.)T=-C.y;if(b.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0,0,1);}`,
prs:`in vec2 v;uniform sampler2D u,q;uniform vec2 tx;out vec4 o;void main(){${NB}o=vec4((texture(u,l).x+texture(u,r).x+texture(u,b).x+texture(u,t).x-texture(q,v).x)*.25,0,0,1);}`,
grad:`in vec2 v;uniform sampler2D u,q;uniform vec2 tx;out vec4 o;void main(){${NB}o=vec4(texture(u,v).xy-vec2(texture(q,r).x-texture(q,l).x,texture(q,t).x-texture(q,b).x),0,1);}`,
push:`in vec2 v;uniform sampler2D u;uniform vec2 pt,f;uniform float asp,rr;out vec4 o;void main(){vec2 p=v-pt;p.x*=asp;o=vec4(texture(u,v).xy+exp(-dot(p,p)/rr)*f,0,1);}`,
copy:`in vec2 v;uniform sampler2D u;out vec4 o;void main(){o=texture(u,v);}`,
// εικόνα: διάφανο σαν καπνός εκεί που είναι αραιό, με σώμα και φως από πάνω εκεί που πυκνώνει
show:`in vec2 v;uniform sampler2D u,k;uniform vec2 tx,sz;uniform vec4 kb;uniform float im;out vec4 o;float S(vec2 c){vec3 q=texture(u,c).rgb;return q.r+q.g+q.b;}
void main(){if(im>.5){vec4 d=texture(u,v);vec2 q=(vec2(v.x,1.-v.y)*sz-kb.xy)/kb.zw;vec4 cw=vec4(0);if(im>1.5&&q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)cw=texture(k,q);o=d+(1.-d.a)*vec4(cw.rgb*cw.a,cw.a);return;}
vec3 q=texture(u,v).rgb;float s=q.r+q.g+q.b;vec3 c=(q.r*vec3(.27,.36,.95)+q.g*vec3(.98,.40,.31)+q.b*vec3(1.,.74,.30))/(s+1e-5);
vec2 g=vec2(S(v+vec2(tx.x,0))-S(v-vec2(tx.x,0)),S(v+vec2(0,tx.y))-S(v-vec2(0,tx.y)));float L=clamp(dot(normalize(vec3(-g*1.2,.6)),normalize(vec3(-.4,.68,.62))),0.,1.);
float a=1.-exp(-s*1.7);c=c*(.86+.22*L)+mix(c,vec3(.95,.90,1.),.5)*pow(L,3.)*.16*smoothstep(.3,1.2,s);o=vec4(c*a,a);}`,
move:`uniform sampler2D P,u;uniform vec2 sz;uniform float dt,cell,top;out vec4 o;void main(){vec4 p=texelFetch(P,ivec2(gl_FragCoord.xy),0);vec2 w=texture(u,vec2(p.x/sz.x,1.-p.y/sz.y)).xy;p.xy+=dt*vec2(w.x,-w.y)*cell;p.y=max(p.y,top);o=p;}`,
hair:`in float q;in vec4 c;out vec4 o;void main(){float k=1.-q*q;o=c*k*k;}`,
line:`in float q;in vec3 c;out vec4 o;void main(){float k=1.-q*q;o=vec4(c*k*k,0);}`,
dust:`in float a;out vec4 o;void main(){vec2 x=gl_PointCoord*2.-1.;float r=dot(x,x);if(r>1.)discard;float k=exp(-r*8.)+.14*exp(-r*2.4)*(1.-r);o=vec4(vec3(1.,.78,.40)*k*a,k*a*.5);}`};
const LV=H+`in vec2 p;in vec4 A;in vec4 C;uniform vec2 sz;out float q;out vec3 c;void main(){vec2 d=A.zw-A.xy;float l=length(d);d=l>1e-4?d/l:vec2(1,0);vec2 n=vec2(-d.y,d.x);float w=C.w;vec2 x=(p.x<0.?A.xy-d*w*.3:A.zw+d*w*.3)+n*p.y*w;q=p.y;c=C.rgb;gl_Position=vec4(x.x/sz.x*2.-1.,1.-x.y/sz.y*2.,0,1);}`;
const HV=H+`in vec2 p;uniform sampler2D P,I;uniform vec2 sz;uniform int S,rows;uniform float th,T;out float q;out vec4 c;
void main(){int j=gl_InstanceID%S,r=gl_InstanceID/S;ivec2 a=ivec2(j,(r+rows-1)%rows),b=ivec2(j,r);vec4 A=texelFetch(P,a,0),B=texelFetch(P,b,0),ia=texelFetch(I,a,0),ib=texelFetch(I,b,0);
vec2 d=B.xy-A.xy;float l=length(d);if(ib.a>.5||ib.g<=0.||ia.g<=0.||l>90.){gl_Position=vec4(2,2,2,1);return;}
d=l>1e-4?d/l:vec2(1,0);vec2 n=vec2(-d.y,d.x);float age=T-ib.b,al=(ia.g+ib.g)*.5*min(1.25,pow(2.4/(l+.4),.55))*min(1.,age*8.+.3)*(.35+.65*exp(-age*.05));
float w=th*(ib.r>1.5?.9:1.);vec2 x=(p.x<0.?A.xy-d*w*.3:B.xy+d*w*.3)+n*p.y*w;q=p.y;
vec3 col=ib.r>1.5?vec3(1.,.76,.32):mix(vec3(.30,.40,1.),vec3(1.,.42,.33),ib.r);col=mix(col,vec3(.9,.86,1.),.22)*.92;al*=ib.r>1.5?1.:.62;c=vec4(col*al,al*(ib.r>1.5?.5:.95));gl_Position=vec4(x.x/sz.x*2.-1.,1.-x.y/sz.y*2.,0,1);}`;
const DV=H+`in vec2 p;in vec4 A;uniform vec2 sz;uniform float dp;out float a;void main(){a=A.w;gl_PointSize=A.z*dp*3.;gl_Position=vec4(A.x/sz.x*2.-1.,1.-A.y/sz.y*2.,0,1);}`;

window.InkSmoke=function(cv,opt={}){
 const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
 if(!gl||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x)+s);return x};
 const prog=(a,b)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,a));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,H+b));['p','A','C'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
 const P={};try{for(const k in F)if(k!=='line'&&k!=='dust'&&k!=='hair')P[k]=prog(VS,F[k]);P.line=prog(LV,F.line);P.hair=prog(HV,F.hair);P.dust=prog(DV,F.dust)}catch(e){console.warn(e);return null}
 const quad=gl.createBuffer(),lb=gl.createBuffer(),db=gl.createBuffer(),vq=gl.createVertexArray(),vl=gl.createVertexArray(),vd=gl.createVertexArray();
 gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 for(const v of[vq,vl]){gl.bindVertexArray(v);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
 gl.bindBuffer(gl.ARRAY_BUFFER,lb);for(const i of[1,2]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,(i-1)*16);gl.vertexAttribDivisor(i,1)}
 gl.bindVertexArray(vd);gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,16,0);
 const tex=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w,h}};
 const two=(w,h)=>{const o={a:tex(w,h),b:tex(w,h),w,h,swap(){[o.a,o.b]=[o.b,o.a]}};return o},drop=o=>{if(!o)return;for(const x of o.a?[o.a,o.b]:[o]){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}};
 let W=0,Hh=0,D=1,Q=1,vel,prs,dye,tmp,cur,top=2,T=0,last=0,raf=0,dead=false,ft=0,fn=0;
 const run=(pr,dst,un)=>{gl.useProgram(pr.p);let n=0;for(const k in un){const x=un[k],l=pr.u[k];if(x&&x.t){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform1i(l,n++)}else if(x.length===2)gl.uniform2f(l,x[0],x[1]);else if(x.length===4)gl.uniform4f(l,x[0],x[1],x[2],x[3]);else gl.uniform1f(l,x)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:cv.width,dst?dst.h:cv.height);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 function size(){const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight;if(w===W&&h===Hh&&dye)return;W=w;Hh=h;
  // πλήρης ανάλυση της οθόνης, έως 4K (8,3 εκατ. pixel)
  D=Math.min(devicePixelRatio||1,Math.sqrt(8.3e6/(W*Hh)))*Q;const cw=Math.round(W*D),ch=Math.round(Hh*D),old=dye;cv.width=cw;cv.height=ch;
  dye=two(cw,ch);if(old){gl.disable(gl.BLEND);gl.bindVertexArray(vq);run(P.copy,dye.a,{u:old.a});drop(old)}
  const sh=Math.min(Hh,W)>700?288:192,sw=Math.round(sh*W/Hh);if(!vel||vel.w!==sw||vel.h!==sh){drop(vel);drop(prs);drop(tmp);drop(cur);vel=two(sw,sh);prs=two(sw,sh);tmp=tex(sw,sh);cur=tex(sw,sh)}
  top=opt.top?1-opt.top()/Hh:2}
 // ---- το χέρι: ελαφριά αδράνεια, και πολλές λεπτές κλωστές που στρίβουν η μία γύρω από την άλλη
 const S=opt.strands||26,ph=Array.from({length:S},(_, i)=>({a:Math.random()*6.28,b:.35+Math.random()*.65,k:i%9===4?2:0,}));
 const ROWS=2048,f32=!!gl.getExtension('EXT_color_buffer_float'),ftex=()=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,f32?gl.RGBA32F:gl.RGBA16F,S,ROWS,0,gl.RGBA,gl.FLOAT,new Float32Array(S*ROWS*4));for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w:S,h:ROWS}};
 const pos={a:ftex(),b:ftex(),swap(){[pos.a,pos.b]=[pos.b,pos.a]}},inf=ftex();let row=0;const news=[],RP=new Float32Array(S*4),RI=new Float32Array(S*4);
 // ---- λειτουργία «το ίδιο το μελάνι της βάρκας»: το υλικό είναι τα pixel του μελανιού της εικόνας
 const IM=opt.img?1:0,itex=src=>{const o={t:null},im=new Image;im.onload=()=>{if(dead)return;o.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)};im.src=src;return o};
 const inkT=IM?itex(opt.img.ink):null,calmT=IM?itex(opt.img.calm):null;let filled=0;
 let pen=null,segs=[],pushes=[];const dust=[],tails=[];
 const LB=new Float32Array(9000*8),DB=new Float32Array(1400*4);let ln=0;
 const seg=(x0,y0,x1,y1,c,w)=>{if(ln>=9000)return;const o=ln++*8;LB[o]=x0;LB[o+1]=y0;LB[o+2]=x1;LB[o+3]=y1;LB[o+4]=c[0];LB[o+5]=c[1];LB[o+6]=c[2];LB[o+7]=w};
 const bw=()=>Math.max(9,Math.min(22,W*.011))*(opt.width||1);
 function rib(e,k,tail){
  const l=Math.hypot(e.vx,e.vy)||1,nx=-e.vy/l,ny=e.vx/l,w=e.w,P=new Float32Array(S*4),I=new Float32Array(S*4),sw=Math.sin(e.s/150+e.sd*3.);
  for(let i=0;i<S;i++){const q=ph[i],u=i/(S-1)*2-1,tw=Math.sin(e.s/70+q.a),r=w*(u*(.30+.70*Math.abs(Math.sin(e.s/95+e.sd)))+.40*tw*(.45+tail)+.2*Math.sin(e.s/27+q.a*3.))*(1+1.7*tail);
   const gold=q.k===2,cor=u*sw+.22*Math.sin(q.a*5.)>0,a=k*(gold?.10+1.1*Math.min(1,tail*2.4):(.30+.70*q.b)*(1-.6*tail)*(.6+.4*Math.sin(e.s/41+q.a*2.)));
   P[i*4]=e.x+nx*r;P[i*4+1]=e.y+ny*r;I[i*4]=gold?2:cor?1:0;I[i*4+1]=Math.max(a,.001);I[i*4+2]=T;I[i*4+3]=e.first?1:0}
  news.push([P,I]);
  // το πέπλο του καπνού γύρω από τις κλωστές: μπλε από τη μία, κοραλί από την άλλη
  if(!e.first){const a=.13*k*(1-.5*tail),o=w*.42*sw;seg(e.px+nx*o,e.py+ny*o,e.x+nx*o,e.y+ny*o,[0,a,0],w*1.15);seg(e.px-nx*o,e.py-ny*o,e.x-nx*o,e.y-ny*o,[a,0,0],w*1.15)}
  e.px=e.x;e.py=e.y;e.first=0;
  if(Math.random()<.22+.6*tail)speck(e.x+nx*(Math.random()*2-1)*w*2.2,e.y+ny*(Math.random()*2-1)*w*2.2,e.vx,e.vy)}
 function speck(x,y,vx,vy){if(dust.length>1300)dust.shift();const b=Math.random();dust.push({x:x+(Math.random()-.5)*26,y:y+(Math.random()-.5)*26,vx:vx*.05+(Math.random()-.5)*10,vy:vy*.05+(Math.random()-.5)*10,r:b<.88?.5+Math.random()*.55:1.1+Math.random()*.7,p:Math.random()*6.28,b:T,f:.5+Math.random()*1.6})}
 function drive(e,dt){const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;
  for(let q=0;q<n;q++){let tail=0,k=1;
   if(e.down){const om=30;e.vx+=((e.tx-e.x)*om*om-2*om*.9*e.vx)*h;e.vy+=((e.ty-e.y)*om*om-2*om*.9*e.vy)*h}
   else{const t=(T-e.rel+q*h)/1.1;if(t>=1)return false;tail=t;k=Math.pow(1-t,.8);e.an+=e.cu*(1+5*t*t)*h;const s=e.sp*(1-t*.75);e.vx=Math.cos(e.an)*s;e.vy=Math.sin(e.an)*s}
   const dx=e.vx*h,dy=e.vy*h,v=Math.hypot(e.vx,e.vy);e.x+=dx;e.y+=dy;e.acc+=Math.hypot(dx,dy);
   const tw=bw()*(.45+1/(1+v/380))*Math.min(1,.3+(T-e.at)*3)*(1-.5*tail);e.w+=(tw-e.w)*Math.min(1,h*10);
   if(e.down&&v<22){e.hold=(e.hold||0)+h;if(e.hold>.05){e.hold=0;e.s+=6;pushes.push([e.x,e.y+4,Math.sin(e.s/30)*3,7,e.w*2.2]);e.vy+=.01;seg(e.x-2,e.y,e.x+2,e.y+3,Math.sin(e.s/40)>0?[.05,0,0]:[0,.05,0],e.w)}}
   if(e.acc>=2.2){e.s+=e.acc;e.acc=0;rib(e,k*Math.min(1.1,.6+120/(v+120)),tail);e.pw=e.w*(2.4+2*tail);if((e.kn=(e.kn||0)+1)%9===0){const sg=(e.kn/9)%2?1:-1,l2=v||1,ax=-e.vy/l2*sg,ay=e.vx/l2*sg;pushes.push([e.x+ax*e.w*1.3,e.y+ay*e.w*1.3,ax*(11+9*Math.random()),ay*(11+9*Math.random())+4,e.w*1.5])}}
  }if(e.pw){const dn=e.down?1:.8;pushes.push([e.x,e.y,e.vx*.028*dn,e.vy*.028*dn,e.pw]);e.pw=0}return true}
 function begin(x,y){if(IM){pen={x,y,tx:x,ty:y};return}pen={x,y,vx:0,vy:0,tx:x,ty:y,px:x,py:y,s:Math.random()*400,sd:Math.random()*6.28,first:1,acc:0,w:bw()*.3,at:T,down:1};for(let i=0;i<8;i++)speck(x,y,0,20);pushes.push([x,y,0,14,bw()*3])}
 const add=(x,y)=>{if(pen){pen.tx=x;pen.ty=y}};
 function end(){if(!pen)return;const e=pen;pen=null;if(IM)return;e.down=0;e.rel=T;const v=Math.hypot(e.vx,e.vy);e.sp=Math.min(520,Math.max(190,v));e.an=v>30?Math.atan2(e.vy,e.vx):1.2;e.cu=(Math.sin(e.sd*7)>0?1:-1)*(1.8+Math.random()*1.6);tails.push(e)}
 function step(now,fix){
  raf=0;if(dead)return;
  if(last&&!fix){ft+=now-last;if(++fn===50){if(ft/fn>26&&Q>.45){Q*=.8;W=0}ft=fn=0}}
  size();const dt=fix||Math.min(.033,last?(now-last)/1e3:.016);last=now;T+=dt;
  ln=0;pushes=[];news.length=0;if(IM){if(pen){const vx=(pen.tx-pen.x)/dt,vy=(pen.ty-pen.y)/dt,sp=Math.hypot(vx,vy),m=Math.min(1,900/(sp+1));if(sp>2)pushes.push([pen.tx,pen.ty,vx*m*.55,vy*m*.55,Math.max(26,W*.022)]);pen.x=pen.tx;pen.y=pen.ty}}else if(pen)drive(pen,dt);for(let i=tails.length-1;i>=0;i--)if(!drive(tails[i],dt))tails.splice(i,1);
  gl.disable(gl.BLEND);gl.bindVertexArray(vq);const tx=[1/vel.w,1/vel.h],asp=W/Hh,cell=Hh/vel.h;
  for(const p of pushes){run(P.push,vel.b,{u:vel.a,pt:[p[0]/W,1-p[1]/Hh],f:[p[2]/cell,-p[3]/cell],asp,rr:(p[4]/Hh)**2});vel.swap()}
  run(P.curl,cur,{u:vel.a,tx});run(P.vort,vel.b,{u:vel.a,c:cur,d:dye.a,tx,cu:opt.curl||2.2,dt,g:opt.sink||5,tm:T,asp,im:IM});vel.swap();
  run(P.div,tmp,{u:vel.a,tx});for(let i=0;i<22;i++){run(P.prs,prs.b,{u:prs.a,q:tmp,tx});prs.swap()}
  run(P.grad,vel.b,{u:vel.a,q:prs.a,tx});vel.swap();
  run(P.adv,vel.b,{u:vel.a,s:vel.a,tx,dt,ds:Math.exp(-dt*1.15),top:2});vel.swap();
  if(ln){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(vl);gl.bindBuffer(gl.ARRAY_BUFFER,lb);gl.bufferData(gl.ARRAY_BUFFER,LB.subarray(0,ln*8),gl.DYNAMIC_DRAW);gl.useProgram(P.line.p);gl.uniform2f(P.line.u.sz,W,Hh);gl.bindFramebuffer(gl.FRAMEBUFFER,dye.a.f);gl.viewport(0,0,dye.w,dye.h);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,ln);gl.disable(gl.BLEND);gl.bindVertexArray(vq)}
  // οι κλωστές: κάθε σημείο τους το παρασύρει το ίδιο νερό
  run(P.move,pos.b,{P:pos.a,u:vel.a,sz:[W,Hh],dt,cell,top:top>1?-1e4:(1-top)*Hh+3});pos.swap();
  for(const[a,b]of news){gl.bindTexture(gl.TEXTURE_2D,pos.a.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,row,S,1,gl.RGBA,gl.FLOAT,a);gl.bindTexture(gl.TEXTURE_2D,inf.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,row,S,1,gl.RGBA,gl.FLOAT,b);row=(row+1)%ROWS}
  if(news.length){RI.fill(0);for(let i=0;i<S;i++)RI[i*4+3]=1;gl.bindTexture(gl.TEXTURE_2D,inf.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,row,S,1,gl.RGBA,gl.FLOAT,RI)}
  const ok=IM&&inkT.t&&calmT.t,kb=IM?opt.img.box():[0,0,1,1];
  run(P.adv,dye.b,ok?{u:vel.a,s:dye.a,k:inkT,tx,sz:[W,Hh],kb,dt,ds:1,top,fd:filled?dt*(opt.img.feed||.5):1,fm:filled?0:1}:{u:vel.a,s:dye.a,tx,dt,ds:Math.exp(-dt*(opt.fade||.02)),top,fd:0});dye.swap();if(ok)filled=1;
  gl.clearColor(0,0,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clear(gl.COLOR_BUFFER_BIT);run(P.show,null,IM&&filled?{u:dye.a,k:calmT,tx:[1/dye.w,1/dye.h],sz:[W,Hh],kb,im:2}:{u:dye.a,tx:[1/dye.w,1/dye.h],im:IM});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(vl);gl.useProgram(P.hair.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,pos.a.t);gl.uniform1i(P.hair.u.P,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,inf.t);gl.uniform1i(P.hair.u.I,1);gl.activeTexture(gl.TEXTURE0);
  gl.uniform2f(P.hair.u.sz,W,Hh);gl.uniform1i(P.hair.u.S,S);gl.uniform1i(P.hair.u.rows,ROWS);gl.uniform1f(P.hair.u.th,Math.max(1.2/D,.7));gl.uniform1f(P.hair.u.T,T);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,S*ROWS);gl.disable(gl.BLEND);
  let m=0;for(let i=dust.length-1;i>=0;i--){const d=dust[i],age=T-d.b;if(age>40){dust.splice(i,1);continue}const e=Math.exp(-age*1.2);d.x+=(d.vx*e+Math.sin(T*.4+d.p)*2.2)*dt;d.y+=(d.vy*e+1.6+Math.cos(T*.33+d.p*2.)*1.8)*dt;
   const tw=.4+.6*Math.pow(.5+.5*Math.sin(T*d.f*1.7+d.p),2);DB[m++]=d.x;DB[m++]=d.y;DB[m++]=Math.max(1.4/D,d.r*1.8);DB[m++]=tw*Math.min(1,age*2.5)*Math.min(1,(40-age)/8)}
  if(m){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(vd);gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.bufferData(gl.ARRAY_BUFFER,DB.subarray(0,m),gl.DYNAMIC_DRAW);gl.useProgram(P.dust.p);gl.uniform2f(P.dust.u.sz,W,Hh);gl.uniform1f(P.dust.u.dp,D);gl.drawArrays(gl.POINTS,0,m/4);gl.disable(gl.BLEND)}
  if(!fix)go()}
 const go=()=>{if(!raf&&!dead)raf=requestAnimationFrame(t=>step(t))};
 function clear(){for(const o of[dye,vel])for(const x of[o.a,o.b]){gl.bindFramebuffer(gl.FRAMEBUFFER,x.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}dust.length=0;filled=0;gl.bindTexture(gl.TEXTURE_2D,inf.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,S,ROWS,gl.RGBA,gl.FLOAT,new Float32Array(S*ROWS*4))}
 size();if(!opt.manual)go();
 return{begin,add,end,clear,step:dt=>step(0,dt),stop(){dead=true;cancelAnimationFrame(raf)},get px(){return[cv.width,cv.height]}}
};
})();
