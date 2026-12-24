# Φτιάχνει τη δοκιμαστική σελίδα από τη ζωντανή: python3 dokimi/build.py (από τη ρίζα του repo). Η ζωντανή σελίδα δεν αλλάζει.
import re
s=open('index.html',encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
s=re.sub(r'(?<![\w/])media/','../media/',s)
s=re.sub(r'<link rel="canonical"[^>]*>','',s)
r('<style>\n','<meta name="robots" content="noindex">\n<script src="ink.js"></script>\n<style>\n')
# αναμονή
r('</style></head>','''#ink{position:absolute;left:0;top:0;z-index:2;width:100%;height:100%;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none}
.gate .txt{pointer-events:none}.gate .txt a,.gate .txt button{pointer-events:auto}
.wait i{display:none}.gate .wait{position:static;white-space:normal;max-width:none}
.gate .film-in{min-height:142px;margin-top:14px}.gate #s0 .hint{display:none}.gate.open #s0 .hint{display:block;position:absolute;top:0;left:0}
#say{display:block;font:400 25px/1.4 "GFS Didot",Georgia,serif;min-height:2.8em;text-wrap:balance;transition:opacity .6s}#say.x{opacity:0}
#pct{display:inline-block;font-size:16px;color:var(--soft);margin-top:12px}
.close{position:absolute;inset:0;z-index:2;overflow:hidden;visibility:hidden;background:#000}.close.v{visibility:visible}
.close div{position:absolute;will-change:transform}.film .stage .close img{position:absolute;inset:0;width:100%;height:100%;opacity:1;transition:none;object-fit:fill}
.close .k{position:absolute;inset:0;width:100%;height:100%}.close .p{position:absolute;left:56.25%;top:31.4815%;width:14.5833%;height:19.4444%;mix-blend-mode:multiply}
.film .quiet #s5 .txt{opacity:0;visibility:hidden}
#undo[hidden]{display:none}
#dok{position:fixed;right:max(4vw,16px);bottom:62px;z-index:9;font-size:16px;color:var(--soft);display:none;margin:0}.gate #dok{display:block}#dok a{color:var(--ink);display:inline-block;padding:10px 6px}#dok a[aria-current]{font-weight:600;text-decoration:none}
@media(max-width:820px){.gate #ink{height:62%}.close{bottom:auto;height:62%}#say{font-size:22px}.gate .film-in{min-height:112px;margin-top:6px}#dok{bottom:auto;top:62px;left:16px;right:auto;font-size:15px}.gate #s0 .txt>a.ln{display:none}.gate #undo{margin-left:0}.gate #now:not([hidden])+#undo{margin-left:22px}.gate #s0 h1{font-size:25px}}
@media(max-width:820px) and (max-height:700px){.gate #ink,.close{height:46%}}
</style></head>''')
r('<i></i><span role="progressbar" aria-label="Φορτώνει το φιλμ" aria-valuemin="0" aria-valuemax="100" id="pct">Το καράβι παίρνει μελάνι</span>','<span id="say" aria-live="polite" class="x"></span><span role="progressbar" aria-label="Φορτώνει το φιλμ" aria-valuemin="0" aria-valuemax="100" id="pct">Φορτώνει το φιλμ</span>')
r('<button class="ln" id="now" hidden>Ξεκινήστε τώρα</button>','<button class="ln" id="now" hidden>Ξεκινήστε τώρα</button> <button class="ln" id="undo" hidden style="font:inherit;font-size:17px;border:0;padding:0;background-color:transparent;cursor:pointer;margin-left:22px">Σβήστε το</button>')
r('<span class="load" id="ld" role="status"></span></div></main>','<div class="close" id="close" aria-hidden="true"><div><canvas class="k"></canvas><img alt=""><canvas class="p"></canvas></div></div><canvas id="ink" aria-hidden="true" hidden></canvas><span class="load" id="ld" role="status"></span></div></main><p id="dok">Δοκιμή, αναμονή: <a href="?w=10">10″</a><a href="?w=20">20″</a><a href="?w=60">60″</a><a href="?w=0">πραγματική</a></p>')
# πάντα η πλήρης ανάλυση
r(re.search(r'function fit\(bps\)\{.*?return true\}\n',s,re.S).group(0),'function fit(){tier=true;return false} // η ανάλυση δεν χαμηλώνει ποτέ λόγω σύνδεσης\n')
a=s.index('function fill(){if(!gate)');b=s.index('function next(){while(on');
s=s[:a]+open('dokimi/wait.js',encoding='utf8').read()+s[b:]
r('const U=A[N-1]+H[N-1];','let U=A[N-1]+H[N-1];const U0=U;')
r("document.addEventListener('click',e=>{if(e.target.closest?.('header a,.stage a,#now'))free()},true);","document.addEventListener('click',e=>{if(e.target.closest?.('header a,.stage a'))free();else if(e.target.closest?.('#now'))leave()},true);waitInk();")
r("setTimeout(()=>{if(gate)$('now').hidden=false},20000);","setTimeout(()=>{if(gate&&!gone)$('now').hidden=false},20000);")
r("u=A[i]+H[i]*.5;","u=i===N-1&&U>U0?U-.05:A[i]+H[i]*.5;")
r("addEventListener('scroll',()=>{mark();kick()},{passive:true});addEventListener('resize',()=>{mark();kick()});","addEventListener('scroll',()=>{mark();kick();near()},{passive:true});addEventListener('resize',()=>{mark();kick();near()});")
r('if(!gate)return;gate=false;','XX',0) if 0 else None
open('dokimi/index.html','w',encoding='utf8').write(s)
