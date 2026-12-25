// Η αναμονή της σελίδας, όσο κατεβαίνει το φιλμ.
const WQ=new URLSearchParams(location.search).get('w'),WS=WQ==null?20:Math.max(0,+WQ||0),W0=performance.now(); // μόνο για τη δοκιμή: ελάχιστη διάρκεια
document.querySelectorAll('#dok a').forEach(a=>{if(a.search==='?w='+WS)a.setAttribute('aria-current','true')});
let gone=false,full=false,pre=null,endPre=null,sayT=0,told='';
const VERSES=['Πριν γίνει καράβι, ήταν ένα λευκό χαρτί.','Κάποιος το δίπλωσε στα δύο, να χωρά στην τσέπη.','Ύστερα το ξαναδίπλωσε, να αντέχει στο νερό.','Δεν του έδωσε χάρτη. Του έδωσε μόνο μελάνι.','Το άφησε στο νερό μια νύχτα χωρίς φεγγάρι.','Κανείς δεν ξέρει πού πηγαίνει.'];
function say(t){if(t===told)return;told=t;const e=$('say');e.classList.add('x');clearTimeout(sayT);sayT=setTimeout(()=>{e.textContent=t;e.classList.remove('x')},e.textContent?600:60)}
function fill(){if(!gate||gone)return;const all=segs.every(s=>s.state>1),sim=WS?(performance.now()-W0)/WS/1e3:1,k=all&&sim>=1?1:Math.min(.99,got/MB[size]/1e6,sim);root.style.setProperty('--g',k.toFixed(3));
 const n=Math.round(k*100),e=$('pct');e.textContent=`Φορτώνει το φιλμ, ${n}%`;e.setAttribute('aria-valuenow',n);full=k===1}
function free(){if(!gate)return;gate=false;gone=true;root.classList.remove('lock');root.classList.add('open');$('now').hidden=true;$('say').classList.add('x');setTimeout(()=>{root.classList.remove('gate','open');root.style.removeProperty('--g');if(pre){pre.remove();pre=null}},1900);kick()}
// Στο 100% το μελάνι μαζεύεται πίσω στο πρώτο καρέ με τη δική του κίνηση, και από εκεί συνεχίζει το φιλμ με το σκρολ.
function leave(){if(!gate||gone)return;gone=true;$('now').hidden=true;$('say').classList.add('x');root.style.setProperty('--g',1);if(endPre)endPre(free);else free()}
// Η αναμονή: το πρώτο δευτερόλεπτο του ίδιου του φιλμ σε αργή κίνηση (3 φορές πιο αργά, με τα ενδιάμεσα καρέ υπολογισμένα ανάμεσα σε γειτονικά καρέ του φιλμ), πρώτα προς τα εμπρός και μετά προς τα πίσω, σε ένα αρχείο.
// Το βίντεο παίζει κανονικά, ώστε κάθε ανανέωση της οθόνης να δείχνει νέα εικόνα. Όσο ο επισκέπτης κρατά πατημένο ή κινεί το χέρι παίζει το άνοιγμα, αλλιώς το μάζεμα. Στα άκρα σαλεύει αργά, δεν μένει ποτέ ακίνητο.
function waitInk(){
 const clock=setInterval(()=>{if(!gate||gone){clearInterval(clock);return}fill();tick()},120),t0=performance.now(),sec=()=>(performance.now()-t0)/1e3;
 const NF=178,L=2*NF-1,BAND=24,SLOW=.22;let lp=null,held=false,id=null,stir=-9,used=false,turn=false,out=null,vi=-1,vt=0;
 const v=document.createElement('video');Object.assign(v,{muted:true,playsInline:true,preload:'auto',tabIndex:-1,loop:true});v.setAttribute('playsinline','');v.setAttribute('muted','');v.setAttribute('aria-hidden','true');v.className='pv';
 fetch(`slow-${size}.mp4`).then(r=>r.ok?r.blob():Promise.reject()).then(async b=>{
  v.src=URL.createObjectURL(b);await new Promise((y,no)=>{v.onloadeddata=y;v.onerror=no;v.load()});
  if(!gate||gone)return;segs[0].v.after(v);pre=v;v.playbackRate=SLOW;await v.play();v.classList.add('show');
  endPre=cb=>{out=cb};requestAnimationFrame(run)}).catch(()=>{});
 const rate=r=>{if(Math.abs(v.playbackRate-r)>.01)v.playbackRate=r};
 // Αλλαγή φοράς: το ίδιο καρέ υπάρχει και στο άλλο μισό του αρχείου, οπότε η εικόνα δεν αλλάζει τη στιγμή της αλλαγής.
 const flip=j=>{if(turn)return;turn=true;v.pause();v.addEventListener('seeked',()=>{turn=false;if(pre)v.play().catch(()=>{})},{once:true});v.currentTime=(L-j+.5)/60};
 function run(){
  if(!pre)return;const j=clamp(v.currentTime*60-.5,0,L),fw=j<NF-.5,x=fw?j:L-j,go=!out&&(held||sec()-stir<.35); // x: πόσο ανοιχτό είναι το μελάνι, 0 έως 177
  if(out){v.loop=false;if(v.ended||!fw&&x<.6){v.pause();const cb=out;out=null;endPre=null;cb();return}if(fw&&!turn){if(x<1.5&&v.paused){const cb=out;out=null;endPre=null;cb();return}flip(j)}else rate(Math.max(1.3,x/55))}
  else if(go){if(fw)rate(x>NF-BAND?SLOW:.9);else if(x>NF-BAND)rate(SLOW);else flip(j)}
  else{if(fw){if(x<BAND)rate(SLOW);else flip(j)}else rate(x>BAND?1.25:SLOW)}
  requestAnimationFrame(run)}
 const mine=e=>gate&&!gone&&pre&&!e.target.closest?.('a,button,header');
 stage.addEventListener('pointerdown',e=>{if(!mine(e)||e.button||id!=null)return;id=e.pointerId;held=used=true;try{stage.setPointerCapture(id)}catch{}});
 stage.addEventListener('pointermove',e=>{if(!mine(e))return;const d=lp?Math.hypot(e.clientX-lp[0],e.clientY-lp[1]):0;if(!lp||d>3){if(lp){stir=sec();used=true}lp=[e.clientX,e.clientY]}});
 const up=e=>{if(e.pointerId===id){id=null;held=false}};for(const n of['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(n,up);
 stage.addEventListener('contextmenu',e=>{if(gate&&!e.target.closest?.('a'))e.preventDefault()});
 const ASK='Κρατήστε πατημένο πάνω στο νερό.';let fullAt=0;
 function tick(){
  const t=sec(),busy=held||t-stir<.35;
  if(full){fullAt=fullAt||t;if(!busy||t-fullAt>5)return leave();return}
  if(t<.9)return;
  if(busy){say('');vt=t+1.2;return}
  if(pre&&!used&&t<11){say(ASK);return}
  if(t>vt){vi++;if(vi>=VERSES.length){vi=-1;if(pre&&!used)say(ASK)}else say(VERSES[vi]);vt=t+5.6}
 }
}
