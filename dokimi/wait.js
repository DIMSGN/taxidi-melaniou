// Η αναμονή της σελίδας, όσο κατεβαίνει το φιλμ.
const WQ=new URLSearchParams(location.search).get('w'),WS=WQ==null?20:Math.max(0,+WQ||0),W0=performance.now(); // μόνο για τη δοκιμή: ελάχιστη διάρκεια
document.querySelectorAll('#dok a').forEach(a=>{if(a.search==='?w='+WS)a.setAttribute('aria-current','true')});
// Το μικρό κλιπ της αναμονής κατεβαίνει πρώτο, πριν από τα κομμάτια του φιλμ, ώστε το μελάνι να κινείται και να απαντά στα αγγίγματα από την αρχή και σε αργή σύνδεση.
let hold=false;const unhold=()=>{if(hold){hold=false;next();kick()}};
let gone=false,full=false,pre=null,endPre=null,sayT=0,told='';
const VERSES=['Πριν γίνει καράβι, ήταν ένα λευκό χαρτί.','Κάποιος το δίπλωσε στα δύο, να χωρά στην τσέπη.','Ύστερα το ξαναδίπλωσε, να αντέχει στο νερό.','Δεν του έδωσε χάρτη. Του έδωσε μόνο μελάνι.','Το άφησε στο νερό μια νύχτα χωρίς φεγγάρι.','Κανείς δεν ξέρει πού πηγαίνει.'];
function say(t){if(t===told)return;told=t;const e=$('say');e.classList.add('x');clearTimeout(sayT);sayT=setTimeout(()=>{e.textContent=t;e.classList.remove('x')},e.textContent?600:60)}
function fill(){if(!gate||gone)return;const all=segs.every(s=>s.state>1),sim=WS?(performance.now()-W0)/WS/1e3:1,k=all&&sim>=1?1:Math.min(.99,got/MB[size]/1e6,sim);root.style.setProperty('--g',k.toFixed(3));
 const n=Math.round(k*100),e=$('pct');e.textContent=`Φορτώνει το φιλμ, ${n}%`;e.setAttribute('aria-valuenow',n);$('tapn').textContent=n+'%';full=k===1}
function free(){if(!gate)return;gate=false;gone=true;root.classList.remove('lock');root.classList.add('open');$('now').hidden=true;$('say').classList.add('x');setTimeout(()=>{root.classList.remove('gate','open');root.style.removeProperty('--g');if(pre){pre.remove();pre=null}},1900);kick()}
// Στο 100% το μελάνι μαζεύεται πίσω στο πρώτο καρέ με τη δική του κίνηση, και από εκεί συνεχίζει το φιλμ με το σκρολ.
function leave(){if(!gate||gone)return;gone=true;$('now').hidden=true;$('say').classList.add('x');root.style.setProperty('--g',1);if(endPre)endPre(free);else free()}
// Η αναμονή: το πρώτο δευτερόλεπτο του ίδιου του φιλμ σε αργή κίνηση (3 φορές πιο αργά, με τα ενδιάμεσα καρέ υπολογισμένα ανάμεσα σε γειτονικά καρέ του φιλμ), πρώτα προς τα εμπρός και μετά προς τα πίσω, σε ένα αρχείο.
// Το βίντεο παίζει κανονικά, ώστε κάθε ανανέωση της οθόνης να δείχνει νέα εικόνα. Το μελάνι ανοίγει και μαζεύει μόνο του, αργά. Κάθε κλικ ή άγγιγμα δίνει έναν χτύπο: το μελάνι φουσκώνει γρήγορα και ξαναμαζεύει σχεδόν όσο φούσκωσε, και μετά συνεχίζει μόνο του προς τα εκεί που πήγαινε. Όταν είναι σχεδόν τελείως ανοιχτό, ο χτύπος πρώτα μαζεύει και μετά φουσκώνει.
function waitInk(){
 hold=true;setTimeout(unhold,4000);
 const clock=setInterval(()=>{if(!gate||gone){clearInterval(clock);return}fill();tick()},120),t0=performance.now(),sec=()=>(performance.now()-t0)/1e3;
 const NF=178,L=2*NF-1,EDGE=20,CALM=.6,SLOW=.3;let seq=[],adir=0,want=null,last=-9,used=false,turn=false,out=null,vi=-1,vt=0;
 const v=document.createElement('video');Object.assign(v,{muted:true,playsInline:true,preload:'auto',tabIndex:-1,loop:true});v.setAttribute('playsinline','');v.setAttribute('muted','');v.setAttribute('aria-hidden','true');v.className='pv';
 fetch(`media/r5/slow-${size}.mp4`,{priority:'high'}).then(r=>r.ok?r.blob():Promise.reject()).then(async b=>{
  unhold();
  v.src=URL.createObjectURL(b);await new Promise((y,no)=>{v.onloadeddata=y;v.onerror=no;v.load()});
  if(!gate||gone)return;segs[0].v.after(v);pre=v;v.playbackRate=SLOW;await v.play();v.classList.add('show');
  endPre=cb=>{out=cb};requestAnimationFrame(run)}).catch(unhold);
 const rate=r=>{if(Math.abs(v.playbackRate-r)>.01)v.playbackRate=r};
 // Αλλαγή φοράς: το ίδιο καρέ υπάρχει και στο άλλο μισό του αρχείου, οπότε η εικόνα δεν αλλάζει τη στιγμή της αλλαγής.
 const flip=j=>{if(turn)return;turn=true;v.pause();v.addEventListener('seeked',()=>{turn=false;if(pre)v.play().catch(()=>{})},{once:true});v.currentTime=(L-j+.5)/60};
 function run(){
  if(!pre)return;const j=clamp(v.currentTime*60-.5,0,L),fw=j<NF-.5,x=fw?j:L-j; // x: πόσο ανοιχτό είναι το μελάνι, 0 έως 177
  if(out){v.loop=false;if(v.ended||!fw&&x<.6){v.pause();const cb=out;out=null;endPre=null;cb();return}if(fw&&!turn){if(x<1.5&&v.paused){const cb=out;out=null;endPre=null;cb();return}flip(j)}else rate(Math.max(1.3,x/55))}
  else{
   if(want){const top=x>NF-34;seq=top?[{d:-1,to:x-24,r:3.2},{d:1,to:x-2,r:2.2}]:[{d:1,to:Math.min(NF-3,x+26),r:3.4},{d:-1,to:x+5,r:2}];if(!adir)adir=fw?1:-1;want=null}
   const ph=seq[0];
   if(ph){if((fw?1:-1)!==ph.d)flip(j);else{rate(ph.r);if(ph.d>0?x>=ph.to:x<=Math.max(1,ph.to))seq.shift()}}
   else if(adir){if((fw?1:-1)!==adir&&x>3&&x<NF-3)flip(j);else adir=0} // μετά τον χτύπο, πίσω στη φορά που είχε
   else rate(x<EDGE||x>NF-EDGE?SLOW:CALM)}
  requestAnimationFrame(run)}
 const mine=e=>gate&&!gone&&!e.target.closest?.('a,button,header');
 stage.addEventListener('pointerdown',e=>{if(!mine(e)||e.button)return;if(pre)want=1;last=sec();used=true;tap.classList.remove('b');void tap.offsetWidth;tap.classList.add('b');taps++;tm.textContent=taps<3?'Ωραία. Ξανά.':taps<7?'Το ένιωσε.':taps<12?'Δεν φορτώνει πιο γρήγορα έτσι. Συνεχίστε.':taps<20?'Το μελάνι δεν βιάζεται. Εσείς;':`${taps} φορές. Το μελάνι σας συμπάθησε.`});
 stage.addEventListener('contextmenu',e=>{if(gate&&!e.target.closest?.('a'))e.preventDefault()});
 // Η ένδειξη φόρτωσης στέκεται λίγο κάτω από το μελάνι, όπου κι αν πέφτει η εικόνα στην οθόνη.
 const tap=$('tap'),put=()=>{const m=secs[0].querySelector('img'),w=m.clientWidth,h=m.clientHeight,q=Math.max(w/16,h/9),p=lerp(PX,0)/100,x=(w-q*16)*p+q*16*.6385,y=Math.min((h-q*9)/2+q*9*.67,h-110);tap.style.left=Math.max(123,Math.min(x,w-123))+'px';tap.style.top=y+'px'};
 requestAnimationFrame(()=>{put();tap.classList.add('v')});addEventListener('resize',put);
 let fullAt=0,taps=0;const tm=$('tapm');
 function tick(){
  const t=sec(),busy=t-last<1.4;
  if(full){fullAt=fullAt||t;if(!busy||t-fullAt>5)return leave();return}
  if(t<.9)return;
  if(busy){say('');vt=t+1.2;return}
  if(t>vt){vi++;if(vi>=VERSES.length)vi=0;say(VERSES[vi]);vt=t+5.6}
 }
}
