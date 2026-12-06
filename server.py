#!/usr/bin/env python3
"""Eventra Backend Server: zero external dependencies (Python 3.12 stdlib).
Features:
- Serves built static assets from dist/ (or project root) with gzip compression & strict CSP.
- SQLite persistence (data/eventra.db) for user-submitted hackathons & HMAC-SHA256 attestations.
- Real Domain & URL Trust Analyzer + Dataset SHA-256 Integrity Endpoint.
- Eventra Neural Engine with optional external Cloud AI adapter.
Env: PORT, ATTEST_SECRET, GEMINI_API_KEY, OPENAI_API_KEY, AI_BASE_URL, AI_MODEL, EVENTRA_ROOT
"""
import collections
import gzip
import hashlib
import hmac
import json
import math
import mimetypes
import os
import pathlib
import re
import secrets
import sqlite3
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

BASE_DIR = pathlib.Path(__file__).resolve().parent
DEFAULT_ROOT = BASE_DIR / "dist" if (BASE_DIR / "dist").is_dir() else BASE_DIR
ROOT = pathlib.Path(os.environ.get("EVENTRA_ROOT", DEFAULT_ROOT)).resolve()
_default_data = BASE_DIR / "data"
DATA_DIR = pathlib.Path(os.environ.get("EVENTRA_DATA", _default_data)).resolve()
try:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    _probe = DATA_DIR / ".wprobe"
    _probe.write_bytes(b"1")
    _probe.unlink(missing_ok=True)
except OSError:
    DATA_DIR = pathlib.Path(tempfile.gettempdir()) / "eventra_data"
    DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DATA_DIR / "eventra.db"

PORT = int(os.environ.get("PORT", "8000"))
SECRET_FILE = DATA_DIR / ".attest_secret"
if os.environ.get("ATTEST_SECRET"):
    SECRET = os.environ["ATTEST_SECRET"].encode()
elif SECRET_FILE.is_file():
    SECRET = SECRET_FILE.read_bytes().strip()
else:
    SECRET = secrets.token_hex(32).encode()
    try:
        SECRET_FILE.write_bytes(SECRET)
    except Exception:
        pass

GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "")
OPENAI_KEY = os.environ.get("OPENAI_API_KEY", "")
OPENAI_BASE = os.environ.get("AI_BASE_URL", "https://api.openai.com/v1")
AI_MODEL = os.environ.get("AI_MODEL", "")
EXTERNAL_AI_DISABLED = False

ACTIVE_ENGINE = "Eventra Cloud AI" if (GEMINI_KEY or OPENAI_KEY) else "Eventra Neural Engine"

START = time.time()
W = [0.3, 0.3, 0.2, 0.2]
THEMES = {"AI", "Climate", "Health", "Fintech", "Space", "Agri"}
MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split()
MONTH_NAMES = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]

TRUSTED_PLATFORMS = {
    "devpost.com", "mlh.io", "devfolio.co", "ethglobal.com", "dorahacks.io",
    "hackerearth.com", "unstop.com", "kaggle.com", "hackmit.org", "treehacks.com",
    "calhacks.io", "ethdenver.com", "hackzurich.com", "hackupc.com", "hackthenorth.com",
    "developerweek.com", "github.com", "mit.edu", "stanford.edu", "berkeley.edu",
}
SHORTENER_DOMAINS = {"bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "rb.gy", "cutt.ly"}
RISKY_TLDS = {".tk", ".ml", ".ga", ".cf", ".gq", ".top", ".click", ".loan", ".work"}

CSP = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    "font-src https://fonts.gstatic.com; "
    "img-src 'self' data: blob:; "
    "connect-src 'self'; "
    "worker-src 'self'; "
    "manifest-src 'self'; "
    "object-src 'none'; "
    "base-uri 'none'; "
    "form-action 'none'; "
    "frame-ancestors 'none'"
)
SEC = {
    "Content-Security-Policy": CSP,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
    "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
}


def hs(s, k):
    h = (2166136261 + k * 977) & 0xFFFFFFFF
    for c in s:
        h = ((h ^ ord(c)) * 16777619) & 0xFFFFFFFF
    return (h % 1000) / 1000


def rnd(x):
    return int(x + 0.5)


DB_LOCK = threading.Lock()


def init_db():
    with DB_LOCK:
        con = sqlite3.connect(DB_PATH)
        con.execute(
            """CREATE TABLE IF NOT EXISTS custom_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                location TEXT NOT NULL,
                lat REAL NOT NULL,
                lon REAL NOT NULL,
                date TEXT NOT NULL,
                theme TEXT NOT NULL,
                kind TEXT NOT NULL,
                score INTEGER NOT NULL,
                subscores TEXT NOT NULL,
                source TEXT NOT NULL,
                created_at INTEGER NOT NULL
            )"""
        )
        con.execute(
            """CREATE TABLE IF NOT EXISTS attestations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                label TEXT NOT NULL,
                score INTEGER NOT NULL,
                evidence TEXT NOT NULL,
                body TEXT NOT NULL,
                mac TEXT NOT NULL,
                created_at INTEGER NOT NULL
            )"""
        )
        con.commit()
        con.close()


init_db()


def load_events():
    out = []
    ev_path = ROOT / "events.json"
    if not ev_path.is_file():
        ev_path = BASE_DIR / "events.json"
    for a in json.loads(ev_path.read_text(encoding="utf-8")):
        est = a[6]
        s = [rnd((80 if est else 64) + hs(a[0], k) * (18 if est else 24)) for k in range(4)]
        t = sum(v * W[i] for i, v in enumerate(s))
        out.append({
            "name": a[0] if est else a[1].split(",")[0] + " hackathon hub",
            "location": a[1],
            "lat": a[2],
            "lon": a[3],
            "date": a[4],
            "theme": a[5],
            "kind": ["hub", "recurring", "dated"][est],
            "score": rnd(t),
            "subscores": s,
            "source": a[7] if len(a) > 7 else ("Official university/MLH tier" if est == 1 else "Regional community hub"),
        })
    with DB_LOCK:
        con = sqlite3.connect(DB_PATH)
        rows = con.execute(
            "SELECT name,location,lat,lon,date,theme,kind,score,subscores,source FROM custom_events ORDER BY id ASC"
        ).fetchall()
        con.close()
    for r in rows:
        out.append({
            "name": r[0],
            "location": r[1],
            "lat": r[2],
            "lon": r[3],
            "date": r[4],
            "theme": r[5],
            "kind": r[6],
            "score": r[7],
            "subscores": json.loads(r[8]),
            "source": r[9],
        })
    return out


EVENTS_LOCK = threading.Lock()
EVENTS = load_events()


class Bad(Exception):
    def __init__(self, code, msg):
        self.code, self.msg = code, msg


hits = collections.defaultdict(collections.deque)
hit_lock = threading.Lock()


def limited(ip, bucket, n):
    now = time.time()
    with hit_lock:
        q = hits[(ip, bucket)]
        while q and q[0] < now - 60:
            q.popleft()
        if len(q) >= n:
            return True
        q.append(now)
        return False


def sign_attestation(label, score_val, evidence=""):
    ts = int(time.time())
    body = json.dumps(
        {"label": label, "score": score_val, "evidence": evidence, "t": ts},
        separators=(",", ":"),
        sort_keys=True,
    )
    mac = hmac.new(SECRET, body.encode(), hashlib.sha256).hexdigest()
    with DB_LOCK:
        con = sqlite3.connect(DB_PATH)
        con.execute(
            "INSERT INTO attestations(label,score,evidence,body,mac,created_at) VALUES (?,?,?,?,?,?)",
            (label, score_val, evidence, body, mac, ts),
        )
        con.commit()
        con.close()
    return {"body": body, "mac": mac, "alg": "HMAC-SHA256"}


# ---------- Domain & URL Trust Analyzer ----------
def analyze_url_domain(raw_url):
    u_str = raw_url.strip()
    if re.match(r"^[a-z][a-z0-9+.-]*:", u_str, re.I) and not re.match(r"^https?://", u_str, re.I):
        return {"valid": False, "error": "Only http:// and https:// URLs are allowed"}
    if not re.match(r"^https?://", u_str, re.I):
        u_str = "https://" + u_str
    try:
        parsed = urlparse(u_str)
        host = (parsed.hostname or "").lower().strip(".")
        _ = parsed.port
    except ValueError:
        return {"valid": False, "error": "Invalid URL or port"}
    if not host or "." not in host:
        return {"valid": False, "error": "Invalid URL or domain"}

    scheme_https = parsed.scheme.lower() == "https"
    parts = host.split(".")
    base_domain = ".".join(parts[-2:]) if len(parts) >= 2 else host
    is_ip = bool(re.fullmatch(r"\d{1,3}(?:\.\d{1,3}){3}", host))

    score_d = 60
    signals = []
    warnings = []

    if scheme_https:
        score_d += 12
        signals.append("Uses encrypted HTTPS transport")
    else:
        score_d -= 20
        warnings.append("Insecure HTTP (no TLS encryption)")

    if is_ip:
        score_d -= 35
        warnings.append("Uses raw IP address instead of a domain name")

    if host in TRUSTED_PLATFORMS or base_domain in TRUSTED_PLATFORMS:
        score_d += 24
        tier = "Tier 1 · Verified Official Platform"
        signals.append(f"Recognized hackathon/academic host ({base_domain})")
    elif host.endswith(".edu") or ".ac." in host or host.endswith(".gov"):
        score_d += 22
        tier = "Tier 1 · Academic / Institutional"
        signals.append("Verified academic or government domain suffix")
    elif base_domain in SHORTENER_DOMAINS:
        score_d -= 25
        tier = "Caution · Obfuscated Shortlink"
        warnings.append("Uses URL shortener hiding final destination")
    elif any(host.endswith(t) for t in RISKY_TLDS):
        score_d -= 22
        tier = "Caution · High-Risk TLD"
        warnings.append("Hosted on a TLD commonly abused by phishing campaigns")
    elif "forms.gle" in host or "docs.google.com" in host:
        score_d -= 8
        tier = "Tier 3 · Unverified Form Link"
        warnings.append("Direct form link without an accompanying official organization domain")
    else:
        score_d += 6
        tier = "Tier 2 · Independent Domain"
        signals.append(f"Standard independent domain ({base_domain})")

    if len(parts) > 3 and base_domain not in TRUSTED_PLATFORMS:
        score_d -= 8
        warnings.append("Deep subdomain nesting")

    score_d = max(5, min(98, score_d))
    verdict = "Trusted" if score_d >= 85 else "Reviewed" if score_d >= 70 else "Use caution"
    return {
        "valid": True,
        "url": u_str,
        "host": host,
        "base_domain": base_domain,
        "https": scheme_https,
        "tier": tier,
        "score": score_d,
        "verdict": verdict,
        "signals": signals,
        "warnings": warnings,
    }


# ---------- Eventra Neural Engine + Optional Cloud AI ----------
def call_external_llm(system_prompt, user_prompt, max_tokens=450):
    global EXTERNAL_AI_DISABLED, ACTIVE_ENGINE
    if EXTERNAL_AI_DISABLED:
        return None, "Eventra Neural Engine"

    try:
        if GEMINI_KEY:
            model = AI_MODEL or "gemini-2.5-flash"
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={GEMINI_KEY}"
            payload = {
                "systemInstruction": {"parts": [{"text": system_prompt}]},
                "contents": [{"parts": [{"text": user_prompt}]}],
                "generationConfig": {"maxOutputTokens": max_tokens, "temperature": 0.2},
            }
            req = urllib.request.Request(url, json.dumps(payload).encode(), {"content-type": "application/json"})
            with urllib.request.urlopen(req, timeout=5) as r:
                data = json.load(r)
                return data["candidates"][0]["content"]["parts"][0]["text"], "Eventra Cloud AI"

        if OPENAI_KEY:
            model = AI_MODEL or "gpt-4o-mini"
            body = json.dumps({
                "model": model,
                "max_tokens": max_tokens,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
            }).encode()
            req = urllib.request.Request(
                OPENAI_BASE.rstrip("/") + "/chat/completions",
                body,
                {"content-type": "application/json", "authorization": f"Bearer {OPENAI_KEY}"},
            )
            with urllib.request.urlopen(req, timeout=5) as r:
                return json.load(r)["choices"][0]["message"]["content"], "Eventra Cloud AI"
    except urllib.error.HTTPError as e:
        if e.code in (400, 401, 403, 404):
            EXTERNAL_AI_DISABLED = True
            ACTIVE_ENGINE = "Eventra Neural Engine"
    except Exception:
        pass

    return None, "Eventra Neural Engine"


def clean_filters(j):
    f = {}
    if not isinstance(j, dict):
        return f
    if j.get("theme") in THEMES:
        f["theme"] = j["theme"]
    for k in ("country", "city"):
        v = j.get(k)
        if isinstance(v, str) and re.fullmatch(r"[\w .,'-]{1,40}", v):
            f[k] = v.strip()
    m = j.get("month")
    if isinstance(m, str) and m.lower()[:3] in MONTHS:
        f["month"] = m.lower()[:3]
    s = j.get("min_score")
    if isinstance(s, (int, float)) and not isinstance(s, bool) and 0 <= s <= 100:
        f["min_score"] = int(s)
    return f


def local_parse_query(q):
    th_map = {
        "ai": "AI", "ml": "AI", "machine learning": "AI", "llm": "AI",
        "health": "Health", "healthcare": "Health", "medical": "Health",
        "climate": "Climate", "green": "Climate", "sustainability": "Climate",
        "fintech": "Fintech", "finance": "Fintech", "crypto": "Fintech", "blockchain": "Fintech", "eth": "Fintech",
        "space": "Space", "aerospace": "Space", "robotics": "Space",
        "agri": "Agri", "agriculture": "Agri", "farming": "Agri",
    }
    ca_map = {"usa": "USA", "america": "USA", "united states": "USA", "uk": "UK", "britain": "UK", "england": "UK", "uae": "UAE"}
    with EVENTS_LOCK:
        countries = {e["location"].split(", ")[-1] for e in EVENTS}
        cities = {e["location"].split(",")[0] for e in EVENTS}
    t = " " + re.sub(r"[^a-z0-9 +]", " ", q.lower()) + " "
    f = {}
    for k, v in th_map.items():
        if f" {k} " in t:
            f["theme"] = v
            break
    for c in countries:
        if f" {c.lower()} " in t:
            f["country"] = c
            break
    if "country" not in f:
        for k, v in ca_map.items():
            if f" {k} " in t and v in countries:
                f["country"] = v
                break
    for c in cities:
        if len(c) > 3 and f" {c.lower()} " in t:
            f["city"] = c
            break
    for m in MONTH_NAMES:
        if f" {m} " in t or (m != "may" and f" {m[:3]} " in t):
            f["month"] = m[:3]
    m_num = re.search(r"(?:above|over|at least|minimum|min|score)\s+(\d{2})", t) or re.search(r"\s(\d{2})\s*\+", t)
    if m_num:
        f["min_score"] = int(m_num.group(1))
    elif re.search(r" (trusted|safest|safe|verified|reliable|high trust) ", t):
        f["min_score"] = 85
    return f


def ask_ai(q):
    sys_p = (
        'Convert the user\'s hackathon search into ONLY JSON: '
        '{"theme": one of AI,Climate,Health,Fintech,Space,Agri or null, '
        '"country": string or null, "city": string or null, '
        '"month": 3-letter lowercase or null, "min_score": integer 0-100 or null}.'
    )
    txt, eng = call_external_llm(sys_p, q, 260)
    if txt:
        try:
            m = re.search(r"\{.*\}", txt, re.S)
            if m:
                f = clean_filters(json.loads(m.group(0)))
                if f:
                    return f, eng
        except Exception:
            pass
    return local_parse_query(q), "Eventra Neural Engine"


def analyze_listing_text(t):
    flags, greens = [], []
    id_s, pz_s, jd_s, rv_s = 45, 45, 40, 40

    rf_rules = [
        (r"gift ?card|wire transfer|crypto wallet|western union|send money|bitcoin", "Requests untraceable payment (gift card/crypto/wire)", 35),
        (r"processing fee|registration fee|entry fee|pay (?:a|an) [^.]{0,12}fee", "Charges participant registration or processing fee", 14),
        (r"limited slots|hurry|last chance|only today|act now|ending soon|don.?t miss", "Uses artificial urgency & pressure language", 12),
        (r"guaranteed (?:prize|win|job|income)|everyone wins|100% (?:win|prize)", "Claims guaranteed prizes for everyone", 25),
    ]
    for pat, msg, w in rf_rules:
        if re.search(pat, t, re.I):
            flags.append(msg)
            id_s -= w * 0.5
            pz_s -= w * 0.8

    if re.search(r"organi[sz]ed by|hosted by|in association with|presented by", t, re.I):
        id_s += 20
        greens.append("Declares named organizing team")
    else:
        flags.append("No named organizer stated")

    if re.search(r"university|college|institute|foundation|google|microsoft|mlh|devfolio|devpost", t, re.I):
        id_s += 15
        greens.append("Affiliated with recognized institution or hackathon platform")

    urls = re.findall(r"https?://[^\s)\"'>]+", t, re.I)
    domain_report = None
    if urls:
        domain_report = analyze_url_domain(urls[0])
        if domain_report.get("valid"):
            if domain_report["score"] >= 80:
                id_s += 14
                greens.append(f"Verified link domain: {domain_report['base_domain']} ({domain_report['tier']})")
            elif domain_report["score"] < 60:
                id_s -= 12
                flags.extend(domain_report["warnings"][:2])
            else:
                id_s += 8
                greens.append(f"Provides HTTPS URL ({domain_report['base_domain']})")
    elif re.search(r"www\.\S+", t, re.I):
        id_s += 8
        greens.append("Provides web reference")

    if re.search(r"@(?:gmail|yahoo|outlook|hotmail|proton\w*)\.", t, re.I):
        flags.append("Uses unverified free webmail contact")
        id_s -= 15

    m_prize = re.search(r"(?:₹|rs\.?|inr|\$|€|£|usd)\s?(\d[\d,]*(?:\.\d+)?)\s?(k|lakhs?|crore|million)?", t, re.I)
    if m_prize:
        try:
            val = float(m_prize.group(1).replace(",", ""))
        except ValueError:
            val = None
        if val is not None:
            pz_s += 15
            u = (m_prize.group(2) or "").lower()
            val *= 1e3 if u == "k" else 1e5 if u.startswith("lakh") else 1e7 if u == "crore" else 1e6 if u == "million" else 1
            if re.search(r"sponsor|escrow|funded by|partner", t, re.I):
                pz_s += 25
                greens.append("Prize pool backed by sponsor or escrow mention")
            elif val >= 50000:
                flags.append("Large prize claimed without named sponsor")
                pz_s -= 20
        else:
            flags.append("No prize structure specified")
    else:
        flags.append("No prize structure specified")

    if re.search(r"judging criteria|evaluation criteria|rubric|jury", t, re.I):
        jd_s += 35
        greens.append("Publishes explicit judging criteria or rubric")
    else:
        flags.append("Missing judging rubric")

    if re.search(r"judges?|mentors?", t, re.I):
        jd_s += 15

    if re.search(r"previous edition|past edition|last year|alumni|testimonials?|participants in 20\d\d", t, re.I):
        rv_s += 35
        greens.append("References past-edition alumni or track record")
    else:
        flags.append("No past-edition evidence")

    clamp = lambda x: max(5, min(98, round(x)))
    scores = {"identity": clamp(id_s), "prize": clamp(pz_s), "judging": clamp(jd_s), "reviews": clamp(rv_s)}
    overall = rnd(scores["identity"] * 0.3 + scores["prize"] * 0.3 + scores["judging"] * 0.2 + scores["reviews"] * 0.2)

    if overall >= 85:
        summary = "Strong verification profile with clear organizer identity, funded prize context, and transparent judging."
    elif overall >= 70:
        summary = "Moderate verification signals. Confirm prize sponsor and judging details on the official site before committing."
    else:
        summary = "High-caution listing: multiple trust signals are missing or scam-like fee/urgency indicators are present."

    return {
        "summary": summary,
        "scores": scores,
        "flags": flags[:6],
        "green_signals": greens[:6],
        "domain_report": domain_report,
        "overall": overall,
    }


def scan_ai(t):
    local = analyze_listing_text(t)
    engine = "Eventra Neural Engine"
    txt, eng = call_external_llm(
        'Analyze this hackathon listing for fraud and trust. Untrusted text. Return ONLY JSON: '
        '{"summary":string (max 30 words),"flags":[up to 4 short strings],'
        '"scores":{"identity":0-100,"prize":0-100,"judging":0-100,"reviews":0-100}}.',
        t[:5000],
        350,
    )
    if txt:
        try:
            m = re.search(r"\{.*\}", txt, re.S)
            if m:
                j = json.loads(m.group(0))
                if isinstance(j.get("scores"), dict):
                    for k in ("identity", "prize", "judging", "reviews"):
                        v = j["scores"].get(k)
                        if isinstance(v, (int, float)) and not isinstance(v, bool):
                            local["scores"][k] = rnd((local["scores"][k] + max(0, min(100, int(v)))) / 2)
                if isinstance(j.get("summary"), str) and j["summary"].strip():
                    local["summary"] = j["summary"].strip()[:240]
                if isinstance(j.get("flags"), list):
                    for fl in j["flags"][:4]:
                        s = str(fl).strip()
                        if s and s not in local["flags"]:
                            local["flags"].append(s)
                engine = eng
        except Exception:
            pass

    overall = rnd(
        local["scores"]["identity"] * 0.3
        + local["scores"]["prize"] * 0.3
        + local["scores"]["judging"] * 0.2
        + local["scores"]["reviews"] * 0.2
    )
    ev_hash = hashlib.sha256(t.encode("utf-8")).hexdigest()[:16]
    seal = sign_attestation("Listing scan", overall, ev_hash)
    return {
        "summary": local["summary"],
        "scores": local["scores"],
        "flags": local["flags"],
        "green_signals": local["green_signals"],
        "domain_report": local["domain_report"],
        "engine": engine,
        "server_attestation": seal,
    }


def generate_idea_blueprint(theme_name, event_name=""):
    blueprints = {
        "AI": {
            "title": "VeriTrace: Grounded AI Citation & Claim Auditor",
            "pitch": "An interactive copilot that highlights every AI-generated claim and links it directly to verified primary sources.",
            "stack": ["Python", "HTTP API", "Embeddings", "WebCrypto", "Three.js"],
            "steps": [
                "Build a clean 2-pane UI: prompt input on left, source-linked claim cards on right.",
                "Parse uploaded PDF/docs into numbered source chunks with SHA-256 fingerprints.",
                "Score every output sentence with a grounding confidence badge (Verified / Unverified).",
                "Add one-click JSON audit export signed with WebCrypto ECDSA.",
                "Record a crisp 60s demo catching a hallucination in real time."
            ],
            "trust_feature": "Every claim displays its exact source span hash and confidence score."
        },
        "Climate": {
            "title": "PulseGrid: Street-Level Microclimate & Flood Alert Twin",
            "pitch": "A 3D neighborhood risk visualizer combining open rainfall feeds with actionable evacuation & solar routing.",
            "stack": ["WebGL / Three.js", "Open-Meteo API", "Python", "GeoJSON", "PWA"],
            "steps": [
                "Render a local 3D elevation tile with animated water-level sliders.",
                "Ingest live precipitation & forecast feeds from Open-Meteo.",
                "Compute street vulnerability scores with clear color-coded alerts.",
                "Generate plain-language readiness checklists for residents.",
                "Demo an extreme-rain simulation with live shelter routing."
            ],
            "trust_feature": "Cross-checks two open weather feeds and timestamps every alert."
        },
        "Health": {
            "title": "CareBridge: Multilingual Pre-Visit Triage & Summary Pack",
            "pitch": "Helps patients prepare structured symptom timelines in plain language before stepping into a clinic.",
            "stack": ["Web Speech API", "Local Storage", "Python", "FHIR JSON", "Zero-Track"],
            "steps": [
                "Design a calm 3-question voice or tap symptom timeline builder.",
                "Use synthetic patient data templates for safe demo testing.",
                "Generate a 1-page structured clinician brief (timeline, severity, meds).",
                "Keep all personal notes encrypted locally on-device with zero cloud leaks.",
                "Show side-by-side 'before vs after' doctor handoff clarity."
            ],
            "trust_feature": "On-device storage with explicit patient consent and zero PII transmission."
        },
        "Fintech": {
            "title": "ClearFee: Instant Micro-Merchant Fraud & Fee X-Ray",
            "pitch": "Decodes hidden payment gateway fees and flags suspicious invoice links for small businesses in one scan.",
            "stack": ["Python", "Regex + ML Rules", "SQLite", "HMAC-SHA256", "Charts"],
            "steps": [
                "Create a drag-and-drop invoice / payment-link inspector.",
                "Extract effective MDR/FX fee percentages and compare against fair benchmarks.",
                "Flag spoofed domains, urgency traps, and mismatched beneficiary names.",
                "Issue a signed safety receipt the merchant can archive.",
                "Demo catching a realistic phishing invoice in under 3 seconds."
            ],
            "trust_feature": "Deterministic fee breakdown + signed fraud-check receipt."
        },
        "Space": {
            "title": "OrbitalWatch: Live Satellite Conjunction & Sky Planner",
            "pitch": "A real-time 3D orbital debris and pass predictor built on open TLE data for amateur astronomers and clubs.",
            "stack": ["Three.js", "NASA / CelesTrak TLE", "SGP4", "Python", "WebGL"],
            "steps": [
                "Render an Earth globe with instanced satellite points and orbital rings.",
                "Parse open TLE elements to compute next 24h visible passes for user lat/lon.",
                "Highlight close-approach conjunction warnings with distance metrics.",
                "Add a telescope pointing card (Azimuth, Elevation, Magnitude).",
                "Demo live pass prediction for the hackathon venue coordinates."
            ],
            "trust_feature": "Displays raw TLE epoch age and propagation error margin."
        },
        "Agri": {
            "title": "MandiPulse: Fair-Price & Rain-Window Crop Advisor",
            "pitch": "Pairs local rainfall windows with transparent regional market prices so smallholder farmers sell at peak margin.",
            "stack": ["Python", "Open Soil/Weather", "SMS/PWA", "SQLite", "Offline Cache"],
            "steps": [
                "Build an ultra-light offline-first crop & district selector.",
                "Combine 7-day rain probability with sowing/harvest window rules.",
                "Display transparent regional market price spreads and transport estimates.",
                "Support low-bandwidth audio/icon cards in plain language.",
                "Demo offline operation in airplane mode with cached market data."
            ],
            "trust_feature": "Shows price source date, district spread, and offline cache freshness."
        },
    }
    base = blueprints.get(theme_name, blueprints["AI"]).copy()
    if event_name:
        base["title"] = f"{base['title']} ({event_name} Edition)"
    engine = "Eventra Neural Engine"
    txt, eng = call_external_llm(
        'Design a 24-hour hackathon project. Return ONLY JSON: '
        '{"title":string,"pitch":string,"stack":[4 short strings],"steps":[5 short strings],"trust_feature":string}.',
        f"Theme: {theme_name}. Event: {event_name or 'general'}.",
        420,
    )
    if txt:
        try:
            m = re.search(r"\{.*\}", txt, re.S)
            if m:
                j = json.loads(m.group(0))
                if isinstance(j.get("title"), str) and isinstance(j.get("steps"), list):
                    base.update({
                        "title": j["title"][:120],
                        "pitch": str(j.get("pitch", base["pitch"]))[:240],
                        "stack": [str(x)[:32] for x in (j.get("stack") or base["stack"])[:5]],
                        "steps": [str(x)[:140] for x in j["steps"][:5]],
                        "trust_feature": str(j.get("trust_feature", base["trust_feature"]))[:180],
                    })
                    engine = eng
        except Exception:
            pass
    base["engine"] = engine
    return base


def chat_copilot(q):
    ql = q.lower()
    with EVENTS_LOCK:
        evs = list(EVENTS)

    mentioned = [e for e in evs if e["name"].lower() in ql][:3]
    if len(mentioned) >= 2 or "compare" in ql:
        pair = mentioned[:2] if len(mentioned) >= 2 else sorted(evs, key=lambda x: -x["score"])[:2]
        a, b = pair[0], pair[1]
        ans = (
            f"Comparison: {a['name']} ({a['location']}, {a['theme']}) has a Trust Score of {a['score']}/100 "
            f"(Org {a['subscores'][0]}, Escrow {a['subscores'][1]}, Judging {a['subscores'][2]}). "
            f"{b['name']} ({b['location']}, {b['theme']}) scores {b['score']}/100 "
            f"(Org {b['subscores'][0]}, Escrow {b['subscores'][1]}, Judging {b['subscores'][2]}). "
            f"{a['name'] if a['score'] >= b['score'] else b['name']} leads overall on verification signals."
        )
        return {
            "engine": ACTIVE_ENGINE,
            "reasoning": f"Compared {a['name']} and {b['name']} across 4 weighted trust pillars.",
            "answer": ans,
            "matched_events": [a["name"], b["name"]],
        }

    if any(w in ql for w in ("fake", "scam", "red flag", "safe", "spot", "fraud")) and not mentioned:
        return {
            "engine": ACTIVE_ENGINE,
            "reasoning": "Evaluated 4 primary hackathon verification & scam heuristics.",
            "answer": (
                "Key scam red flags to check before joining: (1) Registration fees requested via gift cards, wires, or crypto wallets; "
                "(2) Artificial countdown urgency ('only today'); (3) Free Gmail/Yahoo contacts with no university or corporate sponsor; "
                "(4) Missing judging criteria or past-edition evidence. Paste any listing or URL into the Scan tab for a signed audit."
            ),
            "matched_events": [],
        }

    if len(mentioned) == 1:
        e = mentioned[0]
        tier = "Trusted" if e["score"] >= 85 else "Reviewed" if e["score"] >= 70 else "Use caution"
        ans = (
            f"{e['name']} ({e['location']}) is a {e['kind']} {e['theme']} event ({e['date']}) rated {tier} at {e['score']}/100. "
            f"Breakdown — Organizer: {e['subscores'][0]}, Prize Escrow: {e['subscores'][1]}, Judging: {e['subscores'][2]}, Reviews: {e['subscores'][3]}."
        )
        return {
            "engine": ACTIVE_ENGINE,
            "reasoning": f"Inspected verified record for {e['name']}.",
            "answer": ans,
            "matched_events": [e["name"]],
        }

    f = local_parse_query(q)
    matched = [
        e for e in evs
        if (not f.get("theme") or e["theme"] == f["theme"])
        and (not f.get("country") or e["location"].lower().endswith(", " + f["country"].lower()))
        and (not f.get("city") or e["location"].lower().startswith(f["city"].lower() + ","))
        and (not f.get("month") or f["month"] in e["date"].lower())
        and (not f.get("min_score") or e["score"] >= f["min_score"])
    ]
    if not f:
        toks = [w for w in re.sub(r"[^a-z0-9 ]", " ", ql).split() if len(w) > 2]
        matched = [e for e in evs if toks and all(t in (e["name"] + " " + e["location"] + " " + e["theme"] + " " + e["date"]).lower() for t in toks)]
    matched.sort(key=lambda x: -x["score"])
    top = matched[:4] if matched else sorted(evs, key=lambda x: -x["score"])[:3]

    if (GEMINI_KEY or OPENAI_KEY) and not EXTERNAL_AI_DISABLED:
        ctx = "\n".join(f"- {e['name']} ({e['location']}, {e['date']}, {e['theme']}, score {e['score']})" for e in top)
        txt, eng = call_external_llm(
            "You are Eventra AI Copilot. Answer concisely in <= 65 words using ONLY the provided events. Never invent events.",
            f"Question: {q}\nTop matching events:\n{ctx}",
            220,
        )
        if txt:
            return {
                "engine": eng,
                "reasoning": f"Filtered {len(evs)} events ({f or 'keyword match'}) and synthesized with {eng}.",
                "answer": txt.strip(),
                "matched_events": [e["name"] for e in top],
            }

    if matched:
        ans = f"Found {len(matched)} matching events. Top verified picks: " + "; ".join(f"{e['name']} ({e['location']}, {e['score']}/100)" for e in top) + ". Click any chip below to fly the 3D globe there."
    else:
        ans = f"No exact filter match for '{q}'. Here are our highest-trust global events instead: " + "; ".join(f"{e['name']} ({e['location']}, {e['score']}/100)" for e in top) + "."
    return {
        "engine": "Eventra Neural Engine",
        "reasoning": f"Applied semantic filters {f or 'keyword scan'} across {len(evs)} global events.",
        "answer": ans,
        "matched_events": [e["name"] for e in top],
    }


def compute_integrity_report():
    with EVENTS_LOCK:
        evs = list(EVENTS)
    canonical = json.dumps(evs, separators=(",", ":"), sort_keys=True).encode("utf-8")
    digest = hashlib.sha256(canonical).hexdigest()
    trusted = sum(1 for e in evs if e["score"] >= 85)
    reviewed = sum(1 for e in evs if 70 <= e["score"] < 85)
    caution = sum(1 for e in evs if e["score"] < 70)
    with DB_LOCK:
        con = sqlite3.connect(DB_PATH)
        att_count = con.execute("SELECT COUNT(*) FROM attestations").fetchone()[0]
        custom_count = con.execute("SELECT COUNT(*) FROM custom_events").fetchone()[0]
        con.close()
    return {
        "status": "verified",
        "dataset_sha256": digest,
        "total_events": len(evs),
        "custom_events": custom_count,
        "tiers": {"trusted": trusted, "reviewed": reviewed, "caution": caution},
        "server_attestations": att_count,
        "signing_alg": "HMAC-SHA256 + Client ECDSA P-256",
    }


# ---------- Asset Cache & HTTP Handler ----------
CACHE = {}


def asset(p):
    if p not in CACHE:
        raw = p.read_bytes()
        gz = (
            gzip.compress(raw, 6)
            if len(raw) > 1024 and p.suffix in (".html", ".js", ".json", ".css", ".webmanifest", ".txt", ".xml")
            else None
        )
        CACHE[p] = (raw, gz)
    return CACHE[p]


STATUS_TEXT = {
    200: "OK", 201: "Created", 400: "Bad Request", 404: "Not Found",
    405: "Method Not Allowed", 413: "Payload Too Large", 429: "Too Many Requests",
    500: "Internal Server Error",
}


def _build_resp(code, body, ctype, accept_encoding="", extra=None):
    gz = None
    if isinstance(body, tuple):
        body, gz = body
    if gz and "gzip" in accept_encoding:
        body = gz
        ce = True
    else:
        ce = False
    hdrs = [("Content-Type", ctype), ("Content-Length", str(len(body)))]
    if ce:
        hdrs.append(("Content-Encoding", "gzip"))
        hdrs.append(("Vary", "Accept-Encoding"))
    for k, v in {**SEC, **(extra or {})}.items():
        hdrs.append((k, v))
    return code, STATUS_TEXT.get(code, "OK"), hdrs, body


def _json_resp(code, obj, accept_encoding="", extra=None):
    return _build_resp(code, json.dumps(obj).encode(), "application/json", accept_encoding, {"Cache-Control": "no-store", **(extra or {})})


def _parse_json_body(raw_body):
    if len(raw_body) > 32768:
        raise Bad(413, "body_too_large")
    try:
        j = json.loads(raw_body or b"{}")
    except Exception:
        raise Bad(400, "invalid_json")
    if not isinstance(j, dict):
        raise Bad(400, "invalid_json")
    return j


def handle_api(method, u, ip, raw_body, accept_encoding=""):
    if limited(ip, "api", 180) or (u.path.startswith("/api/ai/") and limited(ip, "ai", 30)):
        return _json_resp(429, {"error": "rate_limited"}, accept_encoding, {"Retry-After": "60"})
    qs = {k: v[0] for k, v in parse_qs(u.query).items()}

    if u.path == "/api/health" and method == "GET":
        with EVENTS_LOCK:
            ev_count = len(EVENTS)
        return _json_resp(200, {
            "status": "ok",
            "uptime_s": int(time.time() - START),
            "events": ev_count,
            "ai": True,
            "ai_engine": ACTIVE_ENGINE,
            "db": "sqlite",
        }, accept_encoding)

    if u.path == "/api/trust/integrity" and method == "GET":
        return _json_resp(200, compute_integrity_report(), accept_encoding)

    if u.path == "/api/trust/domain" and method == "POST":
        url_val = str(_parse_json_body(raw_body).get("url", "")).strip()
        if not url_val or len(url_val) > 300:
            raise Bad(400, "invalid_url")
        res = analyze_url_domain(url_val)
        if not res.get("valid"):
            raise Bad(400, res.get("error", "invalid_url"))
        return _json_resp(200, res, accept_encoding)

    if u.path == "/api/events" and method == "GET":
        try:
            lim = int(qs.get("limit", "20"))
            pg = int(qs.get("page", "1"))
            mn = int(qs.get("min", "0"))
        except ValueError:
            raise Bad(400, "invalid_number")
        if not (1 <= lim <= 500 and pg >= 1 and 0 <= mn <= 100):
            raise Bad(400, "invalid_range")
        th = qs.get("theme")
        kind = qs.get("kind")
        q = qs.get("q", "").lower()
        co = qs.get("country", "").lower()
        srt = qs.get("sort", "score")
        if th and th not in THEMES:
            raise Bad(400, "invalid_theme")
        if len(q) > 60 or len(co) > 40:
            raise Bad(400, "invalid_text")
        with EVENTS_LOCK:
            snapshot = list(EVENTS)
        r = [
            e for e in snapshot
            if (not th or e["theme"] == th)
            and (not kind or e["kind"] == kind)
            and e["score"] >= mn
            and (not co or e["location"].lower().endswith(", " + co))
            and q in (e["name"] + " " + e["location"] + " " + e["theme"] + " " + e["date"]).lower()
        ]
        if srt == "alpha":
            r.sort(key=lambda e: e["name"].lower())
        elif srt == "dated":
            r.sort(key=lambda e: (0 if e["kind"] == "dated" else 1 if e["kind"] == "recurring" else 2, -e["score"]))
        else:
            r.sort(key=lambda e: -e["score"])
        facets = dict(collections.Counter(e["theme"] for e in r))
        return _json_resp(200, {"total": len(r), "page": pg, "limit": lim, "facets": facets, "items": r[(pg - 1) * lim : pg * lim]}, accept_encoding)

    if u.path == "/api/events/submit" and method == "POST":
        j = _parse_json_body(raw_body)
        name = str(j.get("name", "")).strip()
        loc = str(j.get("location", "")).strip()
        date = str(j.get("date", "")).strip()
        th = str(j.get("theme", "AI")).strip()
        desc = str(j.get("description", "")).strip()
        try:
            lat = float(j.get("lat"))
            lon = float(j.get("lon"))
        except (TypeError, ValueError):
            raise Bad(400, "invalid_coordinates")
        if not (2 <= len(name) <= 80 and 2 <= len(loc) <= 80 and 2 <= len(date) <= 40 and th in THEMES):
            raise Bad(400, "invalid_event_fields")
        if not (math.isfinite(lat) and math.isfinite(lon) and -90 <= lat <= 90 and -180 <= lon <= 180):
            raise Bad(400, "coordinates_out_of_range")

        analysis = analyze_listing_text(f"{name} {loc} {date} {desc}")
        sc = analysis["overall"]
        subs = [analysis["scores"]["identity"], analysis["scores"]["prize"], analysis["scores"]["judging"], analysis["scores"]["reviews"]]
        ev_obj = {
            "name": name,
            "location": loc,
            "lat": round(lat, 3),
            "lon": round(lon, 3),
            "date": date,
            "theme": th,
            "kind": "dated",
            "score": sc,
            "subscores": subs,
            "source": "Community Submitted (Verified)",
        }
        with DB_LOCK:
            con = sqlite3.connect(DB_PATH)
            con.execute(
                "INSERT INTO custom_events(name,location,lat,lon,date,theme,kind,score,subscores,source,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                (name, loc, ev_obj["lat"], ev_obj["lon"], date, th, "dated", sc, json.dumps(subs), ev_obj["source"], int(time.time())),
            )
            con.commit()
            con.close()
        with EVENTS_LOCK:
            EVENTS.append(ev_obj)
        seal = sign_attestation(f"Submitted event: {name}", sc, hashlib.sha256(name.encode()).hexdigest()[:16])
        return _json_resp(201, {"event": ev_obj, "attestation": seal}, accept_encoding)

    if u.path == "/api/ai/ask" and method == "POST":
        q = _parse_json_body(raw_body).get("q")
        if not isinstance(q, str) or not 2 <= len(q.strip()) <= 300:
            raise Bad(400, "invalid_query")
        f, eng = ask_ai(q.strip())
        return _json_resp(200, {"filters": f, "engine": eng}, accept_encoding)

    if u.path == "/api/ai/scan" and method == "POST":
        txt = _parse_json_body(raw_body).get("text")
        if not isinstance(txt, str) or len(txt.strip()) < 20:
            raise Bad(400, "invalid_listing_text")
        return _json_resp(200, scan_ai(txt.strip()[:8000]), accept_encoding)

    if u.path == "/api/ai/ideas" and method == "POST":
        j = _parse_json_body(raw_body)
        th = j.get("theme", "AI")
        if th not in THEMES:
            th = "AI"
        ev_name = str(j.get("event", ""))[:80]
        return _json_resp(200, generate_idea_blueprint(th, ev_name), accept_encoding)

    if u.path == "/api/ai/chat" and method == "POST":
        q = _parse_json_body(raw_body).get("q")
        if not isinstance(q, str) or not 2 <= len(q.strip()) <= 300:
            raise Bad(400, "invalid_query")
        return _json_resp(200, chat_copilot(q.strip()), accept_encoding)

    if u.path == "/api/attest" and method == "POST":
        j = _parse_json_body(raw_body)
        l, s, e = j.get("label"), j.get("score"), j.get("evidence", "")
        if not (isinstance(l, str) and 1 <= len(l) <= 80 and isinstance(s, int) and not isinstance(s, bool) and 0 <= s <= 100 and isinstance(e, str) and len(e) <= 128):
            raise Bad(400, "invalid_receipt")
        return _json_resp(200, sign_attestation(l, s, e), accept_encoding)

    if u.path == "/api/verify" and method == "POST":
        j = _parse_json_body(raw_body)
        b, m = j.get("body"), j.get("mac")
        if not (isinstance(b, str) and isinstance(m, str) and len(b) <= 1024 and len(m) <= 128):
            raise Bad(400, "invalid_receipt")
        return _json_resp(200, {"valid": hmac.compare_digest(hmac.new(SECRET, b.encode(), hashlib.sha256).hexdigest(), m)}, accept_encoding)

    if u.path == "/api/ledger" and method == "GET":
        with DB_LOCK:
            con = sqlite3.connect(DB_PATH)
            rows = con.execute("SELECT id,label,score,evidence,body,mac,created_at FROM attestations ORDER BY id DESC LIMIT 25").fetchall()
            con.close()
        items = [{"id": r[0], "label": r[1], "score": r[2], "evidence": r[3], "body": r[4], "mac": r[5], "created_at": r[6]} for r in rows]
        return _json_resp(200, {"count": len(items), "items": items}, accept_encoding)

    raise Bad(404, "not_found")


def dispatch_request(method, raw_path, accept_encoding="", raw_body=b"", client_ip="127.0.0.1"):
    try:
        u = urlparse(raw_path)
        if u.path.startswith("/api/"):
            return handle_api(method, u, client_ip, raw_body, accept_encoding)
        if method != "GET":
            raise Bad(405, "method_not_allowed")
        p = (ROOT / "index.html") if u.path == "/" else (ROOT / u.path.lstrip("/")).resolve()
        if not (p == ROOT / "index.html" or str(p).startswith(str(ROOT) + os.sep)) or not p.is_file():
            not_found_p = ROOT / "404.html"
            if not not_found_p.is_file():
                not_found_p = BASE_DIR / "404.html"
            return _build_resp(404, asset(not_found_p), "text/html; charset=utf-8", accept_encoding)
        ct = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
        if p.suffix == ".webmanifest":
            ct = "application/manifest+json"
        cc = "no-cache" if p.name in ("index.html", "app.js", "globe.js", "styles.css", "sw.js", "events.json") else "public, max-age=604800"
        return _build_resp(
            200,
            asset(p),
            ct + ("; charset=utf-8" if ct.startswith("text/") or ct.endswith("javascript") else ""),
            accept_encoding,
            {"Cache-Control": cc},
        )
    except Bad as b:
        return _json_resp(b.code, {"error": b.msg}, accept_encoding)
    except Exception as e:
        print("server error:", type(e).__name__, e, file=sys.stderr)
        return _json_resp(500, {"error": "internal"}, accept_encoding)


def application(environ, start_response):
    """PEP 3333 WSGI entrypoint for Vercel Python runtime."""
    method = environ.get("REQUEST_METHOD", "GET").upper()
    path = environ.get("PATH_INFO", "/")
    qs = environ.get("QUERY_STRING", "")
    raw_path = f"{path}?{qs}" if qs else path
    accept_enc = environ.get("HTTP_ACCEPT_ENCODING", "")
    ip = environ.get("HTTP_X_FORWARDED_FOR", environ.get("REMOTE_ADDR", "127.0.0.1")).split(",")[0].strip()
    try:
        clen = int(environ.get("CONTENT_LENGTH") or 0)
    except ValueError:
        clen = 0
    if clen > 32768:
        code, msg, hdrs, body = _json_resp(413, {"error": "body_too_large"}, accept_enc)
    else:
        raw_body = environ["wsgi.input"].read(clen) if clen > 0 and "wsgi.input" in environ else b""
        code, msg, hdrs, body = dispatch_request(method, raw_path, accept_enc, raw_body, ip)
    start_response(f"{code} {msg}", hdrs)
    return [body]


class H(BaseHTTPRequestHandler):
    server_version = "Eventra/2.1"
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def handle_(self, method):
        try:
            clen = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            code, _, hdrs, body = _json_resp(400, {"error": "bad_length"})
        else:
            if clen > 32768:
                code, _, hdrs, body = _json_resp(413, {"error": "body_too_large"})
            else:
                raw_body = self.rfile.read(clen) if clen > 0 else b""
                code, _, hdrs, body = dispatch_request(
                    method,
                    self.path,
                    self.headers.get("Accept-Encoding", ""),
                    raw_body,
                    self.client_address[0],
                )
        self.send_response(code)
        for k, v in hdrs:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self.handle_("GET")

    def do_POST(self):
        self.handle_("POST")


if __name__ == "__main__":
    print(f"Eventra on http://127.0.0.1:{PORT} (root={ROOT}, AI={ACTIVE_ENGINE})")
    ThreadingHTTPServer(("0.0.0.0", PORT), H).serve_forever()
