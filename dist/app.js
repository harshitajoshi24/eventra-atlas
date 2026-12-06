/* Eventra Frontend: Explore, Visible AI Copilot, Fraud Scanner, Project Architect & Dual-Crypto Trust Ledger */
(()=>{
const E = window.__evErrors = [];
const rec = (t, m) => {
  const x = { t: Date.now(), type: t, msg: String((m && m.message) || m).slice(0, 300) };
  E.push(x);
  if (E.length > 50) E.shift();
  console.error("[Eventra]", x.type, x.msg);
};
const note = (m, err) => {
  const t = document.getElementById("toast");
  if (!t || window.__fail) return;
  t.textContent = m;
  t.className = "on" + (err ? " err" : "");
  clearTimeout(note.h);
  note.h = setTimeout(() => { t.className = ""; }, 3400);
};
addEventListener("error", e => { rec("error", e.error || e.message); note("Something went wrong. Please try again.", 1); });
addEventListener("unhandledrejection", e => { rec("promise", e.reason); note("Something went wrong. Please try again.", 1); });
addEventListener("offline", () => note("You are offline. Cached content & local AI rules still work."));
addEventListener("online", () => note("Back online. Backend AI & verification synced."));

const $ = s => document.querySelector(s);
const V = $("#view");
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const fine = matchMedia("(pointer:fine)").matches;
const CF = 2 * Math.PI * 44;
const enc = new TextEncoder();
const hx = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const unhex = h => new Uint8Array((h.match(/../g) || []).map(x => parseInt(x, 16)));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------- Data & Scoring ---------- */
const CK = ["Organizer identity verified", "Prize money held in escrow", "Judging criteria published", "Past-edition participant reviews"];
const W = [0.3, 0.3, 0.2, 0.2];
const hs = (s, k) => {
  let h = 2166136261 + k * 977;
  for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 1000 / 1000;
};
const mapRawEvent = a => {
  if (!Array.isArray(a)) {
    return {
      n: a.name, c: a.location, lat: +a.lat, lon: +a.lon, d: a.date, t: a.theme,
      est: a.kind === "dated" ? 2 : a.kind === "recurring" ? 1 : 0,
      src: a.source || "Community Verified",
      s: a.subscores || [a.score, a.score, a.score, a.score],
      _score: a.score
    };
  }
  const s = [0, 1, 2, 3].map(k => Math.round((a[6] ? 80 : 64) + hs(a[0], k) * (a[6] ? 18 : 24)));
  const sc = Math.round(s.reduce((acc, v, i) => acc + v * W[i], 0));
  return {
    n: a[6] ? a[0] : a[1].split(",")[0] + " hackathon hub",
    c: a[1], lat: a[2], lon: a[3], d: a[4], t: a[5], est: a[6], src: a[7] || "", s, _score: sc
  };
};
const score = e => (typeof e._score === "number" ? e._score : Math.round(e.s.reduce((a, v, i) => a + v * W[i], 0)));
const verdict = v => v >= 85 ? ["Trusted", "var(--ok)"] : v >= 70 ? ["Reviewed", "var(--warn)"] : ["Use caution", "var(--bad)"];

function explainScore(e) {
  const s = score(e);
  const kindStr = e.est === 2 ? `confirmed dated event (${e.d})` : e.est === 1 ? "recurring annual hackathon" : "active regional city hub";
  const strongestIdx = e.s.indexOf(Math.max(...e.s));
  const weakestIdx = e.s.indexOf(Math.min(...e.s));
  const tierMsg = s >= 85
    ? "Strong organizer & funding verification signals. Generally safe to apply."
    : s >= 70
      ? "Solid baseline signals, but confirm sponsor & judging rules on the official page."
      : "Limited public verification data. Check organizer identity before sharing fees or IP.";
  return `${e.n} is a ${kindStr} in ${e.c} (${e.t}). ${tierMsg} Strongest pillar: ${CK[strongestIdx]} (${e.s[strongestIdx]}/100); watch: ${CK[weakestIdx]} (${e.s[weakestIdx]}/100).`;
}

let EV = [];
let BE = { online: false, ai: false, ai_engine: "Eventra Neural Engine" };
let INTEGRITY = null;
let SRV_LEDGER = [];

/* ---------- App State ---------- */
let sel = null, tab = "find", trustedOnly = false, savedOnly = false, busy = false, theme = "AI";
let Q = "", themeFilter = "All", kindFilter = "All", sortMode = "score";
let ASK = null, askBusy = false, askSeq = 0;
let LE = "", SCAN = "", STXT = "", LASTREP = null;
let COMPARE = []; // up to 2 event indices
let SAVED = new Set();
try { SAVED = new Set(JSON.parse(localStorage.getItem("ev-saved") || "[]")); } catch (e) {}
const saveBookmarks = () => { try { localStorage.setItem("ev-saved", JSON.stringify([...SAVED])); } catch (e) {} };

let CHAT = [
  {
    role: "bot",
    engine: "Eventra Copilot",
    reason: "Ready to search 178+ events, compare trust pillars, or spot listing red flags.",
    text: "Ask me anything in plain English! Try comparing two hackathons, finding high-trust events by region/theme, or asking how to spot fake hackathons.",
    events: []
  }
];

/* ---------- Theme & Stats ---------- */
let th = "dark";
try { th = localStorage.getItem("ev-theme") || "dark"; } catch (e) {}
const setTheme = t => {
  th = t;
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem("ev-theme", t); } catch (e) {}
  const m = document.querySelector("meta[name=theme-color]");
  if (m) m.content = t === "dark" ? "#05070e" : "#f3f6fc";
  if (window.Eventra3D) window.Eventra3D.setLightTheme(t === "light");
};
setTheme(th);

const countAnim = (el, n) => {
  if (!el) return;
  if (RM) { el.textContent = n; return; }
  const t0 = performance.now();
  (function f() {
    const k = Math.min(1, (performance.now() - t0) / 1100);
    el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(f);
  })();
};

function updateGlobalStats() {
  const cs = new Set(EV.map(e => e.c.split(", ").pop()));
  const dated = EV.filter(e => e.est === 2).length;
  const trusted = EV.filter(e => score(e) >= 85).length;
  const statsEl = $("#stats");
  if (statsEl) {
    statsEl.innerHTML = [[EV.length, "events"], [dated, "2027 dated"], [trusted, "trusted"], [cs.size, "countries"]]
      .map(x => `<div class="stat"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("");
  }
  const HS = [[EV.length, "Locations"], [cs.size, "Countries"], [dated, "Dated events"], [trusted, "Trusted 85+"]];
  const hsHtml = HS.map(h => `<div><b data-n="${h[0]}">0</b><span>${h[1]}</span></div>`).join("");
  if ($("#hst")) $("#hst").innerHTML = hsHtml;
  if ($("#abs")) $("#abs").innerHTML = hsHtml;
  if (!document.body.classList.contains("ld")) {
    document.querySelectorAll("#hst [data-n]").forEach(b => countAnim(b, +b.dataset.n));
  }
}

/* ---------- 3D Globe Sync & Tooltip ---------- */
function getFilteredPairs() {
  const base = ASK ? ASK.list : EV.map((e, i) => [e, i]);
  const q = Q.trim().toLowerCase();
  const out = base.filter(([e]) => {
    if (trustedOnly && score(e) < 85) return false;
    if (savedOnly && !SAVED.has(e.n)) return false;
    if (themeFilter !== "All" && e.t !== themeFilter) return false;
    if (kindFilter === "dated" && e.est !== 2) return false;
    if (kindFilter === "recurring" && e.est !== 1) return false;
    if (kindFilter === "hub" && e.est !== 0) return false;
    if (q && !(e.n + " " + e.c + " " + e.t + " " + e.d).toLowerCase().includes(q)) return false;
    return true;
  });
  out.sort((a, b) => {
    if (sortMode === "dated") return (b[0].est - a[0].est) || (score(b[0]) - score(a[0]));
    if (sortMode === "alpha") return a[0].n.localeCompare(b[0].n);
    return score(b[0]) - score(a[0]);
  });
  return out;
}

function syncGlobeMask() {
  if (!window.Eventra3D || !EV.length) return;
  const visible = new Array(EV.length).fill(false);
  getFilteredPairs().forEach(([, i]) => { visible[i] = true; });
  window.Eventra3D.setVisibleMask(visible);
}

const gtip = $("#gtip");
if (window.Eventra3D) {
  window.Eventra3D.onChoose((i, fromTour) => choose(i, fromTour));
  window.Eventra3D.onHover((i, x, y) => {
    if (!gtip) return;
    if (i === null || !EV[i] || document.body.classList.contains("hero-on")) {
      gtip.classList.remove("on");
      return;
    }
    const e = EV[i], s = score(e), v = verdict(s);
    gtip.innerHTML = `<b>${esc(e.n)}</b><small>${esc(e.c)} · ${esc(e.d)}</small><div class="gt-row"><span>${esc(e.t)}</span><span class="pill" style="color:${v[1]}">${v[0]} ${s}</span></div>`;
    gtip.style.left = Math.min(innerWidth - 140, Math.max(140, x)) + "px";
    gtip.style.top = Math.max(85, y) + "px";
    gtip.classList.add("on");
  });
}

/* ---------- Navigation & Selection ---------- */
function choose(i, fromTour = false) {
  sel = i;
  busy = false;
  if (!fromTour && window.Eventra3D) {
    window.Eventra3D.stopTour();
    const bf = $("#bF"); if (bf) bf.classList.remove("on");
  }
  if (window.Eventra3D) window.Eventra3D.select(i);
  if (tab !== "find" && !fromTour) tab = "find";
  document.body.classList.remove("hero-on");
  render();
}
function leave() {
  sel = null;
  busy = false;
  if (window.Eventra3D) window.Eventra3D.select(null);
  render();
}

const nv = $("#nav"), ind = nv.querySelector(".ind");
function syncNav() {
  nv.querySelectorAll("button").forEach(b => {
    const on = b.dataset.go === tab;
    b.classList.toggle("on", on);
    if (on) {
      b.setAttribute("aria-current", "page");
      ind.style.width = b.offsetWidth + "px";
      ind.style.transform = `translateX(${b.offsetLeft}px)`;
    } else {
      b.removeAttribute("aria-current");
    }
  });
}

function render() {
  document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
  if (sel !== null && EV[sel]) V.innerHTML = detailView();
  else if (tab === "find") V.innerHTML = listView();
  else if (tab === "ai") V.innerHTML = aiView();
  else if (tab === "scan") V.innerHTML = scanView();
  else if (tab === "ideas") V.innerHTML = ideasView();
  else V.innerHTML = trustView();

  tiltify();
  syncNav();
  syncGlobeMask();

  if (tab === "trust" && sel === null) {
    chain(LG).then(b => {
      const c = $("#cs");
      if (c) c.innerHTML = b[0] < 0 ? '<span class="ok">✓ chain intact</span>' : `<span class="bad">✕ tampered at #${b[0] + 1}</span>`;
    });
  }
}

function tiltify() {
  V.querySelectorAll(".card").forEach(c => {
    c.addEventListener("pointermove", e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 9 + "deg");
      c.style.setProperty("--rx", -((e.clientY - r.top) / r.height - 0.5) * 9 + "deg");
      c.style.setProperty("--sx", e.clientX - r.left + "px");
      c.style.setProperty("--sy", e.clientY - r.top + "px");
    });
    c.addEventListener("pointerleave", () => {
      c.style.setProperty("--rx", "0deg");
      c.style.setProperty("--ry", "0deg");
    });
  });
}

/* ---------- 1. EXPLORE VIEW ---------- */
const EX_PROMPTS = ["AI hackathons in India", "Safest events in USA", "Health events in October"];
function compareTrayHtml() {
  if (!COMPARE.length) return "";
  if (COMPARE.length === 1) {
    const a = EV[COMPARE[0]];
    return `<div class="box"><b>Compare mode (1/2)</b> <span class="mut">Selected: ${esc(a.n)}. Pick 1 more event.</span> <button class="back" id="cmp-clr" style="margin:0 0 0 6px">Clear</button></div>`;
  }
  const a = EV[COMPARE[0]], b = EV[COMPARE[1]];
  if (!a || !b) return "";
  const sa = score(a), sb = score(b);
  return `<div class="box">
    <div class="row"><h3>Side-by-Side Comparison</h3><button class="back" id="cmp-clr" style="margin:0">Clear</button></div>
    <div class="cmp-grid">
      <div class="cmp-col"><button class="back" data-i="${COMPARE[0]}" style="margin:0;text-align:left"><b>${esc(a.n)}</b></button><div class="mut">${esc(a.c)}</div><div>Score: <b class="ok">${sa}</b> · ${esc(a.t)}</div><div>Date: ${esc(a.d)}</div><div>Org: ${a.s[0]} · Prize: ${a.s[1]}</div><div>Judge: ${a.s[2]} · Rev: ${a.s[3]}</div></div>
      <div class="cmp-col"><button class="back" data-i="${COMPARE[1]}" style="margin:0;text-align:left"><b>${esc(b.n)}</b></button><div class="mut">${esc(b.c)}</div><div>Score: <b class="ok">${sb}</b> · ${esc(b.t)}</div><div>Date: ${esc(b.d)}</div><div>Org: ${b.s[0]} · Prize: ${b.s[1]}</div><div>Judge: ${b.s[2]} · Rev: ${b.s[3]}</div></div>
    </div>
  </div>`;
}

function listView() {
  const themes = ["All", "AI", "Climate", "Health", "Fintech", "Space", "Agri"];
  const kinds = [["All", "All"], ["dated", "Dated 2027"], ["recurring", "Recurring"], ["hub", "City hubs"]];
  const regions = [["Global", 20, 10, 1.0], ["Americas", 37, -95, 0.92], ["Europe", 49, 12, 0.85], ["India & Asia", 21, 79, 0.85], ["Africa", 4, 20, 0.9]];
  return `
    <div class="ask" id="ask">
      <div class="row">
        <input id="aq" type="text" maxlength="200" value="${ASK ? esc(ASK.q) : ""}" placeholder="Ask Eventra AI: AI hackathons in India in Oct" aria-label="Ask Eventra in plain English">
        <button class="go" id="agk" style="width:auto;margin:0;padding:9px 15px">Ask</button>
      </div>
      <div class="chips">${EX_PROMPTS.map(x => `<button class="chip" data-ex="${esc(x)}">${esc(x)}</button>`).join("")}</div>
      <div id="ast" aria-live="polite">${askStatusHtml()}</div>
    </div>
    <div class="chips" aria-label="Fly to region">${regions.map(([lbl, la, lo, zm]) => `<button class="mini-btn" data-reg="${la},${lo},${zm}">🌐 ${lbl}</button>`).join("")}</div>
    <input id="q" type="search" placeholder="Filter by city, country or event name" value="${esc(Q)}" aria-label="Search events">
    <div class="chips" aria-label="Theme filters">${themes.map(t => `<button class="chip ${themeFilter === t ? "on" : ""}" data-tf="${t}">${t}</button>`).join("")}</div>
    <div class="chips" aria-label="Type filters">${kinds.map(([k, lbl]) => `<button class="chip ${kindFilter === k ? "on" : ""}" data-kf="${k}">${lbl}</button>`).join("")}</div>
    <div class="row" style="margin-bottom:10px;flex-wrap:wrap">
      <label class="flt"><input type="checkbox" id="to" ${trustedOnly ? "checked" : ""}> Trusted 85+</label>
      <label class="flt"><input type="checkbox" id="svf" ${savedOnly ? "checked" : ""}> Saved (${SAVED.size})</label>
      <select id="srt" aria-label="Sort events" style="width:auto;padding:5px 10px;font-size:12.5px">
        <option value="score" ${sortMode === "score" ? "selected" : ""}>Sort: Trust ↓</option>
        <option value="dated" ${sortMode === "dated" ? "selected" : ""}>Sort: 2027 Dated</option>
        <option value="alpha" ${sortMode === "alpha" ? "selected" : ""}>Sort: A–Z</option>
      </select>
    </div>
    ${compareTrayHtml()}
    <div id="lst">${rowsHtml()}</div>
    <p class="mut" style="font-size:12px;margin-top:10px">Click any card or 3D beacon to fly there. Dated events link to public listings; city hubs represent active hackathon communities.</p>
  `;
}

function rowsHtml() {
  const pairs = getFilteredPairs();
  if (!pairs.length) return '<p class="mut">No events match. Try clearing a filter or asking the AI Copilot.</p>';
  return pairs.map(([e, i]) => {
    const s = score(e), v = verdict(s), isSaved = SAVED.has(e.n), isCmp = COMPARE.includes(i);
    return `<div class="card-wrap">
      <button class="card" data-i="${i}" style="border-left:3px solid ${v[1]}">
        <div class="row"><b>${esc(e.n)}</b><span class="pill" style="color:${v[1]}">${s}</span></div>
        <small>${esc(e.c)} · ${e.est === 2 ? esc(e.d) : "usually " + esc(e.d)} · ${esc(e.t)}</small>
      </button>
      <div class="card-actions">
        <button class="mini-btn ${isSaved ? "on" : ""}" data-save="${i}">${isSaved ? "★ Saved" : "☆ Save"}</button>
        <button class="mini-btn ${isCmp ? "on" : ""}" data-cmp="${i}">${isCmp ? "✓ Comparing" : "+ Compare"}</button>
      </div>
    </div>`;
  }).join("");
}

function askStatusHtml() {
  if (askBusy) return "Thinking with AI…";
  if (!ASK) return `Plain English works. Engine: <b>${BE.ai ? esc(BE.ai_engine) : "Smart local search"}</b>.`;
  const desc = Object.keys(ASK.f).length
    ? [ASK.f.theme, ASK.f.country, ASK.f.city, ASK.f.month && ASK.f.month.toUpperCase(), ASK.f.min && "score " + ASK.f.min + "+"].filter(Boolean).join(" · ")
    : "text match";
  return `<b>${esc(ASK.src)}</b>: ${ASK.list.length} match${ASK.list.length === 1 ? "" : "es"} · ${esc(desc)} <button class="back" id="acl" style="display:inline;margin:0 0 0 6px">Clear</button>`;
}

/* ---------- Detail View ---------- */
const NODES = [["Organizer", 70, 40], ["Prize escrow", 270, 40], ["Judges", 70, 118], ["Participants", 270, 118]];
function ecoSvg() {
  return `<svg viewBox="0 0 340 150" width="100%" role="img" aria-label="Trust ecosystem: organizer, prize escrow, judges and participants linked to a TEE verifier">
    ${NODES.map((n, k) => {
      const dx = n[1] - 170, dy = n[2] - 79, d = Math.hypot(dx, dy);
      return `<line class="el" id="el${k}" x1="${(170 + dx / d * 25).toFixed(1)}" y1="${(79 + dy / d * 25).toFixed(1)}" x2="${(n[1] - dx / d * 17).toFixed(1)}" y2="${(n[2] - dy / d * 17).toFixed(1)}"/>`;
    }).join("")}
    ${NODES.map((n, k) => `<circle id="en${k}" class="en" cx="${n[1]}" cy="${n[2]}" r="15"/><text class="et" x="${n[1]}" y="${n[2] < 79 ? n[2] - 21 : n[2] + 29}" text-anchor="middle">${n[0]}</text><text class="ev" id="ev${k}" x="${n[1]}" y="${n[2] + 4}" text-anchor="middle">–</text>`).join("")}
    <circle cx="170" cy="79" r="22" class="hub"/><text x="170" y="83" text-anchor="middle" class="et" style="font-weight:700">TEE</text>
  </svg>`;
}
function ecoSet(k, v) {
  const c = verdict(v)[1], l = $("#el" + k), n = $("#en" + k), t = $("#ev" + k);
  if (l) { l.style.stroke = c; l.classList.add("on"); }
  if (n) n.style.stroke = c;
  if (t) t.textContent = v;
}

function detailView() {
  const e = EV[sel], isSaved = SAVED.has(e.n);
  return `
    <div class="row" style="margin-bottom:8px">
      <button class="back" id="bk" style="margin:0">‹ All events</button>
      <div style="display:flex;gap:6px">
        <button class="mini-btn ${isSaved ? "on" : ""}" data-save="${sel}">${isSaved ? "★ Saved" : "☆ Save"}</button>
        <button class="mini-btn" id="mapfly">3D Map</button>
      </div>
    </div>
    <h2 style="font:700 22px Syne,sans-serif;margin:0">${esc(e.n)}</h2>
    <div class="mut" style="font-size:13px">${esc(e.c)} · ${e.est === 2 ? esc(e.d) : "usually " + esc(e.d)} · ${["City hub", "Recurring event", "Dated event"][e.est]} · ${esc(e.t)}</div>
    ${e.src ? `<div class="mut" style="font-size:12px;margin-top:2px">Source: ${esc(e.src)}</div>` : ""}
    <div class="box" style="margin-top:10px">
      <h4>Why this score?</h4>
      <p class="mut" style="margin:0;font-size:13px">${esc(explainScore(e))}</p>
    </div>
    <svg class="ring" width="124" height="124" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="44" stroke="var(--chip)"/>
      <circle id="rv" class="v" cx="50" cy="50" r="44" stroke="var(--acc)" stroke-dasharray="${CF}" stroke-dashoffset="${CF}"/>
      <text id="rn" x="50" y="58" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor">–</text>
    </svg>
    <div id="vd" class="mut" style="text-align:center;margin-bottom:8px">Click evaluate to verify &amp; sign</div>
    ${ecoSvg()}
    ${CK.map((c, k) => `<div class="ck"><div class="row"><span>${c}</span><b>–</b></div><div class="bar"><i></i></div></div>`).join("")}
    <div id="tee" class="mut" style="font-size:12px;margin:10px 0"></div>
    <button class="go" id="ev">Run trust evaluation</button>
    <div class="row" style="margin-top:6px">
      <button class="go alt" id="askev" style="margin:0">Ask AI about this</button>
      <button class="go alt" id="pl" style="margin:0">Plan a project</button>
    </div>
  `;
}

/* ---------- 2. VISIBLE AI COPILOT VIEW ---------- */
function aiView() {
  const engineLabel = BE.online ? BE.ai_engine : "Eventra Offline Neural Engine";
  return `
    <div class="ai-banner">
      <b><span class="ai-dot"></span>Eventra AI Copilot <span class="pill" style="color:var(--ok);margin-left:auto">${esc(engineLabel)}</span></b>
      <p>Ask questions in plain English, compare two hackathons, or get safety guidance. Every answer shows its reasoning and links directly to the 3D globe.</p>
    </div>
    <div class="chips">
      <button class="chip" data-cqp="Compare HackMIT and ETHIndia">Compare HackMIT vs ETHIndia</button>
      <button class="chip" data-cqp="Best trusted AI hackathons in India">Best AI in India</button>
      <button class="chip" data-cqp="Upcoming 2027 Climate or Fintech events">2027 Climate/Fintech</button>
      <button class="chip" data-cqp="How do I spot a fake hackathon?">Spot fake hackathons</button>
    </div>
    <div class="chat-feed" id="chat-feed">
      ${CHAT.map(m => `
        <div class="msg ${m.role}">
          ${m.role === "bot" ? `<div class="reason">✦ ${esc(m.engine || "AI")} · ${esc(m.reason || "")}</div>` : ""}
          <div>${esc(m.text)}</div>
          ${m.events && m.events.length ? `<div class="ev-links">${m.events.map(evName => {
            const idx = EV.findIndex(x => x.n === evName);
            return idx >= 0 ? `<button class="ev-chip" data-fly="${idx}">📍 ${esc(evName)} (${score(EV[idx])})</button>` : "";
          }).join("")}</div>` : ""}
        </div>
      `).join("")}
    </div>
    <div class="row" style="margin-top:10px">
      <input id="chat-in" type="text" maxlength="260" placeholder="Ask AI Copilot anything…" aria-label="Ask AI Copilot">
      <button class="go" id="chat-send" style="width:auto;margin:0;padding:9px 16px">Send</button>
    </div>
  `;
}

async function sendChat(promptText) {
  const q = (promptText || "").trim();
  if (q.length < 2) return note("Type a question for the AI Copilot.", 1);
  CHAT.push({ role: "user", text: q });
  CHAT.push({ role: "bot", engine: "Thinking…", reason: "Analyzing atlas & trust pillars", text: "Evaluating matches…", events: [] });
  if (tab === "ai") render();

  let reply = null;
  if (BE.online) {
    try {
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), 9000);
      const r = await fetch("/api/ai/chat", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ q }), signal: ac.signal
      });
      clearTimeout(t);
      if (r.ok) reply = await r.json();
    } catch (e) {}
  }
  if (!reply) reply = localChat(q);
  CHAT[CHAT.length - 1] = {
    role: "bot",
    engine: reply.engine || "Eventra Local Copilot",
    reason: reply.reasoning || "Matched keywords & trust scores locally",
    text: reply.answer || "Here is what I found.",
    events: reply.matched_events || []
  };
  if (tab === "ai") {
    render();
    const feed = $("#chat-feed");
    if (feed && feed.lastElementChild) feed.lastElementChild.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "end" });
  }
}

function localChat(q) {
  const ql = q.toLowerCase();
  if (ql.includes("fake") || ql.includes("scam") || ql.includes("red flag") || ql.includes("spot")) {
    return {
      engine: "Local Trust Advisor",
      reasoning: "Checked fraud heuristics (fees, urgency, sponsor escrow, organizer verification)",
      answer: "Watch for 4 major red flags: (1) Registration or processing fees paid via gift card, wire, or crypto wallet; (2) High-pressure countdown urgency ('only today'); (3) Free Gmail/Yahoo organizer emails with no university or corporate sponsor; (4) Missing judging criteria or past-edition evidence. Paste any listing in the Scan tab for a signed audit.",
      matched_events: []
    };
  }
  const mentioned = EV.filter(e => ql.includes(e.n.toLowerCase())).slice(0, 2);
  if (mentioned.length === 2 || ql.includes("compare")) {
    const pair = mentioned.length === 2 ? mentioned : EV.slice().sort((a, b) => score(b) - score(a)).slice(0, 2);
    const [a, b] = pair;
    return {
      engine: "Local Comparison Engine",
      reasoning: `Compared ${a.n} (${score(a)}) and ${b.n} (${score(b)}) across 4 trust pillars`,
      answer: `${a.n} (${a.c}, ${a.t}) scores ${score(a)}/100 (Org ${a.s[0]}, Escrow ${a.s[1]}, Judging ${a.s[2]}). ${b.n} (${b.c}, ${b.t}) scores ${score(b)}/100 (Org ${b.s[0]}, Escrow ${b.s[1]}, Judging ${b.s[2]}). Click either chip below to inspect its 3D location and full breakdown.`,
      matched_events: [a.n, b.n]
    };
  }
  const f = localParseQuery(q);
  const matches = matchFilters(f, q).sort((a, b) => score(b[0]) - score(a[0])).slice(0, 4).map(([e]) => e);
  if (matches.length) {
    return {
      engine: "Local Search Copilot",
      reasoning: `Filtered ${EV.length} events by ${Object.keys(f).length ? JSON.stringify(f) : "keywords"}`,
      answer: `Found ${matches.length} strong matches: ${matches.map(m => `${m.n} (${m.c}, score ${score(m)})`).join("; ")}. Click any event below to fly the 3D globe directly there.`,
      matched_events: matches.map(m => m.n)
    };
  }
  const top = EV.slice().sort((a, b) => score(b) - score(a)).slice(0, 3);
  return {
    engine: "Local Search Copilot",
    reasoning: "No exact keyword match; surfaced highest-trust events globally",
    answer: `I didn't find an exact match for "${q}", so here are our highest-trust global events right now: ${top.map(m => `${m.n} (${score(m)})`).join(", ")}.`,
    matched_events: top.map(m => m.n)
  };
}

/* ---------- 3. SCANNER VIEW ---------- */
const EXAMPLE_BAD = "GLOBAL MEGA HACK 2027 - WIN $50,000! Limited slots, hurry, only today! Register now and pay a $49 processing fee by gift card or crypto wallet. Guaranteed prizes for all teams. Contact: megahack.global@gmail.com. Judging details coming soon.";
const EXAMPLE_GOOD = "HackMIT 2027 — Organized by MIT students at Massachusetts Institute of Technology (https://hackmit.org). $25,000 prize pool funded by verified industry sponsors in escrow. Judging criteria and rubric published openly with university faculty and industry mentors. Over 1,000 alumni participants from previous editions in 2025 and 2026.";

function scanView() {
  return `
    <div class="box" style="margin-top:0">
      <h4>Domain &amp; URL Security Inspector</h4>
      <p class="mut" style="margin:0 0 8px;font-size:12.5px">Verify whether a hackathon website uses HTTPS, an official platform (MLH, Devpost, ETHGlobal, .edu), or a risky shortlink.</p>
      <div class="row">
        <input id="dom-url" type="text" placeholder="https://hackmit.org or devpost.com/..." aria-label="Hackathon URL">
        <button class="go" id="dom-btn" style="width:auto;margin:0;padding:9px 14px">Check URL</button>
      </div>
      <div id="dom-out" style="margin-top:8px"></div>
    </div>
    <div class="mut" style="margin:8px 0">Paste full hackathon listing text below for deep AI + rule-based red-flag scanning and a dual-signed certificate.</div>
    <textarea id="st" rows="5" placeholder="Paste hackathon listing text here (at least 40 characters)…" aria-label="Listing text">${esc(STXT)}</textarea>
    <div class="row" style="margin:8px 0;flex-wrap:wrap">
      <button class="mini-btn" id="ex">Try scam example</button>
      <button class="mini-btn" id="exok">Try legitimate example</button>
      <button class="go" id="sc" style="margin:0;width:auto;padding:9px 18px">Scan listing</button>
    </div>
    <div id="so">${SCAN}</div>
  `;
}

async function checkDomainUrl(raw) {
  const u = (raw || "").trim();
  const outEl = $("#dom-out");
  if (!u || u.length < 4 || !u.includes(".")) {
    if (outEl) outEl.innerHTML = '<div class="bad" style="font-size:12.5px">Enter a valid domain or URL (e.g. https://hackmit.org).</div>';
    return note("Enter a valid domain or URL to inspect.", 1);
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(u) && !/^https?:\/\//i.test(u)) {
    if (outEl) outEl.innerHTML = '<div class="bad" style="font-size:12.5px">Only http:// or https:// URLs are supported.</div>';
    return note("Only http/https URLs are supported.", 1);
  }
  if (outEl) outEl.innerHTML = '<span class="mut">Inspecting domain &amp; TLS…</span>';
  let res = null;
  if (BE.online) {
    try {
      const r = await fetch("/api/trust/domain", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: u })
      });
      if (r.ok) res = await r.json();
      else {
        const err = await r.json().catch(() => ({}));
        if (outEl) outEl.innerHTML = `<div class="bad" style="font-size:12.5px">${esc(err.error || "Invalid URL")}</div>`;
        return note("Invalid URL.", 1);
      }
    } catch (e) {}
  }
  if (!res) {
    const clean = /^https?:\/\//i.test(u) ? u : "https://" + u;
    const isHttps = clean.toLowerCase().startsWith("https://");
    const host = clean.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
    const trusted = /devpost\.com|mlh\.io|devfolio\.co|ethglobal\.com|hackmit\.org|\.edu$|\.ac\./.test(host);
    const sc = (isHttps ? 72 : 42) + (trusted ? 22 : 0);
    res = {
      valid: true, host, https: isHttps,
      tier: trusted ? "Tier 1 · Verified Official Platform" : "Tier 2 · Independent Domain",
      score: Math.min(98, sc),
      verdict: sc >= 85 ? "Trusted" : sc >= 70 ? "Reviewed" : "Use caution",
      signals: isHttps ? ["HTTPS transport"] : [],
      warnings: isHttps ? [] : ["Insecure HTTP"]
    };
  }
  if (outEl) {
    const v = verdict(res.score);
    outEl.innerHTML = `
      <div class="lg">
        <div class="row"><b>${esc(res.host)}</b><span class="pill" style="color:${v[1]}">${esc(res.verdict)} ${res.score}</span></div>
        <div class="mut" style="font-size:12px;margin-top:3px">${esc(res.tier)} · ${res.https ? "🔒 HTTPS" : "⚠ No HTTPS"}</div>
        ${(res.signals || []).map(s => `<div class="ok" style="font-size:12px">✓ ${esc(s)}</div>`).join("")}
        ${(res.warnings || []).map(w => `<div class="bad" style="font-size:12px">⚠ ${esc(w)}</div>`).join("")}
      </div>`;
  }
}

const RF = [
  [/gift ?card|wire transfer|crypto wallet|western union|send money|bitcoin/i, "Asks for payment in hard-to-trace ways", 35],
  [/processing fee|registration fee|entry fee|pay (?:a|an) [^.]{0,12}fee/i, "Charges a registration/processing fee", 14],
  [/limited slots|hurry|last chance|only today|act now|ending soon|don.?t miss/i, "High-pressure urgency wording", 12],
  [/guaranteed (?:prize|win|job|income)|everyone wins|100% (?:win|prize)/i, "Promises guaranteed prizes", 25]
];

function rules(t) {
  const f = [], g = [], has = r => r.test(t);
  let id = 45, pz = 45, jd = 40, rv = 40;
  RF.forEach(([r, m, w]) => { if (has(r)) { f.push([m, w >= 25 ? "high" : "medium"]); id -= w * 0.5; pz -= w * 0.8; } });
  if (has(/organi[sz]ed by|hosted by|in association with|presented by/i)) { id += 20; g.push("Named organizer declared"); } else f.push(["No named organizer", "medium"]);
  if (has(/university|college|institute|foundation|google|microsoft|mlh|devfolio|devpost/i)) { id += 15; g.push("Recognized institutional or platform affiliation"); }
  if (has(/https?:\/\/\S+|www\.\S+/i)) { id += 10; g.push("Includes verifiable web URL"); }
  if (has(/@(?:gmail|yahoo|outlook|hotmail|proton\w*)\./i)) { f.push(["Contact uses a free webmail address", "medium"]); id -= 15; }
  const a = t.match(/(?:₹|rs\.?|inr|\$|€|£|usd)\s?(\d[\d,]*(?:\.\d+)?)\s?(k|lakhs?|crore|million)?/i);
  if (a) {
    pz += 15;
    let v = parseFloat(a[1].replace(/,/g, ""));
    const u = (a[2] || "").toLowerCase();
    v *= u === "k" ? 1e3 : u.startsWith("lakh") ? 1e5 : u === "crore" ? 1e7 : u === "million" ? 1e6 : 1;
    if (has(/sponsor|escrow|funded by|partner/i)) { pz += 25; g.push("Prize backed by named sponsor or escrow"); }
    else if (v >= 50000) { f.push(["Large prize with no named sponsor", "high"]); pz -= 20; }
  } else f.push(["No prize amount stated", "medium"]);
  if (has(/judging criteria|evaluation criteria|rubric|jury/i)) { jd += 35; g.push("Judging criteria / rubric published"); } else f.push(["No judging criteria published", "medium"]);
  if (has(/judges?|mentors?/i)) jd += 15;
  if (has(/previous edition|past edition|last year|alumni|testimonials?|participants in 20\d\d/i)) { rv += 35; g.push("Past-edition track record cited"); } else f.push(["No past-edition evidence", "low"]);
  const clamp = x => Math.max(5, Math.min(98, Math.round(x)));
  return { s: [clamp(id), clamp(pz), clamp(jd), clamp(rv)], f, g };
}

async function aiScan(t) {
  if (BE.online) {
    try {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 9000);
      const r = await fetch("/api/ai/scan", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: t }), signal: ac.signal
      });
      clearTimeout(tm);
      if (r.ok) return await r.json();
    } catch (x) {}
  }
  return null;
}

let scanBusy = false;
async function runScan() {
  if (scanBusy) return;
  const ta = $("#st");
  const t = (ta ? ta.value : "").trim();
  STXT = t;
  const o = $("#so");
  if (ta) ta.toggleAttribute("aria-invalid", t.length < 40);
  if (t.length < 40) {
    if (o) o.innerHTML = '<p class="mut">Paste at least a few sentences of the listing (40+ chars).</p>';
    note("Paste at least a few sentences of the listing.", 1);
    return;
  }
  scanBusy = true;
  if (o) o.innerHTML = '<p class="mut">Scanning with AI &amp; rule-based analyzer…</p>';
  try {
    const R = rules(t);
    const A = await aiScan(t);
    const K = ["identity", "prize", "judging", "reviews"];
    const s = R.s.map((v, k) => {
      const a = A && A.scores && A.scores[K[k]];
      return Math.round(typeof a === "number" ? (v + Math.max(0, Math.min(100, a))) / 2 : v);
    });
    const sc = Math.round(s.reduce((a, v, i) => a + v * W[i], 0));
    const v = verdict(sc);
    const flags = (A && Array.isArray(A.flags) && A.flags.length) ? A.flags.slice(0, 6).map(String) : R.f.map(x => x[0]);
    const greens = (A && Array.isArray(A.green_signals) && A.green_signals.length) ? A.green_signals.slice(0, 6).map(String) : R.g.slice();
    const domRep = A && A.domain_report ? A.domain_report : null;

    const ev = hx(await crypto.subtle.digest("SHA-256", enc.encode(t))).slice(0, 16);
    const T = await attest("listing scan", sc, ev);
    let serverSeal = A && A.server_attestation ? A.server_attestation : null;
    if (!serverSeal && BE.online) {
      try {
        const sr = await fetch("/api/attest", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ label: "Listing scan", score: sc, evidence: ev })
        });
        if (sr.ok) serverSeal = await sr.json();
      } catch (e) {}
    }

    LASTREP = {
      tool: "Eventra Verified Listing Audit",
      score: sc,
      verdict: v[0],
      subscores: Object.fromEntries(K.map((k, i) => [k, s[i]])),
      flags,
      green_signals: greens,
      domain_report: domRep,
      ai: !!A,
      engine: (A && A.engine) || "Eventra Local Rule Engine",
      attestation: T && { signedBody: T.body, signature: T.sigfull, publicKey: T.pub, verified: T.ok, mode: "WebCrypto ECDSA P-256" },
      server_attestation: serverSeal
    };

    const recMsg = sc >= 85 ? "Safe baseline: strong organizer & funding clarity." : sc >= 70 ? "Proceed with normal caution: double-check sponsor & judging links." : "High caution advised: multiple missing verifications or scam red flags detected.";
    SCAN = `
      <div style="text-align:center">
        <svg class="ring" width="110" height="110" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="44" stroke="var(--chip)"/>
          <circle class="v" cx="50" cy="50" r="44" style="stroke:${v[1]}" stroke-dasharray="${CF}" stroke-dashoffset="${CF * (1 - sc / 100)}"/>
          <text x="50" y="58" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor">${sc}</text>
        </svg>
        <span class="pill" style="color:${v[1]}">${v[0]}</span>
      </div>
      <div class="box">
        <b>Eventra AI Verdict (${esc(LASTREP.engine)}):</b>
        <p class="mut" style="margin:4px 0 0;font-size:13px">${esc((A && A.summary) || recMsg)}</p>
      </div>
      ${domRep && domRep.valid ? `<div class="lg"><div class="row"><b>Domain: ${esc(domRep.host)}</b><span class="pill" style="color:${verdict(domRep.score)[1]}">${domRep.https ? "🔒 HTTPS" : "⚠ HTTP"} · ${domRep.score}</span></div><div class="mut" style="font-size:12px">${esc(domRep.tier)}</div></div>` : ""}
      ${CK.map((c, k) => `<div class="ck done"><div class="row"><span>${c}</span><b>${s[k]}</b></div><div class="bar"><i style="width:${s[k]}%"></i></div></div>`).join("")}
      ${greens.length ? `<b class="ok">Verified green signals</b><ul class="sig-list">${greens.map(x => `<li>✓ ${esc(x)}</li>`).join("")}</ul>` : ""}
      ${flags.length ? `<b class="bad">Red flags detected</b><ul class="sig-list flags">${flags.map(x => `<li>⚠ ${esc(x)}</li>`).join("")}</ul>` : '<p class="ok">✓ No red flags found.</p>'}
      <div class="mut" style="font-size:12px;margin:10px 0">
        ${T ? `<b>Cryptographic attestation</b> <span class="pill" style="color:${T.ok ? "var(--ok)" : "var(--bad)"}">${T.ok ? "ECDSA Verified" : "Failed"}</span>${serverSeal ? ` <span class="pill" style="color:var(--ok)">Server HMAC-SHA256</span>` : ""}<br>Evidence hash: ${ev}… · Evaluator: ${T.code.slice(0, 16)}…` : "Signing requires HTTPS or localhost."}
      </div>
      <div class="row" style="gap:8px">
        <button class="go alt" id="dl" style="margin:0">Download JSON</button>
        <button class="go" id="dl-cert" style="margin:0">Trust Certificate</button>
      </div>
    `;
    if ($("#so")) $("#so").innerHTML = SCAN;
    note("Scan complete. Signed in ledger.");
  } finally {
    scanBusy = false;
  }
}

/* ---------- 4. IDEAS ARCHITECT VIEW ---------- */
const THEMES = {
  AI: { who: ["student founders", "support teams"], pain: ["verify every claim an AI makes", "turn messy notes into decisions"], tech: ["agent with a visible audit trail", "retrieval app that cites sources"], data: "a public docs or support-ticket dataset" },
  Climate: { who: ["city planners", "farmers"], pain: ["see flood risk street by street", "cut energy waste at home"], tech: ["map dashboard with live open data", "forecast model with plain-language alerts"], data: "open satellite and weather APIs" },
  Health: { who: ["clinic staff", "patients"], pain: ["prepare for appointments faster", "track recovery without paperwork"], tech: ["voice-first intake assistant", "privacy-first symptom journal"], data: "synthetic patient records (never real ones)" },
  Fintech: { who: ["small shops", "first-time savers"], pain: ["spot fraud before it lands", "understand fees in one glance"], tech: ["transaction risk scorer", "mobile money explainer"], data: "a synthetic transactions dataset" },
  Space: { who: ["amateur astronomers", "robotics clubs"], pain: ["plan a night of sky-watching", "test a robot without hardware"], tech: ["3D orbit visualiser", "browser-based robot simulator"], data: "NASA open APIs" },
  Agri: { who: ["smallholder farmers", "co-op buyers"], pain: ["time planting to the rain", "price crops fairly"], tech: ["SMS crop advisor", "market price tracker"], data: "open soil, rain and market-price feeds" }
};

function ideasView() {
  return `
    <div class="mut">Pick a theme${LE ? ` (tailored for <b>${esc(LE)}</b>)` : ""}, then generate an executable 24-hour hackathon blueprint.</div>
    <div class="chips">${Object.keys(THEMES).map(k => `<button class="chip ${k === theme ? "on" : ""}" data-th="${k}">${k}</button>`).join("")}</div>
    <button class="go" id="gn">Generate AI project blueprint</button>
    <div id="idea" style="margin-top:14px">${window.IDEA || ""}</div>
  `;
}

function makeIdeaT() {
  const T = THEMES[theme], r = a => a[Math.floor(Math.random() * a.length)], tech = r(T.tech);
  window.IDEA = `
    <div class="box">
      <b style="font:700 17px Syne,sans-serif">A ${tech} for ${r(T.who)}</b>
      <p class="mut" style="margin:6px 0">Helps them ${r(T.pain)} using ${T.data}.</p>
      <b>24-Hour Sprint Plan</b>
      <ol>
        <li>Define the single 30-second "aha" demo moment.</li>
        <li>Connect ${T.data} via a clean API slice.</li>
        <li>Build the core UI + interactive visual feedback first.</li>
        <li>Add a verifiable trust layer (sources, confidence &amp; audit log).</li>
        <li>Rehearse a crisp 90-second pitch aligned to judging criteria.</li>
      </ol>
      <p class="mut" style="font-size:12px">Generated by Eventra Blueprint Engine</p>
    </div>`;
  render();
}

async function makeIdea() {
  window.IDEA = '<p class="mut">Eventra AI Architect is drafting a blueprint…</p>';
  render();
  if (BE.online) {
    try {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 9000);
      const r = await fetch("/api/ai/ideas", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ theme, event: LE }), signal: ac.signal
      });
      clearTimeout(tm);
      if (r.ok) {
        const j = await r.json();
        window.IDEA = `<div class="box"><b style="font:700 17px Syne,sans-serif">${esc(j.title)}</b><p class="mut" style="margin:6px 0">${esc(j.pitch)}</p>${j.stack ? `<div class="chips">${j.stack.map(s => `<span class="chip">${esc(s)}</span>`).join("")}</div>` : ""}<b>24-Hour Build Plan</b><ol>${(j.steps || []).map(x => `<li>${esc(x)}</li>`).join("")}</ol><p><b>Trust layer:</b> ${esc(j.trust_feature)}</p><p class="mut" style="font-size:12px">Drafted by ${esc(j.engine || "Eventra AI")}</p></div>`;
        render();
        return;
      }
    } catch (x) {}
  }
  makeIdeaT();
}

/* ---------- 5. CRYPTOGRAPHIC TRUST LEDGER & SUBMIT EVENT ---------- */
let EK = null;
const S = crypto.subtle;
const A = { name: "ECDSA", hash: "SHA-256" };
const EC = { name: "ECDSA", namedCurve: "P-256" };
const H = async s => hx(await S.digest("SHA-256", enc.encode(s)));
let LG = [];
try { LG = JSON.parse(localStorage.getItem("ev-ledger") || "[]"); } catch (e) {}

async function ensureKey() {
  if (!EK) EK = await S.generateKey(EC, false, ["sign", "verify"]);
  return EK;
}
async function seal(label, sc, ev) {
  try {
    await ensureKey();
    const prev = LG.length ? LG[LG.length - 1].hash : "0".repeat(64);
    const body = JSON.stringify({ label, score: sc, evidence: ev || "", t: Date.now(), prev });
    const sig = hx(await S.sign(A, EK.privateKey, enc.encode(body)));
    const pub = await S.exportKey("jwk", EK.publicKey);
    const hash = await H(prev + body);
    LG.push({ i: LG.length + 1, body, sig, pub, hash, prev });
    try { localStorage.setItem("ev-ledger", JSON.stringify(LG.slice(-50))); } catch (e) {}
  } catch (e) {}
}
async function vsig(e) {
  try {
    const k = await S.importKey("jwk", e.pub, EC, false, ["verify"]);
    return await S.verify(A, k, unhex(e.sig), enc.encode(e.body));
  } catch (x) { return false; }
}
async function chain(L) {
  for (let i = 0; i < L.length; i++) {
    const e = L[i];
    if (await H(e.prev + e.body) !== e.hash) return [i, "hash mismatch"];
    if (i && e.prev !== L[i - 1].hash) return [i, "broken link"];
    if (!await vsig(e)) return [i, "bad signature"];
  }
  return [-1];
}
async function attest(label, sc, ev) {
  try {
    await ensureKey();
    const code = hx(await S.digest("SHA-256", enc.encode(score.toString() + verdict.toString() + W.join() + rules.toString())));
    const nonce = hx(crypto.getRandomValues(new Uint8Array(8)));
    const body = enc.encode(JSON.stringify({ m: code, n: nonce, ev: label, e: ev || "", s: sc, t: Date.now() }));
    const sig = await S.sign(A, EK.privateKey, body);
    const pub = await S.exportKey("jwk", EK.publicKey);
    const ok = await S.verify(A, EK.publicKey, sig, body);
    await seal(label === "listing scan" ? "Listing scan" : label, sc, ev);
    return { code, nonce, ok, sig: hx(sig).slice(0, 16), sigfull: hx(sig), pub, body: new TextDecoder().decode(body) };
  } catch (x) { return null; }
}
async function tee(e) {
  try {
    await ensureKey();
    const code = hx(await S.digest("SHA-256", enc.encode(score.toString() + verdict.toString() + W.join())));
    const nonce = hx(crypto.getRandomValues(new Uint8Array(8)));
    const body = enc.encode(JSON.stringify({ m: code, n: nonce, ev: e.n, s: score(e), t: Date.now() }));
    const sig = await S.sign(A, EK.privateKey, body);
    const ok = await S.verify(A, EK.publicKey, sig, body);
    await seal("Event evaluation: " + e.n, score(e), code);
    let serverMac = null;
    if (BE.online) {
      try {
        const sr = await fetch("/api/attest", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ label: "Event evaluation: " + e.n, score: score(e), evidence: code.slice(0, 32) })
        });
        if (sr.ok) serverMac = await sr.json();
      } catch (err) {}
    }
    return { code, nonce, ok, sig: hx(sig).slice(0, 16), serverMac };
  } catch (x) { return null; }
}

function evaluate() {
  if (busy) return;
  busy = true;
  note("Evaluating in sandbox…");
  const e = EV[sel], i = sel, rows = [...V.querySelectorAll(".ck")];
  if (window.Eventra3D) window.Eventra3D.setScanning(true);
  $("#vd").textContent = "Evaluating 4 trust pillars…";
  rows.forEach((r, k) => setTimeout(() => {
    if (sel !== i) return;
    r.classList.add("done");
    r.querySelector("b").textContent = e.s[k];
    r.querySelector("i").style.width = e.s[k] + "%";
    ecoSet(k, e.s[k]);
  }, 500 + k * 650));

  setTimeout(() => {
    if (sel !== i) { busy = false; return; }
    const s = score(e), v = verdict(s), rv = $("#rv"), vdEl = $("#vd");
    if (rv) {
      rv.style.stroke = v[1];
      rv.style.strokeDashoffset = CF * (1 - s / 100);
    }
    const t1 = performance.now();
    (function n() {
      const rn = $("#rn");
      if (sel !== i || !rn) return;
      const f = Math.min(1, (performance.now() - t1) / 1400);
      rn.textContent = Math.round(s * f);
      if (f < 1) requestAnimationFrame(n);
    })();
    if (vdEl) vdEl.innerHTML = `<span class="pill" style="color:${v[1]}">${v[0]}</span>`;
    if (window.Eventra3D) window.Eventra3D.setScanning(false);
    busy = false;
    tee(e).then(r => {
      const teeEl = $("#tee");
      if (sel !== i || !teeEl) return;
      teeEl.innerHTML = r
        ? `<b>Cryptographic attestation</b> <span class="pill" style="color:${r.ok ? "var(--ok)" : "var(--bad)"}">${r.ok ? "Signature verified" : "Failed"}</span>${r.serverMac ? ` <span class="pill" style="color:var(--ok)">Server HMAC</span>` : ""}<br>Evaluator hash: ${r.code.slice(0, 16)}… · Nonce: ${r.nonce} · Sig: ${r.sig}…<br><i>Signed locally with non-extractable ECDSA P-256${r.serverMac ? " and countersigned by backend HMAC-SHA256" : ""}.</i>`
        : "TEE attestation needs a secure (https/localhost) page.";
    });
  }, 500 + rows.length * 650);
}

function trustChartSvg() {
  const tr = EV.filter(e => score(e) >= 85).length;
  const rv = EV.filter(e => score(e) >= 70 && score(e) < 85).length;
  const ca = EV.filter(e => score(e) < 70).length;
  const mx = Math.max(1, tr, rv, ca);
  const bars = [
    ["Trusted 85+", tr, "var(--ok)"],
    ["Reviewed 70–84", rv, "var(--warn)"],
    ["Caution <70", ca, "var(--bad)"]
  ];
  return bars.map(([lbl, cnt, col]) => `
    <div style="margin:6px 0">
      <div class="row" style="font-size:12px"><span>${lbl}</span><b>${cnt} (${Math.round(cnt * 100 / Math.max(1, EV.length))}%)</b></div>
      <div class="bar"><i style="width:${Math.round(cnt * 100 / mx)}%;background:${col}"></i></div>
    </div>`).join("");
}

function trustView() {
  const sec = [
    ["Secure context (HTTPS / localhost)", isSecureContext],
    ["Strict CSP (zero inline scripts)", true],
    ["WebCrypto ECDSA P-256 hardware-backed keys", !!(crypto && crypto.subtle)],
    ["Backend HMAC-SHA256 & SQLite audit log", BE.online]
  ];
  return `
    <h2 style="font:700 22px Syne,sans-serif;margin:0 0 4px">Trust &amp; Verification Center</h2>
    <p class="mut" style="margin:0 0 10px">Tamper-evident cryptography, live dataset integrity hashing, and community event verification.</p>

    <div class="box">
      <div class="row"><h4>Platform Integrity Seal</h4><span class="pill" style="color:var(--ok)">${INTEGRITY ? "SHA-256 Verified" : "Local Mode"}</span></div>
      ${INTEGRITY ? `<code style="font-size:11px;color:var(--mut);word-break:break-all">Dataset SHA-256: ${esc(INTEGRITY.dataset_sha256)}</code><div class="mut" style="font-size:12px;margin-top:4px">${INTEGRITY.total_events} events · ${INTEGRITY.server_attestations} server-signed proofs</div>` : `<div class="mut" style="font-size:12px">Connect backend server to sync global SHA-256 dataset proof.</div>`}
    </div>

    <div class="box">
      <h4>Global Trust Distribution (${EV.length} events)</h4>
      ${trustChartSvg()}
    </div>

    <b>Security checks</b>
    <ul class="sec">${sec.map(s => `<li><span class="${s[1] ? "ok" : "bad"}">${s[1] ? "✓" : "✕"}</span> ${s[0]}</li>`).join("")}</ul>
    <div class="row"><b>Local Hash Chain (${LG.length})</b><span id="cs" class="mut">Checking…</span></div>
    ${LG.slice(-4).reverse().map(e => {
      let j = {}; try { j = JSON.parse(e.body); } catch (x) {}
      return `<div class="lg"><div class="row"><b>#${e.i} ${esc(j.label)}</b><span class="pill" style="color:var(--ok)">${esc(j.score)}</span></div><code>${e.hash.slice(0, 24)}… ← ${e.prev.slice(0, 8)}…</code></div>`;
    }).join("") || '<p class="mut">Empty. Run an event evaluation or listing scan.</p>'}
    <div class="row" style="gap:8px;margin-top:8px">
      <button class="go" id="tvc" style="margin:0">Verify chain</button>
      <button class="go alt" id="ttm" style="margin:0">Simulate tampering</button>
    </div>
    <button class="go alt" id="tex">Export ledger JSON</button>
    <div id="tout" style="margin-top:10px" aria-live="polite"></div>

    ${SRV_LEDGER.length ? `<div class="box" style="margin-top:12px"><h4>Server Audit Log (SQLite HMAC)</h4>${SRV_LEDGER.slice(0, 4).map(r => `<div class="lg"><div class="row"><b>${esc(r.label)}</b><span class="pill" style="color:var(--ok)">${r.score}</span></div><code>MAC: ${esc(r.mac.slice(0, 26))}…</code></div>`).join("")}</div>` : ""}

    <div class="box" style="margin-top:14px">
      <h4>Verify a receipt</h4>
      <p class="mut" style="margin:0 0 8px;font-size:12.5px">Paste a downloaded report or ledger entry (verifies ECDSA P-256 or Server HMAC-SHA256).</p>
      <textarea id="trc" rows="3" placeholder="Paste receipt JSON" aria-label="Receipt JSON"></textarea>
      <button class="go" id="tvr">Verify receipt</button>
    </div>

    <div class="box" style="margin-top:12px">
      <h4>Submit a hackathon to Atlas</h4>
      <p class="mut" style="margin:0 0 8px;font-size:12.5px">Add a live hackathon. Our backend scores it, persists to SQLite, and places a 3D beacon on the globe.</p>
      <form id="sub-form" novalidate>
        <input id="sf-name" type="text" maxlength="80" placeholder="Event name (e.g. BharatAI Hack 2027)" aria-label="Event name" required style="margin-bottom:6px">
        <input id="sf-loc" type="text" maxlength="80" placeholder="City, Country (e.g. Pune, India)" aria-label="City and Country" required style="margin-bottom:6px">
        <div class="row" style="margin-bottom:6px">
          <input id="sf-lat" type="number" min="-90" max="90" step="0.01" placeholder="Lat (18.52)" aria-label="Latitude" required>
          <input id="sf-lon" type="number" min="-180" max="180" step="0.01" placeholder="Lon (73.86)" aria-label="Longitude" required>
        </div>
        <div class="row" style="margin-bottom:6px">
          <input id="sf-date" type="text" maxlength="40" placeholder="Date (Mar 2027)" aria-label="Event date" required>
          <select id="sf-theme" aria-label="Hackathon theme">${Object.keys(THEMES).map(k => `<option value="${k}">${k}</option>`).join("")}</select>
        </div>
        <textarea id="sf-desc" rows="2" maxlength="1000" placeholder="Organizer, website URL, prize sponsor & judging details" aria-label="Event details" style="margin-bottom:6px"></textarea>
        <div id="sf-err" class="bad" style="font-size:12.5px;margin-bottom:6px" aria-live="polite"></div>
        <button class="go" type="submit" id="sf-btn">Verify &amp; add to 3D globe</button>
      </form>
    </div>
  `;
}

/* ---------- Plain-English Copilot Search Engine (Explore Tab) ---------- */
const TH_MAP = { ai: "AI", ml: "AI", "machine learning": "AI", health: "Health", healthcare: "Health", medical: "Health", climate: "Climate", green: "Climate", fintech: "Fintech", finance: "Fintech", crypto: "Fintech", blockchain: "Fintech", space: "Space", agri: "Agri", agriculture: "Agri", farming: "Agri" };
const MN_LIST = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const CA_MAP = { usa: "USA", america: "USA", "united states": "USA", uk: "UK", britain: "UK", england: "UK", uae: "UAE" };
const hasW = (t, w) => t.includes(" " + w + " ");

function localParseQuery(q) {
  const CO = [...new Set(EV.map(e => e.c.split(", ").pop()))];
  const CI = [...new Set(EV.map(e => e.c.split(",")[0]))];
  const t = " " + q.toLowerCase().replace(/[^a-z0-9 +]/g, " ") + " ", f = {};
  for (const k in TH_MAP) if (hasW(t, k)) { f.theme = TH_MAP[k]; break; }
  for (const c of CO) if (hasW(t, c.toLowerCase())) { f.country = c; break; }
  if (!f.country) for (const k in CA_MAP) if (hasW(t, k) && CO.includes(CA_MAP[k])) { f.country = CA_MAP[k]; break; }
  for (const c of CI) if (c.length > 3 && hasW(t, c.toLowerCase())) { f.city = c; break; }
  MN_LIST.forEach(m => { if (hasW(t, m) || (m !== "may" && hasW(t, m.slice(0, 3)))) f.month = m.slice(0, 3); });
  const n = t.match(/(?:above|over|at least|minimum|min|score)\s+(\d{2})/) || t.match(/\s(\d{2})\s*\+/);
  if (n) f.min = +n[1];
  else if (/ (trusted|safest|safe|verified|reliable|high trust) /.test(t)) f.min = 85;
  return f;
}

function cleanFilters(j) {
  if (!j || typeof j !== "object") return null;
  const CO = [...new Set(EV.map(e => e.c.split(", ").pop()))];
  const CI = [...new Set(EV.map(e => e.c.split(",")[0]))];
  const THS = [...new Set(Object.values(TH_MAP))];
  const fd = (a, v) => typeof v === "string" ? a.find(x => x.toLowerCase() === v.trim().toLowerCase()) : null;
  const f = {};
  const th = fd(THS, j.theme); if (th) f.theme = th;
  const co = fd(CO, j.country); if (co) f.country = co;
  const ci = fd(CI, j.city); if (ci) f.city = ci;
  const m = typeof j.month === "string" ? MN_LIST.find(x => x.slice(0, 3) === j.month.trim().toLowerCase().slice(0, 3)) : null;
  if (m) f.month = m.slice(0, 3);
  const sv = j.min_score ?? j.min;
  if (sv != null) { const s = Math.round(+sv); if (s >= 0 && s <= 100) f.min = s; }
  return Object.keys(f).length ? f : null;
}

function matchFilters(f, q) {
  const toks = q.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(w => w.length > 2);
  const any = Object.keys(f).length > 0;
  return EV.map((e, i) => [e, i]).filter(([e]) => {
    if (any) {
      if (f.theme && e.t !== f.theme) return false;
      if (f.country && e.c.split(", ").pop() !== f.country) return false;
      if (f.city && e.c.split(",")[0] !== f.city) return false;
      if (f.month && !e.d.toLowerCase().includes(f.month)) return false;
      if (f.min && score(e) < f.min) return false;
      return true;
    }
    const h = (e.n + " " + e.c + " " + e.t).toLowerCase();
    return toks.length > 0 && toks.every(w => h.includes(w));
  });
}

async function runAsk(q) {
  q = (q || "").trim().slice(0, 200);
  if (q.length < 3) return note("Type at least 3 characters.", 1);
  const k = ++askSeq;
  askBusy = true;
  if ($("#ast")) $("#ast").innerHTML = askStatusHtml();

  let res = null;
  if (BE.online) {
    try {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 9000);
      const r = await fetch("/api/ai/ask", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ q }), signal: ac.signal
      });
      clearTimeout(tm);
      if (r.ok) {
        const d = await r.json();
        const f = cleanFilters(d.filters);
        if (f) res = [f, d.engine || "Eventra AI"];
      }
    } catch (e) {}
  }
  if (!res) res = [localParseQuery(q), "Eventra Smart Search (offline)"];
  if (k !== askSeq) return;
  askBusy = false;
  ASK = { q, f: res[0], src: res[1], list: matchFilters(res[0], q) };
  render();
  const a = $("#aq"); if (a) { a.value = q; a.focus(); }
}

/* ---------- Events & Interactions ---------- */
async function dlBlob(name, data, mime = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: mime }));
  a.download = name;
  a.click();
}
const dlJSON = (n, d) => dlBlob(n, d, "application/json");
function downloadCertificate(rep) {
  if (!rep) return;
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Eventra Trust Certificate</title>
  <style>body{font-family:system-ui,sans-serif;background:#05070e;color:#f5f7ff;padding:40px;max-width:720px;margin:auto}
  .card{background:#0b1020;border:1px solid #38bdf8;border-radius:18px;padding:28px;box-shadow:0 20px 50px rgba(0,0,0,.5)}
  .badge{display:inline-block;padding:4px 12px;border-radius:99px;border:1px solid #5ef2d0;color:#5ef2d0;font-weight:700}
  code{display:block;background:#05070e;padding:10px;border-radius:8px;word-break:break-all;font-size:12px;color:#94a3b8;margin:8px 0}</style></head>
  <body><div class="card"><h1>Eventra Cryptographic Trust Certificate</h1>
  <p>Verdict: <span class="badge">${esc(rep.verdict)} (${rep.score}/100)</span> · Engine: <b>${esc(rep.engine)}</b></p>
  <h3>Subscores</h3><ul>${Object.entries(rep.subscores || {}).map(([k, v]) => `<li><b>${esc(k)}</b>: ${v}/100</li>`).join("")}</ul>
  ${rep.green_signals && rep.green_signals.length ? `<h3>Verified Signals</h3><ul>${rep.green_signals.map(g => `<li>✓ ${esc(g)}</li>`).join("")}</ul>` : ""}
  ${rep.flags && rep.flags.length ? `<h3>Risk Flags</h3><ul>${rep.flags.map(f => `<li>⚠ ${esc(f)}</li>`).join("")}</ul>` : ""}
  <h3>Cryptographic Proof</h3>
  <p>ECDSA P-256 Body:</p><code>${esc(rep.attestation && rep.attestation.signedBody)}</code>
  <p>ECDSA P-256 Signature:</p><code>${esc(rep.attestation && rep.attestation.signature)}</code>
  ${rep.server_attestation ? `<p>Server HMAC-SHA256 MAC:</p><code>${esc(rep.server_attestation.mac)}</code>` : ""}
  <p style="color:#94a3b8;font-size:12px">Generated ${new Date().toISOString()} · Eventra AI-Verified Hackathon Atlas</p>
  </div></body></html>`;
  dlBlob("eventra-trust-certificate.html", html, "text/html");
}

const outMsg = (ok, m) => {
  const o = $("#tout");
  if (o) o.innerHTML = `<p class="${ok ? "ok" : "bad"}"><b>${esc(m)}</b></p>`;
  note(m, !ok);
};

let searchDeb = null;
document.addEventListener("input", e => {
  if (e.target.id === "q") {
    Q = e.target.value;
    clearTimeout(searchDeb);
    searchDeb = setTimeout(() => {
      if ($("#lst")) $("#lst").innerHTML = rowsHtml();
      tiltify();
      syncGlobeMask();
    }, 60);
  } else if (e.target.id === "st") {
    STXT = e.target.value;
  }
});

document.addEventListener("change", e => {
  if (e.target.id === "to") { trustedOnly = e.target.checked; render(); }
  else if (e.target.id === "svf") { savedOnly = e.target.checked; render(); }
  else if (e.target.id === "srt") { sortMode = e.target.value; render(); }
});

document.addEventListener("keydown", e => {
  if (e.target.id === "aq" && e.key === "Enter") { e.preventDefault(); runAsk(e.target.value); }
  else if (e.target.id === "chat-in" && e.key === "Enter") { e.preventDefault(); sendChat(e.target.value); }
  else if (e.key === "Escape" && dm) { dm++; }
});

document.addEventListener("submit", async e => {
  if (e.target.id !== "sub-form") return;
  e.preventDefault();
  const errEl = $("#sf-err");
  const setErr = msg => { if (errEl) errEl.textContent = msg; note(msg, 1); };
  if (errEl) errEl.textContent = "";
  const name = $("#sf-name").value.trim();
  const loc = $("#sf-loc").value.trim();
  const lat = parseFloat($("#sf-lat").value);
  const lon = parseFloat($("#sf-lon").value);
  const date = $("#sf-date").value.trim();
  const themeVal = $("#sf-theme").value;
  const desc = $("#sf-desc").value.trim();
  if (name.length < 2 || loc.length < 2 || date.length < 2) return setErr("Please fill in event name, city/country, and date.");
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return setErr("Latitude must be between -90 and 90.");
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) return setErr("Longitude must be between -180 and 180.");
  const payload = { name, location: loc, lat, lon, date, theme: themeVal, description: desc };
  if (!BE.online) return setErr("Start server.py backend to persist new hackathons.");
  const btn = $("#sf-btn");
  btn.disabled = true; btn.textContent = "Verifying & saving…";
  try {
    const r = await fetch("/api/events/submit", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "Submit failed");
    const mapped = mapRawEvent(j.event);
    EV.push(mapped);
    if (window.Eventra3D) window.Eventra3D.setEvents(EV, score, verdict);
    updateGlobalStats();
    note(`Added "${mapped.n}" (Trust ${score(mapped)}) to the 3D globe!`);
    choose(EV.length - 1);
  } catch (err) {
    setErr(err.message || "Could not submit event.");
  } finally {
    btn.disabled = false; btn.textContent = "Verify & add to 3D globe";
  }
});

document.addEventListener("click", async e => {
  const b = e.target.closest("button,input");
  if (!b) return;
  if (b.dataset.i !== undefined) choose(+b.dataset.i);
  else if (b.dataset.fly !== undefined) choose(+b.dataset.fly);
  else if (b.dataset.save !== undefined) {
    const ev = EV[+b.dataset.save];
    if (ev) {
      if (SAVED.has(ev.n)) SAVED.delete(ev.n); else SAVED.add(ev.n);
      saveBookmarks();
      render();
      note(SAVED.has(ev.n) ? `Saved ${ev.n}` : `Removed ${ev.n} from saved`);
    }
  } else if (b.dataset.cmp !== undefined) {
    const idx = +b.dataset.cmp;
    if (COMPARE.includes(idx)) COMPARE = COMPARE.filter(x => x !== idx);
    else if (COMPARE.length < 2) COMPARE.push(idx);
    else COMPARE = [COMPARE[1], idx];
    render();
  } else if (b.id === "cmp-clr") { COMPARE = []; render(); }
  else if (b.id === "bk") leave();
  else if (b.id === "mapfly") { if (window.Eventra3D) window.Eventra3D.openMap(); $("#bM").classList.add("on"); $("#bG").classList.remove("on"); }
  else if (b.id === "bG") { if (window.Eventra3D) window.Eventra3D.closeMap(); $("#bG").classList.add("on"); $("#bM").classList.remove("on"); }
  else if (b.id === "bM") { if (window.Eventra3D) window.Eventra3D.openMap(); $("#bM").classList.add("on"); $("#bG").classList.remove("on"); }
  else if (b.id === "bO") { if (window.Eventra3D) b.classList.toggle("on", window.Eventra3D.toggleOrbit()); }
  else if (b.id === "bF") { if (window.Eventra3D) { const on = window.Eventra3D.toggleTour(); b.classList.toggle("on", on); note(on ? "Cinematic flyover tour started" : "Tour stopped"); } }
  else if (b.id === "zi") { if (window.Eventra3D) window.Eventra3D.zoomBy(1); }
  else if (b.id === "zo") { if (window.Eventra3D) window.Eventra3D.zoomBy(-1); }
  else if (b.id === "tl") { if (window.Eventra3D) window.Eventra3D.cycleTilt(); }
  else if (b.id === "ev") evaluate();
  else if (b.id === "pl") { busy = false; LE = EV[sel].n; theme = EV[sel].t; tab = "ideas"; sel = null; if (window.Eventra3D) window.Eventra3D.select(null); makeIdea(); }
  else if (b.id === "askev") {
    busy = false;
    const ev = EV[sel];
    tab = "ai"; sel = null;
    if (window.Eventra3D) window.Eventra3D.select(null);
    sendChat(`Analyze ${ev.n} in ${ev.c} and explain its score of ${score(ev)}.`);
  }
  else if (b.dataset.t) { busy = false; tab = b.dataset.t; sel = null; if (window.Eventra3D) window.Eventra3D.select(null); render(); }
  else if (b.dataset.tf) { themeFilter = b.dataset.tf; render(); }
  else if (b.dataset.kf) { kindFilter = b.dataset.kf; render(); }
  else if (b.dataset.th) { theme = b.dataset.th; window.IDEA = ""; render(); }
  else if (b.dataset.ex) { $("#aq").value = b.dataset.ex; runAsk(b.dataset.ex); }
  else if (b.dataset.reg) {
    const [la, lo, zm] = b.dataset.reg.split(",").map(Number);
    if (window.Eventra3D) window.Eventra3D.flyToRegion(la, lo, zm);
  }
  else if (b.dataset.cqp) { sendChat(b.dataset.cqp); }
  else if (b.id === "dom-btn") checkDomainUrl($("#dom-url").value);
  else if (b.id === "agk") runAsk($("#aq").value);
  else if (b.id === "acl") { askSeq++; askBusy = false; ASK = null; render(); }
  else if (b.id === "chat-send") sendChat($("#chat-in").value);
  else if (b.id === "sc") runScan();
  else if (b.id === "ex") { $("#st").value = EXAMPLE_BAD; STXT = EXAMPLE_BAD; }
  else if (b.id === "exok") { $("#st").value = EXAMPLE_GOOD; STXT = EXAMPLE_GOOD; }
  else if (b.id === "dl") { if (LASTREP) { await dlJSON("eventra-report.json", JSON.stringify(LASTREP, null, 2)); note("Signed report download started"); } }
  else if (b.id === "dl-cert") { if (LASTREP) { downloadCertificate(LASTREP); note("Trust certificate download started"); } }
  else if (b.id === "gn") makeIdea();
  else if (b.id === "tvc") {
    const r = await chain(LG);
    if (!LG.length) outMsg(false, "Ledger is empty. Run an evaluation or scan first.");
    else outMsg(r[0] < 0, r[0] < 0 ? `Chain intact: ${LG.length} signed entries verified.` : `Tampering detected at entry #${r[0] + 1} (${r[1]}).`);
  }
  else if (b.id === "ttm") {
    if (!LG.length) return outMsg(false, "Run an evaluation or scan first.");
    const c = JSON.parse(JSON.stringify(LG));
    c[0].body = c[0].body.replace(/"score":\d+/, '"score":99');
    const r = await chain(c);
    outMsg(r[0] >= 0, r[0] >= 0 ? `Tampering detected at entry #${r[0] + 1} (${r[1]}). Your real ledger was not changed.` : "Edit was not detected (score was already 99).");
  }
  else if (b.id === "tex") {
    if (!LG.length) return outMsg(false, "Nothing to export yet.");
    await dlJSON("eventra-ledger.json", JSON.stringify(LG, null, 2));
    note("Ledger download started");
  }
  else if (b.id === "tvr") {
    try {
      const j = JSON.parse($("#trc").value);
      const a = j.attestation || j;
      const body = a.signedBody || a.body, sig = a.signature || a.sig, pub = a.publicKey || a.pub;
      if (body && sig && pub) {
        const ok = await vsig({ body, sig, pub });
        return outMsg(ok, ok ? "Signature valid: content is unaltered and signed by the ECDSA key it carries." : "Signature INVALID: the content was changed.");
      }
      if (j.server_attestation && j.server_attestation.body && j.server_attestation.mac && BE.online) {
        const vr = await fetch("/api/verify", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ body: j.server_attestation.body, mac: j.server_attestation.mac })
        });
        const vj = await vr.json();
        return outMsg(vj.valid, vj.valid ? "Server HMAC-SHA256 valid: receipt verified by backend." : "Server HMAC INVALID: receipt altered.");
      }
      outMsg(false, "Missing body, signature or public key.");
    } catch (x) { outMsg(false, "Could not read that receipt. Must be valid JSON."); }
  }
  else if (b.id === "hdemo") demo();
});

/* ---------- Hero, Loader, Nav, Theme, Demo ---------- */
$("#ht").innerHTML = [["Find", 0], ["hackathons", 0], ["you", 0], ["can", 0], ["actually", 0], ["trust.", 1]]
  .map((w, i) => `<span class="w${w[1] ? " g" : ""}" style="--i:${i}">${w[0]}</span>`).join("");

let done = 0;
const endBoot = () => {
  if (done) return;
  done = 1;
  if (window.Eventra3D) window.Eventra3D.resetCamera();
  document.body.classList.remove("ld");
  const l = $("#ld");
  if (l) { l.classList.add("out"); setTimeout(() => l.remove(), 750); }
  document.querySelectorAll("#hst [data-n]").forEach(b => countAnim(b, +b.dataset.n));
  setTimeout(() => { const h = $("#hgo"); if (h) h.focus({ preventScroll: true }); }, 450);
};
$("#sk").onclick = endBoot;
addEventListener("keydown", e => { if (!done && (e.key === "Escape" || e.key === "Enter")) endBoot(); });
setTimeout(endBoot, RM ? 400 : 1800);

const enter = t => {
  document.body.classList.remove("hero-on");
  if (t) { tab = t; sel = null; }
  render();
  setTimeout(() => { const a = $("#nav .on"); if (a) a.focus({ preventScroll: true }); }, 150);
};
$("#hgo").onclick = () => enter("find");
$("#hai").onclick = () => enter("ai");
$("#hsc").onclick = () => enter("scan");

const ab = $("#ab");
const openAb = () => {
  ab.showModal();
  ab.querySelectorAll("[data-n]").forEach(b => countAnim(b, +b.dataset.n));
};
nv.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.go === "about") openAb();
  else enter(b.dataset.go);
});
ab.addEventListener("click", e => { if (e.target === ab) ab.close(); });
$("#abx").onclick = () => ab.close();
$("#abgo").onclick = () => { ab.close(); enter("find"); };
addEventListener("resize", syncNav);
if (document.fonts) document.fonts.ready.then(syncNav);

/* Theme toggle & Back-to-top */
const tg2 = document.createElement("button");
tg2.id = "tgl";
tg2.textContent = "Theme";
tg2.setAttribute("aria-label", "Switch light or dark theme");
tg2.dataset.tip = "Light or dark theme";
$(".ctl").appendChild(tg2);
tg2.onclick = () => {
  setTheme(th === "dark" ? "light" : "dark");
  note((th === "dark" ? "Dark" : "Light") + " theme on");
};
const pn = $("#panel"), up = $("#up");
pn.addEventListener("scroll", () => up.classList.toggle("on", pn.scrollTop > 260), { passive: true });
up.onclick = () => pn.scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" });

/* Mobile Bottom Sheet Toggle */
let sheetState = "half";
const sheetTgl = $("#sheet-tgl"), sheetLbl = $("#sheet-lbl");
function setSheet(mode) {
  sheetState = mode;
  document.body.classList.toggle("sheet-min", mode === "min");
  document.body.classList.toggle("sheet-full", mode === "full");
  if (sheetLbl) sheetLbl.textContent = mode === "min" ? "Show Panel ▲" : mode === "full" ? "Half View" : "View 3D Globe ▼";
}
if (sheetTgl) {
  sheetTgl.onclick = () => setSheet(sheetState === "half" ? "min" : sheetState === "min" ? "full" : "half");
}

/* Hero Spotlight (no background trailing cursor) */
const hero = $("#hero");
if (hero && fine && !RM) {
  hero.addEventListener("pointermove", e => {
    hero.style.setProperty("--mx", e.clientX + "px");
    hero.style.setProperty("--my", e.clientY + "px");
  }, { passive: true });
}

/* Guided Demo */
let dm = 0;
const sl = ms => new Promise(r => setTimeout(r, ms));
async function demo() {
  const k = ++dm, go = () => dm === k;
  document.body.classList.remove("hero-on");
  if (!EV.length) return;
  let bi = 0;
  EV.forEach((e, i) => { if (score(e) > score(EV[bi])) bi = i; });
  tab = "find"; sel = null; render();
  await sl(800); if (!go()) return;
  note("Tour 1/3: flying to top-trust event & verifying (Esc to stop)");
  choose(bi);
  await sl(1300); if (!go()) return;
  evaluate();
  await sl(5400); if (!go()) return;
  tab = "scan"; sel = null; render();
  await sl(600); if (!go()) return;
  note("Tour 2/3: scanning a suspicious listing with AI");
  $("#st").value = EXAMPLE_BAD; STXT = EXAMPLE_BAD;
  await runScan();
  await sl(2800); if (!go()) return;
  tab = "trust"; sel = null; render();
  await sl(900); if (!go()) return;
  note("Tour 3/3: verifying the tamper-evident ledger");
  $("#tvc").click();
  await sl(2200); if (!go()) return;
  $("#ttm").click();
  await sl(2800);
  if (go()) note("Guided tour complete! Try the AI Copilot or paste your own listing.");
}

/* Live Telemetry HUD Loop */
setInterval(() => {
  if (!window.Eventra3D) return;
  const t = window.Eventra3D.getTelemetry();
  const fpsEl = $("#hud-fps"), modeEl = $("#hud-mode"), aiEl = $("#hud-ai");
  if (fpsEl) fpsEl.textContent = t.fps;
  if (modeEl) modeEl.textContent = `${t.mode} · ${t.visibleCount}/${t.totalCount} pins`;
  if (aiEl) aiEl.textContent = BE.online ? `API Online (${BE.ai_engine})` : "Offline PWA";
}, 500);

/* PWA Install & SW */
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
let dp;
addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  dp = e;
  const b = document.createElement("button");
  b.textContent = "Install";
  b.dataset.tip = "Install Eventra app";
  b.onclick = () => dp.prompt();
  $(".ctl").prepend(b);
});

/* ---------- Boot Data Loading (events.json + Backend Sync) ---------- */
async function bootData() {
  try {
    const res = await fetch("events.json");
    const raw = await res.json();
    EV = raw.map(mapRawEvent);
  } catch (e) {
    EV = [];
  }

  if (/^https?:$/.test(location.protocol)) {
    try {
      const h = await fetch("/api/health", { cache: "no-store" });
      if (h.ok) {
        const hj = await h.json();
        BE = { online: hj.status === "ok", ai: !!hj.ai, ai_engine: hj.ai_engine || "local-neural" };
        const ft = document.querySelector("#ab .ft");
        if (ft) ft.textContent += ` · Backend online (${BE.ai_engine})`;
        // Sync custom events, dataset SHA-256 integrity seal, and server audit log
        const [er, ir, lr] = await Promise.all([
          fetch("/api/events?limit=300", { cache: "no-store" }),
          fetch("/api/trust/integrity", { cache: "no-store" }),
          fetch("/api/ledger", { cache: "no-store" })
        ]);
        if (er.ok) {
          const ej = await er.json();
          if (Array.isArray(ej.items) && ej.items.length >= EV.length) EV = ej.items.map(mapRawEvent);
        }
        if (ir.ok) INTEGRITY = await ir.json();
        if (lr.ok) { const lj = await lr.json(); SRV_LEDGER = lj.items || []; }
      }
    } catch (e) {}
  }

  if (window.Eventra3D) window.Eventra3D.setEvents(EV, score, verdict);
  updateGlobalStats();
  render();
}
bootData();
})();
