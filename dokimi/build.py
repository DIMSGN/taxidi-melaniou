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
    # δοκιμή για κινητό: ?m=1 το φιλμ σε όλη την οθόνη (κόβει τα πλάγια), ?m=2 το φιλμ πάνω και η αντανάκλασή του από κάτω
    # Η αντανάκλαση είναι το ίδιο το βίντεο (box-reflect): τη φτιάχνει ο browser από την ίδια εικόνα, άρα πάνω και κάτω δείχνουν πάντα το ίδιο καρέ, χωρίς κώδικα που ζωγραφίζει.
    # Σβήνει στο 46% του ύψους του φιλμ, ώστε να δείχνει μόνο ό,τι είναι κάτω από το νερό. Μόλις φανεί ο βράχος (φιλμ 1075..1125) η αντανάκλαση σβήνει. Από εκεί ως το τέλος, κάτω μένει σκοτάδι ως το ζουμ (φιλμ 1404). Στο ζουμ η στατική συνέχεια της τελευταίας σκηνής (media/down-p.webp) αποκαλύπτεται από πάνω προς τα κάτω (--ur), όπως κατεβαίνει το μελάνι του φιλμ, και ακολουθεί την κάμερα: ο πίνακας UT δίνει ανά 12 καρέ (φιλμ 1212..1680) μέγεθος και θέση, μετρημένα από τα βράχια και τον φάρο του ίδιου του φιλμ.
    r('</style></head>',"""@media(max-width:820px){
.m1 .film .stage img,.m1 .stage video{height:100%}.m1 .film .txt{top:auto;bottom:0;padding:70px max(4vw,16px) 64px;background:linear-gradient(#0000,#000b 70px)}.m1 .under,.m2 .under{display:none!important}.m2 #s5 .txt{transition:opacity .7s ease,visibility .7s}.m2 #s5 .under{display:block!important;opacity:var(--ua,0)!important;transition:none;mask:linear-gradient(#000 calc(var(--ur,0)*130% - 30%),#0000 calc(var(--ur,0)*130%));-webkit-mask:linear-gradient(#000 calc(var(--ur,0)*130% - 30%),#0000 calc(var(--ur,0)*130%));background-size:calc(var(--iw)*var(--us,1)) auto;background-position:calc((100vw - var(--iw))*var(--up,.73) + var(--iw)*var(--ux,0)) calc(var(--iw)*var(--uy,-.1125))}
.m1.gate .film .txt{background:none}
.m2 .stage video.show{-webkit-box-reflect:below 0 radial-gradient(ellipse 140% 46% at 100% 100%,rgb(0 0 0/calc((.42 + .5*var(--rk,0))*var(--ma,1))) 0,rgb(0 0 0/calc((.36 + .22*var(--rk,0))*var(--ma,1))) 40%,rgb(0 0 0/calc(.2*var(--ma,1))) 72%,#0000 100%)}
.m2 .film .txt{z-index:4}
.m2 .stage{--fk:62%}.m2 .stage::after{content:"";position:absolute;left:0;right:0;top:calc(var(--fk) - 110px);height:111px;background:linear-gradient(#0000,var(--bg,#03050a));opacity:var(--uf,0);z-index:2;pointer-events:none;-webkit-mask:linear-gradient(to right,#0000 22%,#000 72%);mask:linear-gradient(to right,#0000 22%,#000 72%)}}
@media(max-width:820px) and (max-height:700px){.m2 .stage{--fk:58%}}
</style></head>""")
    r("stage.style.setProperty('--p',lerp(PX,w)+'%');","stage.style.setProperty('--p',lerp(PX,w)+'%');{const UT=[[0.7279,0.3385,-0.2389],[0.7279,0.3236,-0.2377],[0.7276,0.3099,-0.2375],[0.7269,0.2976,-0.2338],[0.7263,0.2864,-0.2298],[0.726,0.2763,-0.2278],[0.7257,0.2672,-0.2257],[0.7254,0.2588,-0.2228],[0.7253,0.2512,-0.2198],[0.7252,0.2448,-0.2174],[0.7249,0.2402,-0.2156],[0.7247,0.2378,-0.2146],[0.7246,0.2372,-0.2141],[0.7246,0.2371,-0.2139],[0.7247,0.237,-0.2137],[0.7247,0.237,-0.2137],[0.7255,0.2363,-0.2132],[0.7294,0.2329,-0.2104],[0.7375,0.2256,-0.2057],[0.7501,0.2145,-0.2009],[0.7652,0.2014,-0.1961],[0.7791,0.1895,-0.1909],[0.7932,0.1776,-0.1865],[0.8092,0.1639,-0.1812],[0.8249,0.1504,-0.1754],[0.8398,0.1376,-0.1706],[0.8554,0.1242,-0.1649],[0.8706,0.1111,-0.1595],[0.8859,0.098,-0.1545],[0.9022,0.084,-0.1485],[0.9149,0.0725,-0.1409],[0.9249,0.0631,-0.133],[0.9386,0.0514,-0.1278],[0.9547,0.0381,-0.1246],[0.9698,0.0254,-0.121],[0.9829,0.0146,-0.1179],[0.9922,0.0068,-0.1158],[0.9969,0.0027,-0.1141],[0.9986,0.0011,-0.1132],[1.0,0.0,-0.1125]],u=clamp((f-1212)/12,-9,UT.length-1),j=clamp(Math.floor(u),0,UT.length-2),q=u-j,m=k=>UT[j][k]+(UT[j+1][k]-UT[j][k])*q,z=stage.style;z.setProperty('--ma',clamp((1560-f)/90).toFixed(2));z.setProperty('--ua',clamp((f-1650)/26).toFixed(2));z.setProperty('--ur',1);z.setProperty('--us',m(0).toFixed(4));z.setProperty('--ux',m(1).toFixed(4));z.setProperty('--uy',m(2).toFixed(4));z.setProperty('--uf',(clamp((f-1470)/90)*clamp((1676-f)/26)).toFixed(2));z.setProperty('--rk',clamp((f-1060)/110).toFixed(2));z.setProperty('--up',(lerp(PX,w)/100).toFixed(4))}")
    r("secs.forEach((s,k)=>s.classList.toggle('on',near&&k===i));","{const e5=f>=1530&&innerWidth<=820&&!!document.querySelector('.m2');secs.forEach((s,k)=>s.classList.toggle('on',e5?k===secs.length-1:near&&k===i))}")
    r('</body>',"""<script>
// δοκιμή για κινητό: τρόπος προβολής από το ?m=
{const m=new URLSearchParams(location.search).get('m');if(m==='1'||m==='2')document.documentElement.classList.add('m'+m)}
</script></body>""")
    open('dokimi/index.html','w',encoding='utf8').write(s)
