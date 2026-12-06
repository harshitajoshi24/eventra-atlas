import sys,threading,functools,http.server,pathlib,json
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent/"dist"
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Q,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f"http://127.0.0.1:{srv.server_port}/";R=[]
def chk(n,c):R.append((n,bool(c)));print(("PASS " if c else "FAIL ")+n)
ARGS=["--use-gl=swiftshader","--enable-unsafe-swiftshader"]
NOISE=("ERR_NAME_NOT_RESOLVED","ERR_INTERNET_DISCONNECTED","fonts.g")
def boot(b,vp,init=None):
    c=b.new_context(viewport=vp);pg=c.new_page();errs=[]
    pg.on("console",lambda m:errs.append(m.text) if m.type=="error" and not any(x in m.text for x in NOISE) else None);pg.on("pageerror",lambda e:errs.append(str(e)))
    if init:pg.add_init_script(init)
    pg.goto(URL);pg.wait_for_function("!document.body.classList.contains('ld')",timeout=15000);pg.wait_for_timeout(1200);return pg,errs
with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS)
    pg,errs=boot(b,{"width":1366,"height":800})
    chk("hero visible after loader",pg.locator("#hero").is_visible())
    pg.click("#hgo");pg.wait_for_timeout(800)
    chk("178 events listed",pg.locator("#lst .card").count()==178)
    chk("no duplicate events, coordinates valid",pg.evaluate("(()=>{const k=new Set();return EV.every(e=>{const id=e.n+e.c;if(k.has(id))return false;k.add(id);return e.lat>=-90&&e.lat<=90&&e.lon>=-180&&e.lon<=180})})()"))
    pg.fill("#q","india");pg.wait_for_timeout(300);chk("search filters",0<pg.locator("#lst .card").count()<178);pg.fill("#q","")
    pg.click("#nav [data-go=scan]");pg.fill("#st","<img src=x onerror=window.__x=1><script>window.__x=1</script> Organized by Test University https://a.example prize $5000 sponsor");pg.click("#sc");pg.wait_for_timeout(1500)
    chk("XSS payload not executed or injected",pg.evaluate("window.__x")is None and pg.locator("#so img").count()==0 and pg.locator("#so .ring").count()>0)
    pg.click("#nav [data-go=find]");pg.locator("#lst .card").first.click();pg.click("#ev");pg.wait_for_timeout(5500)
    chk("event evaluation signed",("verified" in pg.inner_text("#tee")))
    pg.click("#nav [data-go=trust]");pg.wait_for_timeout(500);pg.click("#tvc");pg.wait_for_timeout(400)
    chk("ledger chain verifies",("intact" in pg.inner_text("#tout")));pg.click("#ttm");pg.wait_for_timeout(400)
    chk("tamper detected",("detected" in pg.inner_text("#tout")))
    pg.click("#nav [data-go=scan]");pg.click("#ex");pg.click("#sc");pg.wait_for_timeout(1500);pg.click("#nav [data-go=trust]")
    rep=pg.evaluate("JSON.stringify(LASTREP)");pg.fill("#trc",rep);pg.click("#tvr");pg.wait_for_timeout(400)
    chk("valid receipt verifies",("valid" in pg.inner_text("#tout")) and "INVALID" not in pg.inner_text("#tout"))
    bad=pg.evaluate("(()=>{const r=JSON.parse(JSON.stringify(LASTREP));r.attestation.signedBody=r.attestation.signedBody.replace(/\"s\":\\d+/,'\"s\":99');return JSON.stringify(r)})()")
    pg.fill("#trc",bad);pg.click("#tvr");pg.wait_for_timeout(400);chk("altered receipt rejected",("INVALID" in pg.inner_text("#tout")))
    pg.click("#tgl");chk("theme toggles",pg.evaluate("document.documentElement.dataset.theme")=="light");pg.click("#tgl")
    pg.click("#nav [data-go=about]");pg.wait_for_timeout(500);chk("about opens",pg.evaluate("document.getElementById('ab').open"));pg.keyboard.press("Escape");pg.wait_for_timeout(300)
    chk("about closes with Esc",not pg.evaluate("document.getElementById('ab').open"))
    un=pg.evaluate("[...document.querySelectorAll('button,input,textarea')].filter(e=>e.offsetParent!==null||e.id).filter(e=>!(e.getAttribute('aria-label')||e.textContent.trim()||e.title||(e.labels&&e.labels.length)||e.placeholder)).map(e=>e.id||e.outerHTML.slice(0,50))")
    chk("all controls have accessible names "+str(un),not un)
    chk("no horizontal scroll (desktop)",not pg.evaluate("document.documentElement.scrollWidth>innerWidth"))
    chk("no console errors / CSP violations "+str(errs[:3]),not errs);pg.context.close()
    pm,e2=boot(b,{"width":390,"height":780});pm.click("#hgo");pm.wait_for_timeout(600)
    chk("mobile: panel + no horizontal scroll",pm.locator("#panel").is_visible() and not pm.evaluate("document.documentElement.scrollWidth>innerWidth"));chk("mobile: no errors "+str(e2[:2]),not e2);pm.context.close()
    c=b.new_context();pf=c.new_page();pf.route("**/three.min.js",lambda r:r.abort());pf.goto(URL);pf.wait_for_timeout(1500)
    chk("graceful fallback when 3D library fails",pf.locator("#fb").is_visible() and pf.locator("#fb[role=alert]").count()==1);c.close()
    pa,e3=boot(b,{"width":1366,"height":800});
    pa.click("#hsc");pa.click("#ex");pa.click("#sc");pa.wait_for_timeout(4000);chk("scan completes",pa.locator("#so .ring").count()>0)
    pa.click("#nav [data-go=ideas]");pa.click("#gn");pa.wait_for_timeout(4000);chk("ideas generate",pa.locator("#idea b").count()>0);pa.context.close()
    pc,e4=boot(b,{"width":1366,"height":800});pc.click("#hgo");pc.wait_for_timeout(700)
    def ask(q):
        pc.fill("#aq",q);pc.click("#agk");pc.wait_for_timeout(900)
    ask("AI hackathons in India");cs=pc.evaluate("[...document.querySelectorAll('#lst .card small')].map(e=>e.textContent)")
    chk("copilot: country+theme filter (offline)",0<len(cs)<178 and all("India" in t and t.endswith("· AI") for t in cs) and "offline" in pc.inner_text("#ast"))
    ask("safest events in USA");pl=pc.evaluate("[...document.querySelectorAll('#lst .pill')].map(e=>+e.textContent)")
    chk("copilot: trust filter",len(pl)>0 and min(pl)>=85)
    ask("zzqx wqvv");chk("copilot: nonsense gives empty state","No events match" in pc.inner_text("#lst"))
    pc.click("#acl");pc.wait_for_timeout(300);chk("copilot: clear restores list",pc.locator("#lst .card").count()==178)
    pc.fill("#aq","<img src=x onerror=window.__y=1>");pc.click("#agk");pc.wait_for_timeout(600);chk("copilot: query not injected as HTML",pc.evaluate("window.__y")is None);chk("copilot: no errors "+str(e4[:2]),not e4);pc.context.close()
    pk,e5=boot(b,{"width":1366,"height":800});
    pk.click("#hgo");pk.wait_for_timeout(700);pk.fill("#aq","Health events in USA");pk.click("#agk");pk.wait_for_timeout(900)
    cs=pk.evaluate("[...document.querySelectorAll('#lst .card small')].map(e=>e.textContent)")
    chk("copilot: Eventra AI output validated and applied",len(cs)>0 and all("USA" in t and t.endswith("Health") for t in cs));pk.context.close()
    r=p.request.new_context()
    for path in ["health.json","robots.txt","404.html","manifest.webmanifest","sw.js"]:chk("serves /"+path,r.get(URL+path).status==200)
    b.close()
f=[n for n,c in R if not c];print(f"\n{len(R)-len(f)}/{len(R)} passed");sys.exit(1 if f else 0)
