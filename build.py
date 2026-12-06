"""Production build. Usage: python build.py [https://your-domain]
Copies all modular frontend assets into dist/, enforces strict CSP headers,
and generates health.json, robots.txt, sitemap.xml, _headers, and vercel.json."""
import datetime
import json
import pathlib
import re
import shutil
import sys

site = (sys.argv[1] if len(sys.argv) > 1 else "").rstrip("/")
if site and not site.startswith("https://"):
    sys.exit("Domain must start with https://")

src = pathlib.Path(__file__).resolve().parent
dst = src / "dist"
shutil.rmtree(dst, ignore_errors=True)
dst.mkdir()

ASSETS = [
    "index.html",
    "styles.css",
    "globe.js",
    "app.js",
    "events.json",
    "mapdata.json",
    "404.html",
    "three.min.js",
    "icon-192.png",
    "icon-512.png",
    "manifest.webmanifest",
    "sw.js",
]
for f in ASSETS:
    if (src / f).is_file():
        shutil.copy(src / f, dst / f)

h = (src / "index.html").read_text(encoding="utf-8")
if site:
    h = h.replace(
        "</head>",
        f'<link rel="canonical" href="{site}/"><meta property="og:url" content="{site}/"><meta property="og:image" content="{site}/icon-512.png"></head>',
        1,
    )
(dst / "index.html").write_text(h, encoding="utf-8")

ver_m = re.search(r"eventra-app-(v\d+)", (src / "sw.js").read_text(encoding="utf-8"))
ver = ver_m.group(1) if ver_m else "v8"
(dst / "health.json").write_text(json.dumps({"status": "ok", "app": "eventra", "version": ver}), encoding="utf-8")
(dst / "robots.txt").write_text("User-agent: *\nAllow: /\n" + (f"Sitemap: {site}/sitemap.xml\n" if site else ""), encoding="utf-8")

if site:
    (dst / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{site}/</loc><lastmod>{datetime.date.today()}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url></urlset>\n',
        encoding="utf-8",
    )

CSP = (
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    "font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; "
    "manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
)
SEC = {
    "Content-Security-Policy": CSP,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
    "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
}
(dst / "_headers").write_text(
    "/*\n"
    + "".join(f"  {k}: {v}\n" for k, v in SEC.items())
    + "/sw.js\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n"
    + "/app.js\n  Cache-Control: no-cache\n/globe.js\n  Cache-Control: no-cache\n"
    + "/styles.css\n  Cache-Control: no-cache\n/three.min.js\n  Cache-Control: public, max-age=604800\n"
    + "/mapdata.json\n  Cache-Control: public, max-age=604800\n/icon-*\n  Cache-Control: public, max-age=2592000\n",
    encoding="utf-8",
)
vercel_cfg = {
    "version": 2,
    "rewrites": [
        {"source": "/api/(.*)", "destination": "/api/index.py"},
    ],
    "headers": [
        {"source": "/(.*)", "headers": [{"key": k, "value": v} for k, v in SEC.items()]},
        {"source": "/(sw.js|index.html|app.js|globe.js|styles.css)", "headers": [{"key": "Cache-Control", "value": "no-cache"}]},
    ],
}
(dst / "vercel.json").write_text(json.dumps(vercel_cfg, indent=2), encoding="utf-8")
(src / "vercel.json").write_text(json.dumps({
    "version": 2,
    "buildCommand": "python3 build.py",
    "outputDirectory": "dist",
    "functions": {
        "api/index.py": {
            "includeFiles": "events.json"
        }
    },
    "rewrites": [{"source": "/api/(.*)", "destination": "/api/index.py"}],
    "headers": vercel_cfg["headers"],
}, indent=2), encoding="utf-8")

print("built", dst, "version", ver, "domain", site or "(none: canonical and sitemap skipped)")
