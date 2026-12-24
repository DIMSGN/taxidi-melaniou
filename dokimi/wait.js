// Η αναμονή: ο επισκέπτης γράφει στο νερό όσο κατεβαίνει το φιλμ.
const WQ=new URLSearchParams(location.search).get('w'),WS=WQ==null?20:Math.max(0,+WQ||0),W0=performance.now(); // μόνο για τη δοκιμή: ελάχιστη διάρκεια
document.querySelectorAll('#dok a').forEach(a=>{if(a.search==='?w='+WS)a.setAttribute('aria-current','true')});
let ink=null,gone=false,full=false,lastPen=-1e9,wrote=false,gift=null,sayT=0,told='';
const VERSES=['Πριν γίνει καράβι, ήταν ένα λευκό χαρτί.','Κάποιος το δίπλωσε στα δύο, να χωρά στην τσέπη.','Ύστερα το ξαναδίπλωσε, να αντέχει στο νερό.','Δεν του έδωσε χάρτη. Του έδωσε μόνο μελάνι.','Το άφησε στο νερό μια νύχτα χωρίς φεγγάρι.','Κανείς δεν ξέρει πού πηγαίνει.'];
function say(t){if(t===told)return;told=t;const e=$('say');e.classList.add('x');clearTimeout(sayT);sayT=setTimeout(()=>{e.textContent=t;e.classList.remove('x')},e.textContent?600:60)}
function fill(){if(!gate||gone)return;const all=segs.every(s=>s.state>1),sim=WS?(performance.now()-W0)/WS/1e3:1,k=all&&sim>=1?1:Math.min(.99,got/MB[size]/1e6,sim);root.style.setProperty('--g',k.toFixed(3));
 const n=Math.round(k*100),e=$('pct');e.textContent=`Φορτώνει το φιλμ, ${n}%`;e.setAttribute('aria-valuenow',n);full=k===1}
function free(){if(!gate)return;gate=false;gone=true;if(ink&&!ink.leaving)ink.calm(0);keep();root.classList.remove('lock');root.classList.add('open');$('now').hidden=true;$('say').classList.add('x');setTimeout(()=>{root.classList.remove('gate','open');root.style.removeProperty('--g');if(ink&&!ink.leaving)ink.stop()},1900);kick()}
// Κρατά τη γραμμή του επισκέπτη μόνο στη μνήμη της σελίδας, για το πανί. Δεν στέλνεται πουθενά.
function keep(){if(gift||!ink||!wrote||ink.rec.length<8)return;gift=ink.rec.map(q=>[...q]);sail=InkSail(close.querySelector('.p'),gift);U=U0+XS;track.style.height=`calc(100vh*${(U+1).toFixed(2)})`;close.querySelector('img').src='../media/stop-5-4k.jpg'}
function leave(){if(!gate||gone)return;gone=true;$('now').hidden=true;$('say').classList.add('x');root.style.setProperty('--g',1);if(!ink)return free();ink.end();ink.leave(()=>{keep();free()})}
function waitInk(){
 const cv=$('ink'),clock=setInterval(()=>{if(!gate||gone){clearInterval(clock);return}fill();tick()},120);
 const img=secs[0].querySelector('img');cv.hidden=false;
 ink=InkWater(cv,()=>{const w=cv.clientWidth||innerWidth,h=cv.clientHeight||innerHeight,H0=img.clientHeight||h,q=Math.max(w/16,H0/9),p=lerp(PX,0)/100,ox=(w-q*16)*p,oy=(H0-q*9)/2;return{w,h,img:q*16,hx:ox+q*16*.6385,hy:oy+q*9*.343,top:oy+q*9*.338}});
 if(!ink){cv.hidden=true}
 // Όσο περιμένουμε, το νερό κάτω από το σκαρί είναι ήσυχο (το ζωγραφίζει το ink.js). Στο 100% το μελάνι του καραβιού βγαίνει ζωντανό και γίνεται το πρώτο καρέ του φιλμ.
 let id=null,done=false,moved=0,p0=null,vi=-1,vt=0;const t0=performance.now(),sec=()=>(performance.now()-t0)/1e3;
 const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 // Μία κίνηση: ό,τι ζωγραφιστεί ως το σήκωμα του χεριού μένει. Ένα τυχαίο άγγιγμα δεν μετρά.
 const fin=()=>{id=null;if(gone)return;ink.end();lastPen=sec();if(moved>60){done=true;cv.style.cursor='default'}else{ink.rec.length=0}};
 cv.onpointerdown=e=>{if(!ink||gone||done||id!=null||e.button)return;e.preventDefault();id=e.pointerId;try{cv.setPointerCapture(id)}catch{}moved=0;p0=at(e);ink.rec.length=0;ink.begin(...p0);lastPen=sec()};
 cv.onpointermove=e=>{if(e.pointerId!==id||gone)return;const l=e.getCoalescedEvents?.()||[];for(const x of l.length?l:[e]){const p=at(x);moved+=Math.hypot(p[0]-p0[0],p[1]-p0[1]);p0=p;ink.add(...p)}if(moved>60)wrote=true;lastPen=sec()};
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(e.pointerId===id)fin()};
 cv.addEventListener('inkout',()=>{if(id!=null)fin()});
 const ASK='Ζωγραφίστε στο νερό, με μία κίνηση.';
 function tick(){
  const t=sec(),idle=t-lastPen;
  if(full){if(id==null&&(!wrote||idle>3.4))return leave();if(id!=null)say('Όλα είναι έτοιμα. Τελειώστε με την ησυχία σας.');return}
  if(t<.9)return;
  if(id!=null)return;
  if(wrote&&idle<2.5){say('');vt=0;return}
  if(ink&&!wrote&&t<11){say(ASK);return}
  if(t>vt){vi++;if(vi>=VERSES.length){vi=-1;if(ink&&!wrote)say(ASK)}else say(VERSES[vi]);vt=t+5.6}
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
