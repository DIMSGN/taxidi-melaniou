// Η αναμονή: ο επισκέπτης γράφει στο νερό όσο κατεβαίνει το φιλμ.
const WQ=new URLSearchParams(location.search).get('w'),WS=WQ==null?20:Math.max(0,+WQ||0),W0=performance.now(); // μόνο για τη δοκιμή: ελάχιστη διάρκεια
document.querySelectorAll('#dok a').forEach(a=>{if(a.search==='?w='+WS)a.setAttribute('aria-current','true')});
let ink=null,gone=false,full=false,lastPen=-1e9,wrote=false,gift=null,sayT=0,told='';
const VERSES=['Πριν γίνει καράβι, ήταν ένα λευκό χαρτί.','Κάποιος το δίπλωσε στα δύο, να χωρά στην τσέπη.','Ύστερα το ξαναδίπλωσε, να αντέχει στο νερό.','Δεν του έδωσε χάρτη. Του έδωσε μόνο μελάνι.','Το άφησε στο νερό μια νύχτα χωρίς φεγγάρι.','Από τότε παίρνει κάτι από όποιον συναντά.','Απόψε συνάντησε εσάς.'];
function say(t){if(t===told)return;told=t;const e=$('say');e.classList.add('x');clearTimeout(sayT);sayT=setTimeout(()=>{e.textContent=t;e.classList.remove('x')},e.textContent?600:60)}
function fill(){if(!gate||gone)return;const all=segs.every(s=>s.state>1),sim=WS?(performance.now()-W0)/WS/1e3:1,k=all&&sim>=1?1:Math.min(.99,got/MB[size]/1e6,sim);root.style.setProperty('--g',k.toFixed(3));
 const n=Math.round(k*100),e=$('pct');e.textContent=`Φορτώνει το φιλμ, ${n}%`;e.setAttribute('aria-valuenow',n);full=k===1}
function free(){if(!gate)return;gate=false;gone=true;keep();root.classList.remove('lock');root.classList.add('open');$('now').hidden=$('undo').hidden=true;$('say').classList.add('x');setTimeout(()=>{root.classList.remove('gate','open');root.style.removeProperty('--g');if(ink&&!ink.leaving)ink.stop()},1900);kick()}
// Κρατά τη γραμμή του επισκέπτη μόνο στη μνήμη της σελίδας, για το πανί. Δεν στέλνεται πουθενά.
function keep(){if(gift||!ink)return;const s=ink.strokes.filter(s=>!s.demo&&s.p.length&&s.go==null).map(s=>s.p.map(q=>[q.x,q.y,q.s,q.w??1,.5+.5*Math.sin(q.s/95+s.seed)]));
 if(!s.length)return;gift=s;sail=InkSail(close.querySelector('.p'),s);U=U0+XS;track.style.height=`calc(100vh*${(U+1).toFixed(2)})`;close.querySelector('img').src='../media/stop-5-4k.jpg'}
function leave(){if(!gate||gone)return;gone=true;$('now').hidden=$('undo').hidden=true;$('say').classList.add('x');root.style.setProperty('--g',1);if(!ink)return free();ink.end();keep();ink.leave(free)}
function waitInk(){
 const cv=$('ink'),clock=setInterval(()=>{if(!gate||gone){clearInterval(clock);return}fill();tick()},120);
 const img=secs[0].querySelector('img');cv.hidden=false;
 ink=InkWater(cv,()=>{const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,q=Math.max(w/16,h/9),p=lerp(PX,0)/100,ox=(w-q*16)*p,oy=(h-q*9)/2;return{w,h,img:q*16,hx:ox+q*16*.6385,hy:oy+q*9*.343,top:oy+q*9*.338}});
 if(!ink){cv.hidden=true}
 let id=null,demo=null,nextDemo=2.4,vi=-1,vt=0;const t0=performance.now(),sec=()=>(performance.now()-t0)/1e3;
 const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cv.onpointerdown=e=>{if(!ink||gone||id!=null||e.button)return;e.preventDefault();id=e.pointerId;try{cv.setPointerCapture(id)}catch{}
  if(demo){ink.end();if(demo.go==null)ink.pullStroke(demo,0);demo=null}ink.begin(...at(e));wrote=true;lastPen=sec()};
 cv.onpointermove=e=>{if(e.pointerId!==id||gone)return;for(const x of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])ink.add(...at(x));lastPen=sec()};
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(e.pointerId!==id)return;id=null;if(!gone)ink.end();lastPen=sec()};
 $('undo').onclick=()=>{ink.clear();wrote=false;lastPen=-1e9;nextDemo=sec()+9;vt=0};
 // Το μελάνι δείχνει μόνο του τι γίνεται: μια μικρή γραμμή γράφεται και κυλά στη βάρκα.
 function show(){const g=ink.geo(),k=g.img*.052,x=g.hx-k*2.1,y=g.hy+k*2.9;let i=0;const f=t=>[x+k*(t*3.4-.62*Math.sin(t*12.6)),y+k*(-.62*Math.cos(t*12.6)+.25*Math.sin(t*5))];
  demo=ink.begin(...f(0),true);const me=demo,s0=sec(),run=()=>{if(demo!==me||gone)return;const t=Math.min(1,(sec()-s0)/2.1);while(i<t*110){i++;ink.add(...f(i/110))}if(t<1)requestAnimationFrame(run);else{ink.end();setTimeout(()=>{if(me.go==null&&!gone){ink.pullStroke(me,0)}if(demo===me)demo=null},900)}};run()}
 function tick(){
  const t=sec(),idle=t-lastPen;
  if(!ink){if(t>1.2&&t>vt){vi=Math.min(vi+1,VERSES.length-1);say(VERSES[vi]);vt=t+5.5}if(full)leave();return}
  $('undo').hidden=!wrote;
  if(!wrote&&t>nextDemo&&!full){show();nextDemo=t+13}
  if(full){if(!wrote||id==null&&idle>3.2){if(!demo||wrote)return leave();return}
   say('Όλα είναι έτοιμα. Φεύγουμε όποτε θέλετε.');$('now').textContent='Ξεκινήστε';$('now').hidden=false;return}
  if(t<.9)return;
  if(wrote&&idle<7){say('Το καράβι θα το πάρει μαζί του.');vt=0;return}
  if(!wrote&&t<8.5){say('Δώστε του κάτι να πάρει μαζί. Γράψτε ή ζωγραφίστε στο νερό.');return}
  if(t>vt){vi++;if(vi>=VERSES.length){vi=-1;say('Δώστε του κάτι να πάρει μαζί. Γράψτε ή ζωγραφίστε στο νερό.')}else say(VERSES[vi]);vt=t+5.6}
 }
}
// Στον φάρο: η εικόνα πλησιάζει στο πανί με το σκρολ, η γραμμή ξαναγράφεται, και μετά η εικόνα απομακρύνεται.
const close=$('close'),XS=2.1;let sail=null,cq=0,nr=0,nt=0,drawn=-1,shot=false;
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10)};
function near(){if(gift&&!nr)nr=requestAnimationFrame(look)}
function look(now){
 nr=0;if(!gift||!on){close.classList.remove('v');stage.classList.remove('quiet');return}
 const u=prog()*U,a=A[N-1]+H[N-1]*.5+.05,g=clamp((u-a)/(U-a-.25)),dt=Math.min(50,now-(nt||now-16));nt=now;
 cq+=(g-cq)*(1-Math.exp(-dt*.009));if(Math.abs(g-cq)<4e-4)cq=g;
 const w=close.clientWidth,h=close.clientHeight,q=Math.max(w/16,h/9),W=q*16,Hh=q*9,ox=(w-W)*PX[N-1]/100,oy=(h-Hh)/2,d=close.firstElementChild;
 const z=ss(0,.30,cq)*(1-ss(.72,1,cq)),narrow=innerWidth<=820,Z=narrow?3.1:2.7,k=1+(Z-1)*z,sx=ox+W*.6406,sy=oy+Hh*.432,tx=sx+(w*.5-sx)*z,ty=sy+(h*.5-sy)*z;
 d.style.cssText=`left:0;top:0;width:${W}px;height:${Hh}px;transform-origin:0 0;transform:translate(${tx-W*.6406*k}px,${ty-Hh*.432*k}px) scale(${k})`;
 const img=close.querySelector('img'),kv=segs[sh]?.v,kc=close.querySelector('.k');
 if(cq>0&&!shot&&kv&&sh===segs.length-1&&!kv.seeking&&kv.videoWidth){kc.width=kv.videoWidth;kc.height=kv.videoHeight;kc.getContext('2d').drawImage(kv,0,0);shot=true}if(cq===0)shot=false;
 const ok=cq>0&&shot&&img.complete&&img.naturalWidth>0;img.style.opacity=ss(.05,.26,cq); // ξεκινά από το ίδιο το καρέ του φιλμ, ώστε το πέρασμα να μη φαίνεται
 close.classList.toggle('v',ok);stage.classList.toggle('quiet',cq<.86&&want()>N-1.5);
 const t=clamp((cq-.27)/.36);if(Math.abs(t-drawn)>1e-4){sail(t);drawn=t}
 if(cq!==g||cq>0&&!ok)near()}
