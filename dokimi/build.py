# Φτιάχνει τη δοκιμαστική σελίδα από τη ζωντανή: python3 dokimi/build.py (από τη ρίζα του repo). Η ζωντανή σελίδα δεν αλλάζει.
import re
s=open('index.html',encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
s=re.sub(r'(?<![\w/])media/','../media/',s)
s=re.sub(r'<link rel="canonical"[^>]*>','',s)
r('<style>\n','<meta name="robots" content="noindex">\n<style>\n')
# αναμονή
r('</style></head>','''.stage video.pv{opacity:0;z-index:2;transition:opacity .5s}.stage video.pv.show{opacity:1}
.gate #stage{touch-action:none;-webkit-touch-callout:none;cursor:pointer}.gate .stage img{pointer-events:none;-webkit-user-drag:none}
.gate .veil{--r:calc(40vmin + var(--g)*46vmin)}
.wait i{display:none}.gate .wait{position:static;white-space:normal;max-width:none}
.gate .film-in{min-height:142px;margin-top:14px}.gate #s0 .hint{display:none}.gate.open #s0 .hint{display:block;position:absolute;top:0;left:0}
.gate #stage{-webkit-user-select:none;user-select:none}.gate #s0 .txt{pointer-events:none}.gate #s0 .txt a,.gate #s0 .txt button{pointer-events:auto}
#say{display:block;font:400 25px/1.4 "GFS Didot",Georgia,serif;min-height:2.8em;text-wrap:balance;transition:opacity .6s}#say.x{opacity:0}
#pct{display:inline-block;font-size:16px;color:var(--soft);margin-top:12px}
#dok{position:fixed;right:max(4vw,16px);bottom:62px;z-index:9;font-size:16px;color:var(--soft);display:none;margin:0}.gate #dok{display:block}#dok a{color:var(--ink);display:inline-block;padding:10px 6px}#dok a[aria-current]{font-weight:600;text-decoration:none}
@media(max-width:820px){#say{font-size:22px}.gate .film-in{min-height:112px;margin-top:6px}#dok{bottom:auto;top:62px;left:16px;right:auto;font-size:15px}.gate #s0 .txt>a.ln{display:none}.gate #s0 h1{font-size:25px}}
</style></head>''')
r('<i></i><span role="progressbar" aria-label="Φορτώνει το φιλμ" aria-valuemin="0" aria-valuemax="100" id="pct">Το καράβι παίρνει μελάνι</span>','<span id="say" aria-live="polite" class="x"></span><span role="progressbar" aria-label="Φορτώνει το φιλμ" aria-valuemin="0" aria-valuemax="100" id="pct">Φορτώνει το φιλμ</span>')
r('<span class="load" id="ld" role="status"></span></div></main>','<span class="load" id="ld" role="status"></span></div></main><p id="dok">Δοκιμή, αναμονή: <a href="?w=10">10″</a><a href="?w=20">20″</a><a href="?w=60">60″</a><a href="?w=0">πραγματική</a></p>')
# πάντα η πλήρης ανάλυση
r(re.search(r'function fit\(bps\)\{.*?return true\}\n',s,re.S).group(0),'function fit(){tier=true;return false} // η ανάλυση δεν χαμηλώνει ποτέ λόγω σύνδεσης\n')
a=s.index('function fill(){if(!gate)');b=s.index('function next(){while(on');
s=s[:a]+open('dokimi/wait.js',encoding='utf8').read()+s[b:]
r("document.addEventListener('click',e=>{if(e.target.closest?.('header a,.stage a,#now'))free()},true);","document.addEventListener('click',e=>{if(e.target.closest?.('header a,.stage a'))free();else if(e.target.closest?.('#now'))leave()},true);waitInk();")
r("setTimeout(()=>{if(gate)$('now').hidden=false},20000);","setTimeout(()=>{if(gate&&!gone)$('now').hidden=false},20000);")
# δοκιμή: το κομμάτι του αλόγου (φιλμ 210..499) με ελαφρύτερη συμπίεση, από dokimi/r5/
r("fetch(`../media/r${s.i==2||s.i==3?4:3}/roll-${size}-${s.i}.mp4`","fetch(s.i==1&&size>720?`r5/roll-${size}-1.mp4`:`../media/r${s.i==2||s.i==3?4:3}/roll-${size}-${s.i}.mp4`")
r("const MB={2160:81.3,1440:60.9,1080:40.4,720:13.3};","const MB={2160:101.5,1440:72.2,1080:47.3,720:13.3};")
open('dokimi/index.html','w',encoding='utf8').write(s)
