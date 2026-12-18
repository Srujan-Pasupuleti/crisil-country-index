"""Turn a `next build` of the Crisil site into a static preview that runs inside a Claude
artifact: every page as a flat .html file at the root, all paths relative, Next's own JS kept
(so pages stay interactive), and in-site links rewritten to the flat files.

usage: python3 export.py <built repo> <out dir>
"""
import json, os, re, shutil, sys

src, out = sys.argv[1], sys.argv[2]
app = os.path.join(src, ".next/server/app")
shutil.rmtree(out, ignore_errors=True)
os.makedirs(out)

PAGES = {"/": "index.html", "/methodology": "methodology.html", "/v1": "v1.html"}
for f in sorted(os.listdir(os.path.join(app, "country"))):
    if f.endswith(".html") and not f.startswith("["):
        slug = f[:-5]
        PAGES[f"/country/{slug}"] = f"country-{slug}.html"
SRC_FILE = {"/": "index.html", "/methodology": "methodology.html", "/v1": "v1.html"}

# Links inside the site go to the flat files. Runs in the capture phase, before Next's router,
# so a click never asks a server for the next page.
# The preview's viewer loads every page fresh: storage, window.name and the address's query don't
# carry over (seen in the real viewer 2026-12-18), but the file name must. So every page also has
# twins, <page>--dark.html and <page>--light.html; links go to the twin of the theme on screen
# (chosen, or the system's), which hands it to the site's theme script (localStorage, else window.__themeHint) before it
# runs. The plain names (the first page opened) follow the visitor's system setting.
ROUTER = """<script>TURBOPACK_CHUNK_BASE_PATH="./assets/";(function(){var M=%s;
try{var tw=/--(dark|light)\\.html$/.exec(location.pathname);if(tw){window.__themeHint=tw[1];try{localStorage.setItem("theme",tw[1])}catch(e){}}}catch(e){}
function withTheme(t){var th=document.documentElement.dataset.theme;if(th!=="dark"&&th!=="light")return t;return t.replace(/\\.html(?=#|$)/,"--"+th+".html")}
function map(h){if(!h)return null;var u;try{u=new URL(h,"https://x.invalid"+location.pathname)}catch(e){return null}
if(u.origin!=="https://x.invalid")return null;var p=u.pathname.replace(/\\/+$/,"")||"/";
var hit=M[p];if(!hit){var b=p.split("/").pop().replace(/--(dark|light)\\.html$/,".html");for(var k in M){if(M[k]===b)hit=b}}
return hit?hit+u.hash:null}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.target==="_blank"||e.metaKey||e.ctrlKey)return;
var h=a.getAttribute("href");if(h.charAt(0)==="#")return;var t=map(h);if(!t)return;e.preventDefault();e.stopImmediatePropagation();
var cur=(location.pathname.split("/").pop()||"index.html").replace(/--(dark|light)\\.html$/,".html");if(t.split("#")[0]===cur&&t.indexOf("#")>-1){var el=document.getElementById(t.split("#")[1]);if(el){el.scrollIntoView();return}}
location.href=withTheme(t)},true);
var P=history.pushState,R=history.replaceState;history.pushState=function(s,t,u){try{return P.call(this,s,t)}catch(e){}};history.replaceState=function(s,t,u){try{return R.call(this,s,t)}catch(e){}};
})();</script>""" % json.dumps(PAGES)

def rel(s):
    # absolute site paths → relative (pages all sit at the root)
    s = re.sub(r'(?<![.\w])/_next/', './assets/', s)
    for d in ("logos/", "hero/", "favicon.ico", "widget.js", "flags/"):
        s = re.sub(r'(["\'(\s,])/' + re.escape(d), r'\1' + d, s)
    return s

for route, name in PAGES.items():
    path = os.path.join(app, SRC_FILE.get(route, f"country/{route.split('/')[-1]}.html"))
    html = open(path, encoding="utf-8").read()
    html = rel(html)
    # plain href links in the markup too (no-JS fallback, and what the router reads)
    def fix(m):
        h = m.group(2)
        base, _, frag = h.partition("#")
        base = base.rstrip("/") or "/"
        if base in PAGES:
            return f'{m.group(1)}"{PAGES[base]}{("#" + frag) if frag else ""}"'
        return m.group(0)
    html = re.sub(r'(href=)"(/[^"]*)"', fix, html)
    html = html.replace("<head>", "<head>" + ROUTER, 1)
    html = html.replace("</title>", '</title><meta name="claude:search" content="Preview of the Corporate Sourcing Index website by the Global Renewables Alliance: country rankings, readiness levels, pillar scores, country scorecards and methodology. A working copy of the site for reviewing design changes before they go live."/>', 1)
    open(os.path.join(out, name), "w", encoding="utf-8").write(html)
    for th in ("dark", "light"):
        open(os.path.join(out, name.replace(".html", f"--{th}.html")), "w", encoding="utf-8").write(html)

# Next's static files: CSS urls point at ../media/
shutil.copytree(os.path.join(src, ".next/static"), os.path.join(out, "assets/static"))
for root, _, files in os.walk(os.path.join(out, "assets/static")):
    for f in files:
        p = os.path.join(root, f)
        if f.endswith(".css"):
            s = open(p, encoding="utf-8").read()
            s = s.replace("url(/_next/static/", "url(../")
            s = re.sub(r'url\((["\']?)/(logos|hero)/', r'url(\1../../../\2/', s)
            open(p, "w", encoding="utf-8").write(s)

# public files the pages use
pub = os.path.join(src, "public")
for d in ("logos", "hero"):
    if os.path.isdir(os.path.join(pub, d)):
        shutil.copytree(os.path.join(pub, d), os.path.join(out, d), ignore=shutil.ignore_patterns("example"))

shutil.copy(os.path.join(app, "favicon.ico.body"), os.path.join(out, "favicon.ico"))

# the score drawer's data (fetched by the rankings table)
os.makedirs(os.path.join(out, "data"), exist_ok=True)
dd = os.path.join(app, "data/country")
for f in os.listdir(dd):
    if f.endswith(".body"):
        shutil.copy(os.path.join(dd, f), os.path.join(out, "data", f"country-{f[:-5]}.json"))

print(json.dumps(PAGES, indent=1))
