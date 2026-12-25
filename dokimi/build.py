# Από τη ρίζα του repo. Πηγή: dokimi/base.html (η σελίδα πριν από τη νέα αναμονή).
#   python3 dokimi/build.py        φτιάχνει τη δοκιμαστική dokimi/index.html (μπάρα δοκιμής, ελάχιστη αναμονή ?w=)
#   python3 dokimi/build.py live   φτιάχνει την κανονική index.html, χωρίς στοιχεία δοκιμής
import re,sys
LIVE=sys.argv[1:]==['live']
s=open('dokimi/base.html',encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# αναμονή
r('</style></head>','''.stage video.pv{opacity:0;z-index:2;transition:opacity .5s}.stage video.pv.show{opacity:1}
.gate #stage{touch-action:none;-webkit-touch-callout:none;cursor:pointer}.gate .stage img{pointer-events:none;-webkit-user-drag:none}
.gate .veil{--r:calc(40vmin + var(--g)*46vmin)}
.wait i{display:none}.gate .wait{position:static;white-space:normal;max-width:none}
.gate .film-in{min-height:142px;margin-top:14px}.gate #s0 .hint{display:none}.gate.open #s0 .hint{display:block;position:absolute;top:0;left:0}
.gate #stage{-webkit-user-select:none;user-select:none}.gate #s0 .txt{pointer-events:none}.gate #s0 .txt a,.gate #s0 .txt button{pointer-events:auto}
#say{display:block;font:400 25px/1.4 "GFS Didot",Georgia,serif;min-height:2.8em;text-wrap:balance;transition:opacity .6s}#say.x{opacity:0}
#pct{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#tap{display:none}.gate #tap{display:block;position:absolute;z-index:3;left:0;top:0;margin:0;width:230px;transform:translateX(-50%);pointer-events:none;text-align:center;font-family:"GFS Didot",Georgia,serif;color:var(--soft);opacity:0;transition:opacity .8s}
.gate #tap.v{opacity:1}.gate.open #tap{opacity:0;transition:opacity .6s}
#tap .bar{display:block;position:relative;height:34px;margin:0 14px 10px}
#tap .bar::before{content:"";position:absolute;left:0;right:0;bottom:0;height:1px;background:#ffffff2e}
#tap .bar u{position:absolute;left:0;bottom:-.5px;height:2px;border-radius:2px;width:calc(var(--g)*100%);background:linear-gradient(90deg,#5568dc,#8f7fe0 45%,#ff8d74) 0 0/202px 100% no-repeat;transition:width .7s linear}
#tap .bar b{position:absolute;bottom:7px;left:calc(var(--g)*100%);transform:translateX(-50%);transition:left .7s linear;font-weight:400;font-size:21px;line-height:1;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
#tap .bar b::after{content:"";position:absolute;left:50%;bottom:-8px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#ff8d74}
#tapm{display:block;font-size:17px;line-height:1.35;min-height:2.7em;text-wrap:balance}
#tap.b .bar b{animation:tapb .5s ease-out}@keyframes tapb{0%{transform:translateX(-50%) scale(1)}25%{transform:translateX(-50%) scale(1.22)}100%{transform:translateX(-50%) scale(1)}}
#dok{position:fixed;right:max(4vw,16px);bottom:62px;z-index:9;font-size:16px;color:var(--soft);display:none;margin:0}.gate #dok{display:block}#dok a{color:var(--ink);display:inline-block;padding:10px 6px}#dok a[aria-current]{font-weight:600;text-decoration:none}
@media(max-width:820px){#say{font-size:22px}.gate .film-in{min-height:112px;margin-top:6px}#dok{bottom:auto;top:62px;left:16px;right:auto;font-size:15px}.gate #s0 .txt>a.ln{display:none}.gate #s0 h1{font-size:25px}}
</style></head>''')
r('<i></i><span role="progressbar" aria-label="Φορτώνει το φιλμ" aria-valuemin="0" aria-valuemax="100" id="pct">Το καράβι παίρνει μελάνι</span>','<span id="say" aria-live="polite" class="x"></span><span role="progressbar" aria-label="Φορτώνει το φιλμ" aria-valuemin="0" aria-valuemax="100" id="pct">Φορτώνει το φιλμ</span>')
r('<span class="load" id="ld" role="status"></span></div></main>','<p id="tap" aria-hidden="true"><span class="bar"><u></u><b id="tapn">0%</b></span><span id="tapm">Πατήστε το μελάνι. Φορτώνει και μόνο του, αλλά έτσι περνά η ώρα.</span></p><span class="load" id="ld" role="status"></span></div></main><p id="dok">Δοκιμή, αναμονή: <a href="?w=10">10″</a><a href="?w=20">20″</a><a href="?w=60">60″</a><a href="?w=0">πραγματική</a></p>')
# πάντα η πλήρης ανάλυση
r(re.search(r'function fit\(bps\)\{.*?return true\}\n',s,re.S).group(0),'function fit(){tier=true;return false} // η ανάλυση δεν χαμηλώνει ποτέ λόγω σύνδεσης\n')
a=s.index('function fill(){if(!gate)');b=s.index('function next(){while(on');
w=open('dokimi/wait.js',encoding='utf8').read()
if LIVE:
    x=w.index('const WQ=');y=w.index('// Το μικρό κλιπ της αναμονής')
    w=w[:x]+'const WS=0,W0=performance.now();\n'+w[y:]
s=s[:a]+w+s[b:]
r('function next(){while(on&&busy','function next(){if(hold)return;while(on&&busy')
r("document.addEventListener('click',e=>{if(e.target.closest?.('header a,.stage a,#now'))free()},true);","document.addEventListener('click',e=>{if(e.target.closest?.('header a,.stage a'))free();else if(e.target.closest?.('#now'))leave()},true);waitInk();")
r("setTimeout(()=>{if(gate)$('now').hidden=false},20000);","setTimeout(()=>{if(gate&&!gone)$('now').hidden=false},20000);")
# το κομμάτι του αλόγου (φιλμ 210..499) με ελαφρύτερη συμπίεση, από dokimi/r5/
r("fetch(`media/r${s.i==2||s.i==3?4:3}/roll-${size}-${s.i}.mp4`","fetch(s.i==1&&size>720?`media/r5/roll-${size}-1.mp4`:`media/r${s.i==2||s.i==3?4:3}/roll-${size}-${s.i}.mp4`")
r("const MB={2160:81.3,1440:60.9,1080:40.4,720:13.3};","const MB={2160:130.1,1440:89.0,1080:56.7,720:13.3};")
if LIVE:
    s=re.sub(r'#dok\{[^\n]*\n','',s);s=re.sub(r'#dok\{[^}]*\}','',s);s=re.sub(r'<p id="dok">.*?</p>','',s)
    assert 'dok' not in s and 'WQ' not in s
    open('index.html','w',encoding='utf8').write(s)
else:
    s=re.sub(r'(?<![\w/.])media/','../media/',s)
    s=re.sub(r'<link rel="canonical"[^>]*>','',s)
    r('<style>\n','<meta name="robots" content="noindex">\n<style>\n')
    # δοκιμή: σε κοντές οθόνες κινητού (π.χ. μέσα από το Messenger) το φιλμ πιάνει 58% του ύψους αντί για 46%
    r('</style></head>','@media(max-width:820px) and (max-height:700px){.down{--k:.58}.film .stage img,.stage video{height:58%}.film .txt{top:58%;padding-top:10px}#s5 h2{font-size:24px}#s5 .txt p{margin-top:.25em}}\n</style></head>')
    # δοκιμή για κινητό: ?m=1 το φιλμ σε όλη την οθόνη (κόβει τα πλάγια), ?m=2 το φιλμ πάνω και ο καθρέφτης του να κινείται από κάτω
    r('</style></head>',"""@media(max-width:820px){
.m1 .film .stage img,.m1 .stage video{height:100%}.m1 .film .txt{top:auto;bottom:0;padding:70px max(4vw,16px) 64px;background:linear-gradient(#0000,#000b 70px)}.m1 .under,.m2 .under{display:none!important}.m2.mend #s5 .under{display:block!important}
.m1.gate .film .txt{background:none}
#mir{display:none}.m2 #mir{display:block;position:absolute;left:0;right:0;bottom:0;z-index:2;width:100%;pointer-events:none;opacity:.5;filter:blur(1.6px) saturate(.85);transition:opacity .2s;--me:200px;mask:linear-gradient(#000 0,#0008 calc(var(--me)*.45),#0000 var(--me));-webkit-mask:linear-gradient(#000 0,#0008 calc(var(--me)*.45),#0000 var(--me))}
.m2 .film .txt{z-index:4}}
</style></head>""")
    r("stage.style.setProperty('--p',lerp(PX,w)+'%');","stage.style.setProperty('--p',lerp(PX,w)+'%');window.filmW=w;")
    r('<span class="load" id="ld" role="status"></span></div></main>','<canvas id="mir" aria-hidden="true"></canvas><span class="load" id="ld" role="status"></span></div></main>')
    r('</body>',"""<script>
// δοκιμή για κινητό: τρόπος προβολής από το ?m=
{const m=new URLSearchParams(location.search).get('m'),R=document.documentElement;if(m==='1'||m==='2')R.classList.add('m'+m);
 if(m==='2'&&matchMedia('(max-width:820px)').matches){const st=document.getElementById('stage'),c=document.getElementById('mir'),x=c.getContext('2d');
  // Κάτω από το φιλμ ζωγραφίζεται το ίδιο καρέ ανάποδα. Όσο το φιλμ αλλάζει καρέ, ξαναζωγραφίζεται σε κάθε ανανέωση της οθόνης από το καρέ που δείχνει εκείνη τη στιγμή το βίντεο, και για λίγες ανανεώσεις ακόμη αφού σταματήσει.
  let key='',cur=null;
  const paint=el=>{const vw=el.videoWidth||el.naturalWidth,vh=el.videoHeight||el.naturalHeight;if(!vw)return;const b=el.getBoundingClientRect(),W=st.clientWidth,h1=b.height,h2=st.clientHeight-h1;if(h2<8)return;
   const d=1;if(c.width!==Math.round(W*d)||c.height!==Math.round(h2*d)){c.width=Math.round(W*d);c.height=Math.round(h2*d);c.style.height=h2+'px'}
   const q=Math.max(W/vw,h1/vh),p=parseFloat(getComputedStyle(el).objectPosition)/100||.72,sw=W/q,sh=Math.min(vh,h2/q),sx=(vw-sw)*p,sy=vh-(vh-h1/q)/2-sh;
   x.setTransform(1,0,0,-1,0,c.height);x.drawImage(el,sx,sy,sw,sh,0,c.height-sh*q*d,c.width,sh*q*d);
   // Ως τη φάλαινα ο καθρέφτης σβήνει στο 78% του ύψους του. Από τον φάρο και μετά φτάνει μόνο ως εκεί που η εικόνα είναι κάτω από το νερό (βράχια και μελάνι). Στο τέλος, που ζωγραφίζεται το καράβι, σβήνει και μένει η στατική συνέχεια που υπήρχε.
   const w=window.filmW||0,t=Math.min(1,Math.max(0,(w-3.35)/.5)),end=Math.min(.7*h2,(1-t)*.7*h2+t*.46*h1),al=Math.min(1,Math.max(0,(4.72-w)/.3));
   c.style.setProperty('--me',end.toFixed(0)+'px');c.style.opacity=(.5*al).toFixed(3);R.classList.toggle('mend',al<.5)};
  const shown=()=>st.querySelector('video.pv.show')||st.querySelector('video.show');
  let tail=0;const draw=()=>{requestAnimationFrame(draw);const v=shown(),ok=!!(v&&v.videoWidth),el=v;if(!ok){if(cur){cur=null;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height)}return} // στο seek το readyState πέφτει, γι' αυτό κοιτάμε μόνο αν το βίντεο έχει εικόνα
   
   const k=v.src.slice(-8)+v.currentTime+st.clientWidth+'x'+st.clientHeight+(window.filmW||0).toFixed(3);
   if(k!==key||cur!==el||ok&&v.seeking)tail=4;key=k;cur=el;if(tail>0){tail--;paint(el)}};
  draw()}}
</script></body>""")
    open('dokimi/index.html','w',encoding='utf8').write(s)
