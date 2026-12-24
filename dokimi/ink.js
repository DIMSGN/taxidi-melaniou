// Μελάνι από κλωστές: κάθε κίνηση του χεριού γίνεται μεταξένια δέσμη που την παρασύρει το νερό.
// Το νερό (πλέγμα) και οι κλωστές υπολογίζονται στη CPU, η εικόνα βγαίνει με WebGL2.
(()=>{
const HD=`#version 300 es
precision highp float;`;
const LV=HD+`in vec2 p;in vec4 A;in vec3 C;uniform vec2 sz;uniform float wd;out float q;flat out vec4 c;
void main(){vec2 d=A.zw-A.xy;float l=length(d);d=l>1e-3?d/l:vec2(1,0);vec2 n=vec2(-d.y,d.x);float r=wd;vec2 x=(p.x<0.?A.xy-d*r*.35:A.zw+d*r*.35)+n*p.y*r;q=p.y;
float u=C.y;c=vec4(1.-smoothstep(0.,1.,u),smoothstep(0.,1.,u),0,0)*C.x;float z=C.z;if(z>1.5){z-=2.;c.a=C.x;}if(z>.5)c=vec4(0,0,C.x,c.a);gl_Position=vec4(x.x/sz.x*2.-1.,1.-x.y/sz.y*2.,0,1);}`;
const LF=HD+`in float q;flat in vec4 c;out vec4 o;void main(){float k=1.-q*q;o=c*k*k;}`;
const DV=HD+`in vec2 p;in vec4 A;uniform vec2 sz;uniform float dp;out float a;void main(){a=A.w;gl_PointSize=A.z*dp*3.;gl_Position=vec4(A.x/sz.x*2.-1.,1.-A.y/sz.y*2.,0,1);}`;
const DF=HD+`in float a;out vec4 o;void main(){vec2 x=gl_PointCoord*2.-1.;float r=dot(x,x);float k=exp(-r*9.)+.16*exp(-r*2.6)*(1.-r);if(r>1.)discard;o=vec4(vec3(1.,.77,.38)*k*a,k*a*.6);}`;
const QV=HD+`in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const BF=HD+`in vec2 v;uniform sampler2D t;uniform vec2 d;out vec4 o;void main(){o=texture(t,v)*.227+(texture(t,v+d*1.385)+texture(t,v-d*1.385))*.316+(texture(t,v+d*3.231)+texture(t,v-d*3.231))*.0703;}`;
const OF=HD+`in vec2 v;uniform sampler2D f,b,k;uniform vec2 sz,e;uniform vec4 kb;uniform float top,kf;out vec4 o;
vec3 pig(vec3 m){float u=smoothstep(.36,.64,m.g/(m.r+m.g+1e-4)),g=smoothstep(.25,.6,m.b/(m.r+m.g+m.b+1e-4));return mix(mix(vec3(.26,.36,.94),vec3(.97,.39,.30),u),vec3(.98,.70,.28),g);}
float S(vec2 u){vec3 m=texture(b,u).rgb;return m.r+m.g+m.b;}
void main(){vec4 mb=texture(b,v);vec3 m=mb.rgb,h=texture(f,v).rgb;float s=m.r+m.g+m.b,t=h.r+h.g+h.b;
vec2 g=vec2(S(v+vec2(e.x,0))-S(v-vec2(e.x,0)),S(v+vec2(0,e.y))-S(v-vec2(0,e.y)));
vec3 n=normalize(vec3(-g*1.1,.55));float L=clamp(dot(n,normalize(vec3(-.42,.66,.62))),0.,1.);
// σώμα: πυκνό μελάνι με όγκο, φωτισμένο από πάνω, όπως του καραβιού· οι κλωστές γίνονται οι πτυχές και τα λεπτά του άκρα
float a=smoothstep(.22,1.0,s);a=a*(.60+.38*smoothstep(.9,2.6,s));vec3 pg=pig(m);float cr=smoothstep(.2,2.2,t);
pg=mix(pg,vec3(.72,.62,.86),.10);vec3 body=pg*(.46+.60*L)*(.84+.30*cr)+mix(pg,vec3(.93,.88,.98),.6)*pow(L,3.)*.40;
float bo=clamp(mb.a/(s+1e-3),0.,1.);a*=1.-.74*bo;float ta=(1.-exp(-t*.62))*.78*(1.-.55*bo);vec3 th=pig(h)*(.62+.30*L);
vec3 c=body*a+th*ta*(1.-a);float A=a+(1.-a)*ta;
float w=smoothstep(top+5.,top-5.,(1.-v.y)*-sz.y+2.*top);w=smoothstep(top-4.,top+6.,(1.-v.y)*sz.y);o=vec4(c,A)*w;
// ήσυχο νερό κάτω από το σκαρί: υποχωρεί εκεί όπου φτάνει το μελάνι του καραβιού, και από κάτω φαίνεται το ίδιο το φιλμ
vec2 q=(vec2(v.x,1.-v.y)*sz-kb.xy)/kb.zw;if(kf>0.&&q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec4 cw=texture(k,q);float ka=cw.a*kf*(1.-smoothstep(.10,.55,mb.a));o=vec4(o.rgb+(1.-o.a)*cw.rgb*ka,o.a+(1.-o.a)*ka);}}`;

window.InkWater=function(cv,geo){
 const gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});
 if(!gl||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
 const prog=(a,b)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,a));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,b));['p','A','C'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}return{p,u}};
 let PL,PD,PB,PO;try{PL=prog(LV,LF);PD=prog(DV,DF);PB=prog(QV,BF);PO=prog(QV,OF)}catch(e){console.warn(e);return null}
 const quad=gl.createBuffer(),lb=gl.createBuffer(),db=gl.createBuffer(),vq=gl.createVertexArray(),vl=gl.createVertexArray(),vd=gl.createVertexArray();
 gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 for(const v of[vq,vl]){gl.bindVertexArray(v);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}
 gl.bindBuffer(gl.ARRAY_BUFFER,lb);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,0);gl.vertexAttribDivisor(1,1);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,28,16);gl.vertexAttribDivisor(2,1);
 gl.bindVertexArray(vd);gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,16,0);
 const tex=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
 const drop=x=>{if(x){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}};
 let W=0,Hh=0,G,Q=1,ft=0,fn=0,D=1,tf,b1,b2;
 // ---- νερό: πλέγμα ταχύτητας
 const CS=13;let gw,gh,U,V,U0,V0,P,DV0,RH;
 function size(){G=geo();if(G.w===W&&G.h===Hh&&tf)return;const ow=G0,k=ow?G.img/ow.img:1;if(ow)for(let i=0;i<cnt;i++){X[i]=G.hx+(X[i]-ow.hx)*k;Y[i]=G.hy+(Y[i]-ow.hy)*k;HX[i]=G.hx+(HX[i]-ow.hx)*k;HY[i]=G.hy+(HY[i]-ow.hy)*k}
  G0=G;W=G.w;Hh=G.h;D=Math.min(devicePixelRatio||1,2,Math.sqrt(3.4e6/(W*Hh)))*Q;cv.width=Math.round(W*D);cv.height=Math.round(Hh*D);[tf,b1,b2].forEach(drop);tf=tex(cv.width,cv.height);const s=Math.max(2,2.6*D);b1=tex(Math.round(cv.width/s),Math.round(cv.height/s));b2=tex(b1.w,b1.h);
  gw=Math.ceil(W/CS)+3;gh=Math.ceil(Hh/CS)+3;const n=gw*gh;[U,V,U0,V0,P,DV0,RH]=Array.from({length:7},()=>new Float32Array(n))}
 let G0=null;
 // μικρές δίνες, έτοιμες σε πίνακα που επαναλαμβάνεται
 const NS=128,NX=new Float32Array(NS*NS),NY=new Float32Array(NS*NS);{let sd=7;const r=()=>(sd=sd*16807%2147483647)/2147483647,ps=new Float32Array(NS*NS);for(const[k,a]of[[3,1],[5,.8],[8,.55],[13,.32],[19,.16]])for(let j=0;j<5;j++){const an=r()*6.283,kx=Math.round(Math.cos(an)*k),ky=Math.round(Math.sin(an)*k),ph=r()*6.283;for(let y=0;y<NS;y++)for(let x=0;x<NS;x++)ps[y*NS+x]+=a/k*Math.sin((kx*x+ky*y)*6.28318/NS+ph)}
  let m=0;for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const i=y*NS+x,a=ps[y*NS+(x+1)%NS]-ps[y*NS+(x+NS-1)%NS],b=ps[((y+1)%NS)*NS+x]-ps[((y+NS-1)%NS)*NS+x];NX[i]=b;NY[i]=-a;m+=a*a+b*b}m=Math.sqrt(m/NS/NS);for(let i=0;i<NS*NS;i++){NX[i]/=m;NY[i]/=m}}
 const narrow=innerWidth<=820,M=narrow?52:84,CAP=M*(narrow?620:860);
 const X=new Float32Array(CAP),Y=new Float32Array(CAP),B=new Float32Array(CAP),AL=new Float32Array(CAP),HU=new Float32Array(CAP),LN=new Float32Array(CAP),MO=new Float32Array(CAP),HX=new Float32Array(CAP),HY=new Float32Array(CAP); // θέση, γέννηση, πυκνότητα, χρώμα, αρχικό μήκος, ευκινησία
 let cnt=0;const ST=new Uint8Array(CAP/M),KR=new Uint8Array(CAP/M),BL=window.BLOB;let born=null,bf=1,kt=null,kf=1;if(BL){const im=new Image;im.onload=()=>{if(dead)return;kt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,kt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)};im.src=BL.src} // 1 = αρχή κίνησης, δεν ενώνεται με το προηγούμενο
 const GO=new Uint8Array(M),TP=new Float32Array(M);for(let j=0;j<M;j++){GO[j]=j%14===5?1:0;TP[j]=Math.random()}
 const dust=[],rec=[];let T=0,last=0,raf=0,dead=false,leave=null,pull=0,wrote=0;
 // ---- η πένα: ακολουθεί το χέρι με αδράνεια, ώστε κάθε κίνηση να γίνεται καμπύλη
 let pen=null;const tails=[],stat={blue:0,coral:0,len:0,dx:0,dy:0,n:0};
 function rib(e,x,y,dx,dy,w,k,tail){
  if(cnt+M>CAP)return;
  rec.push([x,y,w,tail,dx,dy,e.s,k]);
  const l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,s=e.s;ST[cnt/M]=e.first?1:0;e.first=0;
  for(let j=0;j<M;j++){const i=cnt+j,c=j%2,o0=(j/(M-1)*2-1),cl=Math.round(o0*3.5)/3.5,o=o0+(cl-o0)*(.15+.75*Math.min(1,tail*1.6))+ .10*Math.sin(j*4.1+s/47);
   // δύο κορδέλες, μπλε και κοραλί, που στρίβουν η μία γύρω από την άλλη
   const tw=Math.sin(s/64+e.sd+c*2.4),of=c?-1:1,r=w*(of*.52*Math.sin(s/118+e.sd*2)+o*(.30+.62*Math.abs(tw))+.16*Math.sin(j*2.4+s/33)*(1+tail))*(1+1.5*tail),fw=w*.55*Math.cos(o*1.57)*tw;
   X[i]=x+nx*r+dx/l*fw;Y[i]=Math.max(G.top+5,y+ny*r+dy/l*fw);B[i]=T;HX[i]=X[i];HY[i]=Y[i];
   const gd=GO[j];let a=gd?.22+2.1*Math.min(1,tail*2.2):(.50+.75*TP[j])*(1-.62*tail*(j%4?1:.2));AL[i]=a*k*(gd?.95:c?.80:.64);
   HU[i]=gd?2:Math.min(1,Math.max(0,c*.84+.08+.16*Math.sin(s/90+j*.7)));MO[i]=.62+.62*Math.abs(Math.sin(j*12.9898+e.sd));LN[i]=e.ds||4}
  cnt+=M;const q=k*(1-tail);stat.n+=q;
  if(Math.random()<.16+.5*tail)speck(x+nx*(Math.random()*2-1)*w*(1.5+tail*2),y+ny*(Math.random()*2-1)*w*(1.5+tail*2),dx,dy)}
 function speck(x,y,dx,dy){if(dust.length>900)dust.shift();const b=Math.random();dust.push({x:x+(Math.random()-.5)*30,y:Math.max(G.top+10,y+(Math.random()-.5)*30),vx:dx*.05+(Math.random()-.5)*9,vy:dy*.05+(Math.random()-.5)*9,r:b<.86?.55+Math.random()*.6:1.2+Math.random()*.7,p:Math.random()*6.28,b:T,f:.5+Math.random()*1.6})}
 function birth(dt){
  const b=born,RB=narrow?80:104,g=G.img;b.t+=dt;
  for(const want=Math.min(RB,Math.floor(b.t/1.7*RB));b.n<want&&cnt+M<=X.length;b.n++){const r=b.n,row=cnt/M;KR[row]=1;ST[row]=r?0:1;
   for(let j=0;j<M;j++){const i=cnt+j,f=(j*.618034)%1;let x,y;
    if(j%5===0){const q=Math.min(BL.stem.length-1.001,(1-r/RB)*(BL.stem.length-1)),a=q|0,u=q-a,A=BL.stem[a],C=BL.stem[a+1];x=A[0]+(C[0]-A[0])*u+(f*2-1)*(A[2]+(C[2]-A[2])*u)*.9;y=A[1]+(C[1]-A[1])*u}
    else{const th=r/RB*6.283*(1+(j%3)*.5)+j*2.4,q=((th/6.283+.5)%1+1)%1*48,a=q|0,u=q-a,rad=(BL.rad[a%48]*(1-u)+BL.rad[(a+1)%48]*u)*.84*Math.sqrt(.05+.93*f);x=BL.c[0]+Math.cos(th)*rad;y=BL.c[1]+Math.sin(th)*rad}
    const hx=Math.max(0,Math.min(BL.hw-1,Math.round((x-BL.box[0])/BL.box[2]*BL.hw))),hy=Math.max(0,Math.min(BL.hue.length/BL.hw-1,Math.round((y-BL.box[1])/BL.box[3]*(BL.hue.length/BL.hw))));
    HX[i]=G.hx+x*g;HY[i]=G.hy+y*g;X[i]=G.hx+BL.stem[0][0]*g+(f*2-1)*g*.012;Y[i]=G.top+5;B[i]=T;HU[i]=GO[j]?2:BL.hue[hy*BL.hw+hx];AL[i]=GO[j]?.3:(j%5===0?.20:.14+.16*TP[j]);MO[i]=.7+.5*f;LN[i]=4}
   cnt+=M;push(G.hx+BL.stem[0][0]*g,G.top+30,0,60,g*.02)}
  if(b.n>=RB&&b.t>3.3)b.done=1}
 const base=()=>Math.max(9,Math.min(20,G.img*.0112));
 function push(x,y,fx,fy,R){const r=Math.ceil(R/CS),cx=x/CS+1,cy=y/CS+1;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const a=Math.round(cx)+i,b=Math.round(cy)+j;if(a<1||b<1||a>=gw-1||b>=gh-1)continue;const d=((a-cx)**2+(b-cy)**2)*CS*CS/(R*R),g=Math.exp(-d*1.6);U[b*gw+a]+=fx*g;V[b*gw+a]+=fy*g}}
 function begin(x,y){y=Math.max(y,G.top+16);pen={x,y,vx:0,vy:0,tx:x,ty:y,s:Math.random()*400,sd:Math.random()*6.28,first:1,acc:0,w:base()*.35,at:T,down:1,ds:4,px:x,py:y};wrote=1;
  // το πάτημα ανοίγει σαν σταγόνα
  push(x,y,0,95,30);for(let i=0;i<7;i++)speck(x,y,0,20)}
 const add=(x,y)=>{if(pen){pen.tx=x;pen.ty=Math.max(y,G.top+16)}};
 function end(){if(!pen)return;const e=pen;pen=null;e.down=0;e.rel=T;const v=Math.hypot(e.vx,e.vy),a=v>30?Math.atan2(e.vy,e.vx):1.2;e.sp=Math.min(460,Math.max(170,v*.9));e.an=a;e.cu=(Math.sin(e.sd*7)>0?1:-1)*(1.6+Math.random()*1.4);tails.push(e)}
 function drive(e,dt){const n=Math.max(1,Math.ceil(dt/.006)),h=dt/n,bw=base();
  for(let q=0;q<n;q++){let tail=0,k=1;
   if(e.down){const om=25;e.vx+=((e.tx-e.x)*om*om-2*om*.86*e.vx)*h;e.vy+=((e.ty-e.y)*om*om-2*om*.86*e.vy)*h}
   else{const t=(T-e.rel+q*h)/1.45;if(t>=1)return false;tail=t;k=Math.pow(1-t,.7);e.an+=e.cu*(1+5.5*t*t)*h;const s=e.sp*(1-t*.72);e.vx=Math.cos(e.an)*s;e.vy=Math.sin(e.an)*s;if(e.y<G.top+26&&e.vy<0){e.vy*=.2;e.cu=Math.abs(e.cu)*Math.sign(e.vx||1)}}
   const dx=e.vx*h,dy=e.vy*h,v=Math.hypot(e.vx,e.vy);e.x+=dx;e.y+=dy;e.acc+=Math.hypot(dx,dy);
   const tw=bw*(.42+1.0/(1+v/330))*Math.min(1,.3+(T-e.at)*2.6)*(1-.62*tail);e.w+=(tw-e.w)*Math.min(1,h*9);
   // ακίνητο χέρι: το μελάνι συνεχίζει να πέφτει από το ίδιο σημείο
   if(e.down&&v<26){e.hold=(e.hold||0)+h;if(e.hold>.045){e.hold=0;e.s+=5;e.ds=4;const an=e.s*.05;rib(e,e.x+Math.sin(e.s/21)*e.w*.5,e.y,Math.cos(an)*.4,1,e.w*.75,.6*Math.exp(-Math.max(0,T-e.at-1.5)*.3),0);push(e.x,e.y+6,Math.sin(e.s/40)*5,15,26)}}
   if(e.acc>=4.5){e.s+=e.acc;e.ds=e.acc;stat.len+=e.acc;stat.dx+=dx;stat.dy+=dy;rib(e,e.x,e.y,e.vx,e.vy,e.w,k*Math.min(1.1,.62+90/(v+90)),tail);push(e.x,e.y,e.vx*.030,e.vy*.030+.7,e.w*2.4);e.acc=0}
  }return true}
 // ---- βήμα νερού
 function water(dt){
  const n=gw*gh;RH.fill(0);for(let i=0;i<cnt;i+=3){const a=(X[i]/CS+1)|0,b=(Y[i]/CS+1)|0;if(a>0&&b>0&&a<gw-1&&b<gh-1)RH[b*gw+a]+=AL[i]*Math.exp(-(T-B[i])*.22)}
  const eps=dt*1.1;
  for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;P[i]*=.8;DV0[i]=V[i+1]-V[i-1]-U[i+gw]+U[i-gw]}
  const dmp=1-dt*.62;
  for(let y=2;y<gh-2;y++)for(let x=2;x<gw-2;x++){const i=y*gw+x;const a=Math.abs(DV0[i+1])-Math.abs(DV0[i-1]),b=Math.abs(DV0[i+gw])-Math.abs(DV0[i-gw]),l=Math.hypot(a,b)+.5;U[i]=(U[i]+eps*b/l*DV0[i])*dmp;V[i]=(V[i]-eps*a/l*DV0[i]+dt*Math.min(RH[i],10)*3.4*(1-pull))*dmp}
  for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;DV0[i]=.5*(U[i+1]-U[i-1]+V[i+gw]-V[i-gw])}
  for(let k=0;k<16;k++)for(let y=1;y<gh-1;y++)for(let i=y*gw+1,e=i+gw-2;i<e;i++)P[i]+=1.6*((P[i-1]+P[i+1]+P[i-gw]+P[i+gw]-DV0[i])*.25-P[i]);
  for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;U[i]-=.5*(P[i+1]-P[i-1]);V[i]-=.5*(P[i+gw]-P[i-gw])}
  const tp=((G.top/CS+1)|0);for(let y=0;y<=tp;y++)for(let x=0;x<gw;x++)V[y*gw+x]=Math.max(0,V[y*gw+x]);
  U0.set(U);V0.set(V);const s=dt/CS;
  for(let y=1;y<gh-1;y++)for(let x=1;x<gw-1;x++){const i=y*gw+x;let a=x-U0[i]*s,b=y-V0[i]*s;a=a<0?0:a>gw-1.01?gw-1.01:a;b=b<0?0:b>gh-1.01?gh-1.01:b;const ia=a|0,ib=b|0,fa=a-ia,fb=b-ib,j=ib*gw+ia,c0=(1-fa)*(1-fb),c1=fa*(1-fb),c2=(1-fa)*fb,c3=fa*fb;U[i]=U0[j]*c0+U0[j+1]*c1+U0[j+gw]*c2+U0[j+gw+1]*c3;V[i]=V0[j]*c0+V0[j+1]*c1+V0[j+gw]*c2+V0[j+gw+1]*c3}}
 let nx=0,ny=0;const nz=(x,y,k)=>{x=x*k+512;y=y*k+512;const a=x|0,b=y|0,f=x-a,g=y-b,i=(b&127)*NS,j=((b+1)&127)*NS,p=a&127,q=(a+1)&127,c0=(1-f)*(1-g),c1=f*(1-g),c2=(1-f)*g,c3=f*g;nx=NX[i+p]*c0+NX[i+q]*c1+NX[j+p]*c2+NX[j+q]*c3;ny=NY[i+p]*c0+NY[i+q]*c1+NY[j+p]*c2+NY[j+q]*c3};
 // η κλωστή κρατιέται λεία: κάθε σημείο της τείνει λίγο προς τα γειτονικά του
 function relax(k){const R=cnt/M;for(let r=1;r<R-1;r++){if(ST[r]||ST[r+1])continue;for(let j=0,i=r*M;j<M;j++,i++){if(AL[i]===0||AL[i+M]===0)continue;X[i]+=k*((X[i-M]+X[i+M])*.5-X[i]);Y[i]+=k*((Y[i-M]+Y[i+M])*.5-Y[i])}}}
 function carry(dt){
  const ox=T*2.1,oy=-T*1.6,sp=leave?50+330*Math.pow(Math.min(1.7,leave.t),1.6):0;let far=0;
  const step=(x,y,age,mo,i)=>{let a=x/CS+1,b=y/CS+1;a=a<0?0:a>gw-1.01?gw-1.01:a;b=b<0?0:b>gh-1.01?gh-1.01:b;const ia=a|0,ib=b|0,fa=a-ia,fb=b-ib,j=ib*gw+ia,c0=(1-fa)*(1-fb),c1=fa*(1-fb),c2=(1-fa)*fb,c3=fa*fb;
   let vx=U[j]*c0+U[j+1]*c1+U[j+gw]*c2+U[j+gw+1]*c3,vy=V[j]*c0+V[j+1]*c1+V[j+gw]*c2+V[j+gw+1]*c3;
   nz(x+ox,y+oy,.105);const ax=nx,ay=ny;nz(x-oy+300,y-ox+90,.04);const k=(.22+.78*Math.exp(-age*.20))*Math.min(1,age*1.6);
   vx+=(ax*8.5*mo+nx*13)*k;vy+=(ay*8.5*mo+ny*13)*k;const m=(.30+.70*Math.exp(-age*.13))*mo;rx=vx*(m*.8+.2*k);ry=vy*(m*.8+.2*k)};
  let rx=0,ry=0;
  for(let i=0;i<cnt;i++){if(AL[i]===0)continue;const age=T-B[i];step(X[i],Y[i],age,MO[i],i);
   if(KR[(i/M)|0]){ // πέφτει από το σκαρί σαν στήλη και ανοίγει προς τα κάτω
    const f=1-Math.exp(-age*1.9),e=f*f*(3-2*f),sx=G.hx+BL.stem[0][0]*G.img,tx=sx+(HX[i]-sx)*e*e,ty=G.top+5+(HY[i]-G.top-5)*f,k=Math.min(1,dt*(2.2+3*f));
    X[i]+=(tx-X[i])*k+rx*dt*(.5*(1-e)+.06);Y[i]+=(ty-Y[i])*k+ry*dt*(.5*(1-e)+.06);continue}
   if(sp){const dx=G.hx+(i%M-M/2)*.55-X[i],dy=G.hy-Y[i],l=Math.hypot(dx,dy)+1e-3,near=Math.min(1,l/200),w=pull;const s=sp*(.8+.4*TP[i%M]);if(l<Math.max(9,s*dt*1.2)){X[i]=G.hx+(i%M-M/2)*.55;Y[i]=G.hy;AL[i]=0;continue}
    const sw=.55*near*Math.sin(l*.016+T*1.4+(i%2)*1.6);rx=rx*(1-w*.7)+w*s*(dx/l-dy/l*sw);ry=ry*(1-w*.7)+w*s*(dy/l+dx/l*sw);if(l>far)far=l}
   else{const j=i%M,h=dt*(j%5===0?.03:j%3===0?.30:1.5)*Math.min(1,age);X[i]+=(HX[i]-X[i])*h;Y[i]+=(HY[i]-Y[i])*h}
   X[i]+=rx*dt;Y[i]+=ry*dt;if(Y[i]<G.top+4&&!sp)Y[i]=G.top+4}
  for(let i=dust.length-1;i>=0;i--){const d=dust[i],age=T-d.b;step(d.x,d.y,age,1,0);let vx=rx*.7+d.vx*Math.exp(-age*1.3),vy=ry*.7+d.vy*Math.exp(-age*1.3)+1.2;
   if(sp){const dx=G.hx-d.x,dy=G.hy-d.y,l=Math.hypot(dx,dy);if(l<12){dust.splice(i,1);continue}vx+=pull*sp*.8*dx/l;vy+=pull*sp*.8*dy/l}
   d.x+=vx*dt;d.y+=vy*dt}
  return far}
 let LB=new Float32Array(CAP*7);const DB=new Float32Array(900*4);
 function draw(){
  let n=0;const over=0;
  for(let r=1,R=cnt/M;r<R;r++){if(ST[r])continue;const f=over?Math.min(1,r*M/over):1,i0=r*M;for(let j=0;j<M;j++){const b=i0+j,a=b-M;if(AL[b]===0&&AL[a]===0)continue;const dx=X[b]-X[a],dy=Y[b]-Y[a],l=Math.sqrt(dx*dx+dy*dy);if(l>95&&!leave)continue;
    // όσο τεντώνεται η κλωστή, τόσο λεπταίνει
    const age=T-B[b],st=Math.min(1.25,Math.pow((LN[b]+1)/(l+1),.62)),al=(AL[a]+AL[b])*.5*st*f*(KR[r]?bf:1)*Math.min(1,age*9+.25)*(.42+.58*Math.exp(-age*.045));if(al<.012)continue;
    LB[n++]=X[a];LB[n++]=Y[a];LB[n++]=X[b];LB[n++]=Y[b];LB[n++]=al;LB[n++]=HU[b];LB[n++]=(HU[b]>1.5?1:0)+(KR[r]?2:0)}}
  const c=n/7;gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(vl);gl.useProgram(PL.p);gl.uniform2f(PL.u.sz,W,Hh);if(c){gl.bindBuffer(gl.ARRAY_BUFFER,lb);gl.bufferData(gl.ARRAY_BUFFER,LB.subarray(0,n),gl.DYNAMIC_DRAW)}
  const bw=base();for(const[t,w,k]of[[tf,Math.max(.62,.95/D),1],[b1,bw*.22,1]]){gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,t.w,t.h);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(PL.u.wd,w);if(c)gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,c)}
  gl.disable(gl.BLEND);gl.bindVertexArray(vq);gl.useProgram(PB.p);gl.activeTexture(gl.TEXTURE0);
  for(const[s,d,x,y]of[[b1,b2,1,0],[b2,b1,0,1]]){gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform1i(PB.u.t,0);gl.uniform2f(PB.u.d,x/d.w,y/d.h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(PO.p);gl.bindTexture(gl.TEXTURE_2D,tf.t);gl.uniform1i(PO.u.f,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,b1.t);gl.uniform1i(PO.u.b,1);gl.uniform2f(PO.u.sz,W,Hh);gl.uniform2f(PO.u.e,1.2/b1.w,1.2/b1.h);gl.uniform1f(PO.u.top,G.top);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,kt);gl.uniform1i(PO.u.k,2);gl.uniform1f(PO.u.kf,kt&&BL?kf:0);if(BL)gl.uniform4f(PO.u.kb,G.hx+BL.box[0]*G.img,G.hy+BL.box[1]*G.img,BL.box[2]*G.img,BL.box[3]*G.img);gl.activeTexture(gl.TEXTURE0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  let m=0;for(const d of dust){const age=T-d.b,tw=.45+.55*Math.pow(.5+.5*Math.sin(T*d.f*1.7+d.p),2);DB[m++]=d.x;DB[m++]=d.y;DB[m++]=Math.max(1.5/D,d.r*1.9);DB[m++]=tw*Math.min(1,age*2.5)*(.5+.5*Math.exp(-age*.05))}
  if(m){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(vd);gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.bufferData(gl.ARRAY_BUFFER,DB.subarray(0,m),gl.DYNAMIC_DRAW);gl.useProgram(PD.p);gl.uniform2f(PD.u.sz,W,Hh);gl.uniform1f(PD.u.dp,D);gl.drawArrays(gl.POINTS,0,m/4);gl.disable(gl.BLEND)}
 }
 function step(now){
  raf=0;if(dead)return;
  // Αργή συσκευή: λιγότερα pixel για το μελάνι, ώστε να ακολουθεί το χέρι. Το φιλμ δεν επηρεάζεται.
  if(last&&!cv.manual){ft+=now-last;if(++fn===45){if(ft/fn>27&&Q>.55){Q*=.75;drop(tf);tf=null}ft=fn=0}}
  size();const dt=Math.min(.033,last?(now-last)/1e3:.016);last=now;T+=dt;
  if(pen&&cnt>CAP-M*130){end();cv.dispatchEvent(new Event('inkout'))}
  if(pen)drive(pen,dt);for(let i=tails.length-1;i>=0;i--)if(!drive(tails[i],dt))tails.splice(i,1);
  if(leave){leave.t+=dt;pull=Math.min(1,leave.t/.9);if(BL&&!born&&leave.t>(cnt?.55:.05))born={t:0,n:0};if(born)birth(dt)}
  water(dt);const far=carry(dt);relax(leave?.03:.11);
  if(leave&&!tails.length){if((far===0||leave.t>5.5)&&(!BL||born&&born.done)&&!leave.c){leave.c=1;cv.dispatchEvent(new Event('inkland'))}if(leave.c){leave.q=(leave.q||0)+dt;if(BL){bf=Math.max(0,1-leave.q/.8);kf=bf}if(leave.q>(BL?.85:0)&&!leave.d){leave.d=1;leave.cb()}if(leave.q>2){stop();return}}}
  if(!cv.noDraw)draw();if(!cv.manual)go()}
 const go=()=>{if(!raf&&!dead)raf=requestAnimationFrame(step)};
 function stop(){dead=true;cancelAnimationFrame(raf);cv.hidden=true;gl.getExtension('WEBGL_lose_context')?.loseContext()}
 size();go();
 return{begin,add,end,stop,stat,rec,get wrote(){return!!wrote},get leaving(){return!!leave},leave(cb){end();leave={cb,t:0}},_step:step,get count(){return cnt},calm(v){kf=v}}
};

// Το πανί στον φάρο: το ίδιο σχήμα με τις ίδιες κλωστές, σαν ζωγραφισμένο στο χαρτί.
// Συντεταγμένες: κομμάτι 560×420 της εικόνας 4K, σε διπλή κλίμακα (1120×840).
window.InkSail=function(cv,rec){
 const K=1.6,W=1120,H=840;cv.width=W*K;cv.height=H*K;const g=cv.getContext('2d'),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},b=mk(cv.width,cv.height),o=b.getContext('2d'),sm=mk(W/5,H/5),m=sm.getContext('2d');
 const R0=rec.filter(q=>q[7]>.03),R=[];
 // πυκνή, λεία γραμμή· στις γωνίες οι κατευθύνσεις αλληλοαναιρούνται και η πινελιά στενεύει μόνη της
 for(let i=0;i<R0.length-1;i++){const a=R0[Math.max(0,i-1)],b=R0[i],c=R0[i+1],d=R0[Math.min(R0.length-1,i+2)];for(let q=0;q<4;q++){const t=q/4,o=b.map((v,z)=>v+(c[z]-v)*t);for(const z of[0,1])o[z]=.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*t*t+(3*b[z]-a[z]-3*c[z]+d[z])*t*t*t);R.push(o)}}
 for(let n=0;n<3;n++){const X=R.map(q=>[q[0],q[1]]);for(let i=2;i<R.length-2;i++)for(const z of[0,1])R[i][z]=(X[i-2][z]+2*X[i-1][z]+2*X[i][z]+2*X[i+1][z]+X[i+2][z])/8}
 {const D=R.map((q,i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[x/l,y/l]});R.forEach((q,i)=>{let x=0,y=0,n=0;for(let z=-7;z<=7;z++){const d=D[i+z];if(d){const w=8-Math.abs(z);x+=d[0]*w;y+=d[1]*w;n+=w}}q[4]=x/n;q[5]=y/n})}
let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const q of R){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
 const w=Math.max(x1-x0,40),h=Math.max(y1-y0,40),M=46,N=R.length,mw=R.reduce((a,q)=>Math.max(a,q[2]),1),CS=[[585,470],[585,545],[585,600]];let CX=585,CY=470;
 // το τρίγωνο του πανιού (με περιθώριο), πάνω από το χείλος του σκαριού
 const PG=[[600,125],[935,530],[935,800],[870,800],[140,612]],inside=(x,y)=>{for(let i=0;i<5;i++){const a=PG[i],b=PG[(i+1)%5];if((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0])<0)return false}return true};
 let k=Math.min(4,620/w,420/h),half=0,L=[];
 const make=()=>{L=[];half=Math.max(7,Math.min(17,mw*k));
 for(let j=0;j<M;j++){const c=j%2,o0=j/(M-1)*2-1,cl=Math.round(o0*3.5)/3.5,gd=j%6===5,r1=Math.abs(Math.sin(j*12.9898)*43758.5453)%1,en=gd?.5+.5*r1:.06+.5*r1,sd=r1*40,p=new Float32Array(N*2),a=new Float32Array(N);
  for(let i=0;i<N;i++){const[x,y,ww,t,dx,dy,s,kk]=R[i],nx=-dy,ny=dx,of=c?-1:1,q=o0+(cl-o0)*(.15+.75*Math.min(1,t*1.6)),tw=Math.sin(s/64+c*2.4),d=half*ww/mw*(of*.45*Math.sin(s/118)+q*(.34+.6*Math.abs(tw)))*(1+1.3*t)+half*(.16+.5*t)*(Math.sin(s/53+sd)*.6+Math.sin(s/23+sd*1.7)*.4);
   const X=CX+(x-(x0+x1)/2)*k+nx*d,Y=CY+(y-(y0+y1)/2)*k+ny*d;p[i*2]=X;p[i*2+1]=Y;a[i]=kk*(gd?.16+1.5*Math.min(1,t*3):1)*Math.max(0,Math.min(1,(en-t)/.12))}
  L.push({p,a,c:gd?[176,122,34]:c?[206,74,58]:[38,66,160],w:gd?1.6:.8+1.5*Math.abs(Math.sin(j*7.3))**3})}}
 {const k0=k;let best=[0,585,470];for(const c of CS){[CX,CY]=c;k=k0;for(let n=0;n<40;n++){make();let ok=true;for(const l of L){for(let i=0;i<l.p.length&&ok;i+=2)if(l.a[i/2]>.02&&!inside(l.p[i],l.p[i+1]))ok=false;if(!ok)break}if(ok)break;k*=.93}if(k>best[0])best=[k,CX,CY]}[k,CX,CY]=best;make()}
 // λεπτές έλικες που ξεφεύγουν από τη γραμμή, όπως στα άλλα σχέδια του καραβιού
 const W2=[];{const st=R.findIndex(q=>q[3]>.02),n=st<0?N:st;for(let v=0;v<7;v++){const i=Math.floor(n*(v+.55)/7);if(i<9||i>N-9)continue;const l=L[(v*13+2)%M].p,sg=v%2?1:-1;let a=Math.atan2(l[i*2+1]-l[i*2-5],l[i*2]-l[i*2-6]),x=l[i*2],y=l[i*2+1];const p=[x,y],g3=v%3===1;for(let q=0;q<34;q++){const u=q/34;a+=sg*(.015+.26*u*u);x+=Math.cos(a)*2.1*(1-.35*u);y+=Math.sin(a)*2.1*(1-.35*u);p.push(x,y)}W2.push({i,p,c:g3?[176,122,34]:v%2?[206,74,58]:[38,66,160]})}}
 const sp=[];for(let i=9;i<N;i+=17){const q=(Math.sin(i*12.9898)*43758.5453)%1,z=(Math.sin(i*78.233)*12543.123)%1,l=L[(i*7)%M].p;sp.push([i,l[i*2]+q*half*2.6,l[i*2+1]+z*half*2.6,.9+Math.abs(q*z)*2.2])}
 return function draw(t){
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);if(t<=0||N<2)return;const e=Math.max(1,Math.min(N-1,t*(N-1)));
  o.setTransform(K,0,0,K,0,0);o.clearRect(0,0,W,H);o.save();o.beginPath();o.moveTo(600,85);for(const q of[[975,525],[975,840],[855,840],[90,642]])o.lineTo(...q);o.clip();o.lineCap='butt';o.lineJoin='round';
  for(const l of L){const n=Math.floor(e-(l.w-1.2)*18);for(let i=0;i<n;i+=8){const z=Math.min(n,i+8);if(l.a[i]<.01)continue;o.globalAlpha=Math.min(1,l.a[i]*.66);o.strokeStyle=`rgb(${l.c})`;o.lineWidth=l.w;o.beginPath();o.moveTo(l.p[i*2],l.p[i*2+1]);for(let q=i+1;q<=z;q++)o.lineTo(l.p[q*2],l.p[q*2+1]);o.stroke()}}
  for(const w of W2){const n=Math.min(34,(e-w.i)*.3);o.strokeStyle=`rgb(${w.c})`;for(let q=0;q<n-1;q++){o.globalAlpha=.8*(1-q/44);o.lineWidth=2.1*(1-q/40);o.beginPath();o.moveTo(w.p[q*2],w.p[q*2+1]);o.lineTo(w.p[q*2+2],w.p[q*2+3]);o.stroke()}}
  o.restore();o.globalAlpha=1;m.clearRect(0,0,sm.width,sm.height);m.imageSmoothingQuality='high';m.drawImage(b,0,0,sm.width,sm.height);
  o.fillStyle='rgb(180,126,36)';for(const s of sp){if(s[0]>e)break;o.globalAlpha=.75;o.beginPath();o.arc(s[1],s[2],s[3],0,7);o.fill()}o.globalAlpha=1;
  g.imageSmoothingQuality='high';g.globalAlpha=.75;g.drawImage(sm,0,0,cv.width,cv.height);g.globalAlpha=1;g.drawImage(b,0,0)}
};
})();
